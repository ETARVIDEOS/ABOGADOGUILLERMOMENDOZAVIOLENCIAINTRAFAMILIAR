# Delitos de Violencia Intrafamiliar (Ley N.º 20.066) — José Guillermo Mendoza | Abogado Penalista

Landing de captación Meta Ads para representación de víctimas y defensa penal de imputados en causas de violencia intrafamiliar: lesiones, amenazas, maltrato habitual y desacato.

## Integraciones incluidas
- **Meta Pixel (`Pixel Estudio JGM`):** ID `1458978582522782`
  - Dispara `PageView` al cargar la página.
  - Dispara el evento estándar `Lead` (Cliente Potencial) únicamente al validar y enviar el formulario corto.
- **WhatsApp de la secretaria:** `+56 9 5657 1600` (`https://wa.me/56956571600`) con mensaje prellenado.
- **Diseño responsive:** mobile y escritorio, estructura AIDA, contadores animados al hacer scroll, animaciones hover en procesos, franja de medios, casos Jordhy Thompson y Lola Melnyk, reseñas temáticas y botones CTA al formulario en cada sección.

## Cómo editar el valor o duración de la consulta
Edita únicamente [`assets/js/config.js`](./assets/js/config.js):
- `precioConsultaTexto` (actual: `"$30.000"`)
- `precioConsultaNumero` (actual: `30000`)
- `duracionConsulta` (actual: `"30 minutos"`)

El cambio se refleja automáticamente en toda la página, en el mensaje de WhatsApp y en el valor del evento `Lead` del Meta Pixel.

## Despliegue en Cloudflare Pages
- **Framework preset:** `None`
- **Build command:** *(vacío)*
- **Build output directory:** `/`

Incluye archivo `_headers` con políticas de caché para `/assets/*` y encabezados básicos de seguridad.
