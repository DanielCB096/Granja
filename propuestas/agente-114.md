# PF-141 — Sombras proyectadas

La escena usa una elipse de sombra rasterizada en filas de píxeles para mantener bordes nítidos y coordenadas estables. Las entidades comparten la paleta existente; los edificios aplican el desplazamiento `(6, 4)`. La prueba de filas simétricas y deterministas protege esta base para futuros props y construcciones.