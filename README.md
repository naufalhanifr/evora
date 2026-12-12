# Evora Studio website

Portfolio and services site for Evora Studio (Naufal Hanif R., product designer). Static Next.js site, no backend.

## Stack

- Next.js 15 (App Router, every route statically generated), React 19, TypeScript
- Tailwind CSS v4, design tokens in `app/globals.css`
- GSAP ScrollTrigger drives the reveals and the Dribbble grid drift, Lenis the smooth scroll, Motion the parallax; CSS handles the rest
- No analytics and no third-party requests (CSP is `default-src 'self'`, see `next.config.ts`)

## Run

```bash
npm install
npm run dev     # http://localhost:3000
npm run build
npm run lint
```

## Where things live

| Path | What |
|------|------|
| `content/site.ts` | All copy, links, services, Dribbble shots and project data |
| `app/page.tsx` | Home |
| `app/services/[slug]/page.tsx` | Service detail (product-design, web-development, mobile-app-development) |
| `app/work/[slug]/page.tsx` | Case study template. Fill `projects` in `content/site.ts` to publish one |
| `app/not-found.tsx` | 404 |
| `components/` | Header, Footer, Hero, Evo mascot, Dribbble grid, shared UI blocks |
| `public/images/` | Dribbble shots, Evo layers, blurred work covers |

## Adding a case study

Add an entry to `projects` in `content/site.ts` using the `Project` type. The page, sitemap entry and OG image are generated from it. `/work/template` shows the placeholder layout in `npm run dev` only.

## Contact links

Email, LinkedIn and Dribbble URLs are set once in `site` inside `content/site.ts`.
