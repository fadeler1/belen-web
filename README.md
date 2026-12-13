# Belén Web

Sitio web de **Farmacia Belén / Belén Express**, migrado desde HTML, CSS y JavaScript vanilla a **Next.js** manteniendo el diseño, la experiencia de usuario y la funcionalidad del sitio original.

## Descripción

Plataforma frontend para la farmacia en línea Belén Express. Incluye navegación con scroll físico por secciones, hero slider, catálogo de productos, búsqueda con filtros, detalle de producto, carrito lateral y sistema de notificaciones contextuales (toasts).

La migración replica fielmente el sitio estático original sin rediseños ni cambios en la lógica de negocio.

## Stack tecnológico

| Tecnología | Uso |
|---|---|
| [Next.js 15](https://nextjs.org/) | Framework React con App Router |
| [React 19](https://react.dev/) | Componentes de interfaz |
| [TypeScript](https://www.typescriptlang.org/) | Tipado estático |
| CSS vanilla (`stylo.css`) | Estilos heredados del sitio original |
| Google Fonts | Hanken Grotesk, Roboto |
| Bootstrap Icons | Iconografía |

## Características

- **Scroll físico con snap magnético** — Navegación vertical fluida entre módulos (`motor.ts`)
- **Hero slider** — Carrusel principal con autoplay y gestos táctiles
- **Sliders de productos** — Carruseles horizontales responsivos por categoría
- **Galería de producto** — Slider de imágenes en la ficha de detalle
- **Carrito lateral** — Panel deslizable con control de cantidades
- **Sistema de toasts** — Alertas dinámicas según sección visible y estado del carrito
- **Búsqueda** — Resultados con ordenamiento por precio, descuento y promoción
- **Redirecciones SEO** — Rutas `.html` originales redirigen a las nuevas URLs

## Rutas

| Ruta | Página | Descripción |
|---|---|---|
| `/` | Inicio | Home con categorías, ofertas y ubicación |
| `/search` | Búsqueda | Resultados y filtros de productos |
| `/categoria` | Categoría | Listado con hero y filtros |
| `/producto` | Producto | Detalle, galería y productos relacionados |

Redirecciones permanentes desde las URLs legacy:

- `/index.html` → `/`
- `/search.html` → `/search`
- `/categoria.html` → `/categoria`
- `/producto.html` → `/producto`

## Requisitos

- **Node.js** 18.18 o superior
- **npm** 9 o superior

## Instalación

```bash
git clone git@github.com:fadeler1/belen-web.git
cd belen-web
npm install
```

## Scripts disponibles

```bash
npm run dev      # Servidor de desarrollo (http://localhost:3000)
npm run build    # Compilación de producción
npm run start    # Servidor de producción
npm run lint     # Análisis estático con ESLint
```

## Estructura del proyecto

```
belen-web/
├── public/
│   ├── static/          # Imágenes, iconos, fuentes y catálogo
│   └── js/toasts.json   # Configuración de notificaciones
├── src/
│   ├── app/             # Páginas y layouts (App Router)
│   ├── components/
│   │   ├── layout/      # Navbar, carrito, toast, physics layout
│   │   └── pages/       # Contenido por página
│   ├── hooks/           # Hooks de inicialización y búsqueda
│   ├── lib/             # Motor de scroll, sliders y toasts
│   └── styles/          # Hoja de estilos principal
├── legacy/              # HTML y JS originales (referencia)
└── scripts/             # Utilidades de migración
```

## Arquitectura

### Layout compartido

Todas las páginas utilizan `PhysicsLayout`, que envuelve:

- `SiteChrome` — Barra de navegación, toast y carrito
- `physicsRoot` / `physicsTrack` — Contenedor del motor de scroll vertical

### Inicialización de scripts

Los módulos JavaScript originales se adaptaron como librerías TypeScript e inicializan en el cliente mediante `useBelenScripts`:

| Módulo | Responsabilidad |
|---|---|
| `motor.ts` | Scroll físico, hero slider y carrito |
| `sliderProduct.ts` | Sliders horizontales de productos |
| `productGallerySlider.ts` | Galería en ficha de producto |
| `toastSystem.ts` | Notificaciones contextuales |

### Metadatos SEO

Cada ruta define su `<title>` mediante la Metadata API de Next.js, preservando los títulos del sitio original.

## Assets

Los recursos estáticos se sirven desde `public/static/`:

- `icons/` — Iconografía SVG
- `images/` — Banners, hero y categorías
- `catalog/` — Imágenes de productos
- Fuentes locales: TWK Lausanne, Inter

## Desarrollo

Define `TAX_ENGINE_API_URL=http://localhost:3002` para emitir boleta/factura en el motor tributario compartido (mismo servicio que el POS) al confirmar un pago.

### Caché de webpack

Si aparece un error `Cannot find module './XXX.js'` en desarrollo, limpia la caché y reinicia:

```bash
rm -rf .next
npm run dev
```

### Archivos legacy

La carpeta `legacy/` conserva los HTML y JS originales como referencia histórica. No se utilizan en tiempo de ejecución.

## Despliegue

### Cloudflare Workers (recomendado)

URL de producción: [https://www.donremedio.workers.dev](https://www.donremedio.workers.dev)

> Deploy automático activo (GitHub Actions → Cloudflare Workers).

El sitio se despliega con [`@opennextjs/cloudflare`](https://opennext.js.org/cloudflare).

#### Deploy automático desde GitHub

Cada push a `main` ejecuta [`.github/workflows/deploy-cloudflare.yml`](.github/workflows/deploy-cloudflare.yml).

1. Crea un API Token en Cloudflare: [Create Token](https://developers.cloudflare.com/fundamentals/api/get-started/create-token/)  
   Plantilla **Edit Cloudflare Workers** (cuenta **Don Remedio**).
2. En GitHub → repo `belen-web` → **Settings → Secrets and variables → Actions**, añade:

| Secret | Valor |
|---|---|
| `CLOUDFLARE_API_TOKEN` | Token de Cloudflare |
| `CLOUDFLARE_ACCOUNT_ID` | `cb4fbbaf2e2690d0bcc0f9dc18dd1174` |
| `ECOMMERCE_ORDERS_API_KEY` | (opcional) clave OMS |

3. Push a `main` o dispara el workflow manualmente (**Actions → Deploy Cloudflare Workers → Run workflow**).

Alternativa sin GitHub Actions: en el dashboard de Cloudflare → Worker `www` → **Settings → Builds** → Connect to Git → repo `fadeler1/belen-web`, con:

- Build command: `npx opennextjs-cloudflare build`
- Deploy command: `npx opennextjs-cloudflare deploy`
- Branch: `main`

#### Deploy manual

```bash
npm install
npx wrangler login
npm run deploy
```

Variables de entorno:

| Variable | Dónde | Notas |
|---|---|---|
| `NEXT_PUBLIC_AUTH_API_URL` | `wrangler.jsonc` → `vars` | También en build de CI |
| `NEXT_PUBLIC_CATALOG_API_URL` | `wrangler.jsonc` → `vars` | |
| `NEXT_PUBLIC_CART_API_URL` | `wrangler.jsonc` → `vars` | |
| `NEXT_PUBLIC_PAYMENT_API_URL` | `wrangler.jsonc` → `vars` | |
| `OMS_API_URL` | `wrangler.jsonc` → `vars` | Pedidos OMS |
| `ECOMMERCE_ORDERS_API_KEY` | Secret | `npx wrangler secret put ECOMMERCE_ORDERS_API_KEY` |

Scripts:

```bash
npm run preview   # Build + preview local en runtime Workers
npm run deploy    # Build + deploy a Cloudflare
npm run cf-typegen
```

### Node.js / Vercel

```bash
npm run build
npm run start
```

## Repositorio

**GitHub:** [github.com/fadeler1/belen-web](https://github.com/fadeler1/belen-web)

## Licencia

Proyecto privado. Todos los derechos reservados — Farmacia Belén.
