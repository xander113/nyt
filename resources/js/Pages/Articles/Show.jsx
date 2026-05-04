import { useState } from 'react';
import { Link, useForm, usePage } from '@inertiajs/react';
import Layout from '@/Root';
import { useEchoChannel } from '@/hooks/useEchoChannel';

export default function ArticleShow({ article, related, comments: initialComments }) {
    const auth = usePage().props;
    const user = auth.auth?.user ?? null;
    const data = article?.data ?? article ?? {};

    const [comments, setComments] = useState(initialComments?.data ?? []);
    const [replyTo, setReplyTo] = useState(null);

    // ── Real-time comment listener ────────────────────────────────────────────
    useEchoChannel(`article.${data.id}`, 'comment.posted', (payload) => {
        if (payload.parent_id) {
            setComments((prev) =>
                prev.map((c) =>
                    c.id === payload.parent_id
                        ? { ...c, replies: [...(c.replies ?? []), payload] }
                        : c
                )
            );
        } else {
            setComments((prev) => [...prev, { ...payload, replies: [] }]);
        }
    }, [data.id]);

    return (
        <Layout>
            <div style={styles.page}>
                <main style={styles.main}>
                    {/* ── Header ──────────────────────────────────────────── */}
                    <header style={styles.header}>
                        {data.category && (
                            <Link
                                href={`/category/${data.category.slug}`}
                                style={{ ...styles.categoryLabel, color: data.category.color }}
                            >
                                {data.category.name}
                            </Link>
                        )}

                        {data.is_breaking && (
                            <span style={styles.breakingBadge}>Breaking</span>
                        )}

                        <h1 style={styles.title}>{data.title}</h1>

                        {data.excerpt && (
                            <p style={styles.excerpt}>{data.excerpt}</p>
                        )}

                        <div style={styles.meta}>
                            {data.author?.name && (
                                <span>By <strong>{data.author.name}</strong></span>
                            )}
                            {data.author?.bio && (
                                <span style={styles.metaSep}>{data.author.bio}</span>
                            )}
                            {data.published_date && (
                                <span style={styles.metaSep}>{data.published_date}</span>
                            )}
                            <span style={styles.metaSep}>{data.reading_time} min read</span>
                            <span style={styles.metaSep}>{data.views_count?.toLocaleString()} views</span>
                        </div>

                        {/* Author/journalist actions */}
                        {user && (user.id === data.author?.id || user.role === 'administrator') && (
                            <div style={styles.authorActions}>
                                <Link href={`/articles/${data.slug}/edit`} style={styles.editBtn}>
                                    Edit Article
                                </Link>
                            </div>
                        )}
                    </header>

                    {/* ── Featured image ──────────────────────────────────── */}
                    {data.featured_image && (
                        <figure style={styles.figure}>
                            <img
                                src={data.featured_image}
                                alt={data.title}
                                style={styles.featuredImage}
                            />
                        </figure>
                    )}

                    {/* ── Article body ────────────────────────────────────── */}
                    <div
                        style={styles.body}
                        dangerouslySetInnerHTML={{ __html: data.content ?? '' }}
                    />

                    {/* ── Tags ────────────────────────────────────────────── */}
                    {data.tags?.length > 0 && (
                        <div style={styles.tags}>
                            {data.tags.map((tag) => (
                                <span key={tag.id} style={styles.tag}>{tag.name}</span>
                            ))}
                        </div>
                    )}

                    <hr style={styles.divider} />

                    {/* ── Comments ────────────────────────────────────────── */}
                    <section id="comments">
                        <h2 style={styles.sectionTitle}>
                            Comments ({comments.length})
                        </h2>

                        {user ? (
                            <CommentForm
                                articleSlug={data.slug}
                                parentId={null}
                                onCancel={null}
                            />
                        ) : (
                            <p style={styles.loginPrompt}>
                                <Link href="/login" style={styles.loginLink}>Sign in</Link>
                                {' '}to join the conversation.
                            </p>
                        )}

                        <div style={styles.commentList}>
                            {comments.map((comment) => (
                                <CommentItem
                                    key={comment.id}
                                    comment={comment}
                                    user={user}
                                    articleSlug={data.slug}
                                    replyTo={replyTo}
                                    setReplyTo={setReplyTo}
                                />
                            ))}
                        </div>
                    </section>
                </main>

                {/* ── Sidebar ─────────────────────────────────────────────── */}
                <aside style={styles.sidebar}>
                    {related?.data?.length > 0 && (
                        <div>
                            <h3 style={styles.sidebarTitle}>Related</h3>
                            <div style={styles.relatedList}>
                                {related.data.map((r) => (
                                    <div key={r.id} style={styles.relatedItem}>
                                        {r.category && (
                                            <Link
                                                href={`/category/${r.category.slug}`}
                                                style={{ ...styles.categoryLabel, color: r.category.color }}
                                            >
                                                {r.category.name}
                                            </Link>
                                        )}
                                        <Link href={`/articles/${r.slug}`} style={styles.relatedTitle}>
                                            {r.title}
                                        </Link>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </aside>
            </div>
        </Layout>
    );
}

// ── Comment form ──────────────────────────────────────────────────────────────

function CommentForm({ articleSlug, parentId, onCancel }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        content: '',
        parent_id: parentId ?? '',
    });

    function submit(e) {
        e.preventDefault();
        post(`/articles/${articleSlug}/comments`, {
            preserveScroll: true,
            onSuccess: () => reset('content'),
        });
    }

    return (
        <form onSubmit={submit} style={styles.form}>
            <textarea
                value={data.content}
                onChange={(e) => setData('content', e.target.value)}
                placeholder={parentId ? 'Write a reply...' : 'Write a comment...'}
                rows={3}
                style={styles.textarea}
                disabled={processing}
            />
            {errors.content && <span style={styles.error}>{errors.content}</span>}
            <div style={styles.formActions}>
                <button type="submit" disabled={processing} style={styles.submitBtn}>
                    {processing ? 'Posting...' : 'Post'}
                </button>
                {onCancel && (
                    <button type="button" onClick={onCancel} style={styles.cancelBtn}>
                        Cancel
                    </button>
                )}
            </div>
        </form>
    );
}

// ── Comment item ──────────────────────────────────────────────────────────────

function CommentItem({ comment, user, articleSlug, replyTo, setReplyTo }) {
    const { delete: destroy, processing } = useForm();

    function handleDelete() {
        if (!confirm('Delete this comment?')) return;
        destroy(`/comments/${comment.id}`, { preserveScroll: true });
    }

    const canDelete = user && (user.id === comment.author?.id || user.role === 'administrator');

    return (
        <div style={styles.commentItem}>
            <div style={styles.commentHeader}>
                <strong style={styles.commentAuthor}>{comment.author?.name}</strong>
                <span style={styles.commentTime}>{comment.created_ago}</span>
            </div>
            <p style={styles.commentContent}>{comment.content}</p>
            <div style={styles.commentActions}>
                {user && (
                    <button
                        type="button"
                        onClick={() => setReplyTo(replyTo === comment.id ? null : comment.id)}
                        style={styles.replyBtn}
                    >
                        Reply
                    </button>
                )}
                {canDelete && (
                    <button
                        type="button"
                        onClick={handleDelete}
                        disabled={processing}
                        style={styles.deleteBtn}
                    >
                        Delete
                    </button>
                )}
            </div>

            {replyTo === comment.id && (
                <div style={styles.replyForm}>
                    <CommentForm
                        articleSlug={articleSlug}
                        parentId={comment.id}
                        onCancel={() => setReplyTo(null)}
                    />
                </div>
            )}

            {comment.replies?.length > 0 && (
                <div style={styles.replies}>
                    {comment.replies.map((reply) => (
                        <CommentItem
                            key={reply.id}
                            comment={reply}
                            user={user}
                            articleSlug={articleSlug}
                            replyTo={replyTo}
                            setReplyTo={setReplyTo}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = {
    page: {
        maxWidth: '1280px',
        margin: '0 auto',
        padding: '1.5rem 1rem',
        display: 'grid',
        gridTemplateColumns: '1fr 280px',
        gap: '3rem',
        alignItems: 'start',
    },
    main: { minWidth: 0 },
    header: { marginBottom: '1.5rem' },
    categoryLabel: {
        fontSize: '0.7rem',
        fontWeight: 700,
        letterSpacing: '0.08em',
        textDecoration: 'none',
        textTransform: 'uppercase',
        display: 'inline-block',
        marginBottom: '0.5rem',
    },
    breakingBadge: {
        background: '#dc2626',
        color: '#fff',
        fontSize: '0.65rem',
        fontWeight: 700,
        letterSpacing: '0.1em',
        padding: '0.15rem 0.5rem',
        marginLeft: '0.5rem',
        verticalAlign: 'middle',
    },
    title: {
        fontFamily: "'Instrument Serif', serif",
        fontSize: 'clamp(1.8rem, 4vw, 2.8rem)',
        lineHeight: 1.15,
        color: '#111',
        margin: '0.5rem 0',
    },
    excerpt: {
        fontFamily: "'Instrument Serif', serif",
        fontSize: '1.15rem',
        color: '#374151',
        lineHeight: 1.6,
        fontStyle: 'italic',
        borderLeft: '3px solid #d1d5db',
        paddingLeft: '1rem',
        margin: '0.75rem 0',
    },
    meta: {
        fontSize: '0.82rem',
        color: '#6b7280',
        display: 'flex',
        flexWrap: 'wrap',
        gap: '0.25rem 0.5rem',
        margin: '0.75rem 0',
    },
    metaSep: {},
    authorActions: { marginTop: '0.75rem' },
    editBtn: {
        display: 'inline-block',
        padding: '0.35rem 0.85rem',
        border: '1px solid #111',
        color: '#111',
        fontSize: '0.8rem',
        textDecoration: 'none',
    },
    figure: { margin: '0 0 1.5rem' },
    featuredImage: { width: '100%', maxHeight: '480px', objectFit: 'cover', display: 'block' },
    body: {
        fontFamily: "'Instrument Serif', serif",
        fontSize: '1.125rem',
        lineHeight: 1.75,
        color: '#1f2937',
        maxWidth: '72ch',
    },
    tags: { display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '1.5rem' },
    tag: {
        padding: '0.2rem 0.6rem',
        border: '1px solid #d1d5db',
        fontSize: '0.78rem',
        color: '#374151',
    },
    divider: { border: 'none', borderTop: '1px solid #e5e7eb', margin: '2rem 0' },
    sectionTitle: {
        fontFamily: "'Instrument Serif', serif",
        fontSize: '1.35rem',
        marginBottom: '1rem',
    },
    loginPrompt: { color: '#6b7280', fontSize: '0.9rem', marginBottom: '1rem' },
    loginLink: { color: '#111', fontWeight: 600 },
    form: { display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1.5rem' },
    textarea: {
        width: '100%',
        padding: '0.6rem',
        border: '1px solid #d1d5db',
        fontSize: '0.9rem',
        resize: 'vertical',
        fontFamily: 'inherit',
        boxSizing: 'border-box',
    },
    error: { color: '#dc2626', fontSize: '0.8rem' },
    formActions: { display: 'flex', gap: '0.5rem' },
    submitBtn: {
        padding: '0.4rem 1rem',
        background: '#111',
        color: '#fff',
        border: 'none',
        fontSize: '0.85rem',
        cursor: 'pointer',
    },
    cancelBtn: {
        padding: '0.4rem 1rem',
        background: 'transparent',
        color: '#374151',
        border: '1px solid #d1d5db',
        fontSize: '0.85rem',
        cursor: 'pointer',
    },
    commentList: { display: 'flex', flexDirection: 'column', gap: '1.25rem' },
    commentItem: {
        paddingBottom: '1rem',
        borderBottom: '1px solid #f3f4f6',
    },
    commentHeader: { display: 'flex', gap: '0.75rem', alignItems: 'baseline', marginBottom: '0.35rem' },
    commentAuthor: { fontSize: '0.875rem', color: '#111' },
    commentTime: { fontSize: '0.75rem', color: '#9ca3af' },
    commentContent: { fontSize: '0.9rem', color: '#374151', lineHeight: 1.6, margin: 0 },
    commentActions: { display: 'flex', gap: '0.75rem', marginTop: '0.35rem' },
    replyBtn: {
        background: 'none',
        border: 'none',
        color: '#6b7280',
        fontSize: '0.78rem',
        cursor: 'pointer',
        padding: 0,
    },
    deleteBtn: {
        background: 'none',
        border: 'none',
        color: '#dc2626',
        fontSize: '0.78rem',
        cursor: 'pointer',
        padding: 0,
    },
    replyForm: { marginTop: '0.75rem', paddingLeft: '1rem', borderLeft: '2px solid #e5e7eb' },
    replies: { paddingLeft: '1.5rem', marginTop: '0.75rem', borderLeft: '2px solid #f3f4f6' },
    sidebar: { position: 'sticky', top: '5rem' },
    sidebarTitle: {
        fontFamily: "'Instrument Serif', serif",
        fontSize: '1.1rem',
        borderBottom: '2px solid #111',
        paddingBottom: '0.4rem',
        marginBottom: '0.75rem',
    },
    relatedList: { display: 'flex', flexDirection: 'column', gap: '1rem' },
    relatedItem: { display: 'flex', flexDirection: 'column', gap: '0.25rem' },
    relatedTitle: {
        fontFamily: "'Instrument Serif', serif",
        fontSize: '0.95rem',
        color: '#111',
        textDecoration: 'none',
        lineHeight: 1.3,
    },
};
