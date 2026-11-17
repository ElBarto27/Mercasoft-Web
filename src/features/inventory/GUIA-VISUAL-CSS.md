# Guía visual: qué cambia cada caja del frontend de Inventario

Esta guía está pensada para editar el proyecto desde Visual Studio Code sin tener que adivinar qué selector controla cada parte de la pantalla. Se refiere a esta integración concreta de Mercasoft:

`src/features/inventory/inventory.css`

El CSS contiene comentarios descriptivos antes de cada bloque. Busca en el archivo frases como `CAJA FRONT — TARJETA DE PRODUCTO NATIVA` o `BUSCADOR MÓVIL` para localizar rápidamente la zona.

---

## 1. Antes de modificar: cómo se interpreta CSS

| Propiedad CSS | Qué cambia en pantalla | Ejemplo de este proyecto |
|---|---|---|
| `color` | Color de las letras e iconos que usan `currentColor`. | `color: #172d43` pone el título en azul oscuro. |
| `background` / `background-color` | Relleno interior de una caja, tarjeta o botón. | `background: #27833b` vuelve verde un botón. |
| `border` / `border-color` | Línea que rodea una caja. | `border: 1px solid #e0e6eb` crea un borde gris claro. |
| `border-radius` | Qué tan redondeadas quedan las esquinas. | `border-radius: 15px` redondea una tarjeta. |
| `box-shadow` | Sombra que da profundidad. | `box-shadow: 0 4px 15px ...` separa visualmente una tarjeta del fondo. |
| `padding` | Espacio entre el borde y el contenido interno. | `padding: 15px` agranda el espacio dentro de la tarjeta. |
| `margin` | Espacio exterior entre elementos. | `margin-bottom: 20px` separa una sección de la siguiente. |
| `gap` | Separación entre elementos dentro de `flex` o `grid`. | `gap: 13px` separa tarjetas. |
| `width` / `max-width` | Ancho de una caja. | `max-width: 1440px` limita el ancho del módulo integrado. |
| `height` / `min-height` | Alto de una caja. | `min-height: 45px` establece una altura mínima del buscador. |
| `font-size` | Tamaño del texto. | `font-size: 14px` aumenta el nombre de un producto. |
| `font-weight` | Grosor del texto. | `font-weight: 700` lo hace más grueso. |
| `display`, `grid-template-columns`, `flex-direction` | Distribución de los elementos. | `grid-template-columns: 1fr` deja una sola columna. |
| `:hover`, `.active`, `:focus`, `:disabled` | Aspecto según interacción/estado. | `.active` pinta el filtro seleccionado; `:focus` pinta un campo activo. |

**Regla práctica:** `color` cambia el texto; `background` cambia el relleno de la caja; `border` cambia su contorno; `padding` cambia el espacio interior; `margin` cambia el espacio exterior.

---

## 2. Paleta de colores actual

Estos son los colores que utiliza el módulo. Puedes buscar el código hexadecimal (por ejemplo `#27833b`) con `Ctrl + F` dentro de `inventory.css`. Aunque el principio del archivo declara variables de color, actualmente la mayoría de los controles especifican su color directamente en su propia regla; cambia el selector indicado en la tabla si solo quieres modificar una caja.

| Color actual | Función visual | En qué parte se utiliza |
|---|---|---|
| `#12391e` | Verde muy oscuro | Fondo de notificación de éxito y texto del símbolo de confirmación. |
| `#1f672f` | Verde principal oscuro | Botones móviles, pestañas activas, botones de formulario y navegación seleccionada. |
| `#27833b` | Verde principal vivo | Botón Nuevo producto nativo, filtro seleccionado, foco de campos y etiquetas. |
| `#e4f3e7` | Verde muy claro | Fondo de iconos de producto y halos de campos enfocados. |
| `#f2f8f3` | Verde casi blanco | Fondo de botones secundarios seleccionados y etiquetas suaves. |
| `#172d43` | Azul oscuro | Título y texto del buscador en el diseño integrado. |
| `#21374a` / `#20364b` | Azul oscuro secundario | Nombre de producto y dato destacado del resumen nativo. |
| `#718092` / `#748293` | Gris azulado | Descripciones, códigos, textos secundarios y metadatos nativos. |
| `#e0e6eb` / `#dce3e9` | Gris azulado claro | Bordes de tarjetas, pestañas, filtros y buscadores nativos. |
| `#e2e7e3` | Gris verdoso claro | Borde de cajas del diseño móvil, modal y navegación. |
| `#e9eee9` | Gris verdoso | Fondo exterior que rodea la presentación móvil. |
| `#f7f9f7` | Blanco verdoso | Fondo interior del marco de teléfono. |
| `#fff4dd` | Amarillo pálido | Fondo de alertas y productos con poco stock. |
| `#a76500` / `#d78b11` | Ámbar | Texto e iconos de advertencia y stock bajo. |
| `#b42318` | Rojo | Productos vencidos y errores de fotografía. |
| `#ffffff` o `white` | Blanco | Tarjetas, formularios, botones secundarios y barras. |

### Cambiar el color principal verde

Si quieres que el botón Nuevo producto, los filtros activos y los bordes de selección tengan otro verde, revisa los selectores que contienen `#27833b` y cámbialos por el nuevo color. Por ejemplo:

```css
/* EJEMPLO: cambiar el verde vivo por azul */
.inv-native-primary {
  background: #2563eb; /* Relleno del botón */
  border-color: #2563eb; /* Línea que rodea el botón */
}
```

No cambies únicamente el `background` de un botón si también quieres cambiar el borde: modifica `border-color` o la propiedad `border` correspondiente. Para conservar el mismo tono en toda la pantalla, revisa también filtros activos, focos de campos y etiquetas que utilicen el color anterior.

---

## 3. Diseño integrado a Mercasoft: mapa de cajas del frontend

Esta es la presentación que se abre por defecto desde el menú principal. Los selectores de este grupo empiezan con `.inv-native` o con nombres compartidos de producto.

| Qué ves en el frontend | Selector CSS que debes editar | Qué puedes cambiar | Color actual importante |
|---|---|---|---|
| Área completa que contiene Inventario | `.inv-native` | Ancho máximo, márgenes y espacio exterior. | El fondo lo hereda de la aplicación Mercasoft. |
| Fila superior con título, descripción y acciones | `.inv-native-header` | Posición, alineación, separación y margen inferior. | — |
| Título “Inventario” | `.inv-native-header h1` | Tamaño, color, espacio y altura de línea. | Texto `#172d43`. |
| Descripción bajo el título | `.inv-native-header p:last-child` | Tamaño y color del texto secundario. | Texto `#6d7c8d`. |
| Grupo de botones superiores | `.inv-native-header-actions` | Separación y salto de línea. | — |
| Botón “Nuevo producto” | `.inv-native-primary` | Fondo, borde, texto, sombra y tamaño. | Fondo `#27833b`, letras blancas. |
| Botones “Movimientos” y “Revisar” | `.inv-native-outline` | Borde, fondo, texto y tamaño. | Fondo blanco, texto `#276a35`. |
| Barra de pestañas Inventario/Alertas/Movimientos | `.inv-native-tabs` | Fondo de la barra, borde, esquinas y separación. | Fondo `#edf1f5`. |
| Botones de las pestañas | `.inv-native-tabs button` | Alto, relleno, letra y color cuando están inactivos. | Texto `#68788a`. |
| Pestaña activa | `.inv-native-tabs button.active` | Fondo, texto y sombra de la pestaña seleccionada. | Fondo blanco, texto `#1f672f`. |
| Numerito dentro de una pestaña | `.inv-native-tabs button span` | Tamaño y aspecto de la cápsula del contador. | Fondo `#edf1f5`. |
| Barra que contiene buscador y filtros | `.inv-native-toolbar` | Distribución y separación vertical/horizontal. | — |
| Caja del buscador | `.inv-native-search` | Alto, borde, radio, fondo y color del icono. | Fondo blanco, borde `#dce3e9`. |
| Texto escrito en el buscador | `.inv-native-search input` | Color, tamaño y ancho del texto. | Texto `#172d43`. |
| Botón X para limpiar búsqueda | `.inv-native-search button` | Tamaño, círculo, fondo y color de la X. | Fondo `#eff2ef`. |
| Grupo de filtros Todos/Granos/Bebidas/etc. | `.inv-native-filters` | Separación y distribución de las cápsulas. | — |
| Filtro no seleccionado | `.inv-native-filters button` | Fondo, borde, letra, alto y redondeado. | Fondo blanco; texto `#607184`. |
| Filtro seleccionado | `.inv-native-filters button.active` | Fondo y borde del filtro elegido. | Fondo verde `#27833b`, texto blanco. |
| Resumen “productos encontrados” | `.inv-native-summary` | Alineación, tamaños y color del texto auxiliar. | Texto `#718092`. |
| Número destacado del resumen | `.inv-native-summary strong` | Tamaño y color del número. | `#20364b`. |
| Cuadrícula completa de productos | `.inv-native-grid` | Número de columnas y distancia entre tarjetas. | Dos columnas; separación 13px. |
| Tarjeta completa de un producto | `.inv-n-product-card` | Fondo, contorno, esquinas, sombra y relleno interior. | Fondo blanco, borde `#e0e6eb`, esquinas 15px. |
| Fila superior de la tarjeta | `.inv-product-topline` | Coloca categoría y existencias en extremos opuestos. | — |
| Cápsula de categoría | `.inv-category-tag` | Fondo, texto, tamaño y relleno. | Fondo `#f1f4f1`, texto `#627267`. |
| Cápsula de stock normal | `.inv-stock-pill` | Fondo y texto cuando hay stock suficiente. | Fondo `#e4f3e7`, texto `#1f672f`. |
| Cápsula de stock bajo | `.inv-stock-pill.low` | Fondo y texto de advertencia. | Fondo `#fff4dd`, texto `#a76500`. |
| Caja de foto o icono del producto | `.inv-product-glyph` | Tamaño, color del icono, fondo y esquinas. | Fondo `#e4f3e7`, icono `#1f672f`. |
| Fotografía cargada | `.inv-product-photo` | Recorte y forma de la miniatura. | Se adapta al espacio de 43×43px. |
| Nombre del producto | `.inv-product-title h3` | Color, tamaño y comportamiento de nombres largos. | `#21374a`. |
| Código del producto | `.inv-product-title p` | Tamaño y color del código. | `#718092`. |
| Pie de la tarjeta: precio, vencimiento y Ajustar | `.inv-product-meta` | Separador superior, relleno y espacio entre columnas. | Línea `#edf0f2`. |
| Etiquetas “Precio” y “Vencimiento” | `.inv-product-meta span` | Tamaño y color de las etiquetas. | `#8793a0`. |
| Valores de precio y fecha | `.inv-product-meta strong` | Color, tamaño y si pueden saltar de línea. | `#283e50`. |
| Botón Ajustar | `.inv-adjust-button` | Alto, relleno, borde, fondo y texto. | Fondo `#f2f8f3`, borde `#c2dac7`, texto `#276a35`. |
| Caja cuando no hay resultados | `.inv-native-empty` | Borde punteado, fondo, tamaño, texto y espacio. | Fondo blanco, borde `#ced8df`. |
| Subpestañas Stock bajo/Vencimientos | `.inv-native-subtabs` y sus `button` | Separación y aspecto de los botones. | Fondo blanco y borde gris. |
| Subpestaña seleccionada | `.inv-native-subtabs button.active` | Borde, fondo y texto activos. | Fondo `#f2f8f3`, texto verde. |
| Fila/caja de una alerta nativa | `.inv-native-alert-row` | Fondo, borde, esquinas, separación y distribución. | Fondo blanco, borde `#e0e6eb`. |
| Título del producto en alerta | `.inv-native-alert-row strong` | Tamaño y color. | `#24394c`. |
| Texto auxiliar de alerta | `.inv-native-alert-row span, .inv-native-alert-row p` | Tamaño y color. | `#748293`. |
| Lista de movimientos | `.inv-native-history` | Separación entre movimientos. | — |
| Tarjeta de movimiento | `.inv-native-history article` | Fondo, borde, columnas, esquinas, relleno y sombra si la agregas. | Fondo blanco, borde `#e0e6eb`. |
| Nombre dentro del movimiento | `.inv-native-history strong` | Tamaño y color del nombre. | `#24394c`. |
| Código, motivo, fecha y observación | `.inv-native-history span, small, p` | Color y tamaño del texto secundario. | `#748293`. |
| Cambio de cantidad “antes → después” | `.inv-native-history b` | Color, tamaño y alineación. | Verde `#276a35`. |

**Ejemplo:** para que las tarjetas nativas sean más redondeadas, busca `.inv-n-product-card` y cambia `border-radius: 15px` por `border-radius: 22px`. Eso no cambia los modales ni las tarjetas del diseño móvil porque utilizan otros selectores.

---

## 4. Diseño móvil original: mapa de cajas del frontend

Esta parte se muestra cuando `InventoryModule` recibe `mode="mobile"`. No es el modo predeterminado en el menú Mercasoft. Los selectores propios comienzan con `.inv-mobile` o `.inv-m-`.

| Qué ves en el frontend | Selector CSS | Qué puedes cambiar | Color actual importante |
|---|---|---|---|
| Fondo exterior alrededor del teléfono | `.inv-mobile` | Color del área exterior y alineación del teléfono. | `#e9eee9`. |
| Marco del teléfono | `.inv-mobile-frame` | Ancho máximo, fondo, alto, recorte y sombra. | Fondo `#f7f9f7`, máximo 460px. |
| Barra superior | `.inv-mobile-topbar` | Alto, fondo, borde inferior, espacio y posición sticky. | Blanco translúcido. |
| Cuadro del icono de tienda | `.inv-mobile-brand-mark` | Tamaño, fondo, color del icono y esquinas. | Fondo `#e4f3e7`, icono `#1f672f`. |
| Nombre de tienda | `.inv-mobile-store-name` | Texto, color y tamaño. | `#17231a`. |
| Botón de campana | `.inv-mobile-icon-button` | Tamaño, borde y fondo. | Fondo blanco, borde `#e2e7e3`. |
| Burbuja roja sobre campana | `.inv-mobile-notifications span` | Tamaño, posición y color del contador. | Fondo `#df5a43`. |
| Avatar con iniciales | `.inv-mobile-avatar` | Fondo, texto, dimensiones y esquinas. | Fondo `#1f672f`, texto blanco. |
| Área de contenido desplazable | `.inv-mobile-content` | Relleno lateral/superior e inferior. | El fondo lo toma del marco. |
| Encabezado de Inventario/Alertas/Movimientos | `.inv-mobile-heading` | Alineación y separación con el botón. | — |
| Título de cada pantalla | `.inv-mobile-heading h1` | Tamaño, color y peso del título. | `#17231a`. |
| Botón Nuevo | `.inv-mobile-add` | Fondo verde, texto, alto, esquinas y sombra. | Fondo `#1f672f`. |
| Caja del buscador | `.inv-mobile-search` | Alto, borde, radio, sombra y fondo. | Blanco, borde `#e2e7e3`. |
| Texto del buscador | `.inv-mobile-search input` | Color, tamaño y ancho. | `#17231a`. |
| Botón X del buscador | `.inv-mobile-search button` | Tamaño y fondo del botón limpiar. | Fondo `#eff2ef`. |
| Fila desplazable de filtros | `.inv-mobile-filters` | Espacio, separación y desplazamiento horizontal. | — |
| Filtro móvil inactivo | `.inv-mobile-filters button` | Fondo, borde, texto y tamaño. | Blanco, borde `#e2e7e3`. |
| Filtro móvil activo | `.inv-mobile-filters button.active` | Fondo y texto del filtro seleccionado. | Verde `#1f672f`, texto blanco. |
| Resumen de productos | `.inv-mobile-result-summary` | Espaciado y distribución. | Texto principal oscuro y secundario gris. |
| Tarjeta móvil de producto | `.inv-m-product-card` | Fondo, borde, esquinas, sombra y relleno. | Blanco, borde `#e2e7e3`, radio 18px. |
| Nombre y código dentro de tarjeta | `.inv-mobile .inv-product-title h3` y `p` | Tamaño y color de nombre/código. | Nombre `#17231a`, código `#667269`. |
| Pie de tarjeta móvil | `.inv-mobile .inv-product-meta` | Espacio entre precio, vencimiento y Ajustar. | Borde superior `#e2e7e3`. |
| Estado sin resultados | `.inv-mobile-empty` y sus `h3`, `p`, `svg` | Alineación, color y tamaño del mensaje. | Texto gris/oscuro. |
| Contador de alertas | `.inv-mobile-alert-count` | Tamaño, fondo y color del número. | Fondo `#fff4dd`, texto `#a86200`. |
| Selector Stock bajo/Vencimientos | `.inv-mobile-segmented` | Fondo, columnas y separación. | Fondo `#e9ede9`. |
| Opción de alerta seleccionada | `.inv-mobile-segmented button.active` | Fondo y texto. | Fondo blanco, texto `#12391e`. |
| Tarjeta de alerta móvil | `.inv-mobile-alert-card` | Fondo, borde, sombra, esquinas y espacio. | Blanco, borde `#e2e7e3`. |
| Cuadro del icono de advertencia | `.inv-mobile-warning-icon` | Fondo y color del icono. | Fondo `#fff4dd`, icono `#d78b11`. |
| Barra de fondo del stock | `.inv-mobile-stock-bar` | Alto y color de la pista. | `#edf0ed`. |
| Tramo de progreso del stock | `.inv-mobile-stock-bar span` | Color de la barra de progreso. | Ámbar `#d78b11`; el ancho lo calcula React. |
| Grupo de botones de alerta | `.inv-mobile-alert-actions` | Alineación, separación y margen. | — |
| Historial móvil | `.inv-mobile-history` | Separación y margen superior. | — |
| Tarjeta de movimiento móvil | `.inv-mobile-history article` | Fondo, borde, columnas, esquinas y espacio. | Blanco, borde `#e2e7e3`. |
| Cantidades del historial móvil | `.inv-mobile-history b` | Color del cambio de stock. | Verde `#1f672f`. |
| Barra de navegación inferior | `.inv-mobile-bottom-nav` | Alto, fondo, sombra, posición y columnas. | Blanco translúcido, borde `#e2e7e3`. |
| Texto/icono de navegación inactivo | `.inv-mobile-bottom-nav button` | Color y tamaño. | Gris `#8b958d`. |
| Pestaña de navegación activa | `.inv-mobile-bottom-nav button.active` | Color de icono/texto. | Verde `#1f672f`. |
| Raya que indica pestaña seleccionada | `.inv-mobile-bottom-nav button.active::before` | Largo, alto y color de la raya. | Verde `#1f672f`. |
| Punto rojo junto a Alertas | `.inv-mobile-bottom-nav i` | Posición, tamaño y color. | Rojo `#e15e46`. |

**Ejemplo:** para que el marco tipo teléfono sea más ancho, cambia `width: min(100%, 460px)` en `.inv-mobile-frame` a `500px`. El máximo seguirá respetando el ancho de la pantalla por el `min(100%, ...)`.

---

## 5. Ventanas emergentes (modales): agregar producto y ajustar existencias

Estas clases se comparten entre la presentación nativa y la móvil.

| Caja o control que aparece | Selector CSS | Qué cambia | Color actual |
|---|---|---|---|
| Fondo oscuro detrás de la ventana | `.inv-modal-backdrop` | Oscurecimiento de toda la pantalla, desenfoque y entrada. | `rgb(16 27 18 / 58%)`. Aumentar 58% oscurece más. |
| Panel blanco del modal | `.inv-modal` | Ancho, alto máximo, espacio interior, scroll y esquinas. | Blanco, texto `#17231a`. |
| Tirador gris en la parte superior | `.inv-sheet-handle` | Ancho, grosor, redondeado y color. | `#d9ded9`. |
| Cabecera del modal | `.inv-modal-heading` | Alineación del título y la X. | — |
| Título Agregar producto/Ajustar existencias | `.inv-modal-heading h2` | Tamaño y espaciado. | Hereda texto oscuro. |
| Botón X para cerrar | `.inv-close-button` | Tamaño, borde, fondo y color. | Fondo blanco, borde `#e2e7e3`, texto `#667269`. |
| Caja que resume el producto seleccionado | `.inv-selected-product` | Fondo, relleno y separación de icono/nombre/código. | `#f5f8f5`. |
| Cuadrícula Cantidad actual/Nueva cantidad | `.inv-quantity-grid` | Dos columnas y separación. | — |
| Etiquetas de los campos | `.inv-quantity-grid label`, `.inv-form-grid label`, `.inv-notes-field` | Tamaño, color y separación de texto con campo. | Texto `#17231a`. |
| Inputs y selectores | `.inv-quantity-grid input`, `.inv-form-grid input`, `.inv-form-grid select` | Altura, borde, relleno, radio, fondo y color. | Fondo blanco, borde `#dce2dd`. |
| Campo al recibir foco | Selectores con `:focus` | Borde y halo para mostrar dónde se escribe. | Borde `#27833b`, halo `#e4f3e7`. |
| Cantidad actual deshabilitada | `.inv-quantity-grid input:disabled` | Color/fondo del valor que solo se consulta. | Fondo `#f2f4f2`. |
| Grupo de motivos | `.inv-reasons` y `.inv-reason-grid` | Margen, número de columnas y separación. | — |
| Botón de motivo no seleccionado | `.inv-reason-grid button` | Fondo, borde, texto, alto y radio. | Blanco, borde `#e2e7e3`. |
| Motivo seleccionado | `.inv-reason-grid button.active` | Borde, fondo y texto. | Verde `#27833b`, fondo `#f2f8f3`. |
| Caja de observaciones | `.inv-notes-field textarea` | Alto, relleno y posibilidad de redimensionar. | Blanco, borde `#dce2dd`. |
| Fila Cancelar/Guardar | `.inv-modal-actions` | Proporción de columnas y separación. | — |
| Botón principal Agregar/Guardar | `.inv-primary-button` | Relleno, texto y borde. | Verde `#1f672f`, texto blanco. |
| Botón secundario Cancelar | `.inv-secondary-button` | Fondo y color del texto. | Blanco, texto verde `#1f672f`. |
| Caja clicable para cargar foto | `.inv-image-upload` | Alto, borde punteado, fondo, icono y texto. | Fondo `#f7fbf7`, texto `#27833b`. |
| Miniatura de fotografía | `.inv-image-upload img` | Ancho, alto, radio y recorte. | — |
| Notificación tras guardar | `.inv-toast` | Posición, fondo, sombra, esquinas y texto. | Verde oscuro `#12391e`, letras blancas. |
| Notificación en modo móvil | `.inv-toast-mobile` | La centra encima de la navegación inferior. | Mantiene los colores de `.inv-toast`. |

---

## 6. Colores automáticos de fechas y errores

Estos colores dependen de una clase que React asigna según el estado de la fecha:

| Estado que se muestra | Clase | Color del texto |
|---|---|---|
| Fecha vencida | `.inv-due-expired` | Rojo `#b42318`. |
| Vence hoy o dentro de 30 días | `.inv-due-soon` | Ámbar `#a76500`. |
| Fecha posterior a 30 días | `.inv-due-future` | Verde `#276a35`. |
| Sin fecha o fecha no reconocida | `.inv-due-unknown` | Gris `#667269`. |
| Error al cargar fotografía | `.inv-image-error` | Rojo `#b42318`. |

El umbral de 30 días no se cambia desde CSS. Para cambiar la regla funcional, abre `InventoryModule.tsx`, busca `daysRemaining <= 30` dentro de `getDueDateInfo` y modifica el número. CSS solo cambia cómo se ve cada estado, no cómo se calcula.

---

## 7. Tamaños de pantalla: qué reglas hacen que se adapte

| Regla | Qué cambia |
|---|---|
| `@media (min-width: 700px)` | El marco móvil se muestra centrado con esquinas redondeadas; los modales quedan centrados y no pegados al borde inferior. |
| `@media (min-width: 960px)` | En escritorio ancho, buscador y filtros nativos se colocan en una misma fila. |
| `@media (max-width: 760px)` | La vista integrada usa una columna de productos y apila el encabezado. |
| `@media (max-width: 420px)` | Reduce espacios del modo móvil y oculta el segundo dato del pie de tarjeta para que no quede apretado. |

No elimines estas reglas sin probar el frontend en escritorio, tablet y teléfono.

---

## 8. Dónde cambiar el texto, los datos y el comportamiento

No todo se modifica en CSS. Usa esta guía para elegir el archivo correcto:

| Quiero cambiar… | Archivo | Lugar o instrucción |
|---|---|---|
| Color, tamaño, borde, fondo, sombra o posición de una caja | `src/features/inventory/inventory.css` | Busca el selector de las tablas anteriores. |
| Texto visible “Inventario”, “Nuevo producto”, “Alertas”, “Movimientos” | `src/features/inventory/InventoryModule.tsx` | Busca el texto literal entre comillas o dentro del JSX. |
| Nombre que aparece en las tarjetas de ejemplo | `src/features/inventory/inventoryTypes.ts` | Edita la propiedad `name` de un objeto dentro de `INITIAL_INVENTORY`. |
| Código de un producto de ejemplo | `inventoryTypes.ts` | Edita `code`; los códigos deben ser únicos. |
| Categorías que aparecen en el formulario | `inventoryTypes.ts` | Modifica `INVENTORY_CATEGORIES`. |
| Motivos del ajuste | `inventoryTypes.ts` | Modifica `ADJUSTMENT_REASONS`. |
| Productos iniciales de demostración | `inventoryTypes.ts` | Modifica `INITIAL_INVENTORY`. |
| Validación de producto duplicado | `useInventory.ts` | Función `addProduct`. |
| Regla de existencias y registro del historial | `useInventory.ts` | Función `adjustProduct`. |
| Cuándo se genera alerta de stock bajo | `InventoryModule.tsx` | Busca `product.stock < product.minimum`. |
| Plazo de aviso de vencimiento (30 días) | `InventoryModule.tsx` | Busca `daysRemaining <= 30` en `getDueDateInfo`. |
| Cambiar si se abre la versión integrada o móvil | `src/App.tsx` | Busca `<InventoryModule` y cambia `mode="native"` por `mode="mobile"` solo para probar. Devuélvelo a `native` para la navegación normal de Mercasoft. |
| Agregar/quitar Inventario del menú principal | `src/App.tsx` | Revisa el tipo `View`, el arreglo `entries` de `Navigation` y el bloque que renderiza `InventoryModule`. |

---

## 9. Tres ejercicios seguros para aprender a modificar el frontend

### Ejercicio A — Cambiar el botón Nuevo producto

1. Abre `inventory.css`.
2. Busca `/* BOTÓN “NUEVO PRODUCTO” */`.
3. Dentro de `.inv-native-primary`, modifica `background` y `border`.
4. Mantén `color: white` para que el texto conserve contraste si eliges un fondo oscuro.

### Ejercicio B — Cambiar la forma de las tarjetas de producto

1. Busca `/* CAJA FRONT — TARJETA DE PRODUCTO NATIVA */`.
2. En `.inv-n-product-card`, cambia `border-radius: 15px`.
3. Cambia `padding: 15px` para dar más o menos espacio interno.
4. Cambia `box-shadow` para ajustar la profundidad. Si quitas la sombra, la tarjeta se verá más plana.

### Ejercicio C — Cambiar el fondo del teléfono

1. Busca `/* FONDO EXTERIOR MÓVIL */`.
2. Cambia `background: #e9eee9` en `.inv-mobile`.
3. El interior del teléfono se controla por separado en `.inv-mobile-frame`, cuyo fondo actual es `#f7f9f7`.

Después de cada ejercicio guarda el archivo (`Ctrl + S`) y revisa el navegador: Vite actualiza la vista automáticamente. Cambia una sola cosa cada vez; así podrás identificar qué propiedad produjo el resultado.

---

## 10. Recomendaciones para no dañar el resto de Mercasoft

- Modifica primero selectores `inv-`. El prefijo ayuda a que las reglas de Inventario no afecten Proveedores o Compras.
- No cambies una clase en `InventoryModule.tsx` sin cambiar el selector CSS que le corresponde. JSX y CSS deben usar exactamente el mismo nombre.
- No uses un selector global como `button { ... }` para cambiar solamente el módulo. Prefiere `.inv-native .mi-boton` o una clase `inv-` específica.
- Antes de cambiar un color, identifica si quieres cambiar el texto (`color`), el relleno (`background`) o el borde (`border`).
- Después de modificar `inventory.css`, abre Inventario y prueba también Alertas, Movimientos y ambos modales.
- Los datos actuales se guardan en `localStorage` del navegador. Borrar los datos del sitio puede borrar los productos de demostración que hayas registrado. Esta versión todavía no sincroniza PostgreSQL ni otros equipos.

