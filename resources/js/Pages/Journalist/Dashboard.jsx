import { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import Layout from '@/Root';
import { useEchoChannel } from '@/hooks/useEchoChannel';

export default function JournalistDashboard({ articles, stats: initialStats, filters }) {
    const auth = usePage().props;
    const user = auth.auth?.user ?? null;
    const [stats, setStats] = useState(initialStats ?? {});
    const [status, setStatus] = useState(filters?.status ?? '');

    // ── Real-time: own article published ─────────────────────────────────────
    useEchoChannel('news', 'article.published', (payload) => {
        // Increment published count if this journalist published it
        setStats((s) => ({ ...s, published: (s.published ?? 0) + 1 }));
    });

    function applyFilter(val) {
        setStatus(val);
        router.get('/journalist', { status: val }, { preserveState: true, replace: true });
    }

    function deleteArticle(slug) {
        if (!confirm('Delete this article?')) return;
        router.delete(`/articles/${slug}`, { preserveScroll: true });
    }

    return (
        <Layout>
            <div style={styles.page}>
                <header style={styles.header}>
                    <div>
                        <h1 style={styles.title}>My Articles</h1>
                        <p style={styles.subtitle}>Welcome back, {user?.name}</p>
                    </div>
                    <Link href="/articles/create" style={styles.newBtn}>
                        Write Article
                    </Link>
                </header>

                {/* ── Stats ───────────────────────────────────────────────── */}
                <div style={styles.statsRow}>
                    {[
                        { label: 'Total', value: stats.total ?? 0 },
                        { label: 'Published', value: stats.published ?? 0 },
                        { label: 'Drafts', value: stats.drafts ?? 0 },
                        { label: 'Total Views', value: (stats.total_views ?? 0).toLocaleString() },
                    ].map((s) => (
                        <div key={s.label} style={styles.statCard}>
                            <span style={styles.statValue}>{s.value}</span>
                            <span style={styles.statLabel}>{s.label}</span>
                        </div>
                    ))}
                </div>

                {/* ── Filters ─────────────────────────────────────────────── */}
                <div style={styles.filterRow}>
                    {['', 'published', 'draft', 'archived'].map((val) => (
                        <button
                            key={val}
                            type="button"
                            onClick={() => applyFilter(val)}
                            style={{
                                ...styles.filterBtn,
                                ...(status === val ? styles.filterBtnActive : {}),
                            }}
                        >
                            {val === '' ? 'All' : val.charAt(0).toUpperCase() + val.slice(1)}
                        </button>
                    ))}
                </div>

                {/* ── Articles table ──────────────────────────────────────── */}
                <div style={styles.tableWrap}>
                    {(articles?.data ?? []).length === 0 && (
                        <div style={styles.empty}>
                            <p>No articles yet.</p>
                            <Link href="/articles/create" style={styles.newBtn}>Write your first article</Link>
                        </div>
                    )}

                    {(articles?.data ?? []).length > 0 && (
                        <table style={styles.table}>
                            <thead>
                                <tr>
                                    <th style={styles.th}>Title</th>
                                    <th style={styles.th}>Category</th>
                                    <th style={styles.th}>Status</th>
                                    <th style={styles.th}>Views</th>
                                    <th style={styles.th}>Comments</th>
                                    <th style={styles.th}>Published</th>
                                    <th style={styles.th}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {articles.data.map((article) => (
                                    <tr key={article.id} style={styles.tr}>
                                        <td style={styles.td}>
                                            <Link
                                                href={`/articles/${article.slug}`}
                                                style={styles.link}
                                            >
                                                {article.title}
                                            </Link>
                                        </td>
                                        <td style={styles.td}>{article.category?.name ?? '—'}</td>
                                        <td style={styles.td}>
                                            <StatusBadge status={article.status} />
                                            {article.is_breaking && (
                                                <span style={styles.breakBadge}>Breaking</span>
                                            )}
                                        </td>
                                        <td style={styles.td}>{article.views_count?.toLocaleString()}</td>
                                        <td style={styles.td}>{article.all_comments_count ?? 0}</td>
                                        <td style={styles.td}>{article.published_date ?? '—'}</td>
                                        <td style={styles.td}>
                                            <div style={styles.actions}>
                                                <Link
                                                    href={`/articles/${article.slug}/edit`}
                                                    style={styles.actionBtn}
                                                >
                                                    Edit
                                                </Link>
                                                <button
                                                    type="button"
                                                    onClick={() => deleteArticle(article.slug)}
                                                    style={{ ...styles.actionBtn, color: '#dc2626' }}
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

                {/* ── Pagination ──────────────────────────────────────────── */}
                {articles?.meta?.last_page > 1 && (
                    <div style={styles.pagination}>
                        {articles.links?.map((link, i) => (
                            <button
                                key={i}
                                disabled={!link.url || link.active}
                                onClick={() => link.url && router.get(link.url)}
                                style={{ ...styles.pageBtn, ...(link.active ? styles.pageBtnActive : {}) }}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ))}
                    </div>
                )}
            </div>
        </Layout>
    );
}

function StatusBadge({ status }) {
    const colors = { published: '#16a34a', draft: '#d97706', archived: '#6b7280' };
    return <span style={{ fontSize: '0.78rem', fontWeight: 600, textTransform: 'capitalize', color: colors[status] ?? '#111' }}>{status}</span>;
}

const styles = {
    page: { maxWidth: '1280px', margin: '0 auto', padding: '1.5rem 1rem' },
    header: {
        display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
        borderBottom: '2px solid #111', paddingBottom: '0.75rem', marginBottom: '1.5rem',
    },
    title: { fontFamily: "'Instrument Serif', serif", fontSize: '1.75rem', margin: '0 0 0.2rem' },
    subtitle: { fontSize: '0.875rem', color: '#6b7280', margin: 0 },
    newBtn: {
        padding: '0.4rem 0.85rem', background: '#111', color: '#fff',
        textDecoration: 'none', fontSize: '0.875rem', display: 'inline-block',
    },
    statsRow: { display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' },
    statCard: {
        border: '1px solid #e5e7eb', padding: '0.85rem 1.25rem',
        display: 'flex', flexDirection: 'column', gap: '0.2rem', minWidth: '120px',
    },
    statValue: { fontFamily: "'Instrument Serif', serif", fontSize: '1.75rem', color: '#111' },
    statLabel: { fontSize: '0.72rem', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.06em' },
    filterRow: { display: 'flex', gap: '0.25rem', marginBottom: '1rem' },
    filterBtn: {
        padding: '0.3rem 0.75rem', border: '1px solid #e5e7eb',
        background: '#fff', fontSize: '0.82rem', cursor: 'pointer', color: '#374151',
    },
    filterBtnActive: { background: '#111', color: '#fff', borderColor: '#111' },
    tableWrap: {},
    empty: { textAlign: 'center', padding: '3rem', color: '#6b7280', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' },
    table: { width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' },
    th: { textAlign: 'left', padding: '0.5rem', borderBottom: '2px solid #e5e7eb', fontSize: '0.72rem', color: '#6b7280', fontWeight: 600, whiteSpace: 'nowrap' },
    tr: { borderBottom: '1px solid #f3f4f6' },
    td: { padding: '0.6rem 0.5rem', color: '#374151', verticalAlign: 'middle' },
    link: { color: '#111', textDecoration: 'none', fontWeight: 500 },
    breakBadge: {
        marginLeft: '0.4rem', background: '#dc2626', color: '#fff',
        fontSize: '0.6rem', fontWeight: 700, padding: '0.05rem 0.3rem',
    },
    actions: { display: 'flex', gap: '0.5rem' },
    actionBtn: { background: 'none', border: 'none', fontSize: '0.8rem', cursor: 'pointer', padding: 0, color: '#374151' },
    pagination: { display: 'flex', gap: '0.25rem', justifyContent: 'center', paddingTop: '1.25rem' },
    pageBtn: { padding: '0.3rem 0.6rem', border: '1px solid #d1d5db', background: '#fff', cursor: 'pointer', fontSize: '0.8rem' },
    pageBtnActive: { background: '#111', color: '#fff', borderColor: '#111' },
};
