import { ArrowRight, BookOpen, Calendar, Clock } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BlogArticle,
  BlogCategory,
  formatBlogDate,
  getLatestPostsByCategory,
} from '../lib/blog';

export function BlogCoverImage({
  src,
  alt,
  category,
  className = 'h-48',
}: {
  src: string | null;
  alt: string;
  category: BlogCategory;
  className?: string;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showPlaceholder = !src || failedSrc === src;

  if (showPlaceholder) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`relative flex w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-navy via-navy-2 to-night px-5 text-center text-ivory ${className}`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-turmeric/15 blur-2xl"
        />
        <span className="relative flex h-11 w-11 items-center justify-center rounded-full border border-turmeric/40 bg-ivory/10 text-turmeric">
          <BookOpen className="h-5 w-5" />
        </span>
        <span className="relative mt-2.5 font-accent text-xs italic text-turmeric/90">
          {category}
        </span>
        <span className="relative mt-1 line-clamp-2 max-w-[240px] font-display text-sm font-bold leading-snug text-ivory/90">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <div className={`relative w-full overflow-hidden bg-sand ${className}`}>
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onError={() => setFailedSrc(src)}
        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-night/40 via-transparent to-transparent"
      />
    </div>
  );
}

export function BlogCard({ post }: { post: BlogArticle }) {
  return (
    <Link
      to={`/blog/${post.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-[20px] border border-forest/15 bg-white text-forest shadow-card transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:border-amber hover:shadow-soft focus:outline-none focus-visible:ring-2 focus-visible:ring-forest"
    >
      <div className="relative">
        <BlogCoverImage
          src={post.coverImage}
          alt={post.title}
          category={post.category}
          className="h-48"
        />
        <div className="absolute left-3 top-3 flex items-center gap-1.5">
          <span className="rounded-full bg-ivory/95 px-2.5 py-0.5 text-[11px] font-bold text-forest shadow-sm backdrop-blur-sm">
            {post.category}
          </span>
          {post.draft && (
            <span className="rounded-full bg-terracotta px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-cream shadow-sm">
              Draft
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <h3 className="font-display text-lg font-extrabold leading-snug text-forest transition-colors group-hover:text-clay sm:text-xl">
            {post.title}
          </h3>
          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-forest/75">
            {post.summary}
          </p>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-forest/10 pt-3.5 text-xs font-medium text-forest/65">
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5 text-clay" />
            {formatBlogDate(post.date)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-clay" />
            {post.readTimeMinutes} min read
          </span>
        </div>
      </div>
    </Link>
  );
}

export function LatestCategoryPosts({ category }: { category: BlogCategory }) {
  const posts = getLatestPostsByCategory(category, 3);
  if (posts.length === 0) return null;

  return (
    <section className="border-t border-forest/10 bg-ivory py-[clamp(44px,6vw,76px)] text-forest">
      <div className="section-container">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="kicker">From the Blog</span>
            <h2 className="mt-1.5 font-display text-2xl font-extrabold text-forest sm:text-3xl">
              Latest in{' '}
              <span className="font-accent font-semibold italic text-clay">{category}</span>
            </h2>
          </div>
          <Link
            to={`/blog?category=${encodeURIComponent(category)}`}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-forest transition-colors hover:text-clay"
          >
            View all {category} posts <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <BlogCard key={post.slug} post={post} />
          ))}
        </div>
      </div>
    </section>
  );
}
