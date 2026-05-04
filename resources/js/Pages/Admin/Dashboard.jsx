import { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import Layout from '@/Root';
import { useEchoChannel } from '@/hooks/useEchoChannel';

export default function AdminDashboard({ stats: initialStats, recentArticles, pendingComments }) {
    const auth = usePage().props;
    const user = auth.auth?.user ?? null;
    const [stats, setStats] = useState(initialStats ?? {});
    const [liveActivity, setLiveActivity] = useState([]);

    // ── Real-time: article published → update stats ───────────────────────────
    useEchoChannel('news', 'article.published', (payload) => {
        setStats((s) => ({
            ...s,
            total_articles: (s.total_articles ?? 0) + 1,
            published: (s.published ?? 0) + 1,
        }));
        setLiveActivity((prev) => [
            { type: 'article', message: `Published: ${payload.title}`, time: 'just now' },
            ...prev,
        ].slice(0, 10));
    });

    useEchoChannel('breaking-news', 'breaking.news', (payload) => {
        setLiveActivity((prev) => [
            { type: 'breaking', message: `Breaking: ${payload.title}`, time: 'just now' },
            ...prev,
        ].slice(0, 10));
    });

    function approveComment(id) {
        router.patch(`/admin/comments/${id}/approve`, {}, { preserveScroll: true });
    }

    function deleteArticle(id) {
        if (!confirm('Delete this article permanently?')) return;
        router.delete(`/admin/articles/${id}`, { preserveScroll: true });
    }

    const statCards = [
        { label: 'Total Articles', value: stats.total_articles ?? 0, link: '/admin/articles' },
        { label: 'Published', value: stats.published ?? 0, link: '/admin/articles?status=published' },
        { label: 'Drafts', value: stats.drafts ?? 0, link: '/admin/articles?status=draft' },
        { label: 'Comments', value: stats.total_comments ?? 0 },
        { label: 'Pending Review', value: stats.pending_comments ?? 0, highlight: stats.pending_comments > 0 },
        { label: 'Total Users', value: stats.total_users ?? 0, link: '/admin/users' },
        { label: 'Journalists', value: stats.journalists ?? 0, link: '/admin/users?role=journalist' },
    ];

    return (
        <Layout>
            <div style={styles.page}>
                <header style={styles.header}>
                    <h1 style={styles.title}>Admin Dashboard</h1>
                    <div style={styles.headerActions}>
                        <Link href="/admin/articles" style={styles.btn}>Articles</Link>
                        <Link href="/admin/users" style={styles.btn}>Users</Link>
                    </div>
                </header>

                {/* ── Stat cards ──────────────────────────────────────────── */}
                <div style={styles.statsGrid}>
                    {statCards.map((card) => (
                        <StatCard key={card.label} {...card} />
                    ))}
                </div>

                <div style={styles.twoCol}>
                    {/* ── Recent articles ─────────────────────────────────── */}
                    <section>
                        <SectionHeader title="Recent Articles" link="/admin/articles" />
                        <table style={styles.table}>
                            <thead>
                                <tr>
                                    <th style={styles.th}>Title</th>
                                    <th style={styles.th}>Author</th>
                                    <th style={styles.th}>Status</th>
                                    <th style={styles.th}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {(recentArticles?.data ?? []).map((article) => (
                                    <tr key={article.id} style={styles.tr}>
                                        <td style={styles.td}>
                                            <Link
                                                href={`/articles/${article.slug}`}
                                                style={styles.tableLink}
                                            >
                                                {article.title}
                                            </Link>
                                        </td>
                                        <td style={styles.td}>{article.author?.name}</td>
                                        <td style={styles.td}>
                                            <StatusBadge status={article.status} />
                                        </td>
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
                    </section>

                    {/* ── Right column ────────────────────────────────────── */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        {/* Pending comments */}
                        {(pendingComments ?? []).length > 0 && (
                            <section>
                                <SectionHeader title="Pending Comments" />
                                <div style={styles.commentList}>
                                    {pendingComments.map((c) => (
                                        <div key={c.id} style={styles.commentCard}>
                                            <p style={styles.commentText}>
                                                <strong>{c.author.name}</strong> on{' '}
                                                <Link
                                                    href={`/articles/${c.article.slug}`}
                                                    style={styles.tableLink}
                                                >
                                                    {c.article.title}
                                                </Link>
                                            </p>
                                            <p style={styles.commentBody}>{c.content}</p>
                                            <button
                                                type="button"
                                                onClick={() => approveComment(c.id)}
                                                style={styles.approveBtn}
                                            >
                                                Approve
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* Live activity */}
                        {liveActivity.length > 0 && (
                            <section>
                                <SectionHeader title="Live Activity" />
                                <div style={styles.activityList}>
                                    {liveActivity.map((item, i) => (
                                        <div key={i} style={styles.activityItem}>
                                            <span style={{
                                                ...styles.activityDot,
                                                background: item.type === 'breaking' ? '#dc2626' : '#16a34a',
                                            }} />
                                            <span style={styles.activityMsg}>{item.message}</span>
                                            <span style={styles.activityTime}>{item.time}</span>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}
                    </div>
                </div>
            </div>
        </Layout>
    );
}

function StatCard({ label, value, link, highlight }) {
    const inner = (
        <div style={{ ...styles.statCard, ...(highlight ? styles.statCardHighlight : {}) }}>
            <span style={styles.statValue}>{value.toLocaleString()}</span>
            <span style={styles.statLabel}>{label}</span>
        </div>
    );
    return link ? <Link href={link} style={{ textDecoration: 'none' }}>{inner}</Link> : inner;
}

function SectionHeader({ title, link }) {
    return (
        <div style={styles.sectionHeader}>
            <h2 style={styles.sectionTitle}>{title}</h2>
            {link && <Link href={link} style={styles.seeAll}>View all</Link>}
        </div>
    );
}

function StatusBadge({ status }) {
    const colors = { published: '#16a34a', draft: '#d97706', archived: '#6b7280' };
    return (
        <span style={{ ...styles.badge, color: colors[status] ?? '#111' }}>{status}</span>
    );
}

const styles = {
    page: { maxWidth: '1280px', margin: '0 auto', padding: '1.5rem 1rem' },
    header: {
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        borderBottom: '2px solid #111', paddingBottom: '0.75rem', marginBottom: '1.5rem',
    },
    title: { fontFamily: "'Instrument Serif', serif", fontSize: '1.75rem', margin: 0 },
    headerActions: { display: 'flex', gap: '0.5rem' },
    btn: {
        padding: '0.35rem 0.85rem', border: '1px solid #111', color: '#111',
        textDecoration: 'none', fontSize: '0.875rem',
    },
    statsGrid: {
        display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
        gap: '1rem', marginBottom: '2rem',
    },
    statCard: {
        border: '1px solid #e5e7eb', padding: '1rem',
        display: 'flex', flexDirection: 'column', gap: '0.25rem',
    },
    statCardHighlight: { borderColor: '#dc2626' },
    statValue: { fontFamily: "'Instrument Serif', serif", fontSize: '2rem', color: '#111' },
    statLabel: { fontSize: '0.75rem', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.06em' },
    twoCol: { display: 'grid', gridTemplateColumns: '1fr 360px', gap: '2rem' },
    sectionHeader: {
        display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
        borderBottom: '1px solid #e5e7eb', paddingBottom: '0.4rem', marginBottom: '0.75rem',
    },
    sectionTitle: { fontFamily: "'Instrument Serif', serif", fontSize: '1.1rem', margin: 0 },
    seeAll: { fontSize: '0.78rem', color: '#6b7280', textDecoration: 'none' },
    table: { width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' },
    th: { textAlign: 'left', padding: '0.5rem 0.5rem', borderBottom: '1px solid #e5e7eb', fontSize: '0.75rem', color: '#6b7280', fontWeight: 600 },
    tr: { borderBottom: '1px solid #f3f4f6' },
    td: { padding: '0.6rem 0.5rem', color: '#374151', verticalAlign: 'middle' },
    tableLink: { color: '#111', textDecoration: 'none', fontWeight: 500 },
    actions: { display: 'flex', gap: '0.5rem' },
    actionBtn: { background: 'none', border: 'none', color: '#374151', fontSize: '0.8rem', cursor: 'pointer', padding: 0 },
    badge: { fontSize: '0.78rem', fontWeight: 600, textTransform: 'capitalize' },
    commentList: { display: 'flex', flexDirection: 'column', gap: '0.75rem' },
    commentCard: { border: '1px solid #e5e7eb', padding: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' },
    commentText: { fontSize: '0.8rem', margin: 0, color: '#374151' },
    commentBody: { fontSize: '0.875rem', color: '#111', margin: 0, lineHeight: 1.5 },
    approveBtn: {
        alignSelf: 'flex-start', padding: '0.25rem 0.65rem', background: '#16a34a',
        color: '#fff', border: 'none', fontSize: '0.78rem', cursor: 'pointer',
    },
    activityList: { display: 'flex', flexDirection: 'column', gap: '0.5rem' },
    activityItem: { display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.82rem' },
    activityDot: { width: '8px', height: '8px', borderRadius: '50%', flexShrink: 0 },
    activityMsg: { flex: 1, color: '#374151' },
    activityTime: { color: '#9ca3af', fontSize: '0.75rem' },
};
