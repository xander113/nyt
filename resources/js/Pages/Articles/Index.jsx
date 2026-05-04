import { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import Layout from '@/Root';
import { useEchoChannel } from '@/hooks/useEchoChannel';

export default function ArticlesIndex({ articles, categories, breaking, filters, currentCategory }) {
    const auth = usePage().props;
    const user = auth.auth?.user ?? null;
    const [search, setSearch] = useState(filters?.search ?? '');
    const [liveNew, setLiveNew] = useState([]);

    useEchoChannel('news', 'article.published', (payload) => {
        setLiveNew((prev) => [payload, ...prev].slice(0, 3));
    });

    function handleSearch(e) {
        e.preventDefault();
        router.get('/articles', { ...filters, search }, { preserveState: true, replace: true });
    }

    const data = articles?.data ?? [];

    return (
        <Layout>
            <div style={styles.container}>
                {/* ── Page header ─────────────────────────────────────────── */}
                <div style={styles.pageHeader}>
                    <h1 style={styles.pageTitle}>
                        {currentCategory ? currentCategory.name : 'All Articles'}
                    </h1>

                    <form onSubmit={handleSearch} style={styles.searchForm}>
                        <input
                            type="search"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search articles..."
                            style={styles.searchInput}
                        />
                        <button type="submit" style={styles.searchBtn}>Search</button>
                    </form>
                </div>

                {/* ── Live: newly published ───────────────────────────────── */}
                {liveNew.length > 0 && (
                    <div style={styles.liveSection}>
                        <span style={styles.liveLabel}>Live</span>
                        {liveNew.map((a, i) => (
                            <Link key={i} href={`/articles/${a.slug}`} style={styles.liveLink}>
                                {a.title}
                            </Link>
                        ))}
                    </div>
                )}

                <div style={styles.layout}>
                    {/* ── Category filter sidebar ─────────────────────────── */}
                    <nav style={styles.categorySidebar}>
                        <h3 style={styles.sidebarHeading}>Sections</h3>
                        <Link
                            href="/articles"
                            style={{
                                ...styles.catLink,
                                ...((!filters?.category && !currentCategory) ? styles.catLinkActive : {}),
                            }}
                        >
                            All
                        </Link>
                        {(categories ?? []).map((cat) => (
                            <Link
                                key={cat.id}
                                href={`/category/${cat.slug}`}
                                style={{
                                    ...styles.catLink,
                                    ...(currentCategory?.id === cat.id ? styles.catLinkActive : {}),
                                }}
                            >
                                {cat.name}
                                {cat.published_articles_count !== undefined && (
                                    <span style={styles.catCount}>{cat.published_articles_count}</span>
                                )}
                            </Link>
                        ))}
                    </nav>

                    {/* ── Article list ────────────────────────────────────── */}
                    <div style={styles.articleList}>
                        {data.length === 0 && (
                            <p style={styles.empty}>No articles found.</p>
                        )}

                        {data.map((article) => (
                            <ArticleRow key={article.id} article={article} />
                        ))}

                        {/* ── Pagination ──────────────────────────────────── */}
                        {articles?.meta?.last_page > 1 && (
                            <div style={styles.pagination}>
                                {articles.links?.map((link, i) => (
                                    <button
                                        key={i}
                                        disabled={!link.url || link.active}
                                        onClick={() => link.url && router.get(link.url, {}, { preserveScroll: true })}
                                        style={{
                                            ...styles.pageBtn,
                                            ...(link.active ? styles.pageBtnActive : {}),
                                        }}
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </Layout>
    );
}

function ArticleRow({ article }) {
    return (
        <div style={styles.row}>
            <div style={styles.rowText}>
                {article.category && (
                    <Link
                        href={`/category/${article.category.slug}`}
                        style={{ ...styles.catLabel, color: article.category.color }}
                    >
                        {article.category.name}
                    </Link>
                )}
                {article.is_breaking && <span style={styles.breakBadge}>Breaking</span>}
                <Link href={`/articles/${article.slug}`} style={styles.rowTitle}>
                    {article.title}
                </Link>
                {article.excerpt && <p style={styles.rowExcerpt}>{article.excerpt}</p>}
                <p style={styles.rowMeta}>
                    {article.author?.name && <span>By {article.author.name}</span>}
                    {article.published_date && <span> · {article.published_date}</span>}
                    <span> · {article.reading_time} min read</span>
                    {article.comments_count > 0 && (
                        <span> · {article.comments_count} comments</span>
                    )}
                </p>
            </div>
            {article.featured_image && (
                <Link href={`/articles/${article.slug}`}>
                    <img
                        src={article.featured_image}
                        alt={article.title}
                        style={styles.rowImage}
                    />
                </Link>
            )}
        </div>
    );
}

const styles = {
    container: { maxWidth: '1280px', margin: '0 auto', padding: '1.5rem 1rem' },
    pageHeader: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1rem',
        marginBottom: '1.5rem',
        borderBottom: '2px solid #111',
        paddingBottom: '0.75rem',
    },
    pageTitle: {
        fontFamily: "'Instrument Serif', serif",
        fontSize: '1.75rem',
        margin: 0,
    },
    searchForm: { display: 'flex', gap: '0.5rem' },
    searchInput: {
        padding: '0.4rem 0.75rem',
        border: '1px solid #d1d5db',
        fontSize: '0.875rem',
        width: '220px',
    },
    searchBtn: {
        padding: '0.4rem 0.85rem',
        background: '#111',
        color: '#fff',
        border: 'none',
        fontSize: '0.875rem',
        cursor: 'pointer',
    },
    liveSection: {
        background: '#fefce8',
        border: '1px solid #fde047',
        padding: '0.6rem 1rem',
        marginBottom: '1rem',
        display: 'flex',
        alignItems: 'center',
        gap: '1rem',
        flexWrap: 'wrap',
    },
    liveLabel: {
        background: '#eab308',
        color: '#fff',
        fontSize: '0.65rem',
        fontWeight: 700,
        letterSpacing: '0.1em',
        padding: '0.1rem 0.4rem',
    },
    liveLink: { color: '#111', fontSize: '0.875rem', textDecoration: 'none' },
    layout: { display: 'grid', gridTemplateColumns: '180px 1fr', gap: '2.5rem' },
    categorySidebar: {
        display: 'flex',
        flexDirection: 'column',
        gap: '0.1rem',
        position: 'sticky',
        top: '5rem',
        alignSelf: 'start',
    },
    sidebarHeading: {
        fontSize: '0.65rem',
        fontWeight: 700,
        letterSpacing: '0.1em',
        color: '#6b7280',
        textTransform: 'uppercase',
        marginBottom: '0.5rem',
    },
    catLink: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '0.35rem 0.5rem',
        color: '#374151',
        textDecoration: 'none',
        fontSize: '0.9rem',
        borderLeft: '2px solid transparent',
    },
    catLinkActive: { borderLeftColor: '#111', fontWeight: 600, color: '#111' },
    catCount: { fontSize: '0.75rem', color: '#9ca3af' },
    articleList: { display: 'flex', flexDirection: 'column', gap: '0' },
    empty: { color: '#6b7280', fontSize: '0.9rem', padding: '2rem 0' },
    row: {
        display: 'flex',
        gap: '1.5rem',
        justifyContent: 'space-between',
        padding: '1.25rem 0',
        borderBottom: '1px solid #e5e7eb',
    },
    rowText: { flex: 1, display: 'flex', flexDirection: 'column', gap: '0.3rem' },
    catLabel: {
        fontSize: '0.7rem',
        fontWeight: 700,
        letterSpacing: '0.08em',
        textDecoration: 'none',
        textTransform: 'uppercase',
    },
    breakBadge: {
        display: 'inline-block',
        background: '#dc2626',
        color: '#fff',
        fontSize: '0.62rem',
        fontWeight: 700,
        letterSpacing: '0.08em',
        padding: '0.1rem 0.4rem',
        marginLeft: '0.4rem',
    },
    rowTitle: {
        fontFamily: "'Instrument Serif', serif",
        fontSize: '1.15rem',
        color: '#111',
        textDecoration: 'none',
        lineHeight: 1.3,
        display: 'block',
    },
    rowExcerpt: { fontSize: '0.875rem', color: '#4b5563', lineHeight: 1.5, margin: 0 },
    rowMeta: { fontSize: '0.76rem', color: '#9ca3af', margin: 0 },
    rowImage: { width: '140px', height: '100px', objectFit: 'cover', flexShrink: 0 },
    pagination: { display: 'flex', gap: '0.25rem', justifyContent: 'center', paddingTop: '1.5rem' },
    pageBtn: {
        padding: '0.35rem 0.65rem',
        border: '1px solid #d1d5db',
        background: '#fff',
        cursor: 'pointer',
        fontSize: '0.85rem',
        color: '#374151',
    },
    pageBtnActive: { background: '#111', color: '#fff', borderColor: '#111' },
};
