"""Mundo 5: Las Grutas de los Números (5.º de primaria), en Hidalgo: de Pachuca a las Grutas de Tolantongo.

12 niveles (en el mapa, cada uno es una parada del Tuzobús: la terminal, la barranca, el río, las pozas, la gruta,
el túnel, la tirolesa…) con 3 ejercicios cada uno; cada ejercicio resuelto encuentra una tuza. Termina con un examen
general. Todo está en BORRADOR: falta la revisión pedagógica de la maestra o el maestro. Texto propio (no de la SEP).

Fase del método CPA de cada nivel (`fase_cpa`, en el frontend `faseCPA`):
- concreto  (niveles 1 a 4): letreros, postes, dinero y tiras que se pueden contar.
- pictórico (niveles 5 a 8): garrafones, repartos, tablas de proporción, cuadrículas de 100 y el plano.
- abstracto (niveles 9 a 12): medidas, fórmulas, figuras con nombre, gráficas y probabilidad.

Ajustado al programa de 5.º (Fase 5): naturales de 6 cifras, valor posicional y sucesiones; decimales hasta milésimos;
fracciones equivalentes y su forma decimal (1/2, 1/4, 3/4, 1/5, 1/8); sumas y restas de fracciones con distinto
denominador; decimales por un natural y divisiones con cociente decimal; valor faltante (valor unitario, doble, triple,
mitad); 50 %, 25 %, 20 % y 10 %; croquis y planos con cuadrícula; perímetro de polígonos y área de rectángulo,
triángulo y romboide; kilómetro, tonelada y conversiones; círculo, circunferencia, radio y diámetro; gráficas de
barras, moda, frecuencia y qué tan probable es un evento.
Adelantos de 6.º que pidió el equipo: ubicar puntos (x, y) en el primer cuadrante y la media (promedio).

Las respuestas con decimales, fracciones o porcentajes van como opción (el campo numérico solo lee enteros).
"""
from __future__ import annotations

from .contenido_canal import _conteo, _opcion

TEMA = "tolantongo"
LECCION_ID = "t5"

CONCRETO, PICTORICO, ABSTRACTO = "concreto", "pictórico", "abstracto"


# ---------- Pistas reutilizables (nunca dicen la respuesta) ----------

_P_LEER = ["Lo que va antes de la coma son los miles: léelo primero y di «mil».",
           "Después lee las centenas, decenas y unidades que quedan.",
           "345 mil… ¿y luego cuánto?"]
_P_VALOR = ["Busca la cifra en la tabla: ¿en qué columna está?",
            "Cada columna vale 10 veces más que la de su derecha.",
            "Escribe la cifra y pon un cero por cada lugar que tiene a su derecha."]
_P_SUCESION = ["Mira cuánto aumenta de un poste al siguiente.",
               "¿De cuánto en cuánto va: de 2 en 2, de 3 en 3…?",
               "Al último que conoces súmale ese salto."]
_P_MILESIMOS = ["Lo que va antes del punto son enteros.",
                "Con 3 cifras después del punto se habla de milésimos.",
                "Lee las cifras después del punto como un número y agrega «milésimos»."]
_P_ORDENAR_DEC = ["Escríbelos todos con 3 cifras después del punto: 0.500, 0.250…",
                  "Ahora compáralos como milésimos: ¿500, 250, 125 o 750?",
                  "De menor a mayor: el más chico va primero."]
_P_SUMA_PESOS = ["Acomoda el punto debajo del punto.",
                 "Suma primero los centavos; si pasan de 100, llevas 1 peso.",
                 "Después suma los pesos."]
_P_RESTA_PESOS = ["Acomoda el punto debajo del punto.",
                  "Resta primero los centavos; si no alcanza, pide 1 peso (son 100 centavos).",
                  "Después resta los pesos."]
_P_EQUIV = ["Las dos tiras miden lo mismo.",
            "Multiplica arriba y abajo de la fracción por el mismo número.",
            "¿Por cuánto multiplicas el 2 para llegar a 8?"]
_P_COMPARAR = ["Con distinto denominador no se pueden comparar a simple vista.",
               "Busca un denominador común: un número que esté en la tabla del 3 y en la del 5.",
               "Convierte las dos a quinceavos y compara los numeradores."]
_P_FR_DECIMAL = ["Una fracción también es una división: 1/4 es 1 ÷ 4.",
                 "Piensa en dinero: ¿cuánto es la cuarta parte de un peso?",
                 "Un peso son 100 centavos. Reparte 100 entre 4."]
_P_SUMA_FR = ["No se pueden sumar pedazos de distinto tamaño.",
              "Busca una fracción equivalente para que las dos tengan el mismo denominador.",
              "Ya con el mismo denominador, suma (o resta) solo los numeradores."]
_P_SUMA_ITERADA = ["Multiplicar es sumar grupos iguales.",
                   "Suma 2.5 + 2.5 primero: ¿cuánto dan dos garrafones?",
                   "Dos garrafones más otros dos: ¿cuánto es?"]
_P_DIV_DECIMAL = ["Primero reparte los pastes enteros.",
                  "¿Cuántos enteros le tocan a cada uno y cuántos sobran?",
                  "El que sobra se parte a la mitad: la mitad es 0.5."]
_P_INVERSAS = ["La división deshace lo que hizo la multiplicación.",
               "Si 8 grupos de 4 son 32, reparte 32 en grupos de 4.",
               "¿Cuántos grupos de 4 salen de 32?"]
_P_VALOR_UNITARIO = ["Primero busca cuánto pesa UN costal.",
                     "Si 3 costales pesan 15 kg, reparte 15 entre 3.",
                     "Ya que sabes lo de uno, multiplícalo por 5."]
_P_TABLA_PROP = ["Mira la tabla: cada litro cuesta lo mismo.",
                 "Si 1 litro cuesta $12, ¿cuánto cuestan 10 litros?",
                 "Multiplicar por 10 es agregar un cero."]
_P_DOBLE_MITAD = ["El doble es multiplicar por 2; el triple, por 3.",
                  "La mitad es repartir entre 2.",
                  "Haz las tres cuentas con 18 y busca la opción que las tenga todas."]
_P_PORCIENTO = ["Por ciento quiere decir «de cada 100».",
                "Pinta 25 de 100 cuadritos: ¿qué parte de la cuadrícula es?",
                "¿Cuántas veces cabe 25 en 100?"]
_P_PORCIENTO_DE = ["El 25 % es la cuarta parte.",
                   "Reparte el precio entre 4.",
                   "Ese pedazo es el descuento (no lo que pagas)."]
_P_DESCUENTO = ["El 10 % es la décima parte: reparte entre 10.",
                "Ese es el descuento.",
                "Lo que pagas es el precio menos el descuento."]
_P_PLANO = ["El primer número de (3, 2) dice cuánto avanzas a la derecha.",
            "El segundo número dice cuánto subes.",
            "Empieza en el 0, avanza 3 a la derecha y sube 2."]
_P_RUTA = ["Compara los primeros números: de 1 a 4, ¿cuánto avanzas a la derecha?",
           "Compara los segundos números: de 1 a 5, ¿cuánto subes?",
           "Primero a la derecha y luego hacia arriba."]
_P_CROQUIS = ["Busca la entrada en el croquis y pon tu dedo ahí.",
              "Norte es hacia arriba y este es hacia la derecha.",
              "Mueve tu dedo 2 cuadras arriba y luego 1 a la derecha."]
_P_PERIMETRO = ["El perímetro es todo el borde.",
                "Un pentágono tiene 5 lados: súmalos todos.",
                "Suma de dos en dos para no perderte."]
_P_AREA_RECT = ["El área es lo que cubre por dentro.",
                "En un rectángulo: base × altura.",
                "Multiplica 9 × 6."]
_P_AREA_TRI = ["Un triángulo es la mitad de un rectángulo con la misma base y altura.",
               "Primero calcula base × altura.",
               "Luego saca la mitad."]
_P_AREA_ROMBOIDE = ["Si cortas el triángulo de un lado y lo pegas del otro, el romboide se vuelve rectángulo.",
                    "Por eso su área es base × altura.",
                    "La altura es la línea punteada, no el lado inclinado."]
_P_METROS = ["Un metro tiene 100 centímetros.",
             "2 metros son 200 cm. ¿Y medio metro?",
             "Suma los dos pedazos."]
_P_LITROS = ["Un litro tiene 1,000 mililitros.",
             "Suma 1,000 tantas veces como litros haya.",
             "O multiplica los litros por 1,000."]
_P_KILOS = ["Un kilogramo tiene 1,000 gramos.",
            "Medio kilo son 500 gramos.",
            "Junta 1 kilo y medio kilo en gramos."]
_P_TONELADAS = ["Una tonelada tiene 1,000 kilogramos.",
                "Suma 1,000 tantas veces como toneladas haya.",
                "O multiplica las toneladas por 1,000."]
_P_CIRCUNFERENCIA = ["El círculo es toda la superficie: el agua de la poza.",
                     "La circunferencia es solo la línea del borde.",
                     "Si caminas por la orilla, ¿pisas el agua o el borde?"]
_P_DIAMETRO = ["El radio va del centro a la orilla.",
               "El diámetro cruza de orilla a orilla pasando por el centro.",
               "¿Esta línea toca las dos orillas?"]
_P_COMPAS = ["La abertura del compás es el radio.",
             "El diámetro mide lo de dos radios.",
             "Suma el radio dos veces."]
_P_MODA = ["La moda es el dato que más se repite.",
           "En una gráfica de barras, es la barra más alta.",
           "Lee el nombre que está debajo de esa barra."]
_P_PROBABLE = ["Un dado tiene las caras 1, 2, 3, 4, 5 y 6.",
               "Seguro: pasa siempre. Imposible: no puede pasar nunca.",
               "¿El 6 está en el dado? ¿Sale siempre?"]
_P_MEDIA = ["La media (el promedio) reparte todo en partes iguales.",
            "Primero suma todos los minutos.",
            "Luego reparte la suma entre cuántas pozas son."]
_P_FRECUENCIA = ["La frecuencia es cuántas veces salió un resultado.",
                 "Busca todos los dados que muestran 3 puntos.",
                 "Táchalos con tu dedo mientras los cuentas."]


# ---------- Visuales que se repiten ----------

def _tiras(*tr):
    """tr: (numerador, denominador, etiqueta)"""
    return {"tipo": "tiras", "tiras": [{"num": n, "den": d, "etiqueta": e} for n, d, e in tr]}


_SIGNOS = ["<", ">", "="]
# Plano del parque (primer cuadrante): cada lugar con su punto (x, y).
_PLANO_PARQUE = {"tipo": "plano", "tamano": 5, "puntos": [
    {"x": 3, "y": 2, "etiqueta": "Gruta"}, {"x": 2, "y": 3, "etiqueta": "Puente"}, {"x": 4, "y": 1, "etiqueta": "Pozas"}]}
_BARRAS_ACTIVIDAD = {"tipo": "barras", "titulo": "Actividad favorita de los visitantes", "barras": [
    {"etiqueta": "Pozas", "valor": 12, "color": "#1fb5a8"}, {"etiqueta": "Gruta", "valor": 7, "color": "#7a5c45"},
    {"etiqueta": "Tirolesa", "valor": 9, "color": "#ff8a3d"}, {"etiqueta": "Túnel", "valor": 5, "color": "#5b7fb5"}]}


NIVELES = [
    # ---------------- Concreto ----------------
    ("Números de 6 cifras y sucesiones", "La Terminal del Tuzobús", CONCRETO, [
        _opcion("t5-n01-1", "El letrero de la terminal", "El letrero de la terminal dice cuántos viajes hizo el Tuzobús este mes: 345,890. ¿Cómo se lee?",
                ["Trescientos cuarenta y cinco mil ochocientos noventa", "Treinta y cuatro mil quinientos ochenta y nueve",
                 "Trescientos cuarenta y cinco mil ochenta y nueve"],
                "Trescientos cuarenta y cinco mil ochocientos noventa",
                {"tipo": "letrero", "numero": 345890, "texto": "viajes este mes"}, _P_LEER, "¿Cuántos miles hay antes de la coma?"),
        _opcion("t5-n01-2", "¿Cuánto vale el 7?", "En la terminal se vendieron 472,315 boletos este año. En ese número, ¿cuánto vale el 7?",
                ["70,000", "7,000", "700,000"], "70,000",
                {"tipo": "cifras", "numero": 472315, "resaltar": 1}, _P_VALOR, "¿En qué columna está el 7? ¿Cuántas cifras tiene a su derecha?"),
        _conteo("t5-n01-3", "Los postes de la carretera", "Los postes de la carretera a Tolantongo van numerados así: 2, 5, 8, __, 14. ¿Qué número falta?", 11,
                {"tipo": "postes", "numeros": [2, 5, 8, None, 14]}, _P_SUCESION, "¿Cuánto aumenta de un poste a otro?"),
    ]),
    ("Decimales hasta milésimos", "Las Gotas de la Barranca", CONCRETO, [
        _opcion("t5-n02-1", "La gota con lupa", "Con una lupa, Mix midió una gota que cayó de la barranca: 2.345 cm. ¿Cómo se lee?",
                ["Dos enteros, trescientos cuarenta y cinco milésimos", "Dos enteros, trescientos cuarenta y cinco centésimos",
                 "Doscientos treinta y cuatro enteros, cinco décimos"],
                "Dos enteros, trescientos cuarenta y cinco milésimos",
                {"tipo": "letrero", "numero": "2.345 cm", "texto": "una gota de agua"}, _P_MILESIMOS, "¿Cuántas cifras hay después del punto?"),
        _opcion("t5-n02-2", "Las cuatro pozas", "Cuatro pozas chiquitas tienen estas profundidades, en metros: 0.5, 0.25, 0.125 y 0.75. ¿Cómo quedan de menor a mayor?",
                ["0.125 < 0.25 < 0.5 < 0.75", "0.5 < 0.25 < 0.125 < 0.75", "0.25 < 0.5 < 0.75 < 0.125"], "0.125 < 0.25 < 0.5 < 0.75",
                {"tipo": "postes", "numeros": ["0.5", "0.25", "0.125", "0.75"]}, _P_ORDENAR_DEC, "Escribe 0.5 como 0.500. ¿Cuál tiene menos milésimos?"),
        _opcion("t5-n02-3", "En la taquilla", "En la taquilla, la entrada a las grutas cuesta $15.80 y un elote $7.45. ¿Cuánto pagas por los dos?",
                ["$23.25", "$22.25", "$23.15"], "$23.25",
                {"tipo": "tabla", "titulo": "Precios de la taquilla", "columnas": ["Producto", "Precio"], "filas": [["Entrada", "$15.80"], ["Elote", "$7.45"]]},
                _P_SUMA_PESOS, "80 centavos más 45 centavos, ¿pasan de 100?"),
    ]),
    ("Fracciones equivalentes y su forma decimal", "Las Pozas Gemelas", CONCRETO, [
        _opcion("t5-n03-1", "Pozas gemelas", "Dos pozas son del mismo tamaño. Una está llena hasta 1/2. La otra está partida en 8 partes iguales. ¿Qué fracción hay que llenar para que sean gemelas?",
                ["4/8", "2/8", "1/8"], "4/8",
                _tiras((1, 2, "1/2"), (0, 8, "octavos")), _P_EQUIV, "¿Cuántos octavos tapan la mitad de la tira?"),
        _opcion("t5-n03-2", "¿Quién nadó más?", "Mix nadó 2/3 de la poza grande y su amigo nadó 3/5 de otra igual. ¿Qué signo va en 2/3 __ 3/5?", _SIGNOS, ">",
                _tiras((2, 3, "2/3"), (3, 5, "3/5")), _P_COMPARAR, "Escribe las dos fracciones en quinceavos."),
        _opcion("t5-n03-3", "La báscula del puesto", "En el puesto de dulces pesan 1/4 de kilo de cocadas. La báscula marca con decimales. ¿Qué número es igual a 1/4?",
                ["0.25", "0.4", "1.4"], "0.25",
                _tiras((1, 4, "1/4")), _P_FR_DECIMAL, "¿Cuánto es la cuarta parte de un peso, en centavos?"),
    ]),
    ("Sumar y restar fracciones con distinto denominador", "El Río de Agua Tibia", CONCRETO, [
        _opcion("t5-n04-1", "Nadar en el río", "Mix nadó 1/2 del río en la mañana y 1/3 en la tarde. ¿Qué fracción nadó en total?",
                ["5/6", "2/5", "2/6"], "5/6",
                _tiras((1, 2, "1/2"), (1, 3, "1/3")), _P_SUMA_FR, "Convierte las dos a sextos: 1/2 son 3/6 y 1/3 son…"),
        _opcion("t5-n04-2", "La cubeta", "Una cubeta tenía 3/4 de agua tibia y se usó 1/2 para regar las plantas. ¿Cuánto queda?",
                ["1/4", "2/2", "1/2"], "1/4",
                _tiras((3, 4, "3/4"), (1, 2, "1/2")), _P_SUMA_FR, "1/2 son 2/4. ¿Cuánto es 3/4 menos 2/4?"),
        _opcion("t5-n04-3", "El sendero a la gruta", "Mix caminó 1/3 del sendero a la gruta y luego 1/6 más. ¿Qué fracción del sendero recorrió?",
                ["1/2", "2/9", "1/9"], "1/2",
                _tiras((1, 3, "1/3"), (1, 6, "1/6")), _P_SUMA_FR, "1/3 son 2/6. Súmale 1/6 y simplifica."),
    ]),
    # ---------------- Pictórico ----------------
    ("Decimales por un natural y división con decimales", "Los Garrafones del Río", PICTORICO, [
        _conteo("t5-n05-1", "Cuatro garrafones", "Cada garrafón tiene 2.5 litros de agua. ¿Cuántos litros hay en 4 garrafones (2.5 × 4)?", 10,
                {"tipo": "secciones", "grupos": 4, "cada": 2.5, "etiqueta": "litros"}, _P_SUMA_ITERADA, "Suma 2.5 cuatro veces, de dos en dos."),
        _opcion("t5-n05-2", "Pastes para dos", "Mix reparte 7 pastes entre 2 amigos por partes iguales (se pueden partir). ¿Cuántos le tocan a cada uno?",
                ["3.5", "3", "4.5"], "3.5",
                {"tipo": "reparto", "total": 7, "entre": 2}, _P_DIV_DECIMAL, "¿Qué haces con el paste que sobra?"),
        _opcion("t5-n05-3", "Operaciones inversas", "En el Tuzobús hay 8 filas de 4 asientos: 8 × 4 = 32. ¿Qué división lo comprueba?",
                ["32 ÷ 4 = 8", "32 ÷ 8 = 32", "4 ÷ 32 = 8"], "32 ÷ 4 = 8",
                {"tipo": "secciones", "grupos": 8, "cada": 4, "etiqueta": "asientos"}, _P_INVERSAS, "Empieza la división con el total de asientos."),
    ]),
    ("Proporcionalidad: valor faltante", "La Receta de los Pastes", PICTORICO, [
        _conteo("t5-n06-1", "Costales de harina", "Para hacer pastes, 3 costales de harina iguales pesan 15 kg. ¿Cuántos kilos pesan 5 costales?", 25,
                {"tipo": "tabla", "titulo": "Costales de harina", "columnas": ["Costales", "Kilos"], "filas": [["1", "?"], ["3", "15"], ["5", "?"]]},
                _P_VALOR_UNITARIO, "¿Cuánto pesa un costal?"),
        _conteo("t5-n06-2", "Agua de jamaica", "El puesto vende agua de jamaica. Completa la tabla: ¿cuánto cuestan 10 litros?", 120,
                {"tipo": "tabla", "titulo": "Agua de jamaica", "columnas": ["Litros", "Precio"], "filas": [["1", "$12"], ["3", "$36"], ["5", "$60"], ["10", "?"]]},
                _P_TABLA_PROP, "Si 1 litro cuesta $12, multiplica por 10.", moneda=True),
        _opcion("t5-n06-3", "Doble, triple y mitad", "Una receta rinde 18 pastes. ¿Cuántos pastes son el doble, el triple y la mitad de la receta?",
                ["36, 54 y 9", "36, 54 y 6", "20, 21 y 9"], "36, 54 y 9",
                {"tipo": "secciones", "grupos": 1, "cada": 18, "etiqueta": "pastes"}, _P_DOBLE_MITAD, "Revisa las tres: 18 × 2, 18 × 3 y 18 ÷ 2."),
    ]),
    ("Porcentajes: 50 %, 25 %, 20 % y 10 %", "La Tienda de Recuerdos", PICTORICO, [
        _opcion("t5-n07-1", "El letrero de descuento", "En la tienda de recuerdos dice «25 % de descuento». ¿Qué fracción es el 25 %?",
                ["1/4", "1/25", "1/2"], "1/4",
                {"tipo": "porcentaje", "valor": 25}, _P_PORCIENTO, "¿Cuántas veces cabe 25 en 100?"),
        _conteo("t5-n07-2", "El sombrero", "Un sombrero cuesta $80 y tiene 25 % de descuento. ¿De cuánto es el descuento?", 20,
                {"tipo": "letrero", "numero": "$80", "texto": "25 % de descuento"}, _P_PORCIENTO_DE, "El 25 % es la cuarta parte. Reparte $80 entre 4.", moneda=True),
        _conteo("t5-n07-3", "La toalla", "Una toalla cuesta $200 y tiene 10 % de descuento. ¿Cuánto pagas por ella?", 180,
                {"tipo": "letrero", "numero": "$200", "texto": "10 % de descuento"}, _P_DESCUENTO, "Primero saca el 10 % y luego réstalo al precio.", moneda=True),
    ]),
    ("Ubicación en planos y croquis", "El Plano del Parque", PICTORICO, [
        _opcion("t5-n08-1", "El punto (3, 2)", "En el plano del parque, ¿qué lugar está en el punto (3, 2)?", ["La gruta", "El puente", "Las pozas"], "La gruta",
                _PLANO_PARQUE, _P_PLANO, "Avanza 3 a la derecha y sube 2."),
        _opcion("t5-n08-2", "La ruta", "Mix está en el punto (1, 1) y quiere llegar a la tirolesa en (4, 5). ¿Cómo se mueve?",
                ["3 a la derecha y 4 hacia arriba", "4 a la derecha y 5 hacia arriba", "4 a la derecha y 3 hacia arriba"], "3 a la derecha y 4 hacia arriba",
                {"tipo": "plano", "tamano": 5, "puntos": [{"x": 1, "y": 1, "etiqueta": "Mix"}, {"x": 4, "y": 5, "etiqueta": "Tirolesa"}]},
                _P_RUTA, "¿Cuánto hay de 1 a 4? ¿Y de 1 a 5?"),
        _opcion("t5-n08-3", "El croquis", "En el croquis, Mix sale de la entrada, camina 2 cuadras al norte y luego 1 cuadra al este. ¿A dónde llega?",
                ["Al túnel", "A la cascada", "A la gruta"], "Al túnel",
                {"tipo": "plano", "tamano": 4, "croquis": True, "puntos": [
                    {"x": 1, "y": 1, "etiqueta": "Entrada", "lado": "izq"}, {"x": 2, "y": 3, "etiqueta": "Túnel"},
                    {"x": 1, "y": 3, "etiqueta": "Cascada", "lado": "izq"}, {"x": 3, "y": 1, "etiqueta": "Gruta"}]},
                _P_CROQUIS, "Norte es hacia arriba y este es hacia la derecha."),
    ]),
    # ---------------- Abstracto ----------------
    ("Perímetro y área de polígonos", "Las Palapas de las Pozas", ABSTRACTO, [
        _conteo("t5-n09-1", "La orilla de la poza", "Una poza tiene forma de pentágono con lados de 6 m, 5 m, 7 m, 4 m y 8 m. ¿Cuántos metros mide su perímetro?", 30,
                None, _P_PERIMETRO, "Suma los 5 lados, sin saltarte ninguno."),
        _conteo("t5-n09-2", "El piso de la palapa", "El piso de una palapa es un rectángulo de 9 m de base y 6 m de altura. ¿Cuál es su área, en metros cuadrados?", 54,
                {"tipo": "figura_area", "forma": "rectangulo", "base": 9, "altura": 6, "unidad": "m"}, _P_AREA_RECT, "Base × altura."),
        _conteo("t5-n09-3", "La lona de sombra", "Una lona de sombra tiene forma de triángulo, con 8 m de base y 5 m de altura. ¿Cuál es su área, en metros cuadrados?", 20,
                {"tipo": "figura_area", "forma": "triangulo", "base": 8, "altura": 5, "unidad": "m"}, _P_AREA_TRI, "Base × altura, y luego la mitad."),
    ]),
    ("Longitud, capacidad y masa", "Las Medidas de la Barranca", ABSTRACTO, [
        _conteo("t5-n10-1", "La cuerda del puente", "Una cuerda del puente colgante mide 2.5 m. ¿Cuántos centímetros son?", 250,
                {"tipo": "equivalencia", "texto": "1 m = 100 cm"}, _P_METROS, "¿Cuántos centímetros son 2 m? ¿Y medio metro?"),
        _conteo("t5-n10-2", "El garrafón", "Mix llenó un garrafón con 3 litros de agua del río. ¿Cuántos mililitros son?", 3000,
                {"tipo": "equivalencia", "texto": "1 L = 1,000 mL"}, _P_LITROS, "¿Cuántos mililitros tiene un litro?"),
        _conteo("t5-n10-3", "Las naranjas", "Una bolsa de naranjas del mercado pesa 1.5 kg. ¿Cuántos gramos son?", 1500,
                {"tipo": "equivalencia", "texto": "1 kg = 1,000 g"}, _P_KILOS, "1 kilo son 1,000 gramos. ¿Y medio kilo?"),
    ]),
    ("Círculo y circunferencia", "La Poza Redonda", ABSTRACTO, [
        _opcion("t5-n11-1", "La orilla", "Mix camina por toda la orilla de una poza redonda. Esa orilla, ¿es el círculo o la circunferencia?",
                ["La circunferencia", "El círculo", "El radio"], "La circunferencia",
                {"tipo": "circulo", "marca": "borde"}, _P_CIRCUNFERENCIA, "¿Caminas por el agua o por la línea del borde?"),
        _opcion("t5-n11-2", "La línea roja", "En el dibujo de la poza, la línea roja cruza de orilla a orilla pasando por el centro. ¿Cómo se llama?",
                ["El diámetro", "El radio", "La circunferencia"], "El diámetro",
                {"tipo": "circulo", "marca": "diametro"}, _P_DIAMETRO, "¿Toca una orilla o las dos?"),
        _conteo("t5-n11-3", "El compás", "Para dibujar una poza en su cuaderno, Mix abre el compás 3 cm. ¿Cuántos centímetros mide el diámetro del círculo que traza?", 6,
                {"tipo": "circulo", "marca": "radio", "texto": "3 cm"}, _P_COMPAS, "La abertura del compás es el radio."),
    ]),
    ("Gráficas, probabilidad y promedio", "La Gran Gráfica de las Grutas", ABSTRACTO, [
        _opcion("t5-n12-1", "La moda", "La gráfica muestra la actividad favorita de los visitantes. ¿Cuál es la moda?",
                ["Pozas", "Gruta", "Tirolesa", "Túnel"], "Pozas",
                _BARRAS_ACTIVIDAD, _P_MODA, "¿Cuál es la barra más alta?"),
        _opcion("t5-n12-2", "El dado", "Mix lanza un dado normal. Que salga un 6, ¿es seguro, imposible o probable?",
                ["Probable", "Seguro", "Imposible"], "Probable",
                {"tipo": "dados", "caras": [1, 2, 3, 4, 5, 6]}, _P_PROBABLE, "¿El 6 está en el dado? ¿Sale siempre que lo lanzas?"),
        _conteo("t5-n12-3", "El promedio", "Mix estuvo en 4 pozas: 3, 5, 4 y 8 minutos en cada una. ¿Cuál es el promedio de minutos?", 5,
                None, _P_MEDIA, "Suma los minutos y reparte entre 4."),
    ]),
]

LECCION = {
    "id": LECCION_ID,
    "nombre": "Las Grutas de los Números",
    "concepto": "Números de 6 cifras, decimales, fracciones, proporcionalidad, porcentajes, geometría, medida y datos (5.º)",
    "sticker": "postal",  # sticker de premio: postal de las pozas de Tolantongo con una tuza
    "entrada": "¡Súbete al Tuzobús! Vamos de Pachuca a las Grutas de Tolantongo, en Hidalgo.",
    "tema": TEMA,
}


# Premio del examen: 2 trajes típicos de Yucatán, porque el siguiente viaje es a la zona maya
# (uno con guayabera y sombrero de jipi, otro con hipil bordado; ninguno se nombra por género).
PREMIO_TRAJES = ["maya-guayabera", "maya-hipil"]


def ejercicios() -> list[dict]:
    """Los 36 ejercicios en orden, con su nivel (1 a 12), tema, título y fase CPA."""
    salida = []
    for n, (tema, titulo, fase, lista) in enumerate(NIVELES, start=1):
        assert len(lista) == 3, f"El nivel {n} debe tener 3 ejercicios"
        for e in lista:
            salida.append({**e, "nivel": n, "nivel_tema": tema, "nivel_titulo": titulo, "fase_cpa": fase})
    return salida


# ---------- Examen general (al final de los 12 niveles) ----------

EXAMEN = [
    _opcion("t5-ex-01", "Las decenas de millar", "En el número 608,214, ¿qué cifra está en el lugar de las decenas de millar?", ["0", "6", "2"], "0",
            {"tipo": "cifras", "numero": 608214}, _P_VALOR, "Cuenta los lugares desde la derecha: unidades, decenas, centenas, unidades de millar…"),
    _opcion("t5-ex-02", "El cambio", "Mix pagó con $100.00 una toalla de $37.60. ¿Cuánto le dieron de cambio?", ["$62.40", "$63.40", "$72.60"], "$62.40",
            {"tipo": "letrero", "numero": "$37.60", "texto": "toalla de Tolantongo"}, _P_RESTA_PESOS, "Para restar 60 centavos a 0 centavos, pide 1 peso."),
    _opcion("t5-ex-03", "Tres cuartos", "¿Qué número decimal es igual a 3/4?", ["0.75", "0.34", "3.4"], "0.75",
            _tiras((3, 4, "3/4")), _P_FR_DECIMAL, "Si 1/4 de peso son 25 centavos, ¿cuánto son 3/4?"),
    _opcion("t5-ex-04", "Dos nados", "Mix nadó 1/4 de la poza y luego 2/3. ¿Qué fracción nadó en total?", ["11/12", "3/7", "3/12"], "11/12",
            _tiras((1, 4, "1/4"), (2, 3, "2/3")), _P_SUMA_FR, "Convierte las dos a doceavos."),
    _opcion("t5-ex-05", "Los pastes", "Un paste pesa 0.2 kg. ¿Cuánto pesan 6 pastes?", ["1.2 kg", "12 kg", "0.12 kg"], "1.2 kg",
            {"tipo": "secciones", "grupos": 6, "cada": 0.2, "etiqueta": "kg"}, _P_SUMA_ITERADA, "Dos pastes pesan 0.4 kg. ¿Y seis?"),
    _conteo("t5-ex-06", "Los boletos", "Si 4 boletos del Tuzobús cuestan $40, ¿cuánto cuestan 7 boletos?", 70,
            {"tipo": "tabla", "titulo": "Boletos del Tuzobús", "columnas": ["Boletos", "Precio"], "filas": [["4", "$40"], ["7", "?"]]},
            ["Primero busca cuánto cuesta UN boleto.", "Reparte $40 entre 4.", "Ya que sabes lo de uno, multiplícalo por 7."],
            "¿Cuánto cuesta un boleto?", moneda=True),
    _opcion("t5-ex-07", "El 20 %", "¿Qué fracción es el 20 %?", ["1/5", "1/20", "1/2"], "1/5",
            {"tipo": "porcentaje", "valor": 20}, _P_PORCIENTO, "¿Cuántas veces cabe 20 en 100?"),
    _opcion("t5-ex-08", "La cascada", "En el plano del parque, ¿en qué punto está la cascada?", ["(2, 4)", "(4, 2)", "(2, 2)"], "(2, 4)",
            {"tipo": "plano", "tamano": 5, "puntos": [{"x": 2, "y": 4, "etiqueta": "Cascada"}]},
            _P_PLANO, "Primero cuenta cuánto avanzas a la derecha y luego cuánto subes."),
    _conteo("t5-ex-09", "El romboide", "El techo de un puesto tiene forma de romboide, con 7 m de base y 4 m de altura. ¿Cuál es su área, en metros cuadrados?", 28,
            {"tipo": "figura_area", "forma": "romboide", "base": 7, "altura": 4, "unidad": "m"}, _P_AREA_ROMBOIDE, "Base × altura (la altura es la punteada)."),
    _conteo("t5-ex-10", "Las piedras", "Un camión lleva 2 toneladas de piedra para el camino. ¿Cuántos kilogramos son?", 2000,
            {"tipo": "equivalencia", "texto": "1 t = 1,000 kg"}, _P_TONELADAS, "¿Cuántos kilos tiene una tonelada?"),
    _conteo("t5-ex-11", "El radio", "Una poza redonda mide 10 m de diámetro. ¿Cuántos metros mide su radio?", 5,
            {"tipo": "circulo", "marca": "diametro", "texto": "10 m"}, _P_DIAMETRO, "El radio es la mitad del diámetro."),
    _conteo("t5-ex-12", "La tabla del dado", "Mix lanzó un dado 10 veces. Estos fueron los resultados. ¿Cuántas veces salió el 3?", 4,
            {"tipo": "dados", "caras": [4, 3, 6, 3, 1, 3, 5, 2, 3, 6]}, _P_FRECUENCIA, "Cuenta solo los dados con 3 puntos."),
]


def examen() -> list[dict]:
    """Las 12 preguntas del examen con el nivel (tema) y la fase CPA al que pertenece cada una."""
    return [{**p, "nivel": n, "nivel_tema": NIVELES[n - 1][0], "fase_cpa": NIVELES[n - 1][2]} for n, p in enumerate(EXAMEN, start=1)]
