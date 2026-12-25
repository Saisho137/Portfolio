# Guías

Cómo trabajar en el repo. El porqué de cada parte está en [arquitectura](architecture.md).

## Editar el contenido

Se tocan `src/content/profile.en.json` y `profile.es.json` (los textos traducidos; URLs, fechas, ids de imagen, tags y certificaciones iguales en ambos, y la misma cantidad de logros, honores, idiomas y skills por categoría). Los textos de interfaz están en `src/i18n/dictionaries/`. Los campos opcionales (`description`, `url`, `tags`, fechas, `degree`, `highlights`, `honors`, `email`) aparecen en las skins cuando tienen valor. Todas las fechas van como `YYYY-MM` y cada skin las formatea con `Intl` en su idioma (`Mar 2026` / `mar 2026`). La experiencia va con los cargos actuales primero (sin `end`; el primero es el principal: "Currently" y `worksFor` del JSON-LD) y luego por fecha de fin; las certificaciones, de la más reciente a la más antigua. Los nombres de herramientas no se traducen; las categorías y los conceptos de skills sí.

Para agregar una imagen de proyecto:

1. Componer la imagen con el mismo estilo que las demás: ventana de frente (sin inclinación) sobre un degradado propio del proyecto, de la misma familia que los otros (saturación y luminosidad parecidas, otro tono). En raw-bw las imágenes se ven en gris hasta el hover: en reposo las cards quedan parejas y el color de cada una aparece con la interacción. Las actuales están hechas con [PostSpark](https://postspark.app/).
2. Exportarla en PNG, de 1920 px de ancho o más. 16:10 es lo ideal; 16:9 (el export gratis de PostSpark) también sirve.
3. `npm run images -- ruta/mi-proyecto.png`: la recorta a 16:10 como lo hace la card (`cover`, anclada arriba: los lados por igual y luego el borde inferior) y la deja en `src/assets/images/projects/mi-proyecto.webp`, a 1920 px de ancho como máximo y calidad 90, sin metadatos. El nombre del archivo es el del original.
4. Registrarla en `src/content/images.ts` con un id.
5. Referenciarla en el JSON: `"image": { "id": "mi-proyecto", "alt": "…" }`.

Un id inexistente rompe el build, y hay tests que verifican que no queden imágenes sin uso.

El master no es lo que se descarga: `next/image` genera el `srcset` y Vercel entrega AVIF (o WebP si el navegador no lo soporta) del ancho que pide `sizes`. Por eso el master solo necesita los píxeles de la variante más grande: una card mide como máximo 34rem, que en pantallas 3x pide la de 1920 px (`images.deviceSizes` en `next.config.ts` no ofrece anchos mayores). Si cambia el layout de las cards, hay que volver a medir su ancho y actualizar `sizes` en `RawBwSkin.tsx`.

## Agregar una skin

1. Crear `src/skins/<nombre>/` con un componente `'use client'` exportado por defecto que reciba `SkinProps` (`profile`, `dict`, `lang`) y no importe `@/content` ni `@/i18n/dictionaries` (metería todos los idiomas en su chunk), su CSS Module dentro de `@layer skin` y sus fuentes con `next/font` y `preload: false`. Sus textos van en los diccionarios, y los enlaces de idioma salen de `getLanguageLinks`.
2. Registrarla en `src/components/SkinSwitcher/skins.ts` (`SkinId`, `loaders`), su nombre en `settings.skins` de cada diccionario y agregar su icono en `OPTIONS`.
3. Agregar su spec usando `itFulfillsTheSkinContract` de `@/test/skinContract`, que corre por idioma: un `<h1>`, todas las secciones con su enlace en la nav principal, todo el contenido del JSON, enlaces a cada idioma, el enlace al aviso de privacidad en el footer y ningún texto de otro idioma.

## Convenciones

- Imports absolutos con el alias `@/` → `src/`. El orden lo valida ESLint (`import/order`); VS Code no reordena imports (`.vscode/settings.json`) para no pelear con esa regla.
- Formato: `.editorconfig` es la fuente única de espacios (indentación, LF, newline final) para todos los archivos y Prettier lo lee; `.prettierrc` solo tiene el estilo que difiere de los defaults; `.gitattributes` fuerza LF en git. VS Code formatea con Prettier al guardar y aplica los fixes de ESLint.
- Estilos: CSS Modules nativos. Los selectores globales y los tokens comunes van en `globals.css`; cada skin define su paleta con `light-dark()` dentro de `@layer skin`.
- Tamaños: escala fluida de [Utopia](https://utopia.fyi) en `globals.css` (`--step--2` … `--step-5` para texto, `--space-3xs` … `--space-3xl` y pares como `--space-s-m` para espacios). Todo crece linealmente entre 320 px y 1440 px de viewport (base de 16 a 18 px, ratio de 1.2 a 1.25) y queda fijo fuera de ese rango. Las skins eligen el paso según el rol (`step-0` el texto base, `step-1` subtítulos y lede, `step-3` los h2) en vez de escribir `clamp()` propios. Todo va en `rem` (+ `vw`), así que respeta el tamaño de letra que la persona configura en el navegador; los `px` quedan para bordes y outlines. Excepciones: los tamaños display (nombre, enlaces de contacto, 404) están calibrados para llenar su línea y dependen sobre todo de `vw` (los de raw-bw crecen más de 2.5×, así que con zoom no llegan al 200% que pide WCAG 1.4.4), y la geometría de layout (rail y logo de brutalist, sangría en `ch` de raw-color). Para cambiar la escala se regenera en utopia.fyi con esos parámetros.
- Tests unitarios junto al archivo que prueban (`*.spec.ts(x)`), con `user-event` para las interacciones (`fireEvent` solo donde no alcanza, p. ej. `touchstart`). Los de navegador, en `e2e/`.
- TypeScript estricto más `noUncheckedIndexedAccess`, `noUnusedLocals/Parameters` y `noFallthroughCasesInSwitch`. ESLint exige imports de solo tipos con `type` (no arrastran módulos al bundle), `eqeqeq` y sin `console.log`.
- Commits con [Conventional Commits](https://www.conventionalcommits.org/): `tipo(scope): descripción`.
- Dependencias: versiones exactas. `.npmrc` fija `min-release-age=2`: `npm install` solo resuelve versiones publicadas hace más de 2 días (defensa ante paquetes comprometidos que se retiran en horas). `npm ci` no se ve afectado porque respeta el lockfile. También prohíbe dependencias por git o URL (`allow-git`/`allow-remote=none`) y hace fallar la instalación si un paquete trae scripts de instalación que no estén en `package.json#allowScripts` (`strict-allow-scripts`). Dependabot (`.github/dependabot.yml`) abre cada lunes un PR agrupado de minor/patch, con el mismo margen de 2 días (`cooldown`; los parches de seguridad no esperan). ESLint, TypeScript y `@types/node` tienen los majors bloqueados (ver los motivos en el archivo).

## Pruebas en navegador (`e2e/`)

Fuera de `prepush`: se corren cuando se quiere validar en navegador, y en CI (solo `desktop` y `mobile`). Playwright con el Chrome instalado (`channel: 'chrome'`, no descarga navegadores). Por defecto levanta `next start` en el puerto 3100, así que antes hay que correr `npm run build`. Con `BASE_URL` prueba un sitio desplegado.

- **desktop**: rutas, redirects, 404, aviso de privacidad y headers de seguridad; head SEO y JSON-LD por idioma; axe con contraste en las 3 skins × 2 idiomas × 2 temas; que las skins lazy solo descarguen el idioma activo; navegación sin JS; tema + `theme-color` + persistencia; copiar el email (portapapeles, toast que no mueve nada).
- **mobile** (Pixel 7, táctil): las screenshots toman color al cruzar el centro de la pantalla, y quedan a color con reduced motion.
- **visual**: captura de página completa de cada skin × tema × idioma, más el aviso de privacidad, comparada píxel a píxel (sin tolerancia) con las baselines de `e2e/visual.spec.ts-snapshots/`. Reloj fijo (el año del footer no cambia las capturas), sin animaciones y sin los overlays de grano/estática (ruido que solo engorda los PNG). Las baselines dependen del render de fuentes del sistema (sufijo `-darwin`): tras un cambio visual intencional se regeneran y se revisan antes del commit.
- **lighthouse**: accesibilidad, buenas prácticas, SEO y agentic browsing en 100 siempre. Performance tiene margen porque medida desde una máquina varía con la red (el mismo deploy da 95–100 en corridas seguidas): ≥ 90 en local (sin CDN) y ≥ 95 con la mediana de 3 corridas en `test:lighthouse`. `LH_MIN_PERFORMANCE` cambia el umbral. Imprime los puntajes reales.

## Git hooks

[Husky](https://typicode.github.io/husky/) los instala al hacer `npm ci` (script `prepare`):

- **`commit-msg`**: [commitlint](https://commitlint.js.org/) valida [Conventional Commits](https://www.conventionalcommits.org/) (`tipo(scope): descripción`, scope opcional) con la descripción en menos de 40 caracteres (`commitlint.config.mjs`).
- **`pre-push`**: exige el árbol limpio (si no, validaría el trabajo sin commitear en vez de lo que se sube), corre `npm run prepush` y falla si este corrigió archivos: hay que commitear las correcciones y volver a hacer push.

## CI

GitHub Actions (`.github/workflows/ci.yml`) en cada PR y push a `main`: las variantes de solo verificación de `prepush` (`format:check`, `lint`, `typecheck`, `test`, `build`), más `knip`, `npm audit` de lo que se publica (falla desde severidad alta) y Playwright `desktop` + `mobile` contra el build. Quedan fuera `visual` (las baselines son `-darwin`, en Linux no coinciden) y `lighthouse` (apunta a producción). Node y npm salen del campo `volta`. Sube `coverage/lcov.info` siempre y los traces de Playwright si falla. Las actions van fijadas por SHA y Dependabot las actualiza cada mes.

`main` está protegida (ruleset `main-protection`; los admins del repo pueden saltárselo): solo se cambia por PR, con el CI en verde y la rama al día con `main`, las conversaciones resueltas y sin force push ni borrado.
