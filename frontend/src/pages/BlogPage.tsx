import { ArrowRight, BookOpen, Calendar, Clock } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BlogCard, BlogCoverImage } from '../components/BlogSection';
import { PageHeroBanner, PageTransition } from '../components/MotionPrimitives';
import {
  BlogCategory,
  formatBlogDate,
  getBlogPosts,
} from '../lib/blog';

const TABS: Array<{ id: 'All' | BlogCategory; label: string }> = [
  { id: 'All', label: 'All' },
  { id: 'Ayurveda', label: 'Ayurveda' },
  { id: 'Yoga', label: 'Yoga' },
  { id: 'Courses', label: 'Courses' },
];

export function BlogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawCategory = searchParams.get('category');
  const activeTab: 'All' | BlogCategory =
    rawCategory === 'Ayurveda' || rawCategory === 'Yoga' || rawCategory === 'Courses'
      ? rawCategory
      : 'All';

  const allPosts = useMemo(() => getBlogPosts(), []);
  const filteredPosts = useMemo(
    () => (activeTab === 'All' ? allPosts : allPosts.filter((p) => p.category === activeTab)),
    [allPosts, activeTab]
  );

  const counts = useMemo(
    () => ({
      All: allPosts.length,
      Ayurveda: allPosts.filter((p) => p.category === 'Ayurveda').length,
      Yoga: allPosts.filter((p) => p.category === 'Yoga').length,
      Courses: allPosts.filter((p) => p.category === 'Courses').length,
    }),
    [allPosts]
  );

  const featured = filteredPosts[0] || null;
  const gridPosts = featured ? filteredPosts.slice(1) : [];

  useEffect(() => {
    const prevTitle = document.title;
    document.title = 'Blog — Ayurveda, Yoga & Courses';
    const descMeta = document.querySelector('meta[name="description"]');
    const prevDesc = descMeta?.getAttribute('content') || '';
    if (descMeta) {
      descMeta.setAttribute(
        'content',
        'Practical guides on Ayurvedic daily rhythm, live yoga practices, and structured courses.'
      );
    }
    return () => {
      document.title = prevTitle;
      if (descMeta && prevDesc) descMeta.setAttribute('content', prevDesc);
    };
  }, []);

  const handleSelectTab = (tab: 'All' | BlogCategory) => {
    if (tab === 'All') {
      setSearchParams({});
    } else {
      setSearchParams({ category: tab });
    }
  };

  return (
    <PageTransition>
      <PageHeroBanner
        kicker={
          <>
            <BookOpen className="h-3.5 w-3.5" /> Journal &amp; Guides
          </>
        }
        title={
          <>
            Ayurveda, Yoga &amp;{' '}
            <span className="font-accent font-semibold italic text-turmeric">Blog</span>
          </>
        }
        description="Educational articles on daily rhythm, mindful eating, yoga practice and choosing a structured course."
      />

      <section className="bg-ivory py-[clamp(48px,7vw,92px)] text-forest">
        <div className="section-container">
          {allPosts.length === 0 ? (
            <div className="mx-auto max-w-2xl rounded-[24px] border border-forest/15 bg-white p-8 text-center shadow-card sm:p-12">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-sand/70 text-clay">
                <BookOpen className="h-6 w-6" />
              </span>
              <h2 className="mt-5 font-display text-2xl font-extrabold text-forest sm:text-3xl">
                Articles coming soon
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-forest/75 sm:text-base">
                We are preparing practical articles on Ayurveda, Live Yoga and our courses. In the meantime, explore our services and programmes below.
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <Link to="/ayurveda" className="btn-secondary">
                  Ayurveda
                </Link>
                <Link to="/yoga" className="btn-secondary">
                  Live Yoga
                </Link>
                <Link to="/courses" className="btn-primary">
                  Courses <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          ) : (
            <>
              {/* Filter Tabs */}
              <div className="flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:pb-0">
                {TABS.map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => handleSelectTab(tab.id)}
                      className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition-colors sm:text-sm ${
                        active
                          ? 'bg-forest text-ivory shadow-card'
                          : 'border border-forest/15 bg-white text-forest hover:border-forest'
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span
                        className={`inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-[11px] font-extrabold ${
                          active ? 'bg-turmeric text-forest' : 'bg-forest/10 text-forest'
                        }`}
                      >
                        {counts[tab.id]}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Featured Post */}
              {featured && (
                <Link
                  to={`/blog/${featured.slug}`}
                  className="group mt-8 grid overflow-hidden rounded-[24px] border border-forest/15 bg-white shadow-card transition-[border-color,box-shadow] duration-300 hover:border-amber hover:shadow-soft lg:grid-cols-12"
                >
                  <div className="relative lg:col-span-7">
                    <BlogCoverImage
                      src={featured.coverImage}
                      alt={featured.title}
                      category={featured.category}
                      className="h-64 sm:h-80 lg:h-full lg:min-h-[340px]"
                    />
                    <div className="absolute left-4 top-4 flex items-center gap-2">
                      <span className="rounded-full bg-turmeric px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-forest shadow-sm">
                        Featured
                      </span>
                      <span className="rounded-full bg-ivory/95 px-3 py-1 text-[11px] font-bold text-forest shadow-sm backdrop-blur-sm">
                        {featured.category}
                      </span>
                      {featured.draft && (
                        <span className="rounded-full bg-terracotta px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-cream shadow-sm">
                          Draft
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5">
                    <div>
                      <h2 className="font-display text-2xl font-extrabold leading-tight text-forest transition-colors group-hover:text-clay sm:text-3xl">
                        {featured.title}
                      </h2>
                      <p className="mt-3 text-sm leading-relaxed text-forest/80 sm:text-base">
                        {featured.summary}
                      </p>
                    </div>

                    <div className="mt-6">
                      <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-forest/65">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-clay" />
                          {formatBlogDate(featured.date)}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5 text-clay" />
                          {featured.readTimeMinutes} min read
                        </span>
                      </div>
                      <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-clay transition-transform group-hover:translate-x-1">
                        Read article <ArrowRight className="h-4 w-4" />
                      </span>
                    </div>
                  </div>
                </Link>
              )}

              {/* Card Grid */}
              {gridPosts.length > 0 && (
                <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {gridPosts.map((post) => (
                    <BlogCard key={post.slug} post={post} />
                  ))}
                </div>
              )}

              {filteredPosts.length === 0 && (
                <div className="mt-8 rounded-[20px] border border-forest/15 bg-white p-8 text-center">
                  <p className="text-sm font-medium text-forest/75">
                    No articles published in {activeTab} yet.
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </PageTransition>
  );
}
