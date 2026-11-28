"""Al terminar el examen diagnóstico, el alumno empieza en el mundo que le toca según su resultado."""
import pytest

from app import diagnostico


def _registrar(c, usuario, grado=None):
    datos = {"usuario": usuario, "apodo": usuario.capitalize(), "password": "selva123", "rol": "alumno"}
    if grado:
        datos["grado"] = grado
    assert c.post("/api/auth/registro", json=datos).status_code == 201


def _responder(c, grado, aciertos):
    """Contesta bien las primeras `aciertos` preguntas y "no sé" el resto."""
    preguntas = diagnostico.POR_GRADO.get(grado, diagnostico.PREGUNTAS)
    respuestas = {p["id"]: (p["respuestas"][0] if i < aciertos else None) for i, p in enumerate(preguntas)}
    r = c.post("/api/diagnostico", json={"respuestas": respuestas})
    assert r.status_code == 200, r.text
    return r.json()


def _abiertos(c):
    mapa = c.get("/api/juego/estado").json()["mapa"]
    return [lid for lid, info in mapa.items() if info["abierta"]]


@pytest.mark.parametrize(("grado", "aciertos", "mundo"), [
    ("P1", 8, "x1"), ("P1", 0, "x1"),
    ("P2", 8, "c2"), ("P2", 4, "x1"),
    ("P3", 7, "f3"), ("P3", 5, "c2"), ("P3", 1, "x1"),
    ("P4", 6, "n4"), ("P4", 3, "f3"), ("P4", 2, "c2"),
    ("P5", 8, "t5"), ("P5", 4, "n4"), ("P5", 0, "f3"),
    ("P6", 8, "t5"), ("P6", 0, "n4"), ("S2", 0, "t5"),
    (None, 8, "n4"), (None, 4, "f3"), (None, 0, "c2"),
])
def test_tabla_de_inicio(grado, aciertos, mundo):
    assert diagnostico.mundo_inicial(grado, aciertos, 8) == mundo


def test_todos_los_mundos_de_la_tabla_existen():
    for opciones in diagnostico.INICIO.values():
        assert set(opciones) <= set(diagnostico.MUNDOS_POR_GRADO)
    assert set(diagnostico.INICIO) - {None} == set(diagnostico.GRADOS)


def test_sin_diagnostico_solo_el_primer_mundo_esta_abierto(cliente):
    _registrar(cliente, "nube", "P4")
    assert _abiertos(cliente) == ["x1"]


def test_si_domina_empieza_en_el_mundo_de_su_grado_y_puede_repasar_los_anteriores(cliente):
    _registrar(cliente, "nube", "P4")
    r = _responder(cliente, "P4", 8)
    assert r["ubicacion"]["leccion_id"] == "n4"
    assert r["ubicacion"]["nivel"] == "domina"
    assert r["ubicacion"]["nombre"] and r["ubicacion"]["numero"] == 4
    assert set(_abiertos(cliente)) == {"x1", "c2", "f3", "n4"}
    estado = cliente.get("/api/juego/estado").json()
    assert estado["leccion_inicial"] == "n4"
    assert estado["lecciones_terminadas"] == []  # no le regala mundos terminados ni logros
    assert estado["mapa"]["n4"]["cofre"] == "bloqueado"


def test_si_le_falta_empieza_en_el_mundo_de_lo_que_le_falta(cliente):
    _registrar(cliente, "nube", "P4")
    assert _responder(cliente, "P4", 4)["ubicacion"]["leccion_id"] == "f3"
    assert set(_abiertos(cliente)) == {"x1", "c2", "f3"}


def test_repetir_el_diagnostico_nunca_cierra_mundos(cliente):
    _registrar(cliente, "nube", "P4")
    _responder(cliente, "P4", 8)
    r = _responder(cliente, "P4", 0)
    assert r["ubicacion"]["leccion_id"] == "n4"  # se le muestra donde de verdad queda
    assert "sigues aquí" in r["ubicacion"]["motivo"]
    assert cliente.get("/api/juego/estado").json()["leccion_inicial"] == "n4"  # pero no se le cierra nada
    assert set(_abiertos(cliente)) == {"x1", "c2", "f3", "n4"}


def test_cuenta_sin_grado_usa_el_examen_general(cliente):
    _registrar(cliente, "nube")
    assert _responder(cliente, None, 8)["ubicacion"]["leccion_id"] == "n4"


# ---------------- Trajes del mundo de inicio ----------------

from app import contenido_cdmx, contenido_fes  # noqa: E402
from app.contenido import TRAJES_SUBCULTURAS  # noqa: E402


def _trajes(c):
    return c.get("/api/juego/estado").json()["mascota"]["trajes"]


def test_en_el_nevado_recibe_su_traje_y_el_de_trajinero_pero_no_los_de_mundos_saltados(cliente):
    _registrar(cliente, "nube", "P4")
    r = _responder(cliente, "P4", 8)
    assert [t["id"] for t in r["ubicacion"]["trajes"]] == ["nevado-gorro", "nevado-orejeras"]
    trajes = _trajes(cliente)
    assert {"trajinero", "trajinera", "nevado-gorro", "nevado-orejeras"} <= set(trajes)
    assert not {"fes-gorra", "fes-cabello"} & set(trajes)  # la FES se gana jugando el Centro
    assert not set(TRAJES_SUBCULTURAS) & set(trajes)  # las subculturas, jugando el Canal


def test_en_la_fes_recibe_los_de_la_fes(cliente):
    _registrar(cliente, "nube", "P4")
    assert [t["id"] for t in _responder(cliente, "P4", 4)["ubicacion"]["trajes"]] == contenido_cdmx.PREMIO_TRAJES


def test_en_el_centro_recibe_dos_de_subculturas(cliente):
    _registrar(cliente, "nube", "P3")
    trajes = [t["id"] for t in _responder(cliente, "P3", 4)["ubicacion"]["trajes"]]
    assert len(trajes) == 2 and set(trajes) <= set(TRAJES_SUBCULTURAS)


def test_en_el_canal_no_recibe_trajes_extra(cliente):
    _registrar(cliente, "nube", "P1")
    assert _responder(cliente, "P1", 8)["ubicacion"]["trajes"] == []
    assert sorted(_trajes(cliente)) == ["trajinera", "trajinero"]


def test_repetir_el_diagnostico_no_regala_mas_trajes(cliente):
    _registrar(cliente, "nube", "P3")
    _responder(cliente, "P3", 4)  # Centro: 2 de subculturas
    antes = _trajes(cliente)
    assert _responder(cliente, "P3", 4)["ubicacion"]["trajes"] == []
    assert _trajes(cliente) == antes


def test_jugar_un_mundo_saltado_cuyo_premio_ya_tiene_lo_cuenta_como_superado(cliente):
    from tests.test_api import _examen, _niveles

    _registrar(cliente, "nube", "P4")
    _responder(cliente, "P4", 8)  # Nevado: ya tiene los trajes del frío, que son el premio de la FES
    _niveles(cliente, contenido_fes)
    premio = _examen(cliente, contenido_fes)
    assert premio == contenido_fes.PREMIO_TRAJES  # se le muestran igual
    estado = cliente.get("/api/juego/estado").json()
    assert "f3" in estado["lecciones_terminadas"]
    assert estado["mascota"]["trajes"].count("nevado-gorro") == 1


@pytest.mark.parametrize(("grado", "aciertos", "frase"), [
    ("P4", 8, "mundo de tu grado"), ("P1", 0, "mundo de tu grado"), ("P1", 8, "mundo de tu grado"),
    ("P4", 4, "lo que te falta"), ("P4", 0, "con calma"),
    ("S2", 8, "preparando los mundos de tu grado"), ("P6", 8, "preparando"), ("P5", 8, "mundo de tu grado"),
])
def test_el_motivo_dice_la_verdad(grado, aciertos, frase):
    nivel = diagnostico.nivel_resultado(aciertos, 8)
    texto = diagnostico.motivo(grado, diagnostico.mundo_inicial(grado, aciertos, 8), nivel)
    assert frase in texto
    if grado == "P1":
        assert "mundos de antes" not in texto  # el Canal no tiene mundos antes


def test_en_las_grutas_recibe_los_trajes_de_tolantongo(cliente):
    _registrar(cliente, "nube", "P5")
    r = _responder(cliente, "P5", 8)
    assert r["ubicacion"]["leccion_id"] == "t5" and r["ubicacion"]["numero"] == 5
    assert [t["id"] for t in r["ubicacion"]["trajes"]] == ["tolantongo-short", "tolantongo-completo"]
    assert set(_abiertos(cliente)) == {"x1", "c2", "f3", "n4", "t5"}
