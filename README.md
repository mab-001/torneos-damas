# Torneos Damas

Gestor web para organizar torneos femeninos de tenis por categorias fijas: **A**, **B**, **C** y **Promocional**.

La app esta pensada para una organizadora/admin: carga inscriptas o parejas, arma zonas, registra resultados, calcula tablas y genera una llave inicial de playoff.

## Stack

- React
- TypeScript
- Vite
- CSS con variables y layout responsive
- `localStorage` como persistencia temporal del MVP

## Funcionalidades

- Torneos guardados en el navegador con `localStorage`.
- Modalidad singles o dobles.
- Categorias independientes, sin mezclar jugadoras entre categorias.
- Carga y edicion de jugadoras/parejas con telefono opcional y seed.
- Busqueda de inscriptas y validacion de duplicados por categoria.
- Generacion automatica por cantidad de zonas y ajuste manual de su composicion.
- Edicion del nombre de cada zona.
- Fixture todos contra todos dentro de cada zona.
- Carga de resultados normales, WO y retiro con filtros por zona y estado.
- Tabla por zona con puntos, partidos jugados, ganados, perdidos, sets, games, WO y diferencias.
- Generacion de playoff segun clasificadas por zona, con previsualizacion y seeds.

## Reglas actuales

- El desempate se ordena por puntos, partidos ganados, diferencia de sets, diferencia de games y games a favor.
- La victoria suma 2 puntos, la derrota jugada suma 1 punto y la derrota por WO suma 0 puntos.
- El WO suma como victoria administrativa por `6-0 6-0`.
- Las zonas se distribuyen con formato serpentina, priorizando seeds cuando existen.
- El playoff se arma con las mejores de cada zona segun la cantidad configurada en "Clasifican".
- La llave de playoff ordena las clasificadas por ranking para cruces naturales: 1 vs ultima, 2 vs penultima, y asi sucesivamente.
- Si se cambia un resultado de playoff, las rondas posteriores afectadas se reinician para evitar ganadoras desactualizadas.

Estas reglas son editables a medida que se defina el reglamento oficial.

## Como correr el proyecto

Requisitos:

- Node.js 18 o superior.

Instalar dependencias:

```bash
npm install
```

En Windows PowerShell, si `npm` esta bloqueado por politicas de scripts, usar `npm.cmd`.

Levantar la app:

```bash
npm run dev
```

En Windows PowerShell:

```bash
npm.cmd run dev
```

Luego abrir:

```text
http://localhost:5173
```

## Ver desde el celular

Para probar la app en el celular, la computadora y el telefono tienen que estar conectados a la misma red Wi-Fi.

1. Iniciar el servidor en la computadora:

```bash
npm.cmd run dev
```

2. Buscar en la salida del servidor una linea como:

```text
Local:   http://localhost:5173/
Network: http://192.168.1.37:5173/
```

3. Abrir esa direccion desde el navegador del celular.

En esta computadora, la IP Wi-Fi detectada es `192.168.1.37`, por lo que la URL probable es:

```text
http://192.168.1.37:5173
```

Si no carga desde el celular, Windows Firewall puede estar bloqueando conexiones entrantes a Node.js. En ese caso hay que permitir Node.js en redes privadas.

## Publicar en GitHub Pages

La app usa Vite, por lo que GitHub Pages debe publicar el resultado de build, no los archivos fuente directamente.

En GitHub:

1. Ir a `Settings` -> `Pages`.
2. En `Build and deployment`, elegir `GitHub Actions`.
3. Hacer push a `main`.

El workflow `.github/workflows/deploy.yml` instala dependencias, ejecuta `npm run build` y publica `dist`.

URL esperada:

```text
https://mab-001.github.io/torneos-damas/
```

Si la pagina queda en blanco y al inspeccionar el HTML aparece `src/main.tsx`, GitHub Pages esta publicando la raiz del repo. En ese caso volver a `Settings` -> `Pages` y cambiar `Source` a `GitHub Actions`.

## Estructura

```text
torneos-damas/
  .github/workflows/      Deploy automatico a GitHub Pages
  assets/                 Logo e imagenes
  src/
    app/                  App principal y navegacion
    components/           Componentes reutilizables
    domain/               Reglas de torneo, zonas, playoff y tablas
    storage/              Persistencia local
    utils/                Helpers de formato
    views/                Vistas por seccion
    main.tsx              Entrada React
    styles.css            Estilos de la app
  index.html
  package.json
```

## Proximos pasos

- Vista publica solo lectura para compartir zonas y resultados.
- Exportar cuadro y tablas a PDF o imagen.
- Edicion manual de zonas.
- Horarios, canchas y orden de juego.
- Login/admin cuando haya mas de una organizadora.
- Publicacion en GitHub Pages o deploy web.
