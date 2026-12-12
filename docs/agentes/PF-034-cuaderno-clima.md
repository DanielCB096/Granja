# PF-034 — Cuaderno de clima

- **Agente:** Agente 06
- **Fecha:** 2026-12-12
- **Estado final:** Hecha
- **Commit:** No creado; las reglas del proyecto reservan los commits al coordinador.
- **Carril:** 06

## Qué se hizo

El jugador puede consultar el clima y las unidades cosechadas en cada día completo desde el nuevo cuaderno de la barra superior. Tras seis días registrados aparece el pronóstico del día siguiente, y el historial junto con la cosecha del día en curso se conserva al guardar y cargar.

## Decisiones y por qué

- El pronóstico usa el ciclo de clima determinista ya existente; se descartó una segunda tirada aleatoria que podría no coincidir con el clima real.
- El rendimiento diario cuenta las unidades producidas por cosechas de parcelas, incluidas las recogidas por el compañero, en vez de contar acciones de cosechar.
- El ciclo se pausa mientras el cuaderno está abierto para que consultar la información no avance el crecimiento.

## Archivos tocados

- `juego/game.js` — registro diario, rendimiento actual, saneamiento de guardados y consulta del pronóstico.
- `juego/game.test.js` — pruebas de registro, acierto del pronóstico, persistencia y crecimiento.
- `juego/index.html` — botón y panel accesible del cuaderno.
- `juego/style.css` — presentación y estado oculto del panel.
- `juego/README.md` — instrucciones de uso.
- `PROPUESTAS_JUEGO.md` — cierre y verificación de PF-034.
- `docs/agentes/PF-034-cuaderno-clima.md` — este informe.
- `propuestas/agente-06.md` — propuesta para una ola futura.

## Pruebas

```text
node --check .\juego\game.js — aprobado
node --test --test-name-pattern=el cuaderno .\juego\game.test.js — 3/3 aprobadas
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 141/141 aprobadas
git diff --check — aprobado
```

## Cómo verificarlo a mano

1. Sirve el proyecto con `python -m http.server 8000` desde la raíz y abre `http://localhost:8000/juego/`.
2. Pulsa «Cuaderno del clima»: debe mostrar la cosecha actual, los días completos registrados y cuántos faltan para habilitar el pronóstico; cierra con «Cerrar» o `Escape`.
3. Completa seis días, abre el cuaderno y comprueba que muestra el pronóstico del día siguiente y el historial de clima y cosecha.
4. Guarda y carga la partida: el historial y el rendimiento del día deben conservarse.

## Pendientes y riesgos

No se hizo una comprobación visual en navegador; la lógica y la persistencia se verificaron con la suite automatizada.