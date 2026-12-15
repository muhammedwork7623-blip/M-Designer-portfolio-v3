# V3 dependencies and verification

## Runtime and build tools

| Package | Pinned version | Role |
| --- | --- | --- |
| `three` | `0.187.0` | WebGL scene, real scene meshes, textures and renderer |
| `vite` | `8.4.4` | Local development server and static production build |
| `typescript` | `7.0.2` | Type checks for the V3 app and scene |
| `@types/three` | `0.187.0` | Three.js API type definitions matching the runtime version |
| `@types/node` | `26.6.12` | Types for Vite's Node configuration |
| `axe-core` | `4.14.1` | Development-only WCAG rules run in the browser smoke check |

The project uses one package manager and one committed lockfile: `package-lock.json`. [Vite's official getting-started guide](https://vite.dev/guide/) lists Node.js 20.19+ or 22.12+; this environment runs Node.js 26.13.1 and npm 11.20.0. No framework, animation library, image toolchain or runtime server package was added.

## Checks performed before install

- Registry metadata checked for each direct package, including latest published version, ownership/maintainers, lifecycle scripts, license and OSV result.
- NPMScan transitive analysis resolved 44 packages to depth 3: 0 known vulnerabilities, 0 unresolved packages, no truncation.
- License checks passed for the original five direct packages. Licenses are MIT (`three`, `vite`, both type packages) and Apache-2.0 (`typescript`).
- `axe-core@4.14.1` was scanned separately before addition: MPL-2.0, no install scripts, and no known vulnerabilities reported.

## Checks after install

- `npm install` completed in `creative-v3/`, updated its package manifest and lockfile, and wrote dependencies only under its ignored `node_modules/`.
- `npm ls --depth=0` confirmed all six pinned direct packages.
- `npm audit` reported 0 vulnerabilities.
- `npm run typecheck`, `npm test`, `npm run build`, staging and static-route/bundle-budget checks all pass.

The current build contains 223,683 bytes of static HTML, 25,575 bytes of CSS, a 38,579-byte controller bundle, and a 539,838-byte deferred Three.js chunk (133,443 bytes gzip). The scene loads separately after the hero enters the viewport; its budget is separate from the first interaction code.
