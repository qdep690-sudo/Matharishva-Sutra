# Adding & Publishing Blog Posts

Each blog post is a separate Markdown (`.md`) file inside `frontend/src/content/blog/`. The site automatically loads every `.md` file in this folder — no code edits are needed.

## 1. Create a New Post

1. Copy any existing `.md` file in this folder and rename it (for example, `morning-breathwork-basics.md`).
2. Fill in the frontmatter block at the top of the file:

```yaml
---
title: "Morning Breathwork Basics"
slug: "morning-breathwork-basics"
category: "Yoga"
summary: "A short one- or two-sentence overview shown on blog cards and search snippets."
coverImage: "/images/pranayama-meditation.jpg"
author: "Editorial Team"
date: "2026-12-23"
draft: true
---
```

### Field Reference

| Field | Required | Notes |
| --- | --- | --- |
| `title` | Yes | Displayed as the post headline and browser tab title. |
| `slug` | Yes | URL-safe unique identifier used in `/blog/<slug>`. |
| `category` | Yes | Must be one of: `Ayurveda`, `Yoga`, or `Courses`. |
| `summary` | Yes | Short teaser shown on `/blog` cards and meta description. |
| `coverImage` | No | Path under `frontend/public/images/...`. Leave empty (`""`) or omit to show the built-in placeholder. |
| `author` | Yes | Team or verified author name. |
| `date` | Yes | ISO date format (`YYYY-MM-DD`). Posts sort newest first. |
| `draft` | Yes | `true` hides the post on production builds while keeping it visible in local `vite dev`. |

## 2. Drafts vs. Publishing

- **Local development (`npm run dev --workspace=frontend`):** Posts with `draft: true` appear normally with a **Draft** badge so you can preview layout, links, and formatting.
- **Live / production build (`npm run build`):** Posts with `draft: true` are **automatically excluded** from `/blog`, `/blog/<slug>`, and the latest-3 strips on the Ayurveda, Yoga, and Courses pages.
- **To publish a post:** Change `draft: true` to `draft: false`, commit, and redeploy.

## 3. Supported Markdown

- Headings: `## Section Heading` and `### Subheading`
- Bold and italic: `**bold**` and `*italic*`
- Lists: `- Bullet item` and `1. Numbered item`
- Links: `[Courses page](/courses)` (internal links open in the same tab)
- Quotes: `> Short note or takeaway`
- Horizontal divider: `---`

## 4. Content Guidelines

- Avoid cure claims, invented statistics, or unverified testimonials.
- For **Courses** posts, note that fees may change and link to `/courses` for current pricing.
- **Ayurveda** and **Yoga** posts automatically show a general-information disclaimer noting the article is not medical advice.
