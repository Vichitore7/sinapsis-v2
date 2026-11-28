"""Panel "Avance" del aula (GET /aulas/{id}/avance): semáforo alumnos × módulos, gráficas, avisos y refuerzos.
Todo sale de las tareas del aula; los alumnos siempre en orden alfabético."""
from datetime import date, timedelta

import pytest

from app import actividades as act
from app.rutas import actividades as rutas_act
from tests.conftest import registrar

MULT = [{"a": 6, "op": "×", "b": 7}, {"a": 8, "op": "×", "b": 3}, {"a": 9, "op": "×", "b": 4}]
FRAC = [{"a": "1/4", "op": "+", "b": "2/4"}, {"a": "1/5", "op": "+", "b": "2/5"}]


def _aula(cliente, nuevo_cliente, alumnos=("zoe", "ana", "beto")):
    """Profe con un aula de 5.º y alumnos unidos (a propósito, no en orden alfabético)."""
    registrar(cliente, "profe", rol="profesor")
    aula = cliente.post("/api/aulas", json={"nombre": "5.º B", "nivel": "Primaria • 5°",
                                             "modulos": ["multiplicacion", "fracciones"]}).json()
    clientes = {}
    for nombre in alumnos:
        c = nuevo_cliente()
        registrar(c, nombre)
        assert c.post("/api/aulas/unirse", json={"codigo": aula["codigo"]}).status_code == 200
        clientes[nombre] = c
    return aula, clientes


def _tarea(cliente, aula, problemas, **extra):
    r = cliente.post(f"/api/aulas/{aula['id']}/actividades", json={"titulo": "Tarea", "problemas": problemas, **extra})
    assert r.status_code == 201, r.text
    return r.json()["id"]


def _escanear(c, act_id, pid, a, op, b, cc):
    r = c.post(f"/api/actividades/{act_id}/problemas/{pid}/escaneo", json={"a": a, "op": op, "b": b, "c": cc})
    assert r.status_code == 200, r.text
    return r.json()


def _avance(cliente, aula):
    r = cliente.get(f"/api/aulas/{aula['id']}/avance")
    assert r.status_code == 200, r.text
    return r.json()


def _alumno(datos, apodo):
    return next(a for a in datos["alumnos"] if a["apodo"] == apodo)


def test_semaforo_por_modulo_incluido_nuevo_y_orden_alfabetico(cliente, nuevo_cliente):
    aula, c = _aula(cliente, nuevo_cliente)
    mult = _tarea(cliente, aula, MULT)
    frac = _tarea(cliente, aula, FRAC)
    # Ana: multiplicación todo a la primera (domina); fracciones mal y sin corregir (dificultad).
    for pid, (a, b, r) in zip(("p1", "p2", "p3"), ((6, 7, 42), (8, 3, 24), (9, 4, 36))):
        _escanear(c["ana"], mult, pid, a, "×", b, r)
    _escanear(c["ana"], frac, "p1", "1/4", "+", "2/4", "3/8")
    _escanear(c["ana"], frac, "p2", "1/5", "+", "2/5", "3/10")
    # Beto: multiplicación con un error y lo corrige (comprende); no toca fracciones (nuevo).
    _escanear(c["beto"], mult, "p1", 6, "×", 7, 13)
    _escanear(c["beto"], mult, "p1", 6, "×", 7, 42)
    _escanear(c["beto"], mult, "p2", 8, "×", 3, 24)
    # Zoe: nada todavía (nuevo en todo).

    d = _avance(cliente, aula)
    assert [a["apodo"] for a in d["alumnos"]] == ["Ana", "Beto", "Zoe"]  # alfabético, nunca por resultado
    assert [m["id"] for m in d["modulos"]] == ["multiplicacion", "fracciones"]
    ana, beto, zoe = (_alumno(d, n)["modulos"] for n in ("Ana", "Beto", "Zoe"))
    assert ana["multiplicacion"]["estado"] == "domina" and ana["fracciones"]["estado"] == "dificultad"
    assert ana["fracciones"]["problemas"] == 2 and ana["fracciones"]["sin_resolver"] == 2
    assert beto["multiplicacion"]["estado"] == "comprende" and beto["multiplicacion"]["con_ayuda"] == 1
    assert beto["fracciones"]["estado"] == "nuevo" and beto["fracciones"]["problemas"] == 0
    assert zoe["multiplicacion"]["estado"] == "nuevo" and zoe["fracciones"]["estado"] == "nuevo"

    barras = {b["modulo"]: b for b in d["grupo"]["por_modulo"]}
    assert (barras["multiplicacion"]["domina"], barras["multiplicacion"]["comprende"], barras["multiplicacion"]["nuevo"]) == (1, 1, 1)
    assert (barras["fracciones"]["dificultad"], barras["fracciones"]["nuevo"]) == (1, 2)
    problemas = {p["modulo"]: [a["apodo"] for a in p["alumnos"]] for p in d["grupo"]["con_problemas"]}
    assert problemas == {"multiplicacion": [], "fracciones": ["Ana"]}
    comunes = {e["id"]: e for e in d["grupo"]["errores_comunes"]}
    assert comunes["sumo"]["alumnos"] == 1 and comunes["sumo"]["veces"] == 1
    assert "Mix" not in str(d["grupo"])  # solo conteos y etiquetas


def test_avisos_con_motivo_concreto(cliente, nuevo_cliente, monkeypatch):
    aula, c = _aula(cliente, nuevo_cliente, alumnos=("luna", "sol", "teo"))
    ayer = (date.today() - timedelta(days=1)).isoformat()
    vencida = _tarea(cliente, aula, [{"a": 2, "op": "×", "b": 3}], fecha_limite=ayer)
    _tarea(cliente, aula, [{"a": 4, "op": "×", "b": 5}], fecha_limite=ayer)
    mult = _tarea(cliente, aula, MULT + [{"a": 7, "op": "×", "b": 8}])
    # Luna repite "sumó en lugar de multiplicar" 3 veces.
    for _ in range(3):
        _escanear(c["luna"], mult, "p1", 6, "×", 7, 13)
    # Sol resuelve 4 problemas, 3 con ayuda de Mix (más del 60 %).
    for pid, (a, b, r) in zip(("p1", "p2", "p3", "p4"), ((6, 7, 42), (8, 3, 24), (9, 4, 36), (7, 8, 56))):
        if pid != "p1":
            _escanear(c["sol"], mult, pid, a, "×", b, r + 1)
        _escanear(c["sol"], mult, pid, a, "×", b, r)
    # Teo entrega una de las vencidas; le queda otra.
    _escanear(c["teo"], vencida, "p1", 2, "×", 3, 6)
    assert c["teo"].post(f"/api/actividades/{vencida}/entregar").status_code == 200

    d = _avance(cliente, aula)
    motivos = {a["apodo"]: {x["tipo"]: x["texto"] for x in a["avisos"]} for a in d["atencion"]}
    assert [a["apodo"] for a in d["atencion"]] == ["Luna", "Sol", "Teo"]  # alfabético
    assert motivos["Luna"]["repite_error"].startswith("Repite: sumó en lugar de multiplicar")
    assert motivos["Luna"]["vencidas"] == "2 tareas vencidas sin entregar"
    assert motivos["Sol"]["mucha_ayuda"] == "Usa la ayuda de Mix en 3 de 4 problemas resueltos"
    assert motivos["Teo"]["vencidas"] == "1 tarea vencida sin entregar"
    assert "sin_actividad" not in str(d["atencion"])  # hoy sí trabajaron
    assert d["umbrales"]["repite_error_min"] == act.REPITE_ERROR_MIN

    # Dentro de 8 días, todos llevan una semana sin trabajar en sus tareas.
    futuro = date.today() + timedelta(days=act.DIAS_SIN_ACTIVIDAD + 1)

    class Manana(date):
        @classmethod
        def today(cls):
            return futuro

    monkeypatch.setattr(rutas_act, "date", Manana)
    d = _avance(cliente, aula)
    for a in d["atencion"]:
        assert any(x["tipo"] == "sin_actividad" and f"Lleva {act.DIAS_SIN_ACTIVIDAD + 1} días" in x["texto"] for x in a["avisos"])


def test_grupos_de_refuerzo_y_tarea_solo_para_algunos(cliente, nuevo_cliente):
    aula, c = _aula(cliente, nuevo_cliente)
    mult = _tarea(cliente, aula, MULT)
    for n in ("zoe", "ana"):
        _escanear(c[n], mult, "p1", 6, "×", 7, 13)  # sumó en lugar de multiplicar, sin corregir
    d = _avance(cliente, aula)
    grupo = next(g for g in d["grupos_refuerzo"] if g["id"] == "error:multiplicacion:sumo")
    assert [a["apodo"] for a in grupo["alumnos"]] == ["Ana", "Zoe"]  # alfabético
    assert grupo["error"] == "sumó en lugar de multiplicar" and grupo["titulo_sugerido"] == "Refuerzo: multiplicación"
    assert 0 < len(grupo["problemas"]) <= act.PROBLEMAS_REFUERZO
    assert all(p["op"] == "×" for p in grupo["problemas"])  # del banco, de ese módulo
    rojos = next(g for g in d["grupos_refuerzo"] if g["id"] == "modulo:multiplicacion")
    assert [a["apodo"] for a in rojos["alumnos"]] == ["Ana", "Zoe"]

    # El refuerzo se asigna solo a esos alumnos: Beto no lo ve ni lo puede abrir o escanear.
    ids = [a["id"] for a in grupo["alumnos"]]
    ref = _tarea(cliente, aula, grupo["problemas"], titulo="Refuerzo", modulos=["multiplicacion"], alumno_ids=ids)
    url = f"/api/aulas/{aula['id']}/actividades"
    assert "Refuerzo" in [a["titulo"] for a in c["ana"].get(url).json()["actividades"]]
    assert "Refuerzo" not in [a["titulo"] for a in c["beto"].get(url).json()["actividades"]]
    assert c["beto"].get(f"{url}/{ref}").status_code == 404
    p = grupo["problemas"][0]
    assert c["beto"].post(f"/api/actividades/{ref}/problemas/p1/escaneo",
                          json={"a": p["a"], "op": p["op"], "b": p["b"], "c": "1"}).status_code == 404
    # El profe ve "entregaron 0 de 2" y para quién es.
    fila = next(a for a in cliente.get(url).json()["actividades"] if a["id"] == ref)
    assert fila["alumnos"] == 2 and [x["apodo"] for x in fila["para"]] == ["Ana", "Zoe"]
    # No cuenta como tarea de Beto en su avance.
    assert _alumno(_avance(cliente, aula), "Beto")["resumen"]["tareas"] == 1


def test_no_se_asigna_a_alumnos_de_otra_clase(cliente, nuevo_cliente):
    aula, c = _aula(cliente, nuevo_cliente, alumnos=("ana",))
    r = cliente.post(f"/api/aulas/{aula['id']}/actividades",
                     json={"titulo": "x", "problemas": MULT, "alumno_ids": [999999]})
    assert r.status_code == 422


def test_un_profesor_no_ve_el_avance_de_aulas_ajenas(cliente, nuevo_cliente):
    aula, c = _aula(cliente, nuevo_cliente, alumnos=("ana",))
    otro = nuevo_cliente()
    registrar(otro, "otra_profe", rol="profesor")
    assert otro.get(f"/api/aulas/{aula['id']}/avance").status_code == 404
    assert c["ana"].get(f"/api/aulas/{aula['id']}/avance").status_code == 403


@pytest.mark.parametrize("nivel,clave", [("Primaria • 5°", "P5"), ("Secundaria • 2°", "S2"), (None, None), ("raro", None)])
def test_clave_de_grado(nivel, clave):
    assert act.clave_grado(nivel) == clave
