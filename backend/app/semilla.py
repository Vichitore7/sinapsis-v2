"""Crea las tablas y carga el contenido. Con --demo también crea usuarios y un aula de prueba.

    uv run python -m app.semilla          # solo contenido
    uv run python -m app.semilla --demo   # + profe_demo / alumno_demo (contraseña: selva123)
"""
from __future__ import annotations

import sys

from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from .contenido import MUNDOS_TEMATICOS, UNIDADES, ejercicio_canal, ejercicio_multiplicacion
from .db import Base, SesionLocal, engine, migrar_columnas
from . import diagnostico
from .modelos import (
    Asignacion, Aula, AulaAlumno, AulaModulo, Diagnostico, Ejercicio, ExamenMundo, Intento, Leccion, Progreso, Unidad, Usuario,
)
from .seguridad import codigo_aula, hash_password, hash_recuperacion, nuevo_codigo_recuperacion


def cargar_contenido(db: Session) -> None:
    """Inserta o actualiza el contenido (se puede correr varias veces)."""
    for u in UNIDADES:
        unidad = db.get(Unidad, u["id"]) or Unidad(id=u["id"])
        unidad.nombre, unidad.orden = u["nombre"], u["orden"]
        unidad.prerrequisito_id = u["prerrequisito"]
        unidad.proximamente = u.get("proximamente", False)
        db.merge(unidad)
        db.flush()
        for i, l in enumerate(u["lecciones"], start=1):
            leccion = db.get(Leccion, l["id"]) or Leccion(id=l["id"])
            leccion.unidad_id, leccion.orden, leccion.nombre = u["id"], i, l["nombre"]
            leccion.entrada, leccion.concepto, leccion.sticker = l["entrada"], l["concepto"], l["sticker"]
            db.merge(leccion)
            db.flush()
            if l["id"] in MUNDOS_TEMATICOS:
                for j, e in enumerate(MUNDOS_TEMATICOS[l["id"]].ejercicios(), start=1):
                    db.merge(Ejercicio(leccion_id=l["id"], **ejercicio_canal(e, j)))
                continue
            for j, (id_, titulo, enunciado, a, b, objeto, etapa) in enumerate(l["retos"], start=1):
                datos = ejercicio_multiplicacion(id_, j, titulo, enunciado, a, b, objeto, etapa,
                                                 l.get("ejemplo") if j == 1 else None)
                db.merge(Ejercicio(leccion_id=l["id"], **datos))
    _quitar_mundos_retirados(db)
    db.commit()


def _quitar_mundos_retirados(db: Session) -> None:
    """Borra de la base los mundos que ya no están en el contenido (p. ej. La tiendita), con sus retos y su avance.

    Sin esto seguirían apareciendo en el mapa de quien ya tenía la base, porque cargar_contenido solo agrega.
    """
    vigentes = {l["id"] for u in UNIDADES for l in u["lecciones"]}
    for leccion in db.scalars(select(Leccion).where(Leccion.id.not_in(vigentes))).all():
        ids = list(db.scalars(select(Ejercicio.id).where(Ejercicio.leccion_id == leccion.id)))
        if ids:
            db.execute(delete(Intento).where(Intento.ejercicio_id.in_(ids)))
            db.execute(delete(Progreso).where(Progreso.ejercicio_id.in_(ids)))
            db.execute(delete(Ejercicio).where(Ejercicio.id.in_(ids)))
        db.execute(delete(Asignacion).where(Asignacion.leccion_id == leccion.id))
        db.execute(delete(ExamenMundo).where(ExamenMundo.leccion_id == leccion.id))
        db.delete(leccion)
    db.flush()


def crear_demo(db: Session) -> None:
    def usuario(nombre: str, apodo: str, rol: str) -> Usuario:
        u = db.scalar(select(Usuario).where(Usuario.usuario == nombre))
        if u:
            return u
        u = Usuario(usuario=nombre, apodo=apodo, rol=rol, password_hash=hash_password("selva123"),
                    recuperacion_hash=hash_recuperacion(nuevo_codigo_recuperacion()))
        db.add(u)
        db.flush()
        return u

    profe = usuario("profe_demo", "Profe Demo", "profesor")
    alumnos = [usuario(n, n.split("_")[0].capitalize(), "alumno") for n in ("luna_demo", "teo_demo", "sol_demo")]
    aula = db.scalar(select(Aula).where(Aula.profesor_id == profe.id))
    if not aula:
        aula = Aula(nombre="5.º B", codigo=codigo_aula(), profesor_id=profe.id)
        db.add(aula)
        db.flush()
        for a in alumnos:
            db.add(AulaAlumno(aula_id=aula.id, alumno_id=a.id))
    if not aula.nivel:
        aula.nivel = "Primaria • 5°"
    if not aula.modulos:
        aula.modulos = [AulaModulo(unidad_id=u, orden=i) for i, u in enumerate(("multiplicacion", "division", "fracciones"))]
    # Teo y Sol ya hicieron el diagnóstico (para que el profe vea datos); Luna lo hace al entrar.
    respuestas = {
        "teo_demo": {"d1": "85", "d2": "45", "d3": "400", "d4": "42", "d5": "13", "d6": "62", "d7": None, "d8": "1/4"},
        "sol_demo": {"d1": "85", "d2": "35", "d3": "400", "d4": "42", "d5": "36", "d6": "72", "d7": "7", "d8": None},
    }
    for a in alumnos:
        if a.usuario in respuestas and not db.get(Diagnostico, a.id):
            r = diagnostico.calificar(respuestas[a.usuario])
            db.add(Diagnostico(alumno_id=a.id, resultados=r, aciertos=sum(r.values()), total=len(r)))
    _tareas_demo(db, aula, {a.usuario: a for a in alumnos})
    db.commit()
    print(f"Demo listo. Profesor: profe_demo · Alumnos: luna_demo, teo_demo, sol_demo · Contraseña: selva123 · Código del aula: {aula.codigo}")


def _tareas_demo(db: Session, aula: Aula, alumnos: dict[str, Usuario]) -> None:
    """Tres tareas con resultados distintos por módulo, para ver colores variados en el panel "Avance" del profesor.
    Solo se crean si el aula todavía no tiene tareas (se puede correr varias veces)."""
    from datetime import date, timedelta

    from .actividades import Actividad, AvanceActividad, normalizar_problemas
    from .modelos import ahora

    if db.scalar(select(Actividad.id).where(Actividad.aula_id == aula.id)):
        return
    bien = lambda c: {"c": str(c), "residuo": "", "correcto": True, "tipo_error": None}  # noqa: E731
    mal = lambda c, t: {"c": str(c), "residuo": "", "correcto": False, "tipo_error": t}  # noqa: E731
    a_la_primera = lambda c: {"intentos": [bien(c)], "resuelto": True, "con_ayuda": False}  # noqa: E731
    con_ayuda = lambda m, t, c: {"intentos": [mal(m, t), bien(c)], "resuelto": True, "con_ayuda": True}  # noqa: E731
    sin_corregir = lambda *ms: {"intentos": [mal(m, t) for m, t in ms], "resuelto": False, "con_ayuda": False}  # noqa: E731

    tareas = [
        ("Multiplicación · 5.º de primaria", "multiplicacion", None,
         [(6, "×", 7), (8, "×", 3), (9, "×", 4)], {
             "teo_demo": [a_la_primera(42), a_la_primera(24), a_la_primera(36)],  # verde
             "luna_demo": [sin_corregir((13, "sumo"), (13, "sumo"), (13, "sumo")), a_la_primera(24),
                           con_ayuda(13, "sumo", 36)],  # amarillo y repite "sumó en lugar de multiplicar"
             "sol_demo": [con_ayuda(43, "calculo", 42), con_ayuda(25, "calculo", 24), con_ayuda(37, "calculo", 36)],
         }),
        ("División · 5.º de primaria", "division", date.today() - timedelta(days=3),  # ya venció
         [(24, "÷", 6), (35, "÷", 7), (48, "÷", 8)], {
             "teo_demo": [con_ayuda(5, "cociente", 4), con_ayuda(4, "cociente", 5), con_ayuda(7, "cociente", 6)],
             "sol_demo": [sin_corregir((144, "multiplico")), sin_corregir((245, "multiplico"))],  # rojo
         }),
        ("Fracciones · 5.º de primaria", "fracciones", None,
         [("1/4", "+", "2/4"), ("1/5", "+", "2/5")], {
             "luna_demo": [sin_corregir(("3/8", "sumo_denominadores"), ("3/8", "sumo_denominadores")),
                           sin_corregir(("3/10", "sumo_denominadores"))],  # rojo
             "sol_demo": [a_la_primera("3/4")],
         }),
    ]
    hace_rato = ahora() - timedelta(days=9)  # Sol lleva más de una semana sin trabajar en sus tareas
    for titulo, modulo, limite, ops, avances in tareas:
        problemas = normalizar_problemas([{"a": a, "op": o, "b": b} for a, o, b in ops], [modulo])
        t = Actividad(aula_id=aula.id, titulo=titulo, modulo=modulo, modulos=[modulo], fecha_limite=limite,
                      instrucciones="Resuélvelos en tu cuaderno y escanéalos.", material="", problemas=problemas)
        db.add(t)
        db.flush()
        for usuario, estados in avances.items():
            al = alumnos[usuario]
            completa = len(estados) == len(problemas)
            db.add(AvanceActividad(
                alumno_id=al.id, actividad_id=t.id,
                problemas={p["id"]: e for p, e in zip(problemas, estados)},
                entregada=ahora() if completa and usuario == "teo_demo" and limite is None else None,
                actualizado=hace_rato if usuario == "sol_demo" else ahora()))


def main() -> None:
    Base.metadata.create_all(engine)
    migrar_columnas(engine)
    with SesionLocal() as db:
        cargar_contenido(db)
        print("Contenido cargado.")
        if "--demo" in sys.argv:
            crear_demo(db)


if __name__ == "__main__":
    main()
