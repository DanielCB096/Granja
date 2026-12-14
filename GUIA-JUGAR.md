# Guía para jugar

**Abre:** <http://127.0.0.1:8000/juego/>

El servidor ya está corriendo desde la carpeta del proyecto. Si lo cierras, vuelve a levantarlo con:

```powershell
cd C:\Users\anxoD\Downloads\poke-farm-original
python -m http.server 8000 --bind 127.0.0.1
```

El progreso se guarda solo en tu navegador, en tres ranuras. «Partidas» permite crear, cargar y borrar.

---

## Controles

| Tecla | Qué hace |
|---|---|
| `WASD` / flechas | moverte |
| `E` / espacio | interactuar: hablar, plantar, regar, cosechar, dormir, viajar |
| `Q` | semillas y planificador de siembra |
| `M` | mapa con señales |
| `G` | regalar al vecino cercano |
| `P` | colocar decoración |
| `O` | armario de atuendos |
| `N` | poner nombre a una maceta |
| `K` | controles, velocidad y volumen |
| `1`–`4` | semillas rápidas |

---

## Ruta de la primera sesión

### 1. Despierta y saluda
Sales en la granja. El granjero está al lado: háblale con `E`. Te regala **3 semillas de lechuga** y te explica lo básico.

### 2. Compra y planta
Ve a la tienda (arriba a la derecha). Compra 2–3 semillas baratas. Vuelve y **planta** con `E` en las parcelas marrones.

### 3. Riega todos los días
Con la regadera, `E` sobre cada parcela plantada. Las plantas solo crecen regadas.

### 4. Duerme para avanzar
Entra en tu casa y usa la cama con `E`. Cada día es una jornada; las plantas crecen con las horas.

### 5. Primera cosecha y primera venta
Cuando la parcela muestre el cultivo maduro, `E` para cosechar. Vende en la tienda. Fíjate en el **precio** y en la **calidad** (normal, buena, excepcional): la calidad multiplica lo que te pagan.

### 6. Encargos
El tablón junto al huerto da encargos diarios. Entregar desde la mochila paga más que vender suelto.

### 7. Guarda lo que sobre
El **cofre** junto a la casa separa el almacén de la mochila. Úsalo antes de dormir.

### 8. Amplía
En la tienda hay dos **bancales** (monedas + materiales). Cada uno añade 4 parcelas. Es la primera inversión que se nota.

### 9. Habla con todo el pueblo
Cada vecino sube amistad una vez al día. A los 3 puntos desbloquea una conversación especial, y con los regalos (`G`) sube más rápido.

Ruta de mapas: los carteles de los caminos te llevan entre granja, Villa Semilla, Prado del Río, Bosque y Mirador.

---

## Lo que se desbloquea después

### Invernadero (comunitario)
Habla con la **granjera del Prado**, el **alcalde** y la **herrera**: cada uno aporta una vez. Con los tres aportes se abre el invernadero, con 4 parcelas que crecen todo el año (Fresa invernal y Uva cristalina).

### Herrería
En Villa Semilla, mejora herramientas:
- **Pico**: 2 cobres, +2 usos diarios.
- **Azada**: 1 cobre, más alcance al plantar.
- **Regadera**: 1 cobre + 1 hierro, riega 3×3.

### Minería
En las vetas del Prado, `E` para extraer cobre o hierro. El pico empieza con **3 usos al día** y las vetas reaparecen en 2–3 días. Los minerales no se venden: se usan en mejoras y en el monumento.

### Agua y caminos
- **Aspersor**: 2 barro + 1 cobre. Riega 4 parcelas al amanecer.
- **Losetas de piedra**: 1 cobre + 1 hierro. Caminar sobre ellas va un 35 % más rápido y evitan el barro tras la lluvia.

### Animales y producción
- **Colmenas**: 70 monedas + 1 baya + 2 hierbas. Miel cada 3 días; las abejas aceleran los cultivos cercanos.
- **Gallinero y establo**: acaricia y da una ración diaria a cada animal.
- **Estanque**: 80 monedas; suelta peces y recoge crías cada 3 días.
- **Vivero**: 80 monedas + 2 barro + 2 hierbas; reproduce árboles frutales.

### Brota
Es tu compañero y evoluciona. En «Tarea diaria» puede regar una parcela al amanecer; al evolucionar a Brotón, también recoger una cosecha. Cocina una ensalada o una sopa y compártela con él una vez al día para subir el vínculo.

---

## El calendario

- **Ciclo de 28 días**: primavera, verano, otoño e invierno, 7 días cada estación.
- **Cada cultivo crece solo en su temporada.** Fuera de época queda en reposo. El invernadero es la excepción.
- **Llueve cada tercer día** y riega sola las parcelas en temporada.
- **Arcoíris**: 30 % tras un día de lluvia, entre 06:00 y 10:00. Solo entonces aparece el pez arcoíris.

### Fechas que apuntar
| Día | Qué pasa |
|---|---|
| 5, 12, 19, 26 | Teatro ambulante en la plaza |
| 7, 14, 21, 28 | Feria: concurso de cosecha y merienda |
| Cada 7 días | Visitante especial que paga 50 % más |

---

## Colecciones (el largo plazo)

Todas se abren desde la mochila o la barra superior:

- **Álbum de criaturas** — las evoluciones de Brota.
- **Guía de aves** — gorrión (granja, mañana soleada), martín pescador (Prado, mañana lluviosa), búho (bosque, noche). Cajas-nido y comedero atraen más.
- **Guía de mariposas** — cuatro especies, según estación, hora y flor melífera cercana.
- **Guía de peces** — especies, horarios, zonas y precios.
- **Herbario** — flores, bayas, hierbas, setas y hojas por estación.
- **Álbum de postales** — escenas al visitar cada rincón.
- **Álbum de paseos** — lugares visitados y cuándo.
- **Logros** y **almanaque** de cultivos y cumpleaños.

---

## Trucos que no se ven

1. **La calidad se gana con constancia**: riego seguido, sin hierbas al lado, y buen clima.
2. **No repitas el mismo cultivo tres veces** en la misma parcela: el suelo se cansa (−25 %). Alterna verdura y fruta para +10 %.
3. **Hierbas**: aparecen al amanecer y restan 18 h a los cultivos vecinos. Arrancarlas con `E` a veces da semilla gratis.
4. **Encargos y feria** pagan mejor que la tienda; la reputación (5/15/30 ventas) añade hasta un 15 %.
5. **Vender diez unidades del mismo cultivo** baja su precio un 10 %; se recupera un 5 % por día sin venderlo. No vacíes el inventario de golpe.
6. **Pesca**: es un minijuego. `E` tensa, `Q` afloja. `Escape` cancela sin gastar el día.
7. **Luciérnagas**: en el Prado, 20:00–23:00, noches despejadas. Hasta 3 iluminan tu jardín si las llevas a un farol.
8. **Constelaciones**: telescopio del Mirador, 19:00, 20:00 y 21:00, una por franja.

---

## Si te atascas

- La barra superior dice siempre día, hora, clima, estación y monedas.
- El texto bajo el mapa indica qué puedes hacer con `E` en ese momento.
- Si el juego no carga, comprueba que el servidor sigue vivo en el puerto 8000.
