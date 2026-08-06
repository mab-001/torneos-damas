# Changelog

Todas las versiones importantes del proyecto se documentan en este archivo.

## [0.3.0] - 2026-08-06

- Previsualizacion de clasificadas antes de generar playoff.
- Aviso cuando todavia quedan partidos de zona pendientes.
- Llave de playoff mas clara, con seeds y datos de clasificacion.
- Orden de siembra corregido para cruces naturales, por ejemplo 1 vs 4 y 2 vs 3.
- Limpieza automatica de rondas posteriores cuando se cambia un resultado previo.
- Resumen de campeona y finalista cuando se completa la final.

## [0.2.9] - 2026-08-06

- Tabla de posiciones mas completa por zona.
- Puntos, sets, games, WO y diferencias visibles en el ranking.
- Clasificadas resaltadas segun la cantidad configurada por zona.
- Resumen de resultados cargados y pendientes.
- Criterio de desempate documentado en pantalla y README.

## [0.2.8] - 2026-08-06

- Filtros de partidos por zona y estado.
- Resumen de partidos cargados y pendientes.
- Validacion para no guardar partidos jugados, WO o retiro sin ganadora.
- Limpieza automatica de resultado y ganadora cuando un partido vuelve a pendiente.
- Mejoras visuales del formulario de carga de partidos.

## [0.2.7] - 2026-08-05

- Alineacion del contador de inscriptas en el encabezado de cada zona.

## [0.2.6] - 2026-08-05

- Ajuste responsive del encabezado de zona para evitar inputs demasiado altos en mobile.

## [0.2.5] - 2026-08-05

- La configuracion de zonas ahora usa cantidad de zonas, no tamano de zona.
- Se permite crear hasta una zona por inscripta dentro de la categoria.
- Se corrige la confusion que generaba ver solo "Zona 1" cuando habia 4 inscriptas y tamano 4.

## [0.2.4] - 2026-08-05

- Gestion visual de zonas con resumen de zonas, inscriptas y partidos.
- Edicion del nombre de cada zona.
- Movimiento manual de inscriptas entre zonas.
- Regeneracion de partidos al modificar la composicion de zonas.
- Avisos antes de reiniciar zonas, partidos o playoff cuando ya hay datos generados.

## [0.2.3] - 2026-08-05

- Las categorias solo aparecen en secciones que trabajan por categoria.
- La seccion Torneo queda enfocada en datos generales del torneo.

## [0.2.2] - 2026-08-05

- Buscador en la vista de inscriptas.
- Edicion de jugadoras o parejas ya cargadas.
- Validacion para evitar inscriptas duplicadas dentro de la categoria.
- Lista de inscriptas mas compacta con acciones por icono.
- Reinicio automatico de zonas, partidos y playoff cuando cambia la nomina.

## [0.2.1] - 2026-08-05

- Mejora visual de la navegacion lateral con iconos por seccion.
- Boton hamburguesa mobile mas limpio.
- Documentacion del caso GitHub Pages en blanco cuando se publica la raiz del repo en vez del build.

## [0.2.0] - 2026-08-05

- Migracion de la app a React, TypeScript y Vite.
- Separacion de UI en componentes y vistas por seccion.
- Navegacion por secciones con menu mobile.
- Workflow de GitHub Actions para publicar el build de Vite en GitHub Pages.
- Lockfile de npm para instalaciones reproducibles.

## [0.1.0] - 2026-08-05

- Primera version funcional del gestor.
- Categorias fijas: Damas A, Damas B, Damas C y Promocional.
- Modalidad singles o dobles.
- Carga de jugadoras o parejas por categoria.
- Generacion automatica de zonas.
- Fixture todos contra todos dentro de cada zona.
- Carga de resultados normales, WO y retiro.
- Tablas automaticas por zona.
- Primera version de playoff.
- Servidor local compatible con pruebas desde celular en la misma red.
