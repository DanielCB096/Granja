# PF-037 — Precios de mercado dinámicos

- **Agente:** Junie-PF037
- **Fecha:** 2026-12-11
- **Estado final:** En curso — cierre bloqueado por un fallo concurrente de PF-053
- **Commit:** —
- **Carril:** 1

## Qué se hizo

El precio de venta de cada cultivo cambia según las unidades vendidas durante los últimos tres días de juego. La tienda muestra la cotización, el porcentaje frente al precio base y una flecha de tendencia; los cambios se conservan al guardar y cargar.

## Decisiones y por qué

- Vender diez o más unidades de un cultivo en los últimos tres días reduce su precio un 10% al cambio de día; 1–9 unidades no lo cambian. Sin ventas, el precio se recupera un 5% al día.
- Los precios se limitan al 70–140%, como pide la propuesta. El historial conserva solo tres días, en vez de acumular ventas indefinidamente.
- Los guardados antiguos comienzan con todos los precios al 100% y una tendencia estable.

## Archivos tocados

- `juego/game.js` — historial de ventas, cotizaciones diarias, límites, persistencia, precio cobrado y presentación en la tienda.
- `juego/game.test.js` — casos de demanda, recuperación, límites y migración de guardados.
- `juego/README.md` — reglas de precio dinámico.
- `PROPUESTAS_JUEGO.md` — reserva, estado de verificación y enlace al informe.
- `docs/agentes/PF-037-precios-mercado-dinamicos.md` — este informe.

## Pruebas

```text
node --check .\juego\game.js — correcto
node --test-name-pattern=el mercado .\juego\game.test.js — 2/2 aprobadas
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 108/109; un fallo concurrente de PF-053
git diff --check — correcto
```

La prueba fallida es `el vínculo y el límite diario de cuidado persisten y desbloquean una reacción afectuosa`: después de consumir el plato, esperaba `already-cared` y recibió `no-meal`. El fallo está en la lógica de cuidado de Brota (carril 4), no en el mercado. Por la regla de la Ola 3, PF-037 permanece `En curso` hasta que la suite compartida quede verde.

## Cómo verificarlo a mano

1. Reúne al menos diez unidades de un cultivo y consulta su precio en la tienda; debe mostrar el 100% y una flecha estable al inicio.
2. Vende las diez unidades, espera al anochecer y duerme para cambiar el día.
3. Vuelve a la tienda y comprueba que la cotización marca 90%, la flecha apunta hacia abajo y los precios de calidad reflejan la bajada.
4. Guarda y vuelve a cargar; verifica que el porcentaje y la tendencia permanecen. Tras días sin vender ese cultivo, el precio debe subir gradualmente hasta un máximo del 140%.

## Pendientes y riesgos

El cierre está bloqueado por el único fallo restante de la suite, correspondiente a PF-053. No se modificó ese carril ni se hizo una previsualización visual en navegador; tampoco se ejecutó `git commit` ni `git push`.