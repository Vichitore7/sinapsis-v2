"""Habitación: catálogo de servidor, inventario, guardado por alumno."""
import json
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from .. import servicio
from ..db import get_db, bloquear_escritura
from ..modelos import Ejercicio, Habitacion, StickerAdquirido, Usuario
from ..seguridad import solo_alumno

router = APIRouter(prefix="/habitacion", tags=["Habitación"])
CATALOGO = json.loads(Path(__file__).resolve().parents[1].joinpath("catalogo_habitacion.json").read_text(encoding="utf-8"))
STICKERS = {s["id"]: s for s in CATALOGO["stickers"]}
HABITACIONES = {h["id"]: h for h in CATALOGO["habitaciones"]}
CAMAS = {s["id"] for s in CATALOGO["stickers"] if s.get("cama")}
AMPLIACIONES = CATALOGO["ampliaciones"]  # por nivel: 0 normal, 1 mediano, 2 grande
INICIALES = [
    {"stickerId": "cama", "x": 295, "y": 454},
    {"stickerId": "tapete", "x": 496, "y": 570},
    {"stickerId": "alga", "x": 735, "y": 492},
]


class Entrada(BaseModel):
    model_config = ConfigDict(extra="forbid")


class Objeto(Entrada):
    stickerId: str = Field(max_length=30)
    x: int = Field(ge=0, le=max(a["escenario"]["ancho"] for a in CATALOGO["ampliaciones"]), strict=True)
    y: int = Field(ge=0, le=max(a["escenario"]["alto"] for a in CATALOGO["ampliaciones"]), strict=True)


class Guardado(Entrada):
    revision: int = Field(ge=0, strict=True)
    objetos: list[Objeto] = Field(max_length=len(STICKERS))
    fondo: str | None = Field(default=None, max_length=20)  # sin fondo: se queda la habitación actual


class CompraFondo(Entrada):
    fondoId: str = Field(max_length=20)


class CompraAmpliacion(Entrada):
    nivel: int = Field(ge=1, le=len(AMPLIACIONES) - 1, strict=True)


def nivel_de(h) -> int:
    return h.ampliacion if isinstance(h.ampliacion, int) and 0 <= h.ampliacion < len(AMPLIACIONES) else 0


def escenario_de(h) -> dict:
    """Polígonos del cuarto según su tamaño (crece desde la esquina del fondo)."""
    return AMPLIACIONES[nivel_de(h)]["escenario"]


def hay_cama(objetos) -> bool:
    """Cualquier cama del catálogo sirve para dormir (la del acuario o la de cualquier habitación)."""
    return any(o["stickerId"] in CAMAS for o in objetos)


def fondos_de(h) -> list[str]:
    return [f for f in HABITACIONES if f in (h.fondos or ["acuario"]) or f == "acuario"]


def trajinera_superada(db, u, requerida) -> bool:
    return not requerida or any(t["numero"] == requerida and t["superada"] for t in progreso_trajineras(db, u))


class Compra(Entrada):
    stickerId: str = Field(max_length=30)


def dentro(x, y, poligono):
    # Todos los polígonos del escenario son convexos; permite el borde.
    signos = []
    for a, b in zip(poligono, poligono[1:] + poligono[:1]):
        signos.append((b[0]-a[0])*(y-a[1]) - (b[1]-a[1])*(x-a[0]))
    return all(s >= 0 for s in signos) or all(s <= 0 for s in signos)


def inicializar(db, u):
    h = db.get(Habitacion, u.id)
    if h is None:
        h = Habitacion(alumno_id=u.id, objetos=INICIALES, revision=0, fondo="acuario", fondos=["acuario"], ampliacion=0)
        db.add(h)
        for s in STICKERS.values():
            if s["precio"] == 0:
                db.add(StickerAdquirido(alumno_id=u.id, sticker_id=s["id"], precio=0))
        db.flush()
    return h


def inventario(db, u):
    return list(db.scalars(select(StickerAdquirido.sticker_id).where(StickerAdquirido.alumno_id == u.id).order_by(StickerAdquirido.sticker_id)))


def progreso_trajineras(db, u):
    """Una trajinera se supera al resolver todos sus retos, no al abrirla ni al ganar XP."""
    completados = servicio.completados_de(db, u.id)
    grupos = {}
    retos = db.scalars(select(Ejercicio).where(Ejercicio.leccion_id == CATALOGO["mapaTienda"]["id"]).order_by(Ejercicio.orden))
    for reto in retos:
        numero = reto.datos.get("nivel")
        if not isinstance(numero, int) or numero < 1:
            continue
        grupo = grupos.setdefault(numero, {"numero": numero, "titulo": reto.datos.get("nivel_titulo", ""), "resueltos": 0, "total": 0})
        grupo["total"] += 1
        grupo["resueltos"] += int(reto.id in completados)
    return [{**g, "superada": g["resueltos"] == g["total"]} for g in sorted(grupos.values(), key=lambda g: g["numero"])]


def respuesta(db, u, h):
    salida = {"objetos": h.objetos, "revision": h.revision, "inventario": inventario(db, u), "trajineras": progreso_trajineras(db, u),
              "fondo": h.fondo if h.fondo in HABITACIONES else "acuario", "fondos": fondos_de(h), "ampliacion": nivel_de(h)}
    _, m = servicio.estado_de(db, u)
    if m.dormido and not hay_cama(h.objetos):
        m.dormido = False
    salida["estado"] = servicio.resumen(db, u)
    return salida


@router.get("")
def obtener(u: Usuario = Depends(solo_alumno), db: Session = Depends(get_db)):
    bloquear_escritura(db)
    h = inicializar(db, u)
    return {**respuesta(db, u, h), "catalogo": CATALOGO}


@router.put("")
def guardar(datos: Guardado, u: Usuario = Depends(solo_alumno), db: Session = Depends(get_db)):
    bloquear_escritura(db)
    h = inicializar(db, u)
    if h.revision != datos.revision:
        raise HTTPException(409, "La habitación cambió en otro dispositivo. Recarga antes de editar.")
    propios = set(inventario(db, u))
    vistos = set()
    for obj in datos.objetos:
        s = STICKERS.get(obj.stickerId)
        if not s or obj.stickerId not in propios or obj.stickerId in vistos:
            raise HTTPException(422, "Solo puedes colocar una copia de cada sticker de tu inventario.")
        if not dentro(obj.x, obj.y, escenario_de(h)[s["superficie"]]):
            raise HTTPException(422, "Coloca el sticker en su superficie permitida.")
        vistos.add(obj.stickerId)
    if datos.fondo is not None:
        if datos.fondo not in fondos_de(h):
            raise HTTPException(422, "Primero consigue esa habitación en la tienda.")
        h.fondo = datos.fondo
    h.objetos = [obj.model_dump() for obj in datos.objetos]
    h.revision += 1
    return respuesta(db, u, h)


@router.post("/compras")
def comprar(datos: Compra, u: Usuario = Depends(solo_alumno), db: Session = Depends(get_db)):
    bloquear_escritura(db)
    h = inicializar(db, u)
    s = STICKERS.get(datos.stickerId)
    if not s:
        raise HTTPException(404, "Ese sticker no existe.")
    est, _ = servicio.estado_de(db, u)
    if db.get(StickerAdquirido, (u.id, s["id"])):
        return respuesta(db, u, h)  # reintento idempotente, nunca cobrar dos veces
    requerida = s["trajineraRequerida"]
    if not trajinera_superada(db, u, requerida):
        raise HTTPException(409, f"Supera la trajinera {requerida} de {CATALOGO['mapaTienda']['nombre']} para comprar este sticker.")
    if est.estrellas < s["precio"]:
        raise HTTPException(409, "No tienes suficientes estrellas.")
    est.estrellas -= s["precio"]
    db.add(StickerAdquirido(alumno_id=u.id, sticker_id=s["id"], precio=s["precio"]))
    db.flush()
    return respuesta(db, u, h)


@router.post("/fondos/compras")
def comprar_fondo(datos: CompraFondo, u: Usuario = Depends(solo_alumno), db: Session = Depends(get_db)):
    """Compra una habitación nueva (fondo) con estrellas. No la pone: se cambia en Decorar."""
    bloquear_escritura(db)
    h = inicializar(db, u)
    f = HABITACIONES.get(datos.fondoId)
    if not f:
        raise HTTPException(404, "Esa habitación no existe.")
    if f["id"] in fondos_de(h):
        return respuesta(db, u, h)  # reintento idempotente, nunca cobrar dos veces
    if not trajinera_superada(db, u, f["trajineraRequerida"]):
        raise HTTPException(409, f"Supera la trajinera {f['trajineraRequerida']} de {CATALOGO['mapaTienda']['nombre']} para comprar esta habitación.")
    est, _ = servicio.estado_de(db, u)
    if est.estrellas < f["precio"]:
        raise HTTPException(409, "No tienes suficientes estrellas.")
    est.estrellas -= f["precio"]
    h.fondos = [*fondos_de(h), f["id"]]
    db.flush()
    return respuesta(db, u, h)


@router.post("/ampliaciones/compras")
def comprar_ampliacion(datos: CompraAmpliacion, u: Usuario = Depends(solo_alumno), db: Session = Depends(get_db)):
    """Agranda el cuarto un nivel. Crece desde la esquina del fondo: lo que ya estaba puesto se recorre a la derecha y sigue en su lugar."""
    bloquear_escritura(db)
    h = inicializar(db, u)
    actual = nivel_de(h)
    if datos.nivel <= actual:
        return respuesta(db, u, h)  # reintento idempotente, nunca cobrar dos veces
    if datos.nivel != actual + 1:
        raise HTTPException(409, "Primero amplía al tamaño anterior.")
    a = AMPLIACIONES[datos.nivel]
    if not trajinera_superada(db, u, a["trajineraRequerida"]):
        raise HTTPException(409, f"Supera la trajinera {a['trajineraRequerida']} de {CATALOGO['mapaTienda']['nombre']} para ampliar tu cuarto.")
    est, _ = servicio.estado_de(db, u)
    if est.estrellas < a["precio"]:
        raise HTTPException(409, "No tienes suficientes estrellas.")
    est.estrellas -= a["precio"]
    dx = round(a["escenario"]["suelo"][1][0] - escenario_de(h)["suelo"][1][0])
    h.objetos = [{**o, "x": o["x"] + dx} for o in (h.objetos or [])]
    h.ampliacion = datos.nivel
    h.revision += 1
    db.flush()
    return respuesta(db, u, h)
