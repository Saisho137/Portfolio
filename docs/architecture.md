# Arquitectura

Cómo está hecho el sitio y por qué. Para trabajar en él: [guías](guides.md).

## Contenido

`src/content/profile.{en,es}.json` son la única fuente de verdad: perfil, ubicación, about, proyectos, experiencia (con logros), educación (con honores), certificaciones, idiomas, skills por categoría y enlaces, uno por idioma. Ambos se tipan con `Profile` (si uno se desvía del esquema, falla `tsc`) y un test de paridad exige que URLs, fechas, ids de imagen, tags, certificaciones y cantidades coincidan: solo cambian los textos. `SECTION_IDS` son los IDs de sección que comparten todas las skins (`about`, `work`, `experience`, `skills`, `contact`).

La metadata (`buildSiteMetadata` en el layout), el JSON-LD (`WebSite` + `ProfilePage` + `Person` con idiomas, ubicación, credenciales verificables en Credly y honores) y la imagen social (`src/app/[lang]/opengraph-image.tsx`, generada en build) salen del JSON de cada idioma.

`ProfilePage.dateModified` y el `lastmod` del sitemap son la fecha del último commit que cambió los JSON de perfil (`src/utils/helpers/contentDate.ts`, leída de git en el build). Nunca la fecha del build: sin git, o si ese commit queda fuera de un clon superficial (el borde de un clon superficial aparenta crear todos los archivos), se omiten.

## Idiomas

- **Rutas**: todo vive bajo `src/app/[lang]/` (`generateStaticParams` + `dynamicParams = false`): `/en` y `/es` se prerenderizan y cualquier otro segmento es 404. El inglés se sirve en `/` (la URL que Google ya tenía indexada) con un rewrite en `next.config.ts`, y `/en` redirige con 308 a `/` para no duplicar contenido. Todo lo aplica Vercel en el edge: no hay `proxy.ts` ni funciones.
- **Sin detección automática**: no se redirige por `Accept-Language` (Googlebot casi nunca lo envía y Google desaconseja redirigir entre idiomas en URLs con contenido). El cambio es manual, con enlaces reales en cada skin (`<a hreflang lang>`, funcionan sin JS). Cambiar de idioma navega y vuelve a raw-bw.
- **Textos de interfaz**: `src/i18n/dictionaries/{en,es}.json`; `en.json` define el tipo `Dictionary`, así que a `es.json` no le puede faltar una clave. `src/i18n/config.ts` tiene los idiomas, las rutas (`localePath`, `localeUrl`) y los enlaces de idioma.
- **Server vs. cliente**: `getProfile` y `getDictionary` importan todos los idiomas y solo se usan en el servidor. Las skins lazy usan `loadProfile`/`loadDictionary` (`loaders.ts`), con un chunk por idioma: en `/es` nunca se descarga el inglés.
- **SEO**: `<html lang>` por ruta, canonical por idioma, `hreflang` (`en`, `es`, `x-default` → `/`) en el `<head>` y en el sitemap, `og:locale` + `og:locale:alternate`, `inLanguage` en el JSON-LD (las entidades `WebSite` y `Person` son las mismas en ambos idiomas) e imagen social con texto y `alt` por idioma.
- **404**: como el root layout está bajo `[lang]`, las URLs que no existen las atiende `src/app/global-not-found.tsx` (flag `experimental.globalNotFound`), bilingüe y con `lang`. Importa `globals.css` antes que su CSS Module: su CSS se incluye en todas las páginas y el orden de `@layer` lo fija la primera hoja.

## Skins

| Skin        | Carpeta               | Tipo             | Cuándo se carga                         |
| ----------- | --------------------- | ---------------- | --------------------------------------- |
| `raw-bw`    | `src/skins/raw-bw`    | Server Component | Siempre: es el único contenido del HTML |
| `raw-color` | `src/skins/raw-color` | Client Component | Bajo demanda, desde el selector         |
| `brutalist` | `src/skins/brutalist` | Client Component | Bajo demanda, desde el selector         |

- **raw-bw** es el contenido canónico: lo que indexa Google y lo que ve quien navega sin JS. Un solo `<h1>`, sin contenido duplicado ni oculto.
- El **`SkinSwitcher`** (`src/components/SkinSwitcher/`) es el único JS de la carga inicial. Recibe raw-bw como `children` (ya renderizado en el servidor) y nunca lo descarta.
- Las otras skins son chunks separados (JS + CSS + fuentes con `preload: false`) que se descargan **por intención**: `pointerenter` (hover), `focus` (teclado) o `touchstart` (móvil) sobre su icono. Quien no explora no paga nada.
- Al seleccionar, el cambio usa la **View Transitions API** (`document.startViewTransition` + `flushSync`); sin soporte o con `prefers-reduced-motion`, cambia sin animación. Si el chunk no carga, se queda la skin actual. La elección no se persiste: cada visita entra en raw-bw.

## Analítica

Google Analytics 4 directo (sin Tag Manager ni `@next/third-parties`, cuyo componente no permite elegir cuándo cargar), en `src/components/Analytics/`. `gtag.js` (~180 KB, la mitad sin usar) se carga con `next/script` en `lazyOnload`: cuando el navegador queda libre después del `load`, sin competir por la red con el JS y las imágenes de la página (con red lenta, el `load` llegaba hasta 1.3 s antes). Un snippet inline (sin request) crea el `dataLayer` de entrada: la página vista y los eventos esperan ahí hasta que llega `gtag.js`. El costo, aceptado: una visita que se va antes de ese momento no se cuenta. Solo en el deploy de producción de Vercel (`VERCEL_ENV === 'production'`, leído en el build): `next dev`, los previews y las corridas locales (E2E, Lighthouse) no cuentan como visitas.

- **Automático (medición mejorada de GA4)**: páginas vistas por idioma, fuente del tráfico, scroll y clics salientes (GitHub, LinkedIn, proyectos).
- **Eventos propios** (`src/utils/analytics.ts`, tipados, sin datos personales): `email_copy` (evento clave: intención de contacto), `skin_change` (`skin`) y `theme_change` (`theme`). Los componentes llaman a `trackEvent`, no a la librería.
- **Aviso de privacidad** (`src/app/[lang]/privacy/`): `/privacy` y `/es/privacy`, enlazado desde el footer de las 3 skins. Estático, sin JS, `noindex` y fuera del sitemap. Cubre el aviso de privacidad de la Ley 1581 de 2012 (Decreto 1377, art. 15) y la sección 7 de los términos de Google Analytics (aviso del uso de GA y sus cookies, y el enlace a "How Google uses information…"). Los textos viven en `notice.tsx`, no en los diccionarios (las skins lazy los cargarían sin usarlos); al cambiarlos se actualiza `NOTICE_UPDATED`. Enlaza a los avisos de terceros (`/licenses.txt`). Declara una retención de 14 meses: debe coincidir con la de la propiedad de GA4 (Admin → Retención de datos). No hay banner de consentimiento: decisión consciente, que no cubre el opt-in que exige la UE/UK para la cookie `_ga`.

## Seguridad y resiliencia

- **Headers** (`next.config.ts`, en todas las rutas, aplicados por Vercel en el edge): `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`, `X-Frame-Options` y una CSP con `frame-ancestors`, `object-src`, `base-uri` y `form-action`. Sin `script-src` a propósito: en una página prerenderizada los scripts inline de Next (y GA) exigirían `'unsafe-inline'`, y un nonce obligaría a renderizar en cada request.
- **Avisos de terceros** (`src/app/licenses.txt/route.ts`): `/licenses.txt`, texto estático generado en el build y `noindex`. MIT, Apache-2.0 y la SIL OFL piden que el aviso acompañe cada copia, y ni el JS minificado ni los subconjuntos de fuentes lo conservan completo. Un test exige que estén todas las fuentes de las skins; los paquetes que llegan al navegador se revisan a mano al agregar una dependencia de producción.
- **Skins que fallan**: si una skin lazy lanza un error al renderizar, `SkinErrorBoundary` vuelve a raw-bw (lo anuncia como un cambio normal) en vez de tumbar la página.
- **Año del footer**: raw-bw está prerenderizada; `CurrentYear` hidrata con el año del build (sin mismatch) y luego muestra el año actual, sin redeploy.

## Tema y accesibilidad

- **Claro/oscuro**: por defecto sigue al sistema (`color-scheme: light dark`). Cada skin pinta con `light-dark()`, así que forzar `color-scheme` re-tematiza toda la página. El `ThemeToggle` (junto al selector de skins) guarda la elección en `localStorage` y la aplica en `<html data-theme>`. Un script inline en `<head>` (`src/utils/theme.ts`) la restaura antes del primer paint, sin flash. Sin JS, manda el sistema.
- **Color de la UI del navegador**: las `<meta name="theme-color">` del viewport siguen al sistema con `media`. Con un tema elegido a mano se agrega otra meta sin `media` al inicio del `<head>` (el navegador usa la primera que aplica). Las de React no se editan: al hidratar, React agregaría copias.
- **Preferencias del usuario**: `prefers-reduced-motion` desactiva animaciones y View Transitions; `prefers-contrast: more` quita la estática y refuerza los tonos atenuados; `forced-colors` (alto contraste de Windows) oculta los overlays y marca la skin activa con colores de sistema.
- **Email**: `CopyEmail` copia la dirección al portapapeles en vez de abrir el cliente de correo, con un toast flotante (sobre la barra de ajustes, no desplaza el contenido) que también anuncian los lectores de pantalla (`role="status"`). Sin JS, sin Clipboard API, si falla la copia o con clicks modificados (nueva pestaña, etc.) sigue siendo un `mailto:` normal.
- **Screenshots en táctil**: en raw-bw las imágenes son grises y toman color con hover. Sin hover (`hover: none`) toman color al cruzar el centro de la pantalla (`animation-timeline: view()`); sin soporte o con `prefers-reduced-motion`, quedan a color.
- **Navegación**: skip link a `<main id="main">` (todas las skins lo tienen), foco visible, landmarks y radios nativos en el selector.
- **Tests**: el contrato de skins corre `axe-core` sobre cada skin en jsdom. El contraste lo verifica el E2E en Chrome (jsdom no calcula colores): todas las paletas cumplen WCAG AA en ambos temas.

El detalle de la decisión y las alternativas descartadas está en [`design/README.md`](design/README.md), junto a los mockups originales.

## Estructura

```
src/
├── app/                  # App Router: manifest, robots, sitemap, licencias, iconos, 404 global
│   └── [lang]/           # Layout (metadata), página, aviso de privacidad e imágenes sociales
├── assets/
│   ├── fonts/og/         # TTF solo para la imagen social (next/og no lee woff2)
│   └── images/projects/  # Screenshots (masters WebP), importados estáticamente
├── components/
│   └── SkinSwitcher/     # Selector de skins (client)
├── content/              # profile.{en,es}.json, tipos, loaders y registro de imágenes
├── i18n/                 # Idiomas, rutas, diccionarios de UI y sus loaders
├── skins/                # Una carpeta por skin: componente, CSS Module y fuentes
├── styles/globals.css    # Reset, tokens y capas globales
├── test/                 # Utilidades de test compartidas (contrato de skins)
└── utils/                # Constantes y helpers de SEO
e2e/                      # Playwright: navegador real, axe y Lighthouse
```

No hay carpeta `public/`: favicon (`icon.svg` con versión oscura + `favicon.ico`, `apple-icon.png`, `icon1/2.png` para el manifest), manifest, robots, sitemap e imágenes sociales viven en `src/app/`.

El dominio anterior (`portfolio-six-blond-30.vercel.app`) redirige con un 308 al actual desde `next.config.ts`, para conservar lo que Google ya indexó.
