# Torneos Damas

Gestor web local para organizar torneos femeninos de tenis por categorias fijas: **A**, **B**, **C** y **Promocional**.

La primera version esta pensada para una organizadora/admin: carga inscriptas o parejas, arma zonas, registra resultados, calcula tablas y genera una llave inicial de playoff.

## Funcionalidades

- Torneos guardados en el navegador con `localStorage`.
- Modalidad singles o dobles.
- Categorias independientes, sin mezclar jugadoras entre categorias.
- Carga de jugadoras/parejas con telefono opcional y seed.
- Generacion automatica de zonas.
- Fixture todos contra todos dentro de cada zona.
- Carga de resultados normales, WO y retiro.
- Tabla por zona con partidos jugados, ganados, perdidos, diferencia de sets y games.
- Generacion inicial de playoff segun clasificadas por zona.

## Reglas actuales

- El desempate se ordena por partidos ganados, diferencia de sets, diferencia de games y games a favor.
- El WO suma como victoria administrativa por `6-0 6-0`.
- Las zonas se distribuyen con formato serpentina, priorizando seeds cuando existen.
- El playoff se arma con las mejores de cada zona segun la cantidad configurada en "Clasifican".

Estas reglas son editables a medida que se defina el reglamento oficial.

## Como correr el proyecto

Requisitos:

- Node.js 18 o superior.

Comando:

```bash
npm run dev
```

En Windows PowerShell, si `npm` esta bloqueado por politicas de scripts, usar:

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
En la misma red Wi-Fi: http://192.168.1.37:5173
```

3. Abrir esa direccion desde el navegador del celular.

En esta computadora, la IP Wi-Fi detectada es `192.168.1.37`, por lo que la URL probable es:

```text
http://192.168.1.37:5173
```

Si no carga desde el celular, Windows Firewall puede estar bloqueando conexiones entrantes a Node.js. En ese caso hay que permitir Node.js en redes privadas.

## Estructura

```text
torneos-damas/
  assets/                 Logo e imagenes
  scripts/                Servidor local de desarrollo
  src/
    domain/               Reglas de torneo, zonas, playoff y tablas
    storage/              Persistencia local
    main.js               UI y eventos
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
