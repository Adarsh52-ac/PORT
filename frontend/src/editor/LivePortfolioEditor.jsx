import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Eye,
  Edit3,
  Globe,
  FileDown,
  Wand2,
  Copy,
  Check,
  ArrowUp,
  ArrowDown,
  EyeOff,
  Plus,
  Trash2,
  Upload,
  Sparkles,
  X,
} from 'lucide-react';
import api, { uploadImageFile } from '../services/api';
import TemplateRenderer from '../templates/TemplateRenderer';
import { useToast } from '../context/ToastContext';

const FONTS = ['Inter', 'Plus Jakarta Sans', 'Space Grotesk', 'Playfair Display', 'JetBrains Mono'];
const SECTION_LABELS = {
  hero: 'Hero Banner',
  about: 'About & Summary',
  skills: 'Skills',
  experience: 'Work Experience',
  projects: 'Projects',
  education: 'Education',
  certifications: 'Certifications',
  contact: 'Contact Form',
};

export default function LivePortfolioEditor() {
  const { id } = useParams();
  const { addToast } = useToast();

  const [portfolio, setPortfolio] = useState(null);
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState('edit'); // 'edit' | 'preview'
  const [activeTab, setActiveTab] = useState('content'); // 'content' | 'design' | 'sections' | 'publish'
  const [saveStatus, setSaveStatus] = useState('Saved'); // 'Saved' | 'Saving...' | 'Unsaved'
  const [slugStatus, setSlugStatus] = useState(null);
  const [copied, setCopied] = useState(false);
  const [aiReview, setAiReview] = useState(null);
  const [newSkill, setNewSkill] = useState('');

  const debounceRef = useRef(null);
  const isFirstLoad = useRef(true);

  useEffect(() => {
    Promise.all([api.get(`/portfolios/${id}`), api.get('/templates')])
      .then(([pRes, tRes]) => {
        setPortfolio(pRes.data.portfolio);
        setTemplates(tRes.data.templates || []);
      })
      .catch(() => addToast('Failed to load portfolio.', 'error'))
      .finally(() => setLoading(false));
  }, [id]);

  const saveChanges = useCallback(
    async (updatedPortfolio) => {
      setSaveStatus('Saving...');
      try {
        const payload = {
          title: updatedPortfolio.title,
          slug: updatedPortfolio.slug,
          templateId: updatedPortfolio.templateId?._id || updatedPortfolio.templateId,
          personalInformation: updatedPortfolio.personalInformation,
          about: updatedPortfolio.about,
          experiences: updatedPortfolio.experiences,
          education: updatedPortfolio.education,
          skills: updatedPortfolio.skills,
          projects: updatedPortfolio.projects,
          certifications: updatedPortfolio.certifications,
          achievements: updatedPortfolio.achievements,
          socialLinks: updatedPortfolio.socialLinks,
          contactDetails: updatedPortfolio.contactDetails,
          themeSettings: updatedPortfolio.themeSettings,
          sectionSettings: updatedPortfolio.sectionSettings,
          seoSettings: updatedPortfolio.seoSettings,
          analyticsEnabled: updatedPortfolio.analyticsEnabled,
        };
        const res = await api.put(`/portfolios/${id}`, payload);
        setPortfolio(res.data.portfolio);
        setSaveStatus('Saved');
      } catch (err) {
        setSaveStatus('Error saving');
        addToast(err.response?.data?.message || 'Autosave failed.', 'error');
      }
    },
    [id]
  );

  const updatePortfolioState = (updater) => {
    setPortfolio((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      if (isFirstLoad.current) {
        isFirstLoad.current = false;
      }
      setSaveStatus('Unsaved');
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        saveChanges(next);
      }, 1100);
      return next;
    });
  };

  const handleImageUpload = async (e, field) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await uploadImageFile(file);
      updatePortfolioState((prev) => ({
        ...prev,
        personalInformation: { ...prev.personalInformation, [field]: url },
      }));
      addToast('Image uploaded!', 'success');
    } catch {
      addToast('Upload failed.', 'error');
    }
  };

  const handleTogglePublish = async () => {
    try {
      const endpoint = portfolio.status === 'published' ? 'unpublish' : 'publish';
      const res = await api.put(`/portfolios/${id}/${endpoint}`);
      setPortfolio(res.data.portfolio);
      addToast(res.data.message, 'success');
    } catch {
      addToast('Failed to update publish status.', 'error');
    }
  };

  const handleCheckSlug = async (slugValue) => {
    if (!slugValue.trim()) return;
    try {
      const res = await api.get(`/portfolios/check-slug/${encodeURIComponent(slugValue)}?excludeId=${id}`);
      setSlugStatus(res.data.available ? 'available' : 'taken');
    } catch {
      setSlugStatus(null);
    }
  };

  const handleAiReview = async () => {
    try {
      const res = await api.post('/ai/portfolio-review', { portfolio });
      setAiReview(res.data.review);
    } catch {
      addToast('Could not run AI review.', 'error');
    }
  };

  const handleAiAbout = async () => {
    try {
      const res = await api.post('/ai/about-generator', {
        fullName: portfolio.personalInformation?.fullName,
        designation: portfolio.personalInformation?.designation,
        location: portfolio.personalInformation?.location,
        skills: portfolio.skills,
        careerObjective: portfolio.about?.careerObjective,
        notes: portfolio.personalInformation?.shortIntro,
      });
      updatePortfolioState((prev) => ({
        ...prev,
        about: { ...prev.about, aboutMe: res.data.generatedText },
      }));
      addToast('About Me updated by AI!', 'success');
    } catch {
      addToast('AI generation failed.', 'error');
    }
  };

  const moveSection = (index, direction) => {
    const order = [...(portfolio.sectionSettings?.order || Object.keys(SECTION_LABELS))];
    const target = index + direction;
    if (target < 0 || target >= order.length) return;
    [order[index], order[target]] = [order[target], order[index]];
    updatePortfolioState((prev) => ({
      ...prev,
      sectionSettings: { ...prev.sectionSettings, order },
    }));
  };

  const toggleSectionVisibility = (sec) => {
    const current = portfolio.sectionSettings?.visibility?.[sec] !== false;
    updatePortfolioState((prev) => ({
      ...prev,
      sectionSettings: {
        ...prev.sectionSettings,
        visibility: { ...(prev.sectionSettings?.visibility || {}), [sec]: !current },
      },
    }));
  };

  const publicUrl = `${window.location.origin}/p/${portfolio?.slug}`;

  if (loading || !portfolio) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-9 h-9 border-4 border-violet-200 border-t-violet-700 rounded-full animate-spin" />
      </div>
    );
  }

  const sectionOrder = portfolio.sectionSettings?.order?.length
    ? portfolio.sectionSettings.order
    : Object.keys(SECTION_LABELS);

  return (
    <div className="h-screen flex flex-col bg-slate-100 overflow-hidden">
      {/* Top Editor Bar */}
      <header className="h-14 bg-white border-b border-slate-200 px-4 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <Link to="/dashboard" className="p-2 rounded-lg hover:bg-slate-100 text-slate-600">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="truncate">
            <h1 className="text-sm font-bold text-slate-900 truncate">{portfolio.title}</h1>
            <span className="text-[11px] text-slate-500">
              {saveStatus === 'Saving...' ? '● Saving changes...' : saveStatus === 'Saved' ? '✓ All changes saved' : '● Unsaved'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden sm:flex bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setMode('edit')}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold ${
                mode === 'edit' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              <Edit3 className="w-3.5 h-3.5" /> Edit
            </button>
            <button
              onClick={() => setMode('preview')}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold ${
                mode === 'preview' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              <Eye className="w-3.5 h-3.5" /> Preview
            </button>
          </div>

          <button
            onClick={handleAiReview}
            className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-violet-50 text-violet-700 text-xs font-bold hover:bg-violet-100"
          >
            <Sparkles className="w-3.5 h-3.5" /> AI Review
          </button>

          <a
            href={`${import.meta.env.VITE_API_URL || '/api'}/portfolios/${id}/pdf`}
            onClick={(e) => {
              e.preventDefault();
              api.get(`/portfolios/${id}/pdf`, { responseType: 'blob' }).then((res) => {
                const url = window.URL.createObjectURL(new Blob([res.data]));
                const link = document.createElement('a');
                link.href = url;
                link.setAttribute('download', `${portfolio.slug || 'portfolio'}.pdf`);
                document.body.appendChild(link);
                link.click();
                link.remove();
              });
            }}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <FileDown className="w-3.5 h-3.5" /> PDF
          </a>

          <button
            onClick={handleTogglePublish}
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-bold text-white shadow-xs ${
              portfolio.status === 'published' ? 'bg-emerald-600 hover:bg-emerald-700' : 'gradient-bg hover:opacity-95'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            {portfolio.status === 'published' ? 'Published' : 'Publish'}
          </button>
        </div>
      </header>

      {/* Main Split Workspace */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar Editor */}
        {mode === 'edit' && (
          <aside className="w-full md:w-96 bg-white border-r border-slate-200 flex flex-col shrink-0 overflow-hidden">
            <div className="grid grid-cols-4 border-b border-slate-200 text-[11px] font-bold">
              {[
                { key: 'content', label: 'Content' },
                { key: 'design', label: 'Design' },
                { key: 'sections', label: 'Sections' },
                { key: 'publish', label: 'URL & SEO' },
              ].map((t) => (
                <button
                  key={t.key}
                  onClick={() => setActiveTab(t.key)}
                  className={`py-3 border-b-2 transition-colors ${
                    activeTab === t.key ? 'border-violet-700 text-violet-700' : 'border-transparent text-slate-500'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-5 text-sm">
              {activeTab === 'content' && (
                <>
                  <div className="space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Personal Info</h3>
                    <div className="flex gap-2">
                      <label className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold cursor-pointer hover:bg-slate-50">
                        <Upload className="w-3.5 h-3.5" /> Profile Photo
                        <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, 'profilePhoto')} />
                      </label>
                      <label className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold cursor-pointer hover:bg-slate-50">
                        <Upload className="w-3.5 h-3.5" /> Cover Image
                        <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, 'backgroundImage')} />
                      </label>
                    </div>
                    <input
                      type="text"
                      placeholder="Full Name"
                      value={portfolio.personalInformation?.fullName || ''}
                      onChange={(e) =>
                        updatePortfolioState((prev) => ({
                          ...prev,
                          personalInformation: { ...prev.personalInformation, fullName: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Designation"
                      value={portfolio.personalInformation?.designation || ''}
                      onChange={(e) =>
                        updatePortfolioState((prev) => ({
                          ...prev,
                          personalInformation: { ...prev.personalInformation, designation: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                    />
                    <textarea
                      rows={2}
                      placeholder="Short Intro"
                      value={portfolio.personalInformation?.shortIntro || ''}
                      onChange={(e) =>
                        updatePortfolioState((prev) => ({
                          ...prev,
                          personalInformation: { ...prev.personalInformation, shortIntro: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                    />
                  </div>

                  <div className="space-y-2 pt-3 border-t border-slate-100">
                    <div className="flex justify-between items-center">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">About</h3>
                      <button onClick={handleAiAbout} className="text-[11px] font-bold text-violet-700 inline-flex items-center gap-1">
                        <Wand2 className="w-3 h-3" /> AI Rewrite
                      </button>
                    </div>
                    <textarea
                      rows={4}
                      value={portfolio.about?.aboutMe || ''}
                      onChange={(e) =>
                        updatePortfolioState((prev) => ({ ...prev, about: { ...prev.about, aboutMe: e.target.value } }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                    />
                  </div>

                  <div className="space-y-2 pt-3 border-t border-slate-100">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Skills</h3>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Add skill..."
                        value={newSkill}
                        onChange={(e) => setNewSkill(e.target.value)}
                        className="flex-1 px-3 py-1.5 rounded-xl border border-slate-200 text-xs"
                      />
                      <button
                        onClick={() => {
                          if (!newSkill.trim()) return;
                          updatePortfolioState((prev) => ({
                            ...prev,
                            skills: [...(prev.skills || []), { name: newSkill.trim(), category: 'technical', level: 'Advanced', proficiency: 85 }],
                          }));
                          setNewSkill('');
                        }}
                        className="px-3 py-1.5 rounded-xl gradient-bg text-white text-xs font-bold"
                      >
                        Add
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {(portfolio.skills || []).map((s, idx) => (
                        <span key={idx} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-[11px] font-medium">
                          {s.name}
                          <button
                            onClick={() =>
                              updatePortfolioState((prev) => ({
                                ...prev,
                                skills: prev.skills.filter((_, i) => i !== idx),
                              }))
                            }
                            className="text-slate-400 hover:text-rose-600"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2 pt-3 border-t border-slate-100">
                    <div className="flex justify-between items-center">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Projects ({portfolio.projects?.length || 0})</h3>
                      <button
                        onClick={() =>
                          updatePortfolioState((prev) => ({
                            ...prev,
                            projects: [...(prev.projects || []), { name: 'New Project', description: '', technologies: [] }],
                          }))
                        }
                        className="text-[11px] font-bold text-violet-700 inline-flex items-center gap-1"
                      >
                        <Plus className="w-3 h-3" /> Add
                      </button>
                    </div>
                    {(portfolio.projects || []).map((proj, idx) => (
                      <div key={idx} className="p-3 rounded-xl border border-slate-200 space-y-2">
                        <div className="flex justify-between items-center">
                          <input
                            type="text"
                            value={proj.name}
                            onChange={(e) => {
                              const next = [...portfolio.projects];
                              next[idx] = { ...proj, name: e.target.value };
                              updatePortfolioState((prev) => ({ ...prev, projects: next }));
                            }}
                            className="font-semibold text-xs border-b border-transparent focus:border-violet-500 outline-none flex-1"
                          />
                          <button
                            onClick={() =>
                              updatePortfolioState((prev) => ({
                                ...prev,
                                projects: prev.projects.filter((_, i) => i !== idx),
                              }))
                            }
                            className="text-rose-500"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <textarea
                          rows={2}
                          value={proj.description}
                          onChange={(e) => {
                            const next = [...portfolio.projects];
                            next[idx] = { ...proj, description: e.target.value };
                            updatePortfolioState((prev) => ({ ...prev, projects: next }));
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                        />
                      </div>
                    ))}
                  </div>
                </>
              )}

              {activeTab === 'design' && (
                <div className="space-y-5">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Switch Template</label>
                    <select
                      value={portfolio.templateId?._id || portfolio.templateId}
                      onChange={(e) => {
                        const tpl = templates.find((t) => t._id === e.target.value);
                        updatePortfolioState((prev) => ({ ...prev, templateId: tpl || e.target.value }));
                      }}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium"
                    >
                      {templates.map((t) => (
                        <option key={t._id} value={t._id}>
                          {t.name} ({t.category})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Primary Color</label>
                      <input
                        type="color"
                        value={portfolio.themeSettings?.primaryColor || '#5b21b6'}
                        onChange={(e) =>
                          updatePortfolioState((prev) => ({
                            ...prev,
                            themeSettings: { ...prev.themeSettings, primaryColor: e.target.value },
                          }))
                        }
                        className="w-full h-10 rounded-xl border border-slate-200 cursor-pointer"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Accent Color</label>
                      <input
                        type="color"
                        value={portfolio.themeSettings?.accentColor || '#7c3aed'}
                        onChange={(e) =>
                          updatePortfolioState((prev) => ({
                            ...prev,
                            themeSettings: { ...prev.themeSettings, accentColor: e.target.value },
                          }))
                        }
                        className="w-full h-10 rounded-xl border border-slate-200 cursor-pointer"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Typography</label>
                    <select
                      value={portfolio.themeSettings?.fontFamily || 'Inter'}
                      onChange={(e) =>
                        updatePortfolioState((prev) => ({
                          ...prev,
                          themeSettings: { ...prev.themeSettings, fontFamily: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                    >
                      {FONTS.map((f) => (
                        <option key={f} value={f}>
                          {f}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Button Style</label>
                    <div className="grid grid-cols-3 gap-2">
                      {['rounded', 'pill', 'sharp'].map((style) => (
                        <button
                          key={style}
                          onClick={() =>
                            updatePortfolioState((prev) => ({
                              ...prev,
                              themeSettings: { ...prev.themeSettings, buttonStyle: style },
                            }))
                          }
                          className={`py-2 rounded-xl border text-xs font-semibold capitalize ${
                            portfolio.themeSettings?.buttonStyle === style
                              ? 'border-violet-600 bg-violet-50 text-violet-700'
                              : 'border-slate-200 text-slate-600'
                          }`}
                        >
                          {style}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'sections' && (
                <div className="space-y-3">
                  <p className="text-xs text-slate-500">Reorder or toggle sections on your portfolio:</p>
                  {sectionOrder.map((sec, idx) => {
                    const visible = portfolio.sectionSettings?.visibility?.[sec] !== false;
                    return (
                      <div key={sec} className="flex items-center justify-between p-3 rounded-xl border border-slate-200 bg-slate-50/50">
                        <span className={`text-xs font-semibold ${visible ? 'text-slate-800' : 'text-slate-400 line-through'}`}>
                          {SECTION_LABELS[sec] || sec}
                        </span>
                        <div className="flex items-center gap-1">
                          <button onClick={() => moveSection(idx, -1)} className="p-1 rounded hover:bg-slate-200">
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={() => moveSection(idx, 1)} className="p-1 rounded hover:bg-slate-200">
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={() => toggleSectionVisibility(sec)} className="p-1 rounded hover:bg-slate-200">
                            {visible ? <Eye className="w-3.5 h-3.5 text-emerald-600" /> : <EyeOff className="w-3.5 h-3.5 text-slate-400" />}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {activeTab === 'publish' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Public Portfolio Slug</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={portfolio.slug}
                        onChange={(e) => {
                          setSlugStatus(null);
                          updatePortfolioState((prev) => ({ ...prev, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') }));
                        }}
                        className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs"
                      />
                      <button
                        onClick={() => handleCheckSlug(portfolio.slug)}
                        className="px-3 py-2 rounded-xl bg-slate-100 text-xs font-semibold hover:bg-slate-200"
                      >
                        Check
                      </button>
                    </div>
                    {slugStatus === 'available' && <p className="text-[11px] text-emerald-600 mt-1">✓ Slug is available</p>}
                    {slugStatus === 'taken' && <p className="text-[11px] text-rose-600 mt-1">✗ Slug already taken</p>}
                  </div>

                  {portfolio.status === 'published' && (
                    <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 space-y-2">
                      <p className="text-xs font-bold text-emerald-800">Your portfolio is live!</p>
                      <div className="flex items-center gap-2">
                        <input readOnly value={publicUrl} className="flex-1 text-[11px] bg-white px-2.5 py-1.5 rounded-lg border border-emerald-200" />
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(publicUrl);
                            setCopied(true);
                            setTimeout(() => setCopied(false), 2000);
                          }}
                          className="p-1.5 rounded-lg bg-emerald-600 text-white"
                        >
                          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                      <Link to={`/p/${portfolio.slug}`} target="_blank" className="inline-block text-xs font-bold text-emerald-700 underline">
                        Open Public Page →
                      </Link>
                    </div>
                  )}

                  <div className="space-y-2 pt-3 border-t border-slate-100">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">SEO Metadata</h3>
                    <input
                      type="text"
                      placeholder="SEO Meta Title"
                      value={portfolio.seoSettings?.metaTitle || ''}
                      onChange={(e) =>
                        updatePortfolioState((prev) => ({
                          ...prev,
                          seoSettings: { ...prev.seoSettings, metaTitle: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                    />
                    <textarea
                      rows={2}
                      placeholder="SEO Meta Description"
                      value={portfolio.seoSettings?.metaDescription || ''}
                      onChange={(e) =>
                        updatePortfolioState((prev) => ({
                          ...prev,
                          seoSettings: { ...prev.seoSettings, metaDescription: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                    />
                    <label className="flex items-center gap-2 text-xs text-slate-700 pt-2">
                      <input
                        type="checkbox"
                        checked={portfolio.analyticsEnabled !== false}
                        onChange={(e) =>
                          updatePortfolioState((prev) => ({ ...prev, analyticsEnabled: e.target.checked }))
                        }
                      />
                      Enable privacy-first visitor analytics
                    </label>
                  </div>
                </div>
              )}
            </div>
          </aside>
        )}

        {/* Right Live Preview Canvas */}
        <main className="flex-1 overflow-y-auto bg-slate-200/70 p-2 sm:p-6">
          <div className="max-w-6xl mx-auto rounded-2xl overflow-hidden shadow-2xl border border-slate-300 bg-white">
            <TemplateRenderer portfolio={portfolio} isPreview />
          </div>
        </main>
      </div>

      {/* AI Review Modal */}
      {aiReview && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-7 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-slate-900">AI Portfolio Review</h3>
              <button onClick={() => setAiReview(null)}>
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <div className="p-4 rounded-2xl bg-violet-50 border border-violet-200 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase text-violet-700">Completeness Score</p>
                <p className="text-sm font-semibold text-slate-700">{aiReview.status}</p>
              </div>
              <span className="text-3xl font-extrabold text-violet-700">{aiReview.completenessScore}%</span>
            </div>
            <ul className="space-y-2 text-sm text-slate-700">
              {aiReview.suggestions.map((s, i) => (
                <li key={i} className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  • {s}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
