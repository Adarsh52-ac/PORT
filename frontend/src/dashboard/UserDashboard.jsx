import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Edit3,
  Eye,
  Copy,
  Trash2,
  Globe,
  FileDown,
  BarChart3,
  Settings,
  LayoutGrid,
  Check,
  ExternalLink,
  Layers,
  X,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function UserDashboard() {
  const { user, refreshUser, logout } = useAuth();
  const { addToast } = useToast();

  const [tab, setTab] = useState('portfolios'); // 'portfolios' | 'settings'
  const [portfolios, setPortfolios] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState(null);
  const [analyticsModal, setAnalyticsModal] = useState(null);
  const [templateModal, setTemplateModal] = useState(null);

  // Settings form
  const [profileName, setProfileName] = useState(user?.name || '');
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });

  const loadData = async () => {
    setLoading(true);
    try {
      const [pRes, tRes, aRes] = await Promise.all([
        api.get('/portfolios/my'),
        api.get('/templates'),
        api.get('/admin/announcements'),
      ]);
      setPortfolios(pRes.data.portfolios || []);
      setTemplates(tRes.data.templates || []);
      setAnnouncements(aRes.data.announcements || []);
    } catch {
      addToast('Failed to load dashboard data.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const totalViews = portfolios.reduce((acc, p) => acc + (p.totalViews || 0), 0);
  const publishedCount = portfolios.filter((p) => p.status === 'published').length;
  const draftCount = portfolios.length - publishedCount;
  const lastUpdated = portfolios[0]?.updatedAt ? new Date(portfolios[0].updatedAt).toLocaleDateString() : '—';

  const handleDuplicate = async (id) => {
    try {
      const res = await api.post(`/portfolios/${id}/duplicate`);
      setPortfolios((prev) => [res.data.portfolio, ...prev]);
      addToast('Portfolio duplicated!', 'success');
    } catch {
      addToast('Could not duplicate portfolio.', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this portfolio permanently?')) return;
    try {
      await api.delete(`/portfolios/${id}`);
      setPortfolios((prev) => prev.filter((p) => p._id !== id));
      addToast('Portfolio deleted.', 'success');
    } catch {
      addToast('Could not delete portfolio.', 'error');
    }
  };

  const handleTogglePublish = async (p) => {
    try {
      const action = p.status === 'published' ? 'unpublish' : 'publish';
      const res = await api.put(`/portfolios/${p._id}/${action}`);
      setPortfolios((prev) => prev.map((item) => (item._id === p._id ? res.data.portfolio : item)));
      addToast(res.data.message, 'success');
    } catch {
      addToast('Failed to update status.', 'error');
    }
  };

  const handleDownloadPDF = async (p) => {
    try {
      const res = await api.get(`/portfolios/${p._id}/pdf`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${p.slug || 'portfolio'}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch {
      addToast('Could not generate PDF.', 'error');
    }
  };

  const handleOpenAnalytics = async (p) => {
    try {
      const res = await api.get(`/analytics/${p._id}`);
      setAnalyticsModal({ portfolio: p, data: res.data.analytics });
    } catch {
      addToast('Failed to load analytics.', 'error');
    }
  };

  const handleSwitchTemplate = async (portfolioId, templateId) => {
    try {
      const res = await api.put(`/portfolios/${portfolioId}`, { templateId });
      setPortfolios((prev) => prev.map((p) => (p._id === portfolioId ? res.data.portfolio : p)));
      setTemplateModal(null);
      addToast('Template updated!', 'success');
    } catch {
      addToast('Failed to switch template.', 'error');
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      await api.put('/auth/profile', { name: profileName });
      await refreshUser();
      addToast('Profile updated!', 'success');
    } catch {
      addToast('Could not update profile.', 'error');
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    try {
      await api.put('/auth/change-password', passwords);
      setPasswords({ currentPassword: '', newPassword: '' });
      addToast('Password changed successfully!', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to change password.', 'error');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Welcome, {user?.name}</h1>
            <p className="text-sm text-slate-500">Manage your portfolios, track views, and publish updates.</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setTab(tab === 'portfolios' ? 'settings' : 'portfolios')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              {tab === 'portfolios' ? <Settings className="w-4 h-4" /> : <LayoutGrid className="w-4 h-4" />}
              {tab === 'portfolios' ? 'Account Settings' : 'My Portfolios'}
            </button>
            <Link
              to="/create"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl gradient-bg text-white text-xs font-bold shadow-md hover:opacity-95"
            >
              <Plus className="w-4 h-4" /> Create New Portfolio
            </Link>
          </div>
        </div>

        {/* Announcements */}
        {announcements.length > 0 && (
          <div className="rounded-2xl bg-violet-50 border border-violet-200 px-5 py-3.5 flex items-center justify-between gap-4">
            <div className="text-xs text-violet-900">
              <strong className="font-bold">{announcements[0].title}: </strong>
              {announcements[0].message}
            </div>
          </div>
        )}

        {/* Overview Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            { label: 'Total Portfolios', value: portfolios.length },
            { label: 'Published', value: publishedCount },
            { label: 'Drafts', value: draftCount },
            { label: 'Total Views', value: totalViews },
            { label: 'Last Updated', value: lastUpdated },
          ].map((stat) => (
            <div key={stat.label} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
              <p className="text-xs font-semibold text-slate-500">{stat.label}</p>
              <p className="text-2xl font-extrabold text-slate-900 mt-1">{stat.value}</p>
            </div>
          ))}
        </div>

        {tab === 'portfolios' ? (
          loading ? (
            <div className="py-20 text-center text-sm text-slate-500">Loading your portfolios...</div>
          ) : portfolios.length === 0 ? (
            <div className="bg-white rounded-3xl border border-dashed border-slate-300 p-12 text-center space-y-4">
              <h3 className="text-lg font-bold text-slate-900">No portfolios yet</h3>
              <p className="text-sm text-slate-500 max-w-md mx-auto">
                Launch our 10-step wizard to generate your first professional portfolio website in minutes.
              </p>
              <Link
                to="/create"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl gradient-bg text-white text-sm font-bold"
              >
                <Plus className="w-4 h-4" /> Create Your First Portfolio
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {portfolios.map((p) => {
                const publicUrl = `${window.location.origin}/p/${p.slug}`;
                return (
                  <div key={p._id} className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden flex flex-col">
                    <div
                      className="h-24 p-5 text-white flex flex-col justify-between"
                      style={{
                        background: `linear-gradient(135deg, ${p.themeSettings?.primaryColor || '#5b21b6'}, #1e1b4b)`,
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full ${
                            p.status === 'published' ? 'bg-emerald-400 text-slate-950' : 'bg-white/20 text-white'
                          }`}
                        >
                          {p.status}
                        </span>
                        <span className="text-[11px] text-white/80">{p.totalViews || 0} views</span>
                      </div>
                      <h3 className="font-bold text-base truncate">{p.title}</h3>
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div className="space-y-1">
                        <p className="text-xs text-slate-500">
                          Template: <strong className="text-slate-700">{p.templateId?.name || 'Custom'}</strong>
                        </p>
                        <p className="text-xs text-slate-400 truncate">/{p.slug}</p>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <Link
                          to={`/editor/${p._id}`}
                          className="inline-flex items-center justify-center gap-1.5 py-2 rounded-xl gradient-bg text-white text-xs font-bold"
                        >
                          <Edit3 className="w-3.5 h-3.5" /> Edit
                        </Link>
                        <button
                          onClick={() => handleTogglePublish(p)}
                          className={`inline-flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold border ${
                            p.status === 'published'
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                              : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <Globe className="w-3.5 h-3.5" /> {p.status === 'published' ? 'Unpublish' : 'Publish'}
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 text-xs text-slate-500">
                        <div className="flex items-center gap-1">
                          {p.status === 'published' && (
                            <>
                              <Link
                                to={`/p/${p.slug}`}
                                target="_blank"
                                title="Open Public URL"
                                className="p-1.5 rounded-lg hover:bg-slate-100 hover:text-violet-700"
                              >
                                <ExternalLink className="w-4 h-4" />
                              </Link>
                              <button
                                onClick={() => {
                                  navigator.clipboard.writeText(publicUrl);
                                  setCopiedId(p._id);
                                  addToast('Public link copied!', 'success');
                                  setTimeout(() => setCopiedId(null), 2000);
                                }}
                                title="Copy Public Link"
                                className="p-1.5 rounded-lg hover:bg-slate-100 hover:text-violet-700"
                              >
                                {copiedId === p._id ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                              </button>
                            </>
                          )}
                          <button
                            onClick={() => setTemplateModal(p)}
                            title="Switch Template"
                            className="p-1.5 rounded-lg hover:bg-slate-100 hover:text-violet-700"
                          >
                            <Layers className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleOpenAnalytics(p)}
                            title="Analytics"
                            className="p-1.5 rounded-lg hover:bg-slate-100 hover:text-violet-700"
                          >
                            <BarChart3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDownloadPDF(p)}
                            title="Download PDF"
                            className="p-1.5 rounded-lg hover:bg-slate-100 hover:text-violet-700"
                          >
                            <FileDown className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDuplicate(p._id)}
                            title="Duplicate"
                            className="p-1.5 rounded-lg hover:bg-slate-100 hover:text-violet-700"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        </div>
                        <button
                          onClick={() => handleDelete(p._id)}
                          title="Delete"
                          className="p-1.5 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )
        ) : (
          /* Account Settings */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <form onSubmit={handleSaveProfile} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <h2 className="text-lg font-bold text-slate-900">Profile Settings</h2>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
                <input type="email" disabled value={user?.email || ''} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-500" />
              </div>
              <button type="submit" className="px-5 py-2.5 rounded-xl gradient-bg text-white text-xs font-bold">
                Save Profile
              </button>
            </form>

            <form onSubmit={handleChangePassword} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <h2 className="text-lg font-bold text-slate-900">Security & Password</h2>
              <input
                type="password"
                required
                placeholder="Current Password"
                value={passwords.currentPassword}
                onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
              />
              <input
                type="password"
                required
                minLength={6}
                placeholder="New Password (min 6 characters)"
                value={passwords.newPassword}
                onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
              />
              <div className="flex items-center justify-between pt-2">
                <button type="submit" className="px-5 py-2.5 rounded-xl gradient-bg text-white text-xs font-bold">
                  Update Password
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (!window.confirm('Permanently delete your account and all portfolios?')) return;
                    await api.delete('/auth/account');
                    logout();
                  }}
                  className="text-xs font-semibold text-rose-600 hover:underline"
                >
                  Delete Account
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      {/* Analytics Modal */}
      {analyticsModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-7 space-y-6 shadow-2xl">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Portfolio Analytics</h3>
                <p className="text-xs text-slate-500">{analyticsModal.portfolio.title}</p>
              </div>
              <button onClick={() => setAnalyticsModal(null)}>
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'Total Views', value: analyticsModal.data.totalViews },
                { label: 'Unique Visitors', value: analyticsModal.data.uniqueVisitors },
                { label: 'Today', value: analyticsModal.data.dailyViews },
                { label: 'Last 30 Days', value: analyticsModal.data.monthlyViews },
              ].map((s) => (
                <div key={s.label} className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <p className="text-[11px] font-semibold text-slate-500">{s.label}</p>
                  <p className="text-xl font-extrabold text-slate-900 mt-1">{s.value}</p>
                </div>
              ))}
            </div>

            {/* Simple Bar Chart */}
            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-700">Daily Views Trend</p>
              {analyticsModal.data.dailySeries.length === 0 ? (
                <p className="text-xs text-slate-400 py-8 text-center bg-slate-50 rounded-2xl">
                  No visitor traffic recorded yet. Publish and share your portfolio URL!
                </p>
              ) : (
                <div className="flex items-end gap-2 h-36 bg-slate-50 rounded-2xl p-4 border border-slate-200">
                  {analyticsModal.data.dailySeries.slice(-14).map((d) => {
                    const max = Math.max(...analyticsModal.data.dailySeries.map((x) => x.views), 1);
                    const pct = Math.max(12, Math.round((d.views / max) * 100));
                    return (
                      <div key={d.date} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                        <span className="text-[10px] font-bold text-slate-600">{d.views}</span>
                        <div className="w-full rounded-t-md gradient-bg" style={{ height: `${pct}%` }} title={`${d.date}: ${d.views} views`} />
                        <span className="text-[9px] text-slate-400">{d.date.slice(5)}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Switch Template Modal */}
      {templateModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-3xl w-full p-7 space-y-5 max-h-[85vh] overflow-y-auto shadow-2xl">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-slate-900">Switch Template</h3>
              <button onClick={() => setTemplateModal(null)}>
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {templates.map((t) => (
                <button
                  key={t._id}
                  onClick={() => handleSwitchTemplate(templateModal._id, t._id)}
                  className="text-left p-4 rounded-2xl border border-slate-200 hover:border-violet-600 hover:bg-violet-50/40 transition-all"
                >
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-sm text-slate-900">{t.name}</span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100">{t.category}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1.5">{t.description}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
