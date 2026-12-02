import { useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import PageHero from '../components/PageHero.jsx';
import { BLOG_POSTS } from '../data/index.js';
import { useReveal, useRipple } from '../hooks/useReveal.js';

const SITE = 'https://www.ereynard.com';

// "Dec 1, 2026" / "March 10, 2025" -> "2026-12-01" (ISO, timezone-safe).
// Google and social platforms expect ISO dates in schema and article:published_time.
const toISO = (d) => {
  const t = new Date(d);
  if (isNaN(t)) return undefined;
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
};

// Cards are real <a> links (crawlable by Google) but look/behave like before.
const cardLinkStyle = { textDecoration: 'none', color: 'inherit', display: 'block' };

// ── Blog List ──
function BlogList() {
  useReveal();

  return (
    <div className="blog-bg">
      <section className="sec on-navy">
        <div className="reveal">
          <div className="sec-label"><span>Fox Intelligence</span></div>
          <h2 className="sec-title">From <span className="out">The Den</span></h2>
          <p className="sec-intro">Sharp insights, real data, and no-fluff strategies from India's sharpest digital minds.</p>
        </div>
        <div className="blog-grid">
          {BLOG_POSTS.map((p, i) => (
            <Link
              key={p.id}
              to={`/blog/${p.id}`}
              style={cardLinkStyle}
              className={`blog-card reveal ${i === 0 ? 'featured' : ''}`}
            >
              <div className="blog-img">
                {/* First card = LCP image: eager + high priority. Others lazy. */}
                <img
                  src={p.img}
                  alt={p.title}
                  width={900}
                  height={600}
                  loading={i === 0 ? 'eager' : 'lazy'}
                  fetchPriority={i === 0 ? 'high' : 'auto'}
                  decoding={i === 0 ? 'sync' : 'async'}
                />
                <div className="blog-img-ov" />
                <span className="blog-cat">{p.cat}</span>
              </div>
              <div className="blog-body">
                <div className="blog-meta">
                  <span>{p.date}</span><span>·</span><span>{p.read}</span>
                </div>
                <h3 className="blog-title">{p.title}</h3>
                <p className="blog-excerpt">{p.excerpt}</p>
                <span className="blog-read">Read Article →</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

// ── Blog Post Page ──
export function BlogPostPage() {
  const { postId } = useParams();
  const navigate = useNavigate();
  const post = BLOG_POSTS.find(p => p.id === postId);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [postId]);

  // ── 404 state ──
  if (!post) return (
    <>
      <Helmet>
        <title>Post Not Found — Ereynard Blog</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--B3)' }}>
        <div style={{ textAlign: 'center' }}>
          <p style={{ color: 'var(--Y)', fontSize: '48px', marginBottom: '16px' }}>🦊</p>
          <p style={{ color: 'rgba(240,200,69,.6)', fontFamily: 'var(--FM)' }}>Post not found.</p>
          <button className="btn-g" style={{ marginTop: '16px' }} onClick={() => navigate('/blog')}>← Back to Blog</button>
        </div>
      </div>
    </>
  );

  // ── Content renderer ──
  const renderContent = (c) => c.map((block, i) => {
    if (block.h2) return (
      <h2 key={i} style={{ fontFamily: 'var(--FM)', fontWeight: 800, fontSize: '24px', color: 'var(--Y)', margin: '32px 0 12px' }}>
        {block.h2}
      </h2>
    );
    if (block.h3) return (
      <h3 key={i} style={{ fontFamily: 'var(--FM)', fontWeight: 700, fontSize: '18px', color: 'var(--Y)', margin: '22px 0 10px' }}>
        {block.h3}
      </h3>
    );
    if (block.blockquote) return (
      <blockquote key={i} style={{
        borderLeft: '2px solid var(--Y)',
        background: 'rgba(240,200,69,.04)',
        padding: '16px 20px',
        margin: '24px 0',
        fontFamily: 'var(--FI)',
        fontStyle: 'italic',
        fontSize: '15px',
        color: 'rgba(240,200,69,.62)',
      }}>
        {block.blockquote}
      </blockquote>
    );
    if (block.p) return (
      <p key={i}
        style={{ fontSize: '14px', lineHeight: '1.86', color: 'rgba(240,200,69,.52)', marginBottom: '16px' }}
        dangerouslySetInnerHTML={{ __html: block.p }}
      />
    );
    return null;
  });

  const canonicalUrl = `${SITE}/blog/${post.id}`;
  const isoDate = toISO(post.date);

  // Related posts: same category first, then the rest (internal linking = SEO + longer sessions)
  const related = BLOG_POSTS
    .filter(p => p.id !== post.id)
    .sort((a, b) => (b.cat === post.cat) - (a.cat === post.cat))
    .slice(0, 3);

  return (
    <>
      <Helmet>
        {/* Order: title → canonical → description → OG/Twitter → schema */}
        <title>{post.title} | Ereynard — India's Sharpest Marketing Blog</title>
        <link rel="canonical" href={canonicalUrl} />

        <meta name="description" content={`${post.excerpt} Read expert digital marketing insights by Ereynard — India's leading performance marketing agency based in Udaipur.`} />
        <meta name="author" content="Ereynard" />
        <meta name="robots" content="index, follow, max-image-preview:large" />

        {/* Open Graph */}
        <meta property="og:type" content="article" />
        <meta property="og:title" content={`${post.title} | Ereynard Blog`} />
        <meta property="og:description" content={`${post.excerpt} Expert insights by Ereynard — India's sharpest digital agency.`} />
        <meta property="og:image" content={post.img} />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:site_name" content="Ereynard" />
        {isoDate && <meta property="article:published_time" content={isoDate} />}
        <meta property="article:section" content={post.cat} />
        <meta property="article:tag" content={post.cat} />

        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={`${post.title} | Ereynard`} />
        <meta name="twitter:description" content={post.excerpt} />
        <meta name="twitter:image" content={post.img} />

        {/* Article Schema */}
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Article",
          "headline": post.title,
          "description": post.excerpt,
          "image": post.img,
          "datePublished": isoDate,
          "dateModified": isoDate,
          "inLanguage": "en-IN",
          "author": { "@type": "Organization", "name": "Ereynard", "url": SITE },
          "publisher": {
            "@type": "Organization",
            "name": "Ereynard",
            "logo": { "@type": "ImageObject", "url": `${SITE}/logo.jpg` }
          },
          "url": canonicalUrl,
          "articleSection": post.cat,
          "mainEntityOfPage": { "@type": "WebPage", "@id": canonicalUrl }
        })}</script>

        {/* Breadcrumb Schema */}
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          "itemListElement": [
            { "@type": "ListItem", "position": 1, "name": "Home", "item": SITE },
            { "@type": "ListItem", "position": 2, "name": "Blog", "item": `${SITE}/blog` },
            { "@type": "ListItem", "position": 3, "name": post.title, "item": canonicalUrl }
          ]
        })}</script>
      </Helmet>

      <div style={{ background: 'var(--B3)' }}>
        {/* Hero Image — LCP candidate */}
        <div style={{ height: '50vh', overflow: 'hidden', position: 'relative', paddingTop: '80px' }}>
          <img
            src={post.img}
            alt={post.title}
            width={1440}
            height={600}
            loading="eager"
            fetchPriority="high"
            decoding="sync"
            style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'saturate(.32) contrast(1.1)' }}
          />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top,var(--B3) 0%,rgba(14,16,75,.55) 60%,transparent)' }} />
        </div>

        {/* Article Body */}
        <article style={{ maxWidth: '740px', margin: '0 auto', padding: '48px 32px 80px' }}>
          <span style={{
            fontSize: '9px', fontWeight: 700, letterSpacing: '.26em', textTransform: 'uppercase',
            color: 'var(--Y)', background: 'rgba(240,200,69,.1)', border: '1px solid rgba(240,200,69,.28)',
            padding: '4px 10px', display: 'inline-block', marginBottom: '14px',
          }}>
            {post.cat}
          </span>

          <h1 style={{
            fontFamily: 'var(--FM)', fontWeight: 800,
            fontSize: 'clamp(30px,4.5vw,58px)', color: 'var(--Y)',
            lineHeight: '1.1', marginBottom: '12px',
          }}>
            {post.title}
          </h1>

          <div style={{
            fontSize: '10px', fontWeight: 600, color: 'rgba(240,200,69,.33)',
            letterSpacing: '.06em', display: 'flex', gap: '12px', marginBottom: '28px',
            paddingBottom: '22px', borderBottom: '1px solid rgba(240,200,69,.07)',
          }}>
            <span>{post.date}</span><span>·</span><span>{post.read}</span>
            <span>·</span><span>By Ereynard</span>
          </div>

          <p style={{
            fontFamily: 'var(--FI)', fontStyle: 'italic', fontSize: '17px',
            lineHeight: '1.7', color: 'rgba(240,200,69,.62)', marginBottom: '26px',
          }}>
            {post.lead}
          </p>

          <div style={{ height: '1px', background: 'rgba(240,200,69,.07)', margin: '28px 0' }} />

          <div>{renderContent(post.content)}</div>

          {/* CTA Box */}
          <div style={{
            marginTop: '48px',
            background: 'rgba(240,200,69,.05)',
            border: '1px solid rgba(240,200,69,.15)',
            borderLeft: '3px solid var(--Y)',
            padding: '28px 24px',
          }}>
            <p style={{ fontFamily: 'var(--FM)', fontSize: '16px', color: 'var(--Y)', marginBottom: '8px' }}>
              Want results like these for your brand?
            </p>
            <p style={{ fontSize: '13px', color: 'rgba(240,200,69,.5)', lineHeight: '1.7', marginBottom: '16px' }}>
              Ereynard helps Indian brands dominate search, social, and paid ads. Let's build your growth strategy.
            </p>
            {/* navigate() instead of window.location.href → no full page reload */}
            <button
              className="btn-p"
              onClick={() => navigate('/contact-us')}
              style={{ fontSize: '11px', padding: '13px 28px' }}
            >
              <span>Get a Free Strategy Call</span><span>→</span>
            </button>
          </div>

          {/* Related Articles */}
          <div style={{ marginTop: '56px' }}>
            <p style={{
              fontFamily: 'var(--FM)', fontWeight: 800, fontSize: '20px',
              color: 'var(--Y)', marginBottom: '16px',
            }}>
              Keep Reading
            </p>
            <div style={{ display: 'grid', gap: '12px' }}>
              {related.map(r => (
                <Link
                  key={r.id}
                  to={`/blog/${r.id}`}
                  style={{
                    ...cardLinkStyle,
                    padding: '16px 18px',
                    background: 'rgba(240,200,69,.04)',
                    border: '1px solid rgba(240,200,69,.12)',
                    borderLeft: '3px solid var(--Y)',
                  }}
                >
                  <span style={{ fontSize: '9px', fontWeight: 700, letterSpacing: '.22em', textTransform: 'uppercase', color: 'rgba(240,200,69,.5)' }}>
                    {r.cat} · {r.read}
                  </span>
                  <span style={{ display: 'block', marginTop: '6px', fontFamily: 'var(--FM)', fontWeight: 700, fontSize: '15px', lineHeight: '1.4', color: 'var(--Y)' }}>
                    {r.title}
                  </span>
                </Link>
              ))}
            </div>
          </div>

          <div style={{ marginTop: '32px', paddingTop: '28px', borderTop: '1px solid rgba(240,200,69,.07)' }}>
            <button className="btn-g" onClick={() => navigate('/blog')}>← Back to All Articles</button>
          </div>
        </article>
      </div>
    </>
  );
}

// ── Blog Index Page ──
export default function BlogPage() {
  useRipple();
  return (
    <>
      <Helmet>
        <title>Digital Marketing Blog India — SEO, Ads & Social Media Tips | Ereynard</title>
        <link rel="canonical" href={`${SITE}/blog`} />

        <meta name="description" content="The official Ereynard blog: sharp insights, real data and no-fluff strategies on SEO, GEO and AI search, Google Ads, Meta Ads, WhatsApp marketing and social media. By a performance marketing agency in Udaipur, serving brands across India." />
        <meta name="author" content="Ereynard" />
        <meta name="robots" content="index, follow, max-image-preview:large" />

        {/* Open Graph */}
        <meta property="og:title" content="Digital Marketing Blog India — SEO, Ads & Social Media | Ereynard" />
        <meta property="og:description" content="Sharp insights on SEO, AI search, Google Ads, Meta Ads, WhatsApp marketing and social media from India's sharpest digital agency — Ereynard, Udaipur." />
        <meta property="og:url" content={`${SITE}/blog`} />
        <meta property="og:type" content="website" />
        <meta property="og:image" content={`${SITE}/og-image.jpg`} />
        <meta property="og:site_name" content="Ereynard" />

        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Digital Marketing Blog India — Ereynard" />
        <meta name="twitter:description" content="Sharp insights on SEO, AI search, Ads, Social Media & Branding from India's sharpest digital agency — Ereynard." />
        <meta name="twitter:image" content={`${SITE}/og-image.jpg`} />

        {/* Blog Schema (lists every post) */}
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Blog",
          "name": "Ereynard Blog",
          "description": "Sharp digital marketing insights on SEO, AI search, performance ads, social media, branding and WhatsApp marketing from India's leading digital agency.",
          "url": `${SITE}/blog`,
          "inLanguage": "en-IN",
          "publisher": {
            "@type": "Organization",
            "name": "Ereynard",
            "url": SITE,
            "logo": { "@type": "ImageObject", "url": `${SITE}/logo.jpg` }
          },
          "blogPost": BLOG_POSTS.map(p => ({
            "@type": "BlogPosting",
            "headline": p.title,
            "url": `${SITE}/blog/${p.id}`,
            "image": p.img,
            "datePublished": toISO(p.date),
          }))
        })}</script>
      </Helmet>
      <PageHero
        label="Fox Intelligence"
        title="From The Den"
        strokeWord="Den"
        sub="Sharp insights, real data, no-fluff strategies from India's sharpest digital minds."
      />
      <BlogList />
    </>
  );
}