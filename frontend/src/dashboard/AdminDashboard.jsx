import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Layout,
  FolderKanban,
  Flag,
  Megaphone,
  Search,
  Ban,
  CheckCircle,
  Trash2,
  Plus,
  ExternalLink,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import api from '../services/api';
import { useToast } from '../context/ToastContext';

export default function AdminDashboard() {
  const { addToast } = useToast();
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [templates, setTemplates] = useState([]);
  const [portfolios, setPortfolios] = useState([]);
  const [reports, setReports] = useState([]);
  const [announcement, setAnnouncement] = useState({ title: '', message: '' });

  const [newTpl, setNewTpl] = useState({
    name: '',
    description: '',
    category: 'Modern Developer',
    componentKey: 'modern-developer',
    isPremium: false,
    accentPreview: '#5b21b6',
  });

  const loadAll = async () => {
    try {
      const [dRes, uRes, tRes, pRes, rRes] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/admin/users'),
        api.get('/templates?includeInactive=true'),
        api.get('/admin/portfolios'),
        api.get('/admin/reports'),
      ]);
      setStats(dRes.data.stats);
      setUsers(uRes.data.users || []);
      setTemplates(tRes.data.templates || []);
      setPortfolios(pRes.data.portfolios || []);
      setReports(rRes.data.reports || []);
    } catch {
      addToast('Failed to load admin data.', 'error');
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleToggleUserStatus = async (u) => {
    const nextStatus = u.accountStatus === 'blocked' ? 'active' : 'blocked';
    try {
      await api.put(`/admin/users/${u.id}/status`, { accountStatus: nextStatus });
      setUsers((prev) => prev.map((x) => (x.id === u.id ? { ...x, accountStatus: nextStatus } : x)));
      addToast(`User ${nextStatus}.`, 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Action failed.', 'error');
    }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Delete this user and all their portfolios?')) return;
    try {
      await api.delete(`/admin/users/${id}`);
      setUsers((prev) => prev.filter((u) => u.id !== id));
      addToast('User deleted.', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Delete failed.', 'error');
    }
  };

  const handleCreateTemplate = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/admin/templates', newTpl);
      setTemplates((prev) => [...prev, res.data.template]);
      setNewTpl({ name: '', description: '', category: 'Modern Developer', componentKey: 'modern-developer', isPremium: false, accentPreview: '#5b21b6' });
      addToast('Template created!', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to create template.', 'error');
    }
  };

  const handleToggleTemplate = async (tpl, field) => {
    try {
      const res = await api.put(`/admin/templates/${tpl._id}`, { [field]: !tpl[field] });
      setTemplates((prev) => prev.map((t) => (t._id === tpl._id ? res.data.template : t)));
      addToast('Template updated.', 'success');
    } catch {
      addToast('Update failed.', 'error');
    }
  };

  const handleResolveReport = async (r, unpublish = false) => {
    try {
      await api.put(`/admin/reports/${r._id}`, { status: 'resolved', unpublishPortfolio: unpublish });
      setReports((prev) => prev.map((x) => (x._id === r._id ? { ...x, status: 'resolved' } : x)));
      addToast(unpublish ? 'Report resolved & portfolio unpublished.' : 'Report resolved.', 'success');
    } catch {
      addToast('Failed to update report.', 'error');
    }
  };

  const handlePostAnnouncement = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/announcements', announcement);
      setAnnouncement({ title: '', message: '' });
      addToast('Platform announcement published!', 'success');
    } catch {
      addToast('Failed to publish announcement.', 'error');
    }
  };

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.email.toLowerCase().includes(userSearch.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-amber-700">Administrator Console</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Portify Platform Management</h1>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
          {[
            { id: 'overview', label: 'Overview', icon: FolderKanban },
            { id: 'users', label: 'Users', icon: Users },
            { id: 'templates', label: 'Templates', icon: Layout },
            { id: 'portfolios', label: 'Portfolios', icon: ExternalLink },
            { id: 'reports', label: 'Reports', icon: Flag },
            { id: 'announcements', label: 'Announcements', icon: Megaphone },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  tab === item.id ? 'gradient-bg text-white shadow-sm' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-3.5 h-3.5" /> {item.label}
              </button>
            );
          })}
        </div>

        {tab === 'overview' && stats && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {[
                { label: 'Total Users', value: stats.totalUsers },
                { label: 'Active Users', value: stats.activeUsers },
                { label: 'Total Portfolios', value: stats.totalPortfolios },
                { label: 'Published', value: stats.publishedPortfolios },
                { label: 'Drafts', value: stats.draftPortfolios },
                { label: 'Total Views', value: stats.totalPortfolioViews },
              ].map((s) => (
                <div key={s.label} className="bg-white rounded-2xl border border-slate-200 p-5">
                  <p className="text-xs text-slate-500 font-semibold">{s.label}</p>
                  <p className="text-2xl font-extrabold text-slate-900 mt-1">{s.value}</p>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6">
              <h2 className="text-base font-bold text-slate-900 mb-4">Template Popularity</h2>
              <div className="space-y-3">
                {stats.templatePopularity?.map((t) => (
                  <div key={t.id} className="flex items-center justify-between text-sm">
                    <span className="font-medium text-slate-800">
                      {t.name} <span className="text-xs text-slate-400">({t.category})</span>
                    </span>
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-violet-50 text-violet-700">
                      {t.usageCount} portfolios
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'users' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <div className="relative max-w-sm">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                placeholder="Search users by name or email..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-3 px-2">Name</th>
                    <th className="py-3 px-2">Email</th>
                    <th className="py-3 px-2">Role</th>
                    <th className="py-3 px-2">Portfolios</th>
                    <th className="py-3 px-2">Status</th>
                    <th className="py-3 px-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredUsers.map((u) => (
                    <tr key={u.id}>
                      <td className="py-3 px-2 font-semibold text-slate-900">{u.name}</td>
                      <td className="py-3 px-2 text-slate-600">{u.email}</td>
                      <td className="py-3 px-2 uppercase font-bold">{u.role}</td>
                      <td className="py-3 px-2">{u.portfolioCount}</td>
                      <td className="py-3 px-2">
                        <span
                          className={`px-2 py-0.5 rounded-full font-bold ${
                            u.accountStatus === 'active' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {u.accountStatus}
                        </span>
                      </td>
                      <td className="py-3 px-2 text-right space-x-2">
                        <button
                          onClick={() => handleToggleUserStatus(u)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-50"
                        >
                          {u.accountStatus === 'blocked' ? <CheckCircle className="w-3.5 h-3.5 text-emerald-600" /> : <Ban className="w-3.5 h-3.5 text-amber-600" />}
                          {u.accountStatus === 'blocked' ? 'Unblock' : 'Block'}
                        </button>
                        <button onClick={() => handleDeleteUser(u.id)} className="p-1 text-rose-500 hover:text-rose-700">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'templates' && (
          <div className="space-y-6">
            <form onSubmit={handleCreateTemplate} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <h3 className="font-bold text-slate-900 flex items-center gap-2">
                <Plus className="w-4 h-4" /> Add New Template
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Template Name"
                  value={newTpl.name}
                  onChange={(e) => setNewTpl({ ...newTpl, name: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
                <select
                  value={newTpl.category}
                  onChange={(e) => setNewTpl({ ...newTpl, category: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
                >
                  {[
                    'Modern Developer',
                    'Professional Employee',
                    'Creative Designer',
                    'Student and Fresher',
                    'Corporate Executive',
                    'Freelancer',
                    'Minimal Portfolio',
                    'Dark Developer Portfolio',
                  ].map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  placeholder="Component Key (e.g. modern-developer)"
                  value={newTpl.componentKey}
                  onChange={(e) => setNewTpl({ ...newTpl, componentKey: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <input
                type="text"
                required
                placeholder="Template Description"
                value={newTpl.description}
                onChange={(e) => setNewTpl({ ...newTpl, description: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
              <button type="submit" className="px-5 py-2 rounded-xl gradient-bg text-white text-xs font-bold">
                Create Template
              </button>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {templates.map((t) => (
                <div key={t._id} className="bg-white rounded-2xl border border-slate-200 p-5 flex justify-between items-start gap-4">
                  <div>
                    <h4 className="font-bold text-sm text-slate-900">{t.name}</h4>
                    <p className="text-xs text-slate-500">{t.category}</p>
                    <p className="text-xs text-slate-600 mt-1">{t.description}</p>
                  </div>
                  <div className="flex flex-col gap-1.5 shrink-0">
                    <button
                      onClick={() => handleToggleTemplate(t, 'isActive')}
                      className={`px-3 py-1 rounded-lg text-[11px] font-bold ${
                        t.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {t.isActive ? 'Active' : 'Inactive'}
                    </button>
                    <button
                      onClick={() => handleToggleTemplate(t, 'isPremium')}
                      className={`px-3 py-1 rounded-lg text-[11px] font-bold ${
                        t.isPremium ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {t.isPremium ? 'Premium' : 'Free'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'portfolios' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-3 px-2">Title</th>
                  <th className="py-3 px-2">Owner</th>
                  <th className="py-3 px-2">Template</th>
                  <th className="py-3 px-2">Status</th>
                  <th className="py-3 px-2">Views</th>
                  <th className="py-3 px-2 text-right">Link</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {portfolios.map((p) => (
                  <tr key={p._id}>
                    <td className="py-3 px-2 font-semibold">{p.title}</td>
                    <td className="py-3 px-2 text-slate-600">{p.userId?.email}</td>
                    <td className="py-3 px-2">{p.templateId?.name}</td>
                    <td className="py-3 px-2 uppercase font-bold">{p.status}</td>
                    <td className="py-3 px-2">{p.totalViews || 0}</td>
                    <td className="py-3 px-2 text-right">
                      {p.status === 'published' && (
                        <Link to={`/p/${p.slug}`} target="_blank" className="text-violet-700 font-bold hover:underline">
                          View
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'reports' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
            {reports.length === 0 ? (
              <p className="text-sm text-slate-500 text-center py-8">No reported content.</p>
            ) : (
              reports.map((r) => (
                <div key={r._id} className="p-4 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {r.portfolioId?.title || 'Portfolio'} <span className="text-xs font-normal text-slate-400">({r.status})</span>
                    </p>
                    <p className="text-xs text-slate-600 mt-1">{r.reason}</p>
                  </div>
                  {r.status === 'pending' && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleResolveReport(r, false)}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold"
                      >
                        Dismiss
                      </button>
                      <button
                        onClick={() => handleResolveReport(r, true)}
                        className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold"
                      >
                        Unpublish & Resolve
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'announcements' && (
          <form onSubmit={handlePostAnnouncement} className="bg-white rounded-2xl border border-slate-200 p-6 max-w-xl space-y-4">
            <h2 className="text-lg font-bold text-slate-900">Publish Platform Announcement</h2>
            <input
              type="text"
              required
              placeholder="Announcement Title"
              value={announcement.title}
              onChange={(e) => setAnnouncement({ ...announcement, title: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <textarea
              rows={3}
              required
              placeholder="Announcement message shown on user dashboards..."
              value={announcement.message}
              onChange={(e) => setAnnouncement({ ...announcement, message: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <button type="submit" className="px-5 py-2.5 rounded-xl gradient-bg text-white text-xs font-bold">
              Broadcast Announcement
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
