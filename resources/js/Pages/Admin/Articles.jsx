import { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import Layout from '@/Root';

export default function AdminArticles({ articles, filters }) {
    const auth = usePage().props;
    const [search, setSearch] = useState(filters?.search ?? '');
    const [status, setStatus] = useState(filters?.status ?? '');

    function applyFilters() {
        router.get('/admin/articles', { search, status }, { preserveState: true, replace: true });
    }

    function deleteArticle(id) {
        if (!confirm('Delete this article permanently?')) return;
        router.delete(`/admin/articles/${id}`, { preserveScroll: true });
    }

    return (
        <Layout>
            <div style={styles.page}>
                <header style={styles.header}>
                    <h1 style={styles.title}>Article Management</h1>
                    <Link href="/articles/create" style={styles.newBtn}>New Article</Link>
                </header>

                <div style={styles.filters}>
                    <input
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
                        placeholder="Search title..."
                        style={styles.searchInput}
                    />
                    <select
                        value={status}
                        onChange={(e) => { setStatus(e.target.value); applyFilters(); }}
                        style={styles.select}
                    >
                        <option value="">All statuses</option>
                        <option value="published">Published</option>
                        <option value="draft">Draft</option>
                        <option value="archived">Archived</option>
                    </select>
                    <button type="button" onClick={applyFilters} style={styles.btn}>Filter</button>
                </div>

                <table style={styles.table}>
                    <thead>
                        <tr>
                            <th style={styles.th}>Title</th>
                            <th style={styles.th}>Author</th>
                            <th style={styles.th}>Category</th>
                            <th style={styles.th}>Status</th>
                            <th style={styles.th}>Views</th>
                            <th style={styles.th}>Comments</th>
                            <th style={styles.th}>Published</th>
                            <th style={styles.th}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {(articles?.data ?? []).map((article) => (
                            <tr key={article.id} style={styles.tr}>
                                <td style={styles.td}>
                                    <Link href={`/articles/${article.slug}`} style={styles.link}>
                                        {article.title}
                                    </Link>
                                </td>
                                <td style={styles.td}>{article.author?.name}</td>
                                <td style={styles.td}>{article.category?.name ?? '—'}</td>
                                <td style={styles.td}>
                                    <StatusBadge status={article.status} />
                                    {article.is_breaking && (
                                        <span style={styles.breakBadge}>BKG</span>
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
                                            onClick={() => deleteArticle(article.id)}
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
    return <span style={{ ...styles.badge, color: colors[status] ?? '#111' }}>{status}</span>;
}

const styles = {
    page: { maxWidth: '1280px', margin: '0 auto', padding: '1.5rem 1rem' },
    header: {
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        borderBottom: '2px solid #111', paddingBottom: '0.75rem', marginBottom: '1.5rem',
    },
    title: { fontFamily: "'Instrument Serif', serif", fontSize: '1.75rem', margin: 0 },
    newBtn: {
        padding: '0.4rem 0.85rem', background: '#111', color: '#fff',
        textDecoration: 'none', fontSize: '0.875rem',
    },
    filters: { display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' },
    searchInput: { padding: '0.4rem 0.65rem', border: '1px solid #d1d5db', fontSize: '0.875rem', minWidth: '220px' },
    select: { padding: '0.4rem 0.5rem', border: '1px solid #d1d5db', fontSize: '0.875rem' },
    btn: { padding: '0.4rem 0.85rem', background: '#111', color: '#fff', border: 'none', fontSize: '0.875rem', cursor: 'pointer' },
    table: { width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' },
    th: { textAlign: 'left', padding: '0.5rem', borderBottom: '2px solid #e5e7eb', fontSize: '0.75rem', color: '#6b7280', fontWeight: 600, whiteSpace: 'nowrap' },
    tr: { borderBottom: '1px solid #f3f4f6' },
    td: { padding: '0.6rem 0.5rem', color: '#374151', verticalAlign: 'middle' },
    link: { color: '#111', textDecoration: 'none', fontWeight: 500 },
    badge: { fontSize: '0.78rem', fontWeight: 600, textTransform: 'capitalize' },
    breakBadge: {
        marginLeft: '0.3rem', background: '#dc2626', color: '#fff',
        fontSize: '0.6rem', fontWeight: 700, padding: '0.05rem 0.3rem', letterSpacing: '0.05em',
    },
    actions: { display: 'flex', gap: '0.5rem' },
    actionBtn: { background: 'none', border: 'none', fontSize: '0.8rem', cursor: 'pointer', padding: 0, color: '#374151' },
    pagination: { display: 'flex', gap: '0.25rem', justifyContent: 'center', paddingTop: '1.25rem' },
    pageBtn: { padding: '0.3rem 0.6rem', border: '1px solid #d1d5db', background: '#fff', cursor: 'pointer', fontSize: '0.8rem' },
    pageBtnActive: { background: '#111', color: '#fff', borderColor: '#111' },
};
