# Portfolio — Santiago Betancur Duque

[![CI](https://github.com/Saisho137/Portfolio/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Saisho137/Portfolio/actions/workflows/ci.yml) [![Licencia del código: MIT](https://img.shields.io/badge/c%C3%B3digo-MIT-blue)](LICENSE) [![Contenido: todos los derechos reservados](https://img.shields.io/badge/contenido-derechos%20reservados-lightgrey)](NOTICE.md)

**[Ver el sitio → santiago-betancur-duque.vercel.app](https://santiago-betancur-duque.vercel.app/es)**

Mi portfolio: una sola página estática, en inglés (`/`) y español (`/es`), que se puede ver con tres estilos ("skins") bajo la misma URL. Todo con HTML y CSS nativos: sin Canvas, WebGL ni librerías de animación.

| raw-bw (por defecto)                                                                                         | raw-color                                                                                                 | brutalist                                                                                            |
| ------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| ![Estilo raw-bw: HTML crudo en blanco y negro, con cada caja punteada y etiquetada](docs/images/raw-bw.webp) | ![Estilo raw-color en modo oscuro: HTML crudo con las etiquetas a color](docs/images/raw-color-dark.webp) | ![Estilo brutalist: tinta roja sobre papel blanco, con un dibujo a mano](docs/images/brutalist.webp) |
| HTML crudo en blanco y negro                                                                                 | HTML crudo con etiquetas a color                                                                          | Inspirado en utrecht.jp                                                                              |

## Lo destacado

- **100 en Lighthouse** en accesibilidad, buenas prácticas y SEO, exigido por las pruebas.
- **Funciona sin JavaScript:** la skin por defecto es HTML prerenderizado. Las otras dos se descargan solo si muestras intención de abrirlas.
- **Accesible:** contraste WCAG AA verificado en las 3 skins × 2 temas × 2 idiomas, navegación por teclado y respeto por `prefers-reduced-motion`, `prefers-contrast` y `forced-colors`.
- **Bilingüe de verdad:** rutas, metadata, JSON-LD, imagen social y 404 por idioma. Cada visita descarga solo el suyo.
- **Una fuente de verdad:** todo el contenido sale de un JSON por idioma, con tipos y un test de paridad.

## Cómo empezar

Necesitas Node.js 24 y npm 11.10 o posterior (sin llegar al 12); con otras versiones la instalación falla (`EBADDEVENGINES`). [Volta](https://volta.sh/) usa solo las versiones exactas de `package.json`. Ya [no se mantiene](https://github.com/volta-cli/volta#readme) y recomienda [mise](https://mise.jdx.dev/): sigue funcionando, pero es una migración pendiente.

```sh
git clone https://github.com/Saisho137/Portfolio.git
cd Portfolio
npm ci
npm run dev   # http://localhost:3000
```

No hacen falta variables de entorno ni cuentas. El build descarga las fuentes de Google Fonts, así que necesita internet, y las pruebas en navegador usan el Chrome instalado.

| Script                    | Qué hace                                                                                    |
| ------------------------- | ------------------------------------------------------------------------------------------- |
| `npm run dev`             | Servidor de desarrollo                                                                      |
| `npm run build`           | Build de producción                                                                         |
| `npm run start`           | Sirve el build                                                                              |
| `npm run lint[:fix]`      | ESLint (tras `next typegen`: los tipos de imágenes viven en `next-env.d.ts`, no versionado) |
| `npm run typecheck`       | `next typegen` + `tsc --noEmit`                                                             |
| `npm run knip`            | Archivos, exports y dependencias sin uso (fuera de `prepush`, corre en CI)                  |
| `npm run test`            | Vitest una vez, siempre con coverage                                                        |
| `npm run test:watch`      | Vitest en modo watch                                                                        |
| `npm run test:e2e`        | Playwright contra el build local (correr `build` antes)                                     |
| `npm run test:visual`     | Solo la regresión visual (`-- --update-snapshots` regenera las baselines)                   |
| `npm run test:lighthouse` | Lighthouse estricto contra producción                                                       |
| `npm run format`          | Prettier (`format:check` solo verifica)                                                     |
| `npm run images -- <img>` | Convierte screenshots en masters WebP (ver la [guía](docs/guides.md#editar-el-contenido))   |
| `npm run prepush`         | Lint fix + format + typecheck + test + build                                                |

Antes de cada push, un hook corre `npm run prepush`: corrige lo que puede y falla si queda algo pendiente. El coverage mínimo es 85% en líneas, sentencias y funciones, y 80% en ramas.

## Stack

- [Next.js 16](https://nextjs.org/) (App Router, Turbopack, prerender estático) + [React 19](https://react.dev/)
- TypeScript 6
- CSS nativo: CSS Modules, `@layer`, nesting, `light-dark()`, `color-mix()`, unidades `dvh`/`svh`, tipografía y espaciado fluidos con [Utopia](https://utopia.fyi)
- [Vitest](https://vitest.dev/) + [Testing Library](https://testing-library.com/) (`user-event`)
- [Playwright](https://playwright.dev/) + [axe](https://github.com/dequelabs/axe-core-npm) + [Lighthouse](https://github.com/GoogleChrome/lighthouse) para las pruebas en navegador real
- [Knip](https://knip.dev/) para código, exports y dependencias sin uso
- ESLint 9 (flat config, `typescript-eslint` type-aware) + Prettier
- [Volta](https://volta.sh/) para fijar Node.js y npm, y `devEngines` en `package.json` para exigirlas
- Google Analytics 4 (gtag.js con `next/script`)
- [sharp](https://sharp.pixelplumbing.com/) para preparar las imágenes de proyectos

## Documentación

- [Arquitectura](docs/architecture.md): contenido, idiomas, skins, analítica, seguridad, tema y accesibilidad.
- [Guías](docs/guides.md): editar el contenido, agregar una skin, convenciones, pruebas, hooks y CI.
- [Diseño](docs/design/README.md): los mockups originales, la decisión y las alternativas descartadas.
- [Seguridad](SECURITY.md): cómo reportar una vulnerabilidad.

## Licencia

El **código** está bajo la [licencia MIT](LICENSE). El **contenido personal** no: todos los derechos reservados. En resumen, y sin reemplazar esos textos:

- ✅ Usar, cambiar y publicar el código y el diseño, también para tu propio portfolio, si conservas el aviso de la licencia.
- ❌ Reutilizar mis textos, mi CV, mis imágenes o mi nombre, o presentarte como yo.

El detalle de qué cubre cada una, y del material de terceros, está en [NOTICE.md](NOTICE.md). Las fuentes y los paquetes conservan sus licencias: [`/licenses.txt`](https://santiago-betancur-duque.vercel.app/licenses.txt).
