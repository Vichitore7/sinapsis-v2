from concurrent.futures import ThreadPoolExecutor
from .conftest import registrar
from app.contenido_canal import ejercicios

def ganar_estrellas(cliente):
    e = ejercicios()[0]
    r = cliente.post(f"/api/ejercicios/{e['id']}/intentos", json={"respuesta": e["respuesta"]})
    assert r.status_code == 200 and r.json()["correcto"], r.text
    return r


def test_habitacion_autenticacion_y_aislamiento(cliente, nuevo_cliente):
    assert cliente.get('/api/habitacion').status_code == 401
    registrar(cliente)
    d = cliente.get('/api/habitacion').json()
    assert len(d['catalogo']['stickers']) == 68 and len(d['catalogo']['habitaciones']) == 6
    assert d['fondo'] == 'acuario' and d['fondos'] == ['acuario']
    assert set(d['inventario']) == {'cama', 'tapete', 'alga'}
    assert len(d['objetos']) == 3 and d['revision'] == 0
    assert cliente.get('/api/habitacion').headers['cache-control'] == 'no-store'
    otro = nuevo_cliente(); registrar(otro, 'otro')
    assert cliente.put('/api/habitacion', json={'revision':0,'objetos':[]}).json()['revision'] == 1
    assert len(otro.get('/api/habitacion').json()['objetos']) == 3
    profe = nuevo_cliente(); registrar(profe, 'profe', rol='profesor')
    assert profe.get('/api/habitacion').status_code == 403


def test_guardado_y_validacion(cliente):
    registrar(cliente)
    cliente.get('/api/habitacion')
    o = {'stickerId':'cama','x':480,'y':470}
    for objetos in [[{**o,'x':0}], [{**o,'stickerId':'tesoro'}], [o,o], [{**o,'x':480.2}], [{**o,'capa':9}]]:
        assert cliente.put('/api/habitacion', json={'revision':0,'objetos':objetos}).status_code == 422
    r=cliente.put('/api/habitacion', json={'revision':0,'objetos':[o]})
    assert r.status_code == 200, r.text
    assert cliente.get('/api/habitacion').json()['objetos']==[o]
    assert cliente.put('/api/habitacion', json={'revision':0,'objetos':[]}).status_code==409


def test_compra_con_estrellas_reales(cliente):
    registrar(cliente)
    assert cliente.post('/api/habitacion/compras',json={'stickerId':'concha'}).status_code==409
    assert cliente.post('/api/habitacion/compras',json={'stickerId':'tesoro'}).status_code==409
    assert cliente.post('/api/habitacion/compras',json={'stickerId':'falso'}).status_code==404
    r=ganar_estrellas(cliente)
    assert r.status_code == 200
    assert cliente.get('/api/juego/estado').json()['estrellas']==9
    r=cliente.post('/api/habitacion/compras',json={'stickerId':'concha'})
    assert r.status_code==200,r.text
    assert r.json()['estado']['estrellas']==5 and 'concha' in r.json()['inventario']
    assert r.json()['estado']['xp']==8
    assert cliente.post('/api/habitacion/compras',json={'stickerId':'concha'}).json()['estado']['estrellas']==5
    assert cliente.post('/api/habitacion/compras',json={'stickerId':'mesa'}).status_code==409
    assert cliente.get('/api/juego/estado').json()['estrellas']==5


def test_compras_concurrentes(cliente, nuevo_cliente):
    registrar(cliente)
    ganar_estrellas(cliente)
    cliente.get('/api/habitacion')
    a,b=nuevo_cliente(),nuevo_cliente()
    a.cookies.update(cliente.cookies); b.cookies.update(cliente.cookies)
    def compra(args):
        c,s=args;return c.post('/api/habitacion/compras',json={'stickerId':s}).status_code
    with ThreadPoolExecutor(2) as ex:
        assert sorted(ex.map(compra,[(a,'mesa'),(b,'lampara')]))==[200,409]
    assert cliente.get('/api/juego/estado').json()['estrellas'] in (1,2)


def test_minijuego_eliminado(cliente):
    registrar(cliente)
    assert cliente.post('/api/habitacion/burbujas').status_code==404
    assert cliente.post('/api/habitacion/burbujas/golpe',json={}).status_code==404


def test_capas_y_pared(cliente):
    registrar(cliente)
    ganar_estrellas(cliente)
    assert cliente.post('/api/habitacion/compras',json={'stickerId':'cuadro'}).status_code==200
    a={'stickerId':'cama','x':480,'y':470}
    b={'stickerId':'alga','x':500,'y':490}
    c={'stickerId':'cuadro','x':260,'y':208}
    assert cliente.put('/api/habitacion',json={'revision':0,'objetos':[a,b,{**c,'y':600}]}).status_code==422
    assert cliente.put('/api/habitacion',json={'revision':0,'objetos':[b,c,a]}).status_code==200
    assert cliente.get('/api/habitacion').json()['objetos']==[b,c,a]


def test_habitacion_conserva_trajes_y_desbloqueo_de_mundos(cliente):
    from .test_api import _niveles, _examen
    from app import contenido_canal as canal
    registrar(cliente)
    inicial = cliente.get('/api/habitacion').json()
    assert set(inicial['estado']['mascota']['trajes']) >= {'trajinero', 'trajinera'}
    assert cliente.put('/api/mascota/traje', json={'traje':'trajinero'}).status_code == 200
    assert cliente.get('/api/habitacion').json()['estado']['mascota']['traje'] == 'trajinero'
    _niveles(cliente, canal)
    premio = _examen(cliente, canal)
    estado = cliente.put('/api/mascota/traje', json={'traje':premio[0]}).json()
    assert estado['mapa']['c2']['abierta'] is True
    compra = cliente.post('/api/habitacion/compras', json={'stickerId':'concha'}).json()
    assert compra['estado']['mascota']['traje'] == premio[0]
    assert compra['estado']['mapa']['c2']['abierta'] is True
    assert 'concha' in compra['inventario']
    guardado = cliente.put('/api/habitacion', json={'revision':0,'objetos':inicial['objetos']}).json()
    assert guardado['estado']['mascota']['traje'] == premio[0]
    assert guardado['estado']['mapa']['c2']['abierta'] is True


def test_tienda_trajineras_reales(cliente, nuevo_cliente):
    from app.db import get_db
    from app.main import app
    from app.modelos import EstadoJuego
    registrar(cliente)
    inicial = cliente.get('/api/habitacion').json()
    assert len(inicial['trajineras']) == 12
    assert all(t['total'] == 3 and not t['superada'] for t in inicial['trajineras'])
    uid = cliente.get('/api/auth/yo').json()['usuario']['id']
    # Simular saldo y XP elevados sin modificar el progreso real de retos.
    gen = app.dependency_overrides[get_db]()
    db = next(gen)
    try:
        est = db.get(EstadoJuego, uid)
        est.estrellas = 100
        est.xp = 1000
        db.commit()
    finally:
        gen.close()
    def comprar(id):
        return cliente.post('/api/habitacion/compras', json={'stickerId':id})
    r = comprar('anemona')
    assert r.status_code == 409 and 'trajinera 3' in r.json()['error']
    assert cliente.get('/api/juego/estado').json()['estrellas'] == 100
    retos = ejercicios()
    for e in retos[:8]:
        assert cliente.post(f"/api/ejercicios/{e['id']}/intentos",json={'respuesta':e['respuesta']}).json()['correcto']
    parcial = cliente.get('/api/habitacion').json()
    assert parcial['trajineras'][2]['resueltos'] == 2 and not parcial['trajineras'][2]['superada']
    assert comprar('anemona').status_code == 409
    e = retos[8]
    assert cliente.post(f"/api/ejercicios/{e['id']}/intentos",json={'respuesta':e['respuesta']}).json()['correcto']
    antes = cliente.get('/api/habitacion').json()
    assert antes['trajineras'][2]['superada'] and not antes['trajineras'][5]['superada']
    r = comprar('anemona')
    assert r.status_code == 200, r.text
    assert r.json()['estado']['estrellas'] == antes['estado']['estrellas'] - 10
    assert r.json()['estado']['xp'] == antes['estado']['xp']
    assert comprar('anemona').json()['estado']['estrellas'] == r.json()['estado']['estrellas']
    assert comprar('sillon').status_code == 409
    otro = nuevo_cliente(); registrar(otro, 'otro_mapa')
    assert not otro.get('/api/habitacion').json()['trajineras'][2]['superada']


def test_tienda_conserva_inventario_previo(cliente):
    from app.db import get_db
    from app.main import app
    from app.modelos import StickerAdquirido
    registrar(cliente)
    d = cliente.get('/api/habitacion').json()
    uid = cliente.get('/api/auth/yo').json()['usuario']['id']
    gen = app.dependency_overrides[get_db]()
    db = next(gen)
    try:
        db.add(StickerAdquirido(alumno_id=uid,sticker_id='tesoro',precio=25))
        db.commit()
    finally:
        gen.close()
    r = cliente.post('/api/habitacion/compras',json={'stickerId':'tesoro'})
    assert r.status_code == 200 and r.json()['estado']['estrellas'] == 0
    assert not r.json()['trajineras'][11]['superada']
    assert 'tesoro' in r.json()['inventario']
    objetos = d['objetos'] + [{'stickerId':'tesoro','x':480,'y':470}]
    assert cliente.put('/api/habitacion',json={'revision':0,'objetos':objetos}).status_code==200


def _dar_estrellas(cliente, n):
    from app.db import get_db
    from app.main import app
    from app.modelos import EstadoJuego
    uid = cliente.get('/api/auth/yo').json()['usuario']['id']
    gen = app.dependency_overrides[get_db]()
    db = next(gen)
    try:
        db.get(EstadoJuego, uid).estrellas = n
        db.commit()
    finally:
        gen.close()


def test_catalogo_de_habitaciones_coherente():
    import json
    from pathlib import Path
    from app.rutas.habitacion import CATALOGO, HABITACIONES, CAMAS
    raiz = Path(__file__).resolve().parents[2] / 'frontend' / 'public' / 'habitacion'
    assert json.loads((raiz / 'catalogo.json').read_text(encoding='utf-8')) == CATALOGO
    assert len({s['id'] for s in CATALOGO['stickers']}) == len(CATALOGO['stickers'])
    for s in CATALOGO['stickers']:
        assert len(s['id']) <= 30 and s['habitacion'] in HABITACIONES
        assert (raiz / s['imagen']).is_file() and (raiz / 'noche' / s['imagen']).is_file(), s['id']
        if s['habitacion'] != 'acuario':
            assert s['precio'] > 0  # los de precio 0 se regalan al crear la cuenta
    for h in HABITACIONES.values():
        assert (raiz / h['imagen']).is_file() and (raiz / 'noche' / h['imagen']).is_file()
        assert sum(1 for s in CATALOGO['stickers'] if s['habitacion'] == h['id']) >= 10
        for amp in CATALOGO['ampliaciones']:
            ruta = h['imagen'].replace('.svg', f"{amp['sufijo']}.svg")
            assert (raiz / ruta).is_file() and (raiz / 'noche' / ruta).is_file(), ruta
            assert f'viewBox="0 0 {amp["escenario"]["ancho"]} {amp["escenario"]["alto"]}"' in (raiz / ruta).read_text(encoding='utf-8')
    assert CAMAS == {'cama'} | {f'{h}-cama' for h in HABITACIONES if h != 'acuario'}


def test_comprar_y_cambiar_habitacion(cliente):
    registrar(cliente)
    d = cliente.get('/api/habitacion').json()
    def guardar(rev, fondo, objetos=None):
        return cliente.put('/api/habitacion', json={'revision': rev, 'objetos': d['objetos'] if objetos is None else objetos, 'fondo': fondo})
    assert guardar(0, 'bosque').status_code == 422  # todavía no la tiene
    assert guardar(0, 'castillo').status_code == 422
    assert cliente.post('/api/habitacion/fondos/compras', json={'fondoId': 'castillo'}).status_code == 404
    r = cliente.post('/api/habitacion/fondos/compras', json={'fondoId': 'bosque'})
    assert r.status_code == 409 and 'estrellas' in r.json()['error']
    _dar_estrellas(cliente, 100)
    r = cliente.post('/api/habitacion/fondos/compras', json={'fondoId': 'bosque'})
    assert r.status_code == 200, r.text
    assert r.json()['fondos'] == ['acuario', 'bosque'] and r.json()['fondo'] == 'acuario'
    assert r.json()['estado']['estrellas'] == 85
    # reintento: no cobra dos veces
    assert cliente.post('/api/habitacion/fondos/compras', json={'fondoId': 'bosque'}).json()['estado']['estrellas'] == 85
    # las habitaciones con trajinera piden superarla
    r = cliente.post('/api/habitacion/fondos/compras', json={'fondoId': 'desierto'})
    assert r.status_code == 409 and 'trajinera 3' in r.json()['error']
    r = guardar(0, 'bosque')
    assert r.status_code == 200 and r.json()['fondo'] == 'bosque' and r.json()['revision'] == 1
    assert cliente.get('/api/habitacion').json()['fondo'] == 'bosque'
    # sin fondo en el guardado se queda la habitación actual
    r = cliente.put('/api/habitacion', json={'revision': 1, 'objetos': d['objetos']})
    assert r.status_code == 200 and r.json()['fondo'] == 'bosque'


def test_stickers_nuevos_y_cama_de_otra_habitacion(cliente):
    registrar(cliente)
    d = cliente.get('/api/habitacion').json()
    _dar_estrellas(cliente, 100)
    r = cliente.post('/api/habitacion/compras', json={'stickerId': 'bosque-cama'})
    assert r.status_code == 200 and 'bosque-cama' in r.json()['inventario']
    assert cliente.post('/api/habitacion/compras', json={'stickerId': 'nevado-chimenea'}).status_code == 409  # trajinera 12
    sin_cama = [o for o in d['objetos'] if o['stickerId'] != 'cama']
    r = cliente.put('/api/habitacion', json={'revision': 0, 'objetos': sin_cama + [{'stickerId': 'bosque-cama', 'x': 300, 'y': 450}]})
    assert r.status_code == 200, r.text
    # la cama del bosque también sirve para dormir
    r = cliente.post('/api/mascota/cuidar', json={'accion': 'descansar'})
    assert r.status_code == 200, r.text
    assert r.json()['mascota']['dormido'] is True


def test_ampliar_cuarto(cliente):
    from app.rutas.habitacion import AMPLIACIONES, dentro
    registrar(cliente)
    d = cliente.get('/api/habitacion').json()
    assert d['ampliacion'] == 0 and len(d['catalogo']['ampliaciones']) == 3
    comprar = lambda n: cliente.post('/api/habitacion/ampliaciones/compras', json={'nivel': n})
    assert comprar(2).status_code == 409  # hay que ir en orden
    assert comprar(3).status_code == 422
    r = comprar(1)
    assert r.status_code == 409 and 'estrellas' in r.json()['error']
    _dar_estrellas(cliente, 100)
    r = comprar(1)
    assert r.status_code == 200, r.text
    m = r.json()
    assert m['ampliacion'] == 1 and m['estado']['estrellas'] == 70 and m['revision'] == 1
    # lo que estaba puesto se recorre con la esquina del fondo y sigue en su superficie
    dx = AMPLIACIONES[1]['escenario']['suelo'][1][0] - AMPLIACIONES[0]['escenario']['suelo'][1][0]
    assert [(o['x'] - dx, o['y']) for o in m['objetos']] == [(o['x'], o['y']) for o in d['objetos']]
    esc = AMPLIACIONES[1]['escenario']
    assert all(dentro(o['x'], o['y'], esc['suelo']) for o in m['objetos'])
    assert comprar(1).json()['estado']['estrellas'] == 70  # reintento sin cobrar
    # en el cuarto mediano se puede poner algo más allá de la orilla del cuarto normal
    lejos = {'stickerId': 'cama', 'x': 1000, 'y': 525}
    assert cliente.put('/api/habitacion', json={'revision': 1, 'objetos': [lejos]}).status_code == 200
    # el grande pide la trajinera 6
    r = comprar(2)
    assert r.status_code == 409 and 'trajinera 6' in r.json()['error']


def test_cuarto_normal_rechaza_fuera_de_su_piso(cliente):
    registrar(cliente)
    cliente.get('/api/habitacion')
    assert cliente.put('/api/habitacion', json={'revision': 0, 'objetos': [{'stickerId': 'cama', 'x': 1000, 'y': 525}]}).status_code == 422
