export type BlogCategory = 'Ayurveda' | 'Yoga' | 'Courses';

export interface BlogArticle {
  title: string;
  slug: string;
  category: BlogCategory;
  summary: string;
  coverImage: string | null;
  author: string;
  date: string;
  draft: boolean;
  body: string;
  readTimeMinutes: number;
}

const VALID_CATEGORIES = new Set<BlogCategory>(['Ayurveda', 'Yoga', 'Courses']);

// Vite loads every .md file in src/content/blog as raw text at build time
const rawModules = import.meta.glob('../content/blog/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

function stripQuotes(value: string): string {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function parseFrontmatter(raw: string): { meta: Record<string, string>; body: string } {
  const normalized = raw.replace(/\r\n/g, '\n');
  if (!normalized.startsWith('---\n')) {
    return { meta: {}, body: normalized.trim() };
  }
  const endIdx = normalized.indexOf('\n---\n', 4);
  if (endIdx === -1) {
    return { meta: {}, body: normalized.trim() };
  }
  const header = normalized.slice(4, endIdx);
  const body = normalized.slice(endIdx + 5).trim();
  const meta: Record<string, string> = {};

  for (const line of header.split('\n')) {
    const colonIdx = line.indexOf(':');
    if (colonIdx === -1) continue;
    const key = line.slice(0, colonIdx).trim();
    const val = stripQuotes(line.slice(colonIdx + 1));
    if (key) meta[key] = val;
  }

  return { meta, body };
}

function computeReadTimeMinutes(text: string): number {
  const words = text
    .replace(/[#*_>`\[\]()]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

export function loadAllBlogPosts(includeDrafts = import.meta.env.DEV): BlogArticle[] {
  const articles: BlogArticle[] = [];

  for (const [path, raw] of Object.entries(rawModules)) {
    if (/\/README\.md$/i.test(path)) continue;
    const { meta, body } = parseFrontmatter(raw);
    const category = meta.category as BlogCategory;
    if (!meta.title || !meta.slug || !VALID_CATEGORIES.has(category)) continue;

    const draft = meta.draft?.toLowerCase() === 'true';
    if (draft && !includeDrafts) continue;

    articles.push({
      title: meta.title,
      slug: meta.slug,
      category,
      summary: meta.summary || '',
      coverImage: meta.coverImage ? meta.coverImage : null,
      author: meta.author || 'Editorial Team',
      date: meta.date || '2026-01-01',
      draft,
      body,
      readTimeMinutes: computeReadTimeMinutes(body),
    });
  }

  return articles.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export function getBlogPosts(category?: BlogCategory): BlogArticle[] {
  const all = loadAllBlogPosts();
  if (!category) return all;
  return all.filter((p) => p.category === category);
}

export function getBlogPostBySlug(slug: string): BlogArticle | null {
  return loadAllBlogPosts().find((p) => p.slug === slug) || null;
}

export function getRelatedPosts(post: BlogArticle, limit = 3): BlogArticle[] {
  return loadAllBlogPosts()
    .filter((p) => p.category === post.category && p.slug !== post.slug)
    .slice(0, limit);
}

export function getLatestPostsByCategory(category: BlogCategory, limit = 3): BlogArticle[] {
  return getBlogPosts(category).slice(0, limit);
}

export function formatBlogDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function getCategoryCta(category: BlogCategory): { label: string; to: string } {
  switch (category) {
    case 'Ayurveda':
      return { label: 'Explore your Prakriti', to: '/prakriti' };
    case 'Yoga':
      return { label: 'Explore Live Yoga', to: '/yoga' };
    case 'Courses':
      return { label: 'View All Courses', to: '/courses' };
  }
}

export const HEALTH_DISCLAIMER_TEXT =
  'This article is for general information and educational awareness only, not medical advice.';
