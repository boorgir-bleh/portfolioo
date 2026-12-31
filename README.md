# Janhavi Kokaje · Portfolio

A fast, accessible personal portfolio with a terminal-inspired design, built with **Astro** and **Tailwind CSS** and deployed on **Netlify**.

## Features

- Single-page layout: intro, about, experience, projects, skills, education, certifications, achievements, notes
- Dark theme by default with a light-mode toggle; keyboard-friendly navigation and visible focus states
- Animated terminal hero card and fade-in sections (respects reduced-motion settings)
- Live LeetCode stats fetched at build time, with an offline fallback
- Contact form handled by Netlify Forms
- All content lives in JSON files, so updating the site never means touching layout code

## Editing content

| What | File |
| --- | --- |
| Name, headline, bio, links, status | `src/data/site.json` |
| Experience | `src/data/experience.json` |
| Projects | `src/data/projects.json` |
| Skills | `src/data/skills.json` |
| Education | `src/data/education.json` |
| Certifications | `src/data/certifications.json` + files in `public/certificates/` |
| Achievements | `src/data/achievements.json` |
| Notes | `src/data/notes.json` |

## Running locally

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # production build in dist/
```

Set `LEETCODE_OFFLINE=1` to skip the LeetCode request during builds.

## Tech

Astro · Tailwind CSS v4 · TypeScript · Netlify
