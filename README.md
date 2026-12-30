# Gabrielómetro

Los récords del gimnasio del grupo: marcas, clasificaciones, logros, duelos y contador de combos.

- **Web:** https://oneirostg.github.io/gabrielometro/
- Para instalarla en el móvil: ábrela en Safari (iPhone) o Chrome (Android) y elige *Añadir a pantalla de inicio*.

## Cómo está hecha

- `index.html`: toda la app (pantalla de carga, ejercicios, clasificación, logros, combos…).
- `fb.js`: la conexión con Firebase (base de datos e inicio de sesión), ya preparada para el navegador. Su código legible está en `fuente/fb.src.js`.
- `sw.js` y `manifest.webmanifest`: lo que la convierte en aplicación instalable y le deja abrirse sin conexión.

Los datos (marcas, perfiles y fotos del grupo) no están aquí: viven en Firebase y solo pueden verlos los correos del grupo.
