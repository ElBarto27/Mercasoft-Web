# Mercasoft Web

Aplicacion web creada con React, TypeScript y Vite.

## Requisitos

- Node.js instalado.
- npm instalado.

Puedes comprobar que esten disponibles con:

```powershell
node --version
npm --version
```

## Ejecutar en modo desarrollo

Abre PowerShell o una terminal en la carpeta del proyecto y ejecuta:

```powershell
npm install
npm dev
```

Vite mostrara una direccion local en la terminal, normalmente `http://localhost:5173`. Abrela en el navegador para ver la pagina. Mientras el servidor este activo, los cambios en el codigo se reflejaran automaticamente. Para detenerlo, presiona `Ctrl+C` en la terminal.

## Ver la pagina desde otro dispositivo de la misma red

Inicia el servidor escuchando en la red local:

```powershell
npm dev -- --host 0.0.0.0
```

Busca la direccion IP local de tu computadora y abre `http://IP-DE-TU-COMPUTADORA:5173` desde el otro dispositivo. Ambos deben estar conectados a la misma red; es posible que el firewall de Windows solicite permiso. Esta direccion no es publica y no se puede usar desde fuera de tu red.

## Crear y previsualizar la version de produccion

Genera los archivos optimizados y luego previsualizalos localmente:

```powershell
npm build
npm preview
```

La compilacion se guarda en la carpeta `dist`. El comando `pnpm preview` muestra en la terminal una URL local para revisar esa compilacion; no publica el sitio en Internet.

## Publicar y compartir una URL publica

Para que otras personas puedan acceder desde Internet, publica el contenido de `dist` en un servicio de alojamiento web estatico, como Netlify o Vercel. Si conectas el proyecto a un repositorio Git, usa estos valores de compilacion:

- Comando de instalacion: `npm install`
- Comando de compilacion: `npm run build`
- Carpeta de salida: `dist`

Una vez publicado, el servicio proporcionara una URL publica que puedes compartir. La URL `localhost` solo funciona en tu propia computadora.
