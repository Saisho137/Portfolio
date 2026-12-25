# Seguridad

Solo recibe correcciones la versión publicada en [santiago-betancur-duque.vercel.app](https://santiago-betancur-duque.vercel.app), que es la de la rama `main`.

## Reportar una vulnerabilidad

No abras un issue público. Usa [Report a vulnerability](https://github.com/Saisho137/Portfolio/security/advisories/new), que solo puedo leer yo, con la URL, los pasos para reproducirla y el impacto. Puedes escribir en español o en inglés.

Es un proyecto personal: no hay un tiempo de respuesta garantizado ni recompensas.

## Límites conocidos

Son decisiones tomadas, no hace falta reportarlas. El motivo está en la [arquitectura](docs/architecture.md#seguridad-y-resiliencia).

- **La CSP no tiene `script-src`.** La página se prerenderiza con scripts en línea y no recibe datos de quien la visita: no hay formularios, cuentas ni base de datos.
- **Google Analytics 4** es el único script de terceros. El [aviso de privacidad](https://santiago-betancur-duque.vercel.app/es/privacy) dice qué mide.
