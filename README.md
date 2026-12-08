# Yance Lean — Portfolio

A responsive personal portfolio for Arduino and web development, IoT projects, and photojournalism. Its Works section features SMART SORT, a solar-powered Arduino waste bin that identifies wet waste, paper, and cans for automatic sorting.

The home page includes a scroll- and drag-controlled 3D artwork carousel, and the About section presents the profile in a layered dossier layout.
The navigation is available through an accessible hamburger menu. JetBrains Mono is used for body and interface text, with Bonny and Tritopani for editorial headings and display lettering.

## Requirements

- Node.js 20.19 or newer
- npm

## Run locally

```sh
npm install
npm run dev
```

Vite prints the local development URL after startup.

## Available scripts

- `npm run dev` — start the development server
- `npm run build` — create the production site in `dist/`
- `npm run preview` — preview the production build locally
- `npm run lint` — check JavaScript with ESLint

## Deploy to Vercel

Import the repository into Vercel. The included `vercel.json` configures the Vite build and `dist/` output directory.

## Portfolio images

Place these image files in the project root to show the intended portfolio imagery:

- `angas.jpg` — featured hero image and About profile
- `winning1.jpg` and `winning2.jpg` — photojournalism gallery
- `photo1.jpg` up to `photo5.jpg` — artwork carousel on `artwork.html`

When an image is unavailable, the page displays a styled placeholder instead.

## Local fonts

JetBrains Mono regular and medium, Bonny, and Tritopani are stored in `assets/fonts/` and loaded locally. The connected Dancing Script display font on the home-page title is served by Google Fonts.

## External services

Tailwind CSS is compiled into the production build. Lucide icons and the EmailJS client are loaded from their respective CDNs. The contact form uses the EmailJS service and template configured in `script.js`.
