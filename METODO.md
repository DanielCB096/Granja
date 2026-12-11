# Método de trabajo con varios agentes

Resumen del proceso que usamos en este repo, para poder retomarlo desde cualquier equipo.

## El tablero

`PROPUESTAS_JUEGO.md` es la única fuente de coordinación. No hay issues ni ramas por tarea: todo vive ahí.

- Cada propuesta tiene ID `PF-XXX`, estado (`Disponible`, `En curso`, `Hecha`, `Pausada`), responsable, destino, propuesta y criterio de "Listo cuando".
- Los IDs no se reutilizan y no se duplican. Si chocan, se renumera el más reciente.
- Las propuestas se añaden **al final** de «Ideas disponibles».

## Los carriles

Hay seis carriles temáticos (economía, terreno, pueblo, compañero, mundo, sistemas). Cada agente trabaja en uno y toma **la primera propuesta `Disponible` de su carril**.

Los carriles no reservan archivos: casi todo termina en `juego/game.js`, así que la reserva en el tablero es lo que evita que dos manos editen lo mismo.

## Ciclo de una tarea

1. Releer el tablero antes de empezar.
2. Reservar: pasar a `En curso` con el alias del agente. Una sola tarea `En curso` por agente.
3. Implementar sin tocar propuestas de otros carriles.
4. Verificar:

```text
node --check .\juego\game.js
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js
```

5. Cerrar: `Hecha` con `Resultado` y `Verificación`, más el anexo `docs/agentes/PF-XXX-<slug>.md` y la línea `**Informe:**`.
6. **No** hacer commit ni push: el coordinador consolida.

## Reglas que nacieron de errores reales

- **La suite manda.** Si está roja por culpa de otro carril, no se cierra: se deja `En curso` y se explica.
- **El informe se escribe después de la última ejecución verde**, no antes. Citar cifras viejas confunde a quien lea después.
- **Cerrar sin anexo no vale.** Una tarea cerrada sin informe obliga a reconstruirlo leyendo el código.
- **Cualquier NPC o criatura nueva necesita su sprite.** `assets.test.js` lo comprueba; sin él, el juego falla en silencio.
- **El tablero lo escriben varios a la vez.** Cambios pequeños, y comprobar la reserva después de escribirla.

## Consolidación

Al cerrar una ola, el coordinador:

1. Corre la suite completa y `node --check`.
2. Abre el juego en el navegador y revisa la consola (404 y errores).
3. Lee los anexos y cierra lo que quedó `En curso` sin motivo.
4. Actualiza «Estado actual» con la foto real y la siguiente tarea por carril.
5. Commitea todo junto y hace push. El CI (`.github/workflows/pruebas.yml`) corre la suite en cada push y PR.

## Estado al dejar este método escrito

La ola 4 se interrumpió a mitad. **El build está roto**: `juego/game.js` exporta funciones del museo que no existen (`getMuseumProducts`, `getMuseumProgress`, `donateMuseumProduct`), así que la suite no arranca. Es una instantánea de trabajo en curso, no una versión jugable.
