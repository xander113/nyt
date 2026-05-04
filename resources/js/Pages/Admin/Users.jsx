import { useState } from 'react';
import { router, usePage } from '@inertiajs/react';
import Layout from '@/Root';

export default function AdminUsers({ users, filters }) {
    const auth = usePage().props;
    const [search, setSearch] = useState(filters?.search ?? '');
    const [roleFilter, setRoleFilter] = useState(filters?.role ?? '');

    function applyFilters() {
        router.get('/admin/users', { search, role: roleFilter }, { preserveState: true, replace: true });
    }

    function updateRole(userId, role) {
        router.patch(
            `/admin/users/${userId}/role`,
            { role },
            { preserveScroll: true }
        );
    }

    return (
        <Layout>
            <div style={styles.page}>
                <header style={styles.header}>
                    <h1 style={styles.title}>User Management</h1>
                </header>

                {/* ── Filters ─────────────────────────────────────────────── */}
                <div style={styles.filters}>
                    <input
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
                        placeholder="Search name or email..."
                        style={styles.searchInput}
                    />
                    <select
                        value={roleFilter}
                        onChange={(e) => { setRoleFilter(e.target.value); applyFilters(); }}
                        style={styles.select}
                    >
                        <option value="">All roles</option>
                        <option value="reader">Reader</option>
                        <option value="journalist">Journalist</option>
                        <option value="administrator">Administrator</option>
                    </select>
                    <button type="button" onClick={applyFilters} style={styles.btn}>
                        Filter
                    </button>
                </div>

                {/* ── Table ───────────────────────────────────────────────── */}
                <table style={styles.table}>
                    <thead>
                        <tr>
                            <th style={styles.th}>Name</th>
                            <th style={styles.th}>Email</th>
                            <th style={styles.th}>Role</th>
                            <th style={styles.th}>Articles</th>
                            <th style={styles.th}>Comments</th>
                            <th style={styles.th}>Joined</th>
                            <th style={styles.th}>Change Role</th>
                        </tr>
                    </thead>
                    <tbody>
                        {(users?.data ?? []).map((user) => (
                            <UserRow key={user.id} user={user} onRoleChange={updateRole} />
                        ))}
                    </tbody>
                </table>

                {/* ── Pagination ──────────────────────────────────────────── */}
                {users?.meta?.last_page > 1 && (
                    <div style={styles.pagination}>
                        {users.links?.map((link, i) => (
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

function UserRow({ user, onRoleChange }) {
    const [role, setRole] = useState(user.role);

    function apply() {
        onRoleChange(user.id, role);
    }

    return (
        <tr style={styles.tr}>
            <td style={styles.td}>{user.name}</td>
            <td style={styles.td}>{user.email}</td>
            <td style={styles.td}><RoleBadge role={user.role} /></td>
            <td style={styles.td}>{user.articles_count}</td>
            <td style={styles.td}>{user.comments_count}</td>
            <td style={styles.td}>{new Date(user.created_at).toLocaleDateString()}</td>
            <td style={styles.td}>
                <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                    <select
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        style={styles.roleSelect}
                    >
                        <option value="reader">Reader</option>
                        <option value="journalist">Journalist</option>
                        <option value="administrator">Administrator</option>
                    </select>
                    <button
                        type="button"
                        onClick={apply}
                        style={styles.applyBtn}
                        disabled={role === user.role}
                    >
                        Apply
                    </button>
                </div>
            </td>
        </tr>
    );
}

function RoleBadge({ role }) {
    const colors = { reader: '#6b7280', journalist: '#1d4ed8', administrator: '#dc2626' };
    return (
        <span style={{ ...styles.badge, color: colors[role] ?? '#111' }}>
            {role}
        </span>
    );
}

const styles = {
    page: { maxWidth: '1280px', margin: '0 auto', padding: '1.5rem 1rem' },
    header: { borderBottom: '2px solid #111', paddingBottom: '0.75rem', marginBottom: '1.5rem' },
    title: { fontFamily: "'Instrument Serif', serif", fontSize: '1.75rem', margin: 0 },
    filters: { display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' },
    searchInput: { padding: '0.4rem 0.65rem', border: '1px solid #d1d5db', fontSize: '0.875rem', minWidth: '220px' },
    select: { padding: '0.4rem 0.5rem', border: '1px solid #d1d5db', fontSize: '0.875rem' },
    btn: { padding: '0.4rem 0.85rem', background: '#111', color: '#fff', border: 'none', fontSize: '0.875rem', cursor: 'pointer' },
    table: { width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' },
    th: { textAlign: 'left', padding: '0.5rem', borderBottom: '2px solid #e5e7eb', fontSize: '0.75rem', color: '#6b7280', fontWeight: 600, whiteSpace: 'nowrap' },
    tr: { borderBottom: '1px solid #f3f4f6' },
    td: { padding: '0.6rem 0.5rem', color: '#374151', verticalAlign: 'middle' },
    badge: { fontSize: '0.78rem', fontWeight: 600, textTransform: 'capitalize' },
    roleSelect: { padding: '0.25rem 0.4rem', border: '1px solid #d1d5db', fontSize: '0.8rem' },
    applyBtn: {
        padding: '0.25rem 0.5rem', background: '#111', color: '#fff',
        border: 'none', fontSize: '0.75rem', cursor: 'pointer',
        opacity: 1,
    },
    pagination: { display: 'flex', gap: '0.25rem', justifyContent: 'center', paddingTop: '1.25rem' },
    pageBtn: { padding: '0.3rem 0.6rem', border: '1px solid #d1d5db', background: '#fff', cursor: 'pointer', fontSize: '0.8rem' },
    pageBtnActive: { background: '#111', color: '#fff', borderColor: '#111' },
};
