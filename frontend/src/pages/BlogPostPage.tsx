import { AlertCircle, ArrowLeft, ArrowRight, Calendar, Clock, User } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { BlogCard, BlogCoverImage } from '../components/BlogSection';
import { MarkdownArticle } from '../components/MarkdownArticle';
import { PageTransition } from '../components/MotionPrimitives';
import {
  formatBlogDate,
  getBlogPostBySlug,
  getCategoryCta,
  getRelatedPosts,
  HEALTH_DISCLAIMER_TEXT,
} from '../lib/blog';

export function BlogPostPage() {
  const { slug = '' } = useParams<{ slug: string }>();

  const post = useMemo(() => getBlogPostBySlug(slug), [slug]);
  const related = useMemo(() => (post ? getRelatedPosts(post, 3) : []), [post]);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = post ? `${post.title} — Blog` : 'Article Not Found — Blog';
    const descMeta = document.querySelector('meta[name="description"]');
    const prevDesc = descMeta?.getAttribute('content') || '';
    if (descMeta && post) {
      descMeta.setAttribute('content', post.summary);
    }
    return () => {
      document.title = prevTitle;
      if (descMeta && prevDesc) descMeta.setAttribute('content', prevDesc);
    };
  }, [post]);

  if (!post) {
    return (
      <PageTransition>
        <section className="bg-ivory py-24 text-forest">
          <div className="section-container max-w-xl text-center">
            <h1 className="font-display text-3xl font-extrabold text-forest sm:text-4xl">
              Article not found
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-forest/75 sm:text-base">
              This post may still be a draft or the link may have changed.
            </p>
            <Link to="/blog" className="btn-primary mt-6">
              <ArrowLeft className="h-4 w-4" /> Back to Blog
            </Link>
          </div>
        </section>
      </PageTransition>
    );
  }

  const cta = getCategoryCta(post.category);
  const isHealthPost = post.category === 'Ayurveda' || post.category === 'Yoga';

  return (
    <PageTransition>
      <article className="bg-ivory pb-[clamp(56px,7vw,96px)] pt-10 text-forest sm:pt-14">
        <div className="section-container max-w-4xl">
          <Link
            to="/blog"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-forest/80 transition-colors hover:text-clay"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Blog
          </Link>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            <Link
              to={`/blog?category=${encodeURIComponent(post.category)}`}
              className="rounded-full bg-sand px-3 py-1 text-xs font-bold text-forest transition-colors hover:bg-turmeric"
            >
              {post.category}
            </Link>
            {post.draft && (
              <span className="rounded-full bg-terracotta px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-cream">
                Draft · Dev Preview Only
              </span>
            )}
          </div>

          <h1 className="mt-4 font-display text-[clamp(2rem,4.6vw,3.35rem)] font-extrabold leading-[1.08] text-forest">
            {post.title}
          </h1>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-forest/70 sm:text-sm">
            <span className="inline-flex items-center gap-1.5">
              <User className="h-4 w-4 text-clay" />
              {post.author}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-clay" />
              {formatBlogDate(post.date)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-clay" />
              {post.readTimeMinutes} min read
            </span>
          </div>

          <div className="mt-7 overflow-hidden rounded-[24px] border border-forest/10 shadow-card">
            <BlogCoverImage
              src={post.coverImage}
              alt={post.title}
              category={post.category}
              className="h-64 sm:h-80 lg:h-[420px]"
            />
          </div>

          {isHealthPost && (
            <div className="mt-7 flex items-start gap-2.5 rounded-[16px] border border-forest/15 bg-sand/55 px-4 py-3 text-xs italic leading-relaxed text-forest/80 sm:text-sm">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-clay" />
              <span>{HEALTH_DISCLAIMER_TEXT}</span>
            </div>
          )}

          <div className="mt-8">
            <MarkdownArticle content={post.body} />
          </div>

          {/* Relevant Category CTA */}
          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-[22px] border border-forest/15 bg-forest p-6 text-ivory shadow-card sm:p-8">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-turmeric">
                Continue Exploring
              </span>
              <h2 className="mt-1 font-display text-xl font-extrabold text-ivory sm:text-2xl">
                {post.category === 'Ayurveda'
                  ? 'Curious about your constitution?'
                  : post.category === 'Yoga'
                    ? 'Ready to practise with live guidance?'
                    : 'Compare our structured courses'}
              </h2>
            </div>
            <Link to={cta.to} className="btn-primary shrink-0">
              {cta.label} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="border-t border-forest/10 bg-sand/30 py-[clamp(44px,6vw,76px)] text-forest">
          <div className="section-container max-w-6xl">
            <h2 className="font-display text-2xl font-extrabold text-forest sm:text-3xl">
              Related Posts
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <BlogCard key={item.slug} post={item} />
              ))}
            </div>
          </div>
        </section>
      )}
    </PageTransition>
  );
}
