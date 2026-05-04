import { useState, useEffect } from 'react';
import { Link, usePage } from '@inertiajs/react';
import Layout from '@/Root';
import { useEchoChannel } from '@/hooks/useEchoChannel';

export default function HomeIndex({ featured, breaking, categories, byCategory }) {
    const auth = usePage().props;
    const [liveBreaking, setLiveBreaking] = useState(breaking?.data ?? []);
    const [tickerIndex, setTickerIndex] = useState(0);
    const [toast, setToast] = useState(null);

    // ── Real-time: new articles published ────────────────────────────────────
    useEchoChannel('news', 'article.published', (payload) => {
        setToast({ title: payload.title, slug: payload.slug, isBreaking: payload.is_breaking });
        setTimeout(() => setToast(null), 7000);
    });

    // ── Real-time: breaking news ──────────────────────────────────────────────
    useEchoChannel('breaking-news', 'breaking.news', (payload) => {
        setLiveBreaking((prev) => [payload, ...prev].slice(0, 5));
    });

    // ── Breaking ticker rotation ──────────────────────────────────────────────
    useEffect(() => {
        if (liveBreaking.length < 2) return;
        const id = setInterval(() => setTickerIndex((i) => (i + 1) % liveBreaking.length), 5000);
        return () => clearInterval(id);
    }, [liveBreaking.length]);

    const featuredData = featured?.data ?? [];
    const hero = featuredData[0];
    const secondary = featuredData.slice(1, 5);
    const remainder = featuredData.slice(5);

    return (
        <Layout>
            {/* ── Breaking ticker ─────────────────────────────────────────── */}
            {liveBreaking.length > 0 && (
                <div style={styles.ticker}>
                    <span style={styles.tickerLabel}>BREAKING</span>
                    <Link
                        href={`/articles/${liveBreaking[tickerIndex]?.slug}`}
                        style={styles.tickerText}
                    >
                        {liveBreaking[tickerIndex]?.title}
                    </Link>
                </div>
            )}

            {/* ── Live toast ──────────────────────────────────────────────── */}
            {toast && (
                <div style={styles.toast}>
                    <span style={styles.toastLabel}>{toast.isBreaking ? 'BREAKING' : 'NEW'}</span>
                    <Link href={`/articles/${toast.slug}`} style={styles.toastLink}>
                        {toast.title}
                    </Link>
                </div>
            )}

            <div style={styles.container}>
                {/* ── Hero article ──────────────────────────────────────── */}
                {hero && (
                    <section style={styles.heroSection}>
                        <div style={styles.heroGrid}>
                            <div style={styles.heroMain}>
                                {hero.featured_image && (
                                    <Link href={`/articles/${hero.slug}`}>
                                        <img
                                            src={hero.featured_image}
                                            alt={hero.title}
                                            style={styles.heroImage}
                                        />
                                    </Link>
                                )}
                                {hero.category && (
                                    <Link
                                        href={`/category/${hero.category.slug}`}
                                        style={{ ...styles.categoryLabel, color: hero.category.color }}
                                    >
                                        {hero.category.name}
                                    </Link>
                                )}
                                <Link href={`/articles/${hero.slug}`} style={styles.heroTitle}>
                                    {hero.title}
                                </Link>
                                {hero.excerpt && (
                                    <p style={styles.heroExcerpt}>{hero.excerpt}</p>
                                )}
                                <ArticleMeta article={hero} />
                            </div>

                            {/* ── Secondary articles ───────────────────── */}
                            <div style={styles.heroSidebar}>
                                {secondary.map((article) => (
                                    <ArticleCard key={article.id} article={article} compact />
                                ))}
                            </div>
                        </div>
                    </section>
                )}

                <hr style={styles.divider} />

                {/* ── By category ───────────────────────────────────────── */}
                {byCategory?.map((cat) => (
                    <section key={cat.id} style={styles.categorySection}>
                        <div style={styles.sectionHeader}>
                            <Link
                                href={`/category/${cat.slug}`}
                                style={{ ...styles.sectionTitle, borderColor: cat.color }}
                            >
                                {cat.name}
                            </Link>
                            <Link href={`/category/${cat.slug}`} style={styles.seeAll}>
                                See all
                            </Link>
                        </div>
                        <div style={styles.categoryGrid}>
                            {(cat.published_articles ?? []).map((article) => (
                                <ArticleCard key={article.id} article={article} />
                            ))}
                        </div>
                    </section>
                ))}

                {/* ── More articles ─────────────────────────────────────── */}
                {remainder.length > 0 && (
                    <section style={styles.categorySection}>
                        <div style={styles.sectionHeader}>
                            <span style={styles.sectionTitle}>More Stories</span>
                        </div>
                        <div style={styles.moreList}>
                            {remainder.map((article) => (
                                <ArticleListItem key={article.id} article={article} />
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </Layout>
    );
}

// ── Sub-components ────────────────────────────────────────────────────────────

function ArticleMeta({ article }) {
    return (
        <p style={styles.meta}>
            {article.author?.name && <span>By {article.author.name}</span>}
            {article.published_date && (
                <span style={styles.metaSep}>{article.published_date}</span>
            )}
            <span style={styles.metaSep}>{article.reading_time} min read</span>
        </p>
    );
}

function ArticleCard({ article, compact = false }) {
    return (
        <div style={compact ? styles.compactCard : styles.card}>
            {!compact && article.featured_image && (
                <Link href={`/articles/${article.slug}`}>
                    <img src={article.featured_image} alt={article.title} style={styles.cardImage} />
                </Link>
            )}
            {article.category && (
                <Link
                    href={`/category/${article.category.slug}`}
                    style={{ ...styles.categoryLabel, color: article.category.color }}
                >
                    {article.category.name}
                </Link>
            )}
            <Link href={`/articles/${article.slug}`} style={compact ? styles.compactTitle : styles.cardTitle}>
                {article.title}
            </Link>
            {!compact && <ArticleMeta article={article} />}
        </div>
    );
}

function ArticleListItem({ article }) {
    return (
        <div style={styles.listItem}>
            <div style={styles.listItemText}>
                {article.category && (
                    <Link
                        href={`/category/${article.category.slug}`}
                        style={{ ...styles.categoryLabel, color: article.category.color }}
                    >
                        {article.category.name}
                    </Link>
                )}
                <Link href={`/articles/${article.slug}`} style={styles.listItemTitle}>
                    {article.title}
                </Link>
                <ArticleMeta article={article} />
            </div>
            {article.featured_image && (
                <Link href={`/articles/${article.slug}`}>
                    <img src={article.featured_image} alt={article.title} style={styles.listItemImage} />
                </Link>
            )}
        </div>
    );
}

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = {
    ticker: {
        background: '#111',
        color: '#fff',
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        padding: '0.5rem 1.5rem',
        fontSize: '0.875rem',
    },
    tickerLabel: {
        background: '#dc2626',
        color: '#fff',
        fontWeight: 700,
        fontSize: '0.7rem',
        letterSpacing: '0.08em',
        padding: '0.15rem 0.5rem',
        flexShrink: 0,
    },
    tickerText: {
        color: '#fff',
        textDecoration: 'none',
        overflow: 'hidden',
        whiteSpace: 'nowrap',
        textOverflow: 'ellipsis',
    },
    toast: {
        position: 'fixed',
        bottom: '1.5rem',
        right: '1.5rem',
        background: '#fff',
        border: '1px solid #e5e7eb',
        boxShadow: '0 4px 24px rgba(0,0,0,0.12)',
        padding: '1rem 1.25rem',
        maxWidth: '360px',
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        gap: '0.35rem',
    },
    toastLabel: {
        fontSize: '0.65rem',
        fontWeight: 700,
        letterSpacing: '0.1em',
        color: '#dc2626',
    },
    toastLink: {
        color: '#111',
        textDecoration: 'none',
        fontFamily: "'Instrument Serif', serif",
        fontSize: '0.95rem',
        lineHeight: 1.3,
    },
    container: {
        maxWidth: '1280px',
        margin: '0 auto',
        padding: '1.5rem 1rem',
    },
    heroSection: { marginBottom: '2rem' },
    heroGrid: {
        display: 'grid',
        gridTemplateColumns: '2fr 1fr',
        gap: '2rem',
        '@media (max-width: 768px)': { gridTemplateColumns: '1fr' },
    },
    heroMain: { display: 'flex', flexDirection: 'column', gap: '0.5rem' },
    heroImage: { width: '100%', height: '380px', objectFit: 'cover', display: 'block' },
    heroTitle: {
        fontFamily: "'Instrument Serif', serif",
        fontSize: 'clamp(1.6rem, 3vw, 2.4rem)',
        lineHeight: 1.2,
        color: '#111',
        textDecoration: 'none',
        display: 'block',
        marginTop: '0.5rem',
    },
    heroExcerpt: { color: '#4b5563', fontSize: '1rem', lineHeight: 1.6 },
    heroSidebar: { display: 'flex', flexDirection: 'column', gap: '1.25rem' },
    divider: { border: 'none', borderTop: '2px solid #111', margin: '1.5rem 0' },
    categorySection: { marginBottom: '2.5rem' },
    sectionHeader: {
        display: 'flex',
        alignItems: 'baseline',
        justifyContent: 'space-between',
        borderBottom: '1px solid #e5e7eb',
        paddingBottom: '0.5rem',
        marginBottom: '1rem',
    },
    sectionTitle: {
        fontFamily: "'Instrument Serif', serif",
        fontSize: '1.35rem',
        color: '#111',
        textDecoration: 'none',
        borderLeft: '3px solid #111',
        paddingLeft: '0.5rem',
    },
    seeAll: { fontSize: '0.8rem', color: '#6b7280', textDecoration: 'none' },
    categoryGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
        gap: '1.5rem',
    },
    card: { display: 'flex', flexDirection: 'column', gap: '0.4rem' },
    compactCard: {
        display: 'flex',
        flexDirection: 'column',
        gap: '0.3rem',
        paddingBottom: '1rem',
        borderBottom: '1px solid #e5e7eb',
    },
    cardImage: { width: '100%', height: '160px', objectFit: 'cover', display: 'block' },
    categoryLabel: {
        fontSize: '0.7rem',
        fontWeight: 700,
        letterSpacing: '0.08em',
        textDecoration: 'none',
        textTransform: 'uppercase',
    },
    cardTitle: {
        fontFamily: "'Instrument Serif', serif",
        fontSize: '1.05rem',
        lineHeight: 1.3,
        color: '#111',
        textDecoration: 'none',
        display: 'block',
    },
    compactTitle: {
        fontFamily: "'Instrument Serif', serif",
        fontSize: '0.95rem',
        lineHeight: 1.25,
        color: '#111',
        textDecoration: 'none',
        display: 'block',
    },
    meta: { fontSize: '0.78rem', color: '#6b7280', margin: 0, display: 'flex', gap: '0.25rem' },
    metaSep: { '&::before': { content: '"·"' } },
    moreList: { display: 'flex', flexDirection: 'column', gap: '1rem' },
    listItem: {
        display: 'flex',
        justifyContent: 'space-between',
        gap: '1rem',
        paddingBottom: '1rem',
        borderBottom: '1px solid #e5e7eb',
    },
    listItemText: { flex: 1, display: 'flex', flexDirection: 'column', gap: '0.3rem' },
    listItemTitle: {
        fontFamily: "'Instrument Serif', serif",
        fontSize: '1.05rem',
        color: '#111',
        textDecoration: 'none',
        lineHeight: 1.3,
    },
    listItemImage: { width: '120px', height: '80px', objectFit: 'cover', flexShrink: 0 },
};
