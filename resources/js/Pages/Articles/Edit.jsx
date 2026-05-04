import { useForm, usePage } from '@inertiajs/react';
import Layout from '@/Root';

export default function ArticleEdit({ article, categories, tags }) {
    const auth = usePage().props;
    const art = article?.data ?? article ?? {};

    const currentTagIds = (art.tags ?? []).map((t) => String(t.id));

    const { data, setData, post, processing, errors } = useForm({
        _method: 'PUT',
        title: art.title ?? '',
        excerpt: art.excerpt ?? '',
        content: art.content ?? '',
        category_id: art.category?.id ? String(art.category.id) : '',
        status: art.status ?? 'draft',
        is_breaking: art.is_breaking ?? false,
        featured_image: null,
        tags: currentTagIds,
    });

    function submit(e) {
        e.preventDefault();
        post(`/articles/${art.slug}`, { forceFormData: true });
    }

    return (
        <Layout>
            <div style={styles.page}>
                <header style={styles.pageHeader}>
                    <h1 style={styles.pageTitle}>Edit Article</h1>
                </header>

                <form onSubmit={submit} style={styles.form} encType="multipart/form-data">
                    <div style={styles.layout}>
                        <div style={styles.main}>
                            <Field label="Title" error={errors.title}>
                                <input
                                    type="text"
                                    value={data.title}
                                    onChange={(e) => setData('title', e.target.value)}
                                    style={styles.titleInput}
                                    disabled={processing}
                                />
                            </Field>

                            <Field label="Excerpt" error={errors.excerpt}>
                                <textarea
                                    value={data.excerpt}
                                    onChange={(e) => setData('excerpt', e.target.value)}
                                    rows={2}
                                    style={styles.input}
                                    disabled={processing}
                                />
                            </Field>

                            <Field label="Content" error={errors.content} required>
                                <textarea
                                    value={data.content}
                                    onChange={(e) => setData('content', e.target.value)}
                                    rows={22}
                                    style={styles.contentArea}
                                    disabled={processing}
                                />
                            </Field>
                        </div>

                        <aside style={styles.sidebar}>
                            <div style={styles.sidebarCard}>
                                <h3 style={styles.cardTitle}>Publish</h3>

                                <Field label="Status" error={errors.status}>
                                    <select
                                        value={data.status}
                                        onChange={(e) => setData('status', e.target.value)}
                                        style={styles.input}
                                        disabled={processing}
                                    >
                                        <option value="draft">Draft</option>
                                        <option value="published">Published</option>
                                        <option value="archived">Archived</option>
                                    </select>
                                </Field>

                                <label style={styles.checkLabel}>
                                    <input
                                        type="checkbox"
                                        checked={data.is_breaking}
                                        onChange={(e) => setData('is_breaking', e.target.checked)}
                                        disabled={processing}
                                    />
                                    <span>Breaking News</span>
                                </label>

                                <button type="submit" disabled={processing} style={styles.submitBtn}>
                                    {processing ? 'Saving...' : 'Save Changes'}
                                </button>

                                {errors.general && <p style={styles.error}>{errors.general}</p>}
                            </div>

                            <div style={styles.sidebarCard}>
                                <h3 style={styles.cardTitle}>Category</h3>
                                <select
                                    value={data.category_id}
                                    onChange={(e) => setData('category_id', e.target.value)}
                                    style={styles.input}
                                    disabled={processing}
                                >
                                    <option value="">None</option>
                                    {(categories ?? []).map((cat) => (
                                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div style={styles.sidebarCard}>
                                <h3 style={styles.cardTitle}>Featured Image</h3>
                                {art.featured_image && (
                                    <img
                                        src={art.featured_image}
                                        alt="Current"
                                        style={{ width: '100%', height: '100px', objectFit: 'cover' }}
                                    />
                                )}
                                <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={(e) => setData('featured_image', e.target.files[0])}
                                    style={styles.fileInput}
                                    disabled={processing}
                                />
                                {errors.featured_image && <p style={styles.error}>{errors.featured_image}</p>}
                            </div>

                            <div style={styles.sidebarCard}>
                                <h3 style={styles.cardTitle}>Tags</h3>
                                <div style={styles.tagGrid}>
                                    {(tags ?? []).map((tag) => (
                                        <label key={tag.id} style={styles.tagLabel}>
                                            <input
                                                type="checkbox"
                                                value={tag.id}
                                                checked={data.tags.includes(String(tag.id))}
                                                onChange={(e) => {
                                                    const val = String(tag.id);
                                                    setData(
                                                        'tags',
                                                        e.target.checked
                                                            ? [...data.tags, val]
                                                            : data.tags.filter((t) => t !== val)
                                                    );
                                                }}
                                                disabled={processing}
                                            />
                                            <span>{tag.name}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        </aside>
                    </div>
                </form>
            </div>
        </Layout>
    );
}

function Field({ label, error, required, children }) {
    return (
        <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.3rem', color: '#374151' }}>
                {label}{required && ' *'}
            </label>
            {children}
            {error && <p style={{ color: '#dc2626', fontSize: '0.78rem', marginTop: '0.2rem' }}>{error}</p>}
        </div>
    );
}

const styles = {
    page: { maxWidth: '1280px', margin: '0 auto', padding: '1.5rem 1rem' },
    pageHeader: { marginBottom: '1.5rem', borderBottom: '2px solid #111', paddingBottom: '0.75rem' },
    pageTitle: { fontFamily: "'Instrument Serif', serif", fontSize: '1.75rem', margin: 0 },
    form: {},
    layout: { display: 'grid', gridTemplateColumns: '1fr 260px', gap: '2rem', alignItems: 'start' },
    main: { display: 'flex', flexDirection: 'column' },
    titleInput: {
        width: '100%', padding: '0.5rem 0.75rem', border: '1px solid #d1d5db',
        fontSize: '1.1rem', fontFamily: "'Instrument Serif', serif", boxSizing: 'border-box',
    },
    input: {
        width: '100%', padding: '0.4rem 0.6rem', border: '1px solid #d1d5db',
        fontSize: '0.875rem', boxSizing: 'border-box', fontFamily: 'inherit',
    },
    contentArea: {
        width: '100%', padding: '0.6rem', border: '1px solid #d1d5db',
        fontSize: '0.9rem', fontFamily: 'inherit', lineHeight: 1.65,
        resize: 'vertical', boxSizing: 'border-box',
    },
    sidebar: { display: 'flex', flexDirection: 'column', gap: '1rem', position: 'sticky', top: '5rem' },
    sidebarCard: { border: '1px solid #e5e7eb', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' },
    cardTitle: { fontSize: '0.8rem', fontWeight: 700, letterSpacing: '0.05em', margin: 0, color: '#111' },
    checkLabel: { display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: '#374151', cursor: 'pointer' },
    submitBtn: { padding: '0.55rem', background: '#111', color: '#fff', border: 'none', fontSize: '0.875rem', cursor: 'pointer', width: '100%' },
    error: { color: '#dc2626', fontSize: '0.78rem', margin: 0 },
    fileInput: { fontSize: '0.8rem', width: '100%' },
    tagGrid: { display: 'flex', flexDirection: 'column', gap: '0.3rem' },
    tagLabel: { display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.82rem', color: '#374151', cursor: 'pointer' },
};
