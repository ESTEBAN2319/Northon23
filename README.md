# NORTHON23 · Tienda web

Tienda en línea de **NORTHON23**, marca colombiana de indumentaria outdoor y técnica: chaquetas polares, Alaska y Gore-Tex, conjuntos, pashminas y uniformes antifluidos.

Los clientes pueden:
- ver el catálogo y elegir color, talla y cantidad;
- pagar en línea con **Wompi** (PSE o tarjeta);
- hacer el pedido por **WhatsApp** (Nequi o contra entrega);
- cotizar prendas con bordado de logo o nombre.

---

## Tecnologías

| Parte | Herramienta |
|---|---|
| Interfaz | React 19 + Vite 6 |
| Estilos | Tailwind CSS 4 (tema propio en `src/index.css`) |
| Íconos | lucide-react |
| Pagos | Wompi Web Checkout (redirección con firma de integridad) |
| Servidor | Funciones serverless de Vercel (carpeta `api/`) |

---

## Estructura

```
api/
  _lib/wompi.js            Lógica de Wompi (solo servidor): precios, firma SHA-256, consulta de transacciones
  wompi-checkout.js        POST /api/wompi-checkout     → arma la URL de pago firmada
  wompi-transaction.js     GET  /api/wompi-transaction  → estado real de un pago
src/
  data/products.js         Catálogo único (productos, precios, colores, tallas, departamentos)
  components/
    Header.jsx             Barra de anuncios, menú, buscador y menú móvil
    Sections.jsx           Hero, Novedades, categorías, catálogo, "Hecho en Colombia",
                           personalización, banda de confianza, footer, botón de WhatsApp
    ProductCard.jsx        Tarjeta de producto (colores y añadir rápido)
    QuickView.jsx          Ficha rápida del producto
    CartDrawer.jsx         Carrito y checkout: carrito → envío → pago → resultado
    ui.jsx                 Piezas compartidas (botones, logo, muestras de color, contactos)
  App.jsx                  Une todas las secciones y el estado del carrito
public/
  logo-northon.jpg
vite.config.js             En desarrollo también sirve /api (no hace falta el CLI de Vercel)
.env.example               Variables de entorno necesarias (sin valores reales)
```

---

## Cómo correrlo en local

```bash
npm install
cp .env.example .env.local   # y llena las llaves de Wompi
npm run dev                  # http://localhost:5173
```

`npm run dev` levanta la tienda y también las rutas `/api/*`.

### Variables de entorno

| Variable | Dónde se usa |
|---|---|
| `WOMPI_PUBLIC_KEY` | Servidor (`api/`) |
| `WOMPI_INTEGRITY_SECRET` | Servidor (`api/`) |

> ⚠️ No uses el prefijo `VITE_` y nunca subas `.env.local` a GitHub (ya está en `.gitignore`). Si usas una llave `pub_test_…`, el servidor consulta automáticamente el *sandbox* de Wompi.

---

## Cómo funciona el pago con Wompi

1. El cliente llena el carrito y los datos de envío.
2. El navegador envía a `/api/wompi-checkout` **solo** el id del producto, el color, la talla y la cantidad.
3. El servidor:
   - **recalcula el total** con los precios de `src/data/products.js`, así que nadie puede cambiar el precio desde el navegador;
   - valida colores, tallas y datos de envío;
   - genera la referencia y la **firma de integridad SHA-256** con el secreto, que nunca llega al navegador;
   - devuelve la URL del Web Checkout de Wompi con el monto bloqueado y la dirección de envío.
4. Antes de salir hacia Wompi, el pedido se guarda en `localStorage`.
5. Wompi devuelve al cliente a la tienda con `?id=<transacción>`. La tienda consulta `/api/wompi-transaction`, que pregunta a la API de Wompi el estado real:

| Estado | Qué pasa |
|---|---|
| `APPROVED` | Se vacía el carrito y aparece el botón para enviar el pedido y los datos de envío por WhatsApp. |
| `PENDING` | Se vuelve a consultar cada 5 s (común con PSE). |
| `DECLINED` / `VOIDED` / `ERROR` | Se muestra el motivo, se conserva el carrito y se ofrece intentar de nuevo. |

Los productos con `price: null` aparecen como **"Precio a consultar"**: se cotizan por WhatsApp y el servidor no permite pagarlos en línea.

---

## Despliegue (Vercel)

1. Importa este repositorio en [vercel.com](https://vercel.com). Vercel detecta Vite y la carpeta `api/` automáticamente.
2. En **Settings → Environment Variables**, agrega `WOMPI_PUBLIC_KEY` y `WOMPI_INTEGRITY_SECRET`.
3. Despliega y haz una compra real de bajo valor para confirmar que Wompi devuelve al cliente a la tienda.

---

## Lo que se ha hecho

### Pagos y seguridad
- La firma de integridad de Wompi pasó del navegador a una **función serverless**. Antes, el secreto estaba en el código del cliente y cualquiera podía firmar un pago por menos dinero.
- El servidor calcula el total a partir del catálogo; se ignora cualquier precio enviado desde el navegador.
- Se verifica el estado real de cada transacción con la API de Wompi antes de mostrar "Compra aprobada".
- WhatsApp ya no se abre antes de pagar: el pedido se guarda y se envía después de confirmar el pago.
- Las llaves salieron del código y se ignoran con `.env*` en `.gitignore`.

### Checkout
- Flujo en 4 pasos: carrito → datos de envío (con validación y los 33 departamentos) → método de pago → resultado.
- El carrito se guarda en el navegador y permite cambiar cantidades.
- Métodos de pago: PSE y tarjetas (Wompi), Nequi directo y contra entrega (WhatsApp).

### Rediseño visual
El diseño toma ideas de tiendas de moda reconocidas, conservando la identidad verde bosque y dorado de NORTHON23:
- Barra de anuncios animada y menú transparente sobre la foto principal.
- Hero a pantalla completa.
- Carrusel de "Novedades" con muestras de color.
- Mosaico de categorías con fotos grandes.
- Catálogo sobre fondo claro con filtros y buscador.
- Ficha rápida de producto con color, talla, cantidad y características.
- Bloque "Hecho en Colombia", sección de personalización, banda de confianza, footer con métodos de pago y botón flotante de WhatsApp.
- Adaptado a celular.

### Catálogo
- Catálogo único compartido entre la tienda y el servidor, con 13 productos: polares (hombre, mujer, personalizada), chaquetas (Alaska, Gore-Tex), conjuntos (paño suplex, piel de durazno), pashminas y uniformes antifluidos (Aqua, New Polo, Eva, Amatista, Confort).
- Los productos sin foto propia muestran una tarjeta NORTHON23 teñida con el color elegido.

---

## Pendientes

- [ ] Precios de: Polar Personalizada, Conjunto Piel de Durazno y uniformes Eva, Amatista y Confort.
- [ ] Revisar el precio de la Chaqueta Polar Hombre (hoy está en $2.500).
- [ ] Fotos propias de cada producto (reemplazar las de stock en `src/data/products.js`, campo `image`).
- [ ] Confirmar los colores de New Polo y Eva y las tallas de Polar Hombre, Gore-Tex y uniformes.
- [ ] Desplegar en Vercel y probar un pago real.
- [ ] Cambiar el secreto de integridad en el panel de Wompi (estuvo en el código del navegador durante el desarrollo).
- [ ] Opcional: webhook de eventos de Wompi (`/api/wompi-webhook`) para enterarse de los pagos aunque el cliente cierre la pestaña.
