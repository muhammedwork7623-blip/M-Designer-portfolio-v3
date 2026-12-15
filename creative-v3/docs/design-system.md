# M DESIGNER V3 — Design system

## Direction

**B — cinematic M.** The opening creates a compact blue-lit gallery around the supplied M mark, then hands off to a light, readable project archive. The deep navy is limited to the hero scene and contact panel; the work catalogue stays on a pale surface so original artwork colors remain untouched.

## Palette

| Token | Value | Use |
| --- | --- | --- |
| `--paper` | `#F4F5F9` | Main canvas |
| `--surface` | `#FFFFFF` | Cards and catalogue |
| `--surface-soft` | `#EDEFF6` | About section and image frames |
| `--ink` | `#0B1226` | Main text |
| `--ink-2` | `#333C55` | Supporting text |
| `--muted-soft` | `#6C7591` | Soft non-text detail |
| `--muted` | `#5C6782` | Contrast-adjusted secondary text |
| `--muted-2` | `#98A1B8` | Quiet UI details |
| `--line` | `#DFE3EE` | Borders |
| `--line-strong` | `#CBD2E3` | Inputs and stronger dividers |
| `--blue` | `#105EFE` | Primary identity |
| `--blue-strong` | `#0C4DE0` | Links and selected states |
| `--blue-deep` | `#0A2E8C` | Deep blue accents |
| `--blue-wash` | `#E8EEFF` | Focus-adjacent and soft surfaces |
| `--blue-soft` | `#D6E2FF` | Subtle borders |
| `--navy` | `#071033` | Scene and contact stage |
| `--green` | `#0F9D58` | Reserved for semantic success |

## Type, grid and interaction

- Arabic: IBM Plex Sans Arabic; English: Archivo. Both are loaded with `display=swap`, with system fallbacks.
- Main content max width is 1320px. The outer gutter scales from 18px on phones to 72px on wide displays.
- Body copy is 14–16px with generous line-height. Section titles range from 29px on phones to 46px on large screens; hero title scales to 76px.
- Controls have at least 38px high touch targets; primary actions are 44–48px. Inputs have visible focus rings and active filter chips use the brand blue.
- Cards preserve each source image's aspect ratio. Detail views use `object-fit: contain`; artwork is not cropped or color-filtered.
- The source slate `#6C7591` falls to 4.20:1 on the `#F4F5F9` paper background, so secondary text uses the darker existing palette neighbor `#5C6782` (5.19:1). The original slate remains available for non-text details.
- Reduced motion disables smooth scrolling and shortens transitions. The 3D scene does not run a continuous render loop.

## Logo and scene

The original transparent 2048×2048 PNG is preserved at `source-assets/logo-original.png`; the production image is a transparent 1024×1024 lossless WebP in `public/brand/`. The transparent alpha bounds scale from `(277, 388, 1772, 1661)` to `(136, 192, 888, 833)`. The copied source is byte-identical to the attachment; comparing visible pixels after high-quality resize returns no difference. No vector or matching 3D mesh was available, so the logo is a textured plane. Three.js adds separate meshes for the backplate, frames, platform, ring and lit trim around it. An HTML/CSS scene fallback stays available for unsupported or lost WebGL.

## Content source

Counts, labels, categories, IDs and image variants are generated from the current root `assets/js/data.js`. Images use its existing WebP and JPEG files under `assets/img/`. The current verified dataset is 78 works, 90 available formats, 39 client brands and 9 categories.
