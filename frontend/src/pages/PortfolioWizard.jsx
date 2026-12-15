import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  Wand2,
  Upload,
  Eye,
  Sparkles,
  X,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import api, { uploadImageFile } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import TemplateRenderer from '../templates/TemplateRenderer';

const STEPS = [
  'Personal Info',
  'Experience',
  'Education',
  'Skills',
  'Projects',
  'Certifications',
  'Social Links',
  'Contact',
  'Template',
  'Generate',
];

export default function PortfolioWizard() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialTemplateId = searchParams.get('template') || '';

  const [step, setStep] = useState(0);
  const [templates, setTemplates] = useState([]);
  const [previewTpl, setPreviewTpl] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [form, setForm] = useState({
    title: '',
    templateId: initialTemplateId,
    personalInformation: {
      fullName: user?.name || '',
      designation: '',
      profilePhoto: '',
      location: '',
      email: user?.email || '',
      phone: '',
      shortIntro: '',
    },
    about: {
      aboutMe: '',
      careerObjective: '',
      totalExperience: '',
      currentJobTitle: '',
      currentCompany: '',
    },
    experiences: [],
    education: [],
    skills: [],
    projects: [],
    certifications: [],
    achievements: [],
    socialLinks: {
      linkedin: '',
      github: '',
      instagram: '',
      website: '',
      behance: '',
      dribbble: '',
      other: '',
    },
    contactDetails: {
      publicEmail: user?.email || '',
      enableContactForm: true,
      location: '',
      availability: 'Open to work',
    },
  });

  // Temporary input states for adding items
  const [skillInput, setSkillInput] = useState({ name: '', category: 'technical', level: 'Intermediate', proficiency: 80 });
  const [achievementInput, setAchievementInput] = useState('');
  const [aiSkillSuggestions, setAiSkillSuggestions] = useState([]);

  useEffect(() => {
    api.get('/templates').then((res) => {
      const list = res.data.templates || [];
      setTemplates(list);
      if (!form.templateId && list.length > 0) {
        setForm((prev) => ({ ...prev, templateId: list[0]._id }));
      }
    });
  }, []);

  const handlePhotoUpload = async (e, target = 'profile', projIdx = null) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImageFile(file);
      if (target === 'profile') {
        setForm((prev) => ({
          ...prev,
          personalInformation: { ...prev.personalInformation, profilePhoto: url },
        }));
      } else if (target === 'project' && projIdx !== null) {
        setForm((prev) => {
          const updated = [...prev.projects];
          updated[projIdx] = { ...updated[projIdx], image: url };
          return { ...prev, projects: updated };
        });
      }
      addToast('Image uploaded!', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Upload failed.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleGenerateAbout = async () => {
    setAiLoading(true);
    try {
      const res = await api.post('/ai/about-generator', {
        fullName: form.personalInformation.fullName,
        designation: form.personalInformation.designation,
        location: form.personalInformation.location,
        totalExperience: form.about.totalExperience,
        skills: form.skills,
        careerObjective: form.about.careerObjective,
        notes: form.personalInformation.shortIntro,
      });
      setForm((prev) => ({
        ...prev,
        about: { ...prev.about, aboutMe: res.data.generatedText },
      }));
      addToast('AI generated your About Me! Review and edit as needed.', 'success');
    } catch {
      addToast('Could not generate About Me.', 'error');
    } finally {
      setAiLoading(false);
    }
  };

  const handleSuggestSkills = async () => {
    setAiLoading(true);
    try {
      const res = await api.post('/ai/skill-suggestions', {
        designation: form.personalInformation.designation,
        existingSkills: form.skills.map((s) => s.name),
      });
      setAiSkillSuggestions(res.data.suggestions || []);
    } catch {
      addToast('Could not load skill suggestions.', 'error');
    } finally {
      setAiLoading(false);
    }
  };

  const handlePolishProject = async (idx) => {
    const proj = form.projects[idx];
    if (!proj.name && !proj.description) return;
    setAiLoading(true);
    try {
      const res = await api.post('/ai/project-description', {
        name: proj.name,
        technologies: proj.technologies,
        duration: proj.duration,
        notes: proj.description,
      });
      const updated = [...form.projects];
      updated[idx] = { ...updated[idx], description: res.data.generatedText };
      setForm((prev) => ({ ...prev, projects: updated }));
      addToast('Project description refined!', 'success');
    } catch {
      addToast('AI polish failed.', 'error');
    } finally {
      setAiLoading(false);
    }
  };

  const handleGeneratePortfolio = async (publishNow = false) => {
    if (!form.personalInformation.fullName.trim()) {
      addToast('Please enter your Full Name in Step 1.', 'error');
      setStep(0);
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        title: form.title || `${form.personalInformation.fullName}'s Portfolio`,
        status: publishNow ? 'published' : 'draft',
      };
      const res = await api.post('/portfolios', payload);
      addToast('Portfolio generated and saved to MongoDB!', 'success');
      navigate(`/editor/${res.data.portfolio._id}`);
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to generate portfolio.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const selectedTemplate = templates.find((t) => t._id === form.templateId);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      <div className="max-w-5xl mx-auto w-full px-4 sm:px-6 py-8 flex-1">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Portfolio Creation Wizard</h1>
            <p className="text-sm text-slate-500">Complete the steps below and let Portify build your site automatically.</p>
          </div>
          <Link to="/dashboard" className="text-xs font-semibold text-slate-500 hover:text-slate-800">
            Save & Exit to Dashboard
          </Link>
        </div>

        {/* Stepper Progress Indicator */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-6 overflow-x-auto">
          <div className="flex items-center justify-between min-w-[700px] gap-2">
            {STEPS.map((label, idx) => {
              const completed = idx < step;
              const active = idx === step;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => setStep(idx)}
                  className="flex flex-col items-center gap-1.5 group flex-1"
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                      completed
                        ? 'bg-emerald-500 text-white'
                        : active
                        ? 'gradient-bg text-white shadow-md'
                        : 'bg-slate-100 text-slate-500 group-hover:bg-slate-200'
                    }`}
                  >
                    {completed ? <Check className="w-4 h-4" /> : idx + 1}
                  </div>
                  <span className={`text-[11px] font-semibold ${active ? 'text-violet-700' : 'text-slate-500'}`}>
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step Content Card */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6 sm:p-8 space-y-6">
          {/* STEP 1: Personal Info */}
          {step === 0 && (
            <div className="space-y-5">
              <h2 className="text-xl font-bold text-slate-900">Step 1: Personal Information</h2>
              <div className="flex flex-wrap items-center gap-5">
                {form.personalInformation.profilePhoto ? (
                  <img
                    src={form.personalInformation.profilePhoto}
                    alt="Profile"
                    className="w-20 h-20 rounded-2xl object-cover border border-slate-200"
                  />
                ) : (
                  <div className="w-20 h-20 rounded-2xl bg-violet-100 text-violet-700 flex items-center justify-center font-bold text-2xl">
                    {(form.personalInformation.fullName || 'P').charAt(0).toUpperCase()}
                  </div>
                )}
                <div>
                  <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold cursor-pointer hover:bg-slate-50">
                    <Upload className="w-4 h-4" /> {uploading ? 'Uploading...' : 'Upload Profile Photo'}
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => handlePhotoUpload(e, 'profile')} />
                  </label>
                  <p className="text-[11px] text-slate-400 mt-1">PNG, JPG, or WebP up to 5MB</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={form.personalInformation.fullName}
                    onChange={(e) =>
                      setForm({ ...form, personalInformation: { ...form.personalInformation, fullName: e.target.value } })
                    }
                    placeholder="Adarsh Chodankar"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Professional Title / Designation</label>
                  <input
                    type="text"
                    value={form.personalInformation.designation}
                    onChange={(e) =>
                      setForm({ ...form, personalInformation: { ...form.personalInformation, designation: e.target.value } })
                    }
                    placeholder="Full-Stack Software Engineer"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Location</label>
                  <input
                    type="text"
                    value={form.personalInformation.location}
                    onChange={(e) =>
                      setForm({ ...form, personalInformation: { ...form.personalInformation, location: e.target.value } })
                    }
                    placeholder="Goa, India"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
                  <input
                    type="email"
                    value={form.personalInformation.email}
                    onChange={(e) =>
                      setForm({ ...form, personalInformation: { ...form.personalInformation, email: e.target.value } })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number (Optional)</label>
                  <input
                    type="text"
                    value={form.personalInformation.phone}
                    onChange={(e) =>
                      setForm({ ...form, personalInformation: { ...form.personalInformation, phone: e.target.value } })
                    }
                    placeholder="+91 98765 43210"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Portfolio Title</label>
                  <input
                    type="text"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g. Software Engineering Portfolio"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Short Introduction (Hero Bio)</label>
                <textarea
                  rows={2}
                  value={form.personalInformation.shortIntro}
                  onChange={(e) =>
                    setForm({ ...form, personalInformation: { ...form.personalInformation, shortIntro: e.target.value } })
                  }
                  placeholder="A concise 1-2 sentence headline about what you build and love."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-slate-700">About Me</label>
                  <button
                    type="button"
                    onClick={handleGenerateAbout}
                    disabled={aiLoading}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-violet-700 hover:underline"
                  >
                    <Wand2 className="w-3.5 h-3.5" /> {aiLoading ? 'Generating...' : 'AI About Me Generator'}
                  </button>
                </div>
                <textarea
                  rows={4}
                  value={form.about.aboutMe}
                  onChange={(e) => setForm({ ...form, about: { ...form.about, aboutMe: e.target.value } })}
                  placeholder="Tell recruiters and clients about your background, strengths, and focus."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Career Objective</label>
                <input
                  type="text"
                  value={form.about.careerObjective}
                  onChange={(e) => setForm({ ...form, about: { ...form.about, careerObjective: e.target.value } })}
                  placeholder="Seeking impactful roles in full-stack product engineering..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </div>
          )}

          {/* STEP 2: Professional Information */}
          {step === 1 && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-slate-900">Step 2: Professional Information</h2>
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      experiences: [
                        ...form.experiences,
                        { jobTitle: '', companyName: '', startDate: '', endDate: '', isCurrent: false, responsibilities: '' },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-violet-50 text-violet-700 text-xs font-bold hover:bg-violet-100"
                >
                  <Plus className="w-4 h-4" /> Add Experience
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <input
                  type="text"
                  placeholder="Current Job Title"
                  value={form.about.currentJobTitle}
                  onChange={(e) => setForm({ ...form, about: { ...form.about, currentJobTitle: e.target.value } })}
                  className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
                <input
                  type="text"
                  placeholder="Current Company"
                  value={form.about.currentCompany}
                  onChange={(e) => setForm({ ...form, about: { ...form.about, currentCompany: e.target.value } })}
                  className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
                <input
                  type="text"
                  placeholder="Total Experience (e.g. 3 Years)"
                  value={form.about.totalExperience}
                  onChange={(e) => setForm({ ...form, about: { ...form.about, totalExperience: e.target.value } })}
                  className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              {form.experiences.length === 0 ? (
                <p className="text-sm text-slate-500 py-6 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                  No work experience entries yet. Click "Add Experience" above (or skip if you are a student/fresher).
                </p>
              ) : (
                <div className="space-y-4">
                  {form.experiences.map((exp, idx) => (
                    <div key={idx} className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-slate-500">Experience #{idx + 1}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setForm({ ...form, experiences: form.experiences.filter((_, i) => i !== idx) })
                          }
                          className="text-rose-500 hover:text-rose-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          placeholder="Job Title"
                          value={exp.jobTitle}
                          onChange={(e) => {
                            const next = [...form.experiences];
                            next[idx] = { ...exp, jobTitle: e.target.value };
                            setForm({ ...form, experiences: next });
                          }}
                          className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                        />
                        <input
                          type="text"
                          placeholder="Company Name"
                          value={exp.companyName}
                          onChange={(e) => {
                            const next = [...form.experiences];
                            next[idx] = { ...exp, companyName: e.target.value };
                            setForm({ ...form, experiences: next });
                          }}
                          className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                        />
                        <input
                          type="text"
                          placeholder="Start Date (e.g. Jan 2023)"
                          value={exp.startDate}
                          onChange={(e) => {
                            const next = [...form.experiences];
                            next[idx] = { ...exp, startDate: e.target.value };
                            setForm({ ...form, experiences: next });
                          }}
                          className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                        />
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            placeholder="End Date"
                            disabled={exp.isCurrent}
                            value={exp.isCurrent ? 'Present' : exp.endDate}
                            onChange={(e) => {
                              const next = [...form.experiences];
                              next[idx] = { ...exp, endDate: e.target.value };
                              setForm({ ...form, experiences: next });
                            }}
                            className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm disabled:bg-slate-100"
                          />
                          <label className="text-xs flex items-center gap-1 text-slate-600 shrink-0">
                            <input
                              type="checkbox"
                              checked={exp.isCurrent}
                              onChange={(e) => {
                                const next = [...form.experiences];
                                next[idx] = { ...exp, isCurrent: e.target.checked };
                                setForm({ ...form, experiences: next });
                              }}
                            />
                            Current
                          </label>
                        </div>
                      </div>
                      <textarea
                        rows={3}
                        placeholder="Key responsibilities and achievements..."
                        value={exp.responsibilities}
                        onChange={(e) => {
                          const next = [...form.experiences];
                          next[idx] = { ...exp, responsibilities: e.target.value };
                          setForm({ ...form, experiences: next });
                        }}
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* STEP 3: Education */}
          {step === 2 && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-slate-900">Step 3: Education</h2>
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      education: [
                        ...form.education,
                        { degree: '', institutionName: '', university: '', startYear: '', endYear: '', grade: '', description: '' },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-violet-50 text-violet-700 text-xs font-bold hover:bg-violet-100"
                >
                  <Plus className="w-4 h-4" /> Add Education
                </button>
              </div>
              {form.education.length === 0 ? (
                <p className="text-sm text-slate-500 py-6 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                  Click "Add Education" to include your degrees or coursework.
                </p>
              ) : (
                <div className="space-y-4">
                  {form.education.map((edu, idx) => (
                    <div key={idx} className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-3">
                      <div className="flex justify-between">
                        <span className="text-xs font-bold text-slate-500">Education #{idx + 1}</span>
                        <button
                          type="button"
                          onClick={() => setForm({ ...form, education: form.education.filter((_, i) => i !== idx) })}
                          className="text-rose-500"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          placeholder="Degree (e.g. B.E. Computer Engineering)"
                          value={edu.degree}
                          onChange={(e) => {
                            const next = [...form.education];
                            next[idx] = { ...edu, degree: e.target.value };
                            setForm({ ...form, education: next });
                          }}
                          className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                        />
                        <input
                          type="text"
                          placeholder="Institution Name"
                          value={edu.institutionName}
                          onChange={(e) => {
                            const next = [...form.education];
                            next[idx] = { ...edu, institutionName: e.target.value };
                            setForm({ ...form, education: next });
                          }}
                          className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                        />
                        <input
                          type="text"
                          placeholder="University"
                          value={edu.university}
                          onChange={(e) => {
                            const next = [...form.education];
                            next[idx] = { ...edu, university: e.target.value };
                            setForm({ ...form, education: next });
                          }}
                          className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                        />
                        <input
                          type="text"
                          placeholder="Grade / CGPA / %"
                          value={edu.grade}
                          onChange={(e) => {
                            const next = [...form.education];
                            next[idx] = { ...edu, grade: e.target.value };
                            setForm({ ...form, education: next });
                          }}
                          className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                        />
                        <input
                          type="text"
                          placeholder="Start Year"
                          value={edu.startYear}
                          onChange={(e) => {
                            const next = [...form.education];
                            next[idx] = { ...edu, startYear: e.target.value };
                            setForm({ ...form, education: next });
                          }}
                          className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                        />
                        <input
                          type="text"
                          placeholder="End Year"
                          value={edu.endYear}
                          onChange={(e) => {
                            const next = [...form.education];
                            next[idx] = { ...edu, endYear: e.target.value };
                            setForm({ ...form, education: next });
                          }}
                          className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* STEP 4: Skills */}
          {step === 3 && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xl font-bold text-slate-900">Step 4: Skills & Proficiency</h2>
                <button
                  type="button"
                  onClick={handleSuggestSkills}
                  disabled={aiLoading}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-violet-50 text-violet-700 text-xs font-bold hover:bg-violet-100"
                >
                  <Wand2 className="w-3.5 h-3.5" /> AI Skill Suggestions
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <input
                  type="text"
                  placeholder="Skill name (e.g. React, Python)"
                  value={skillInput.name}
                  onChange={(e) => setSkillInput({ ...skillInput, name: e.target.value })}
                  className="sm:col-span-4 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                />
                <select
                  value={skillInput.category}
                  onChange={(e) => setSkillInput({ ...skillInput, category: e.target.value })}
                  className="sm:col-span-3 px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                >
                  <option value="technical">Technical</option>
                  <option value="languages">Languages</option>
                  <option value="frameworks">Frameworks</option>
                  <option value="tools">Tools</option>
                  <option value="soft">Soft Skills</option>
                </select>
                <select
                  value={skillInput.level}
                  onChange={(e) => setSkillInput({ ...skillInput, level: e.target.value })}
                  className="sm:col-span-3 px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                  <option value="Expert">Expert</option>
                </select>
                <button
                  type="button"
                  onClick={() => {
                    if (!skillInput.name.trim()) return;
                    setForm({ ...form, skills: [...form.skills, { ...skillInput, name: skillInput.name.trim() }] });
                    setSkillInput({ ...skillInput, name: '' });
                  }}
                  className="sm:col-span-2 py-2 rounded-xl gradient-bg text-white text-xs font-bold"
                >
                  Add
                </button>
              </div>

              {aiSkillSuggestions.length > 0 && (
                <div className="p-4 rounded-2xl bg-violet-50/60 border border-violet-200 space-y-2">
                  <p className="text-xs font-bold text-violet-800">AI Suggested Skills (click to add):</p>
                  <div className="flex flex-wrap gap-2">
                    {aiSkillSuggestions.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => {
                          setForm({
                            ...form,
                            skills: [...form.skills, { name: s, category: 'technical', level: 'Intermediate', proficiency: 80 }],
                          });
                          setAiSkillSuggestions((prev) => prev.filter((x) => x !== s));
                        }}
                        className="px-3 py-1 rounded-full bg-white border border-violet-200 text-xs font-semibold text-violet-700 hover:bg-violet-100"
                      >
                        + {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                {form.skills.map((s, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-semibold"
                  >
                    {s.name} <span className="text-slate-400">({s.level})</span>
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, skills: form.skills.filter((_, i) => i !== idx) })}
                      className="text-slate-400 hover:text-rose-600"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* STEP 5: Projects */}
          {step === 4 && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-slate-900">Step 5: Projects</h2>
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      projects: [
                        ...form.projects,
                        { name: '', description: '', technologies: [], image: '', githubLink: '', liveLink: '', duration: '' },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-violet-50 text-violet-700 text-xs font-bold hover:bg-violet-100"
                >
                  <Plus className="w-4 h-4" /> Add Project
                </button>
              </div>
              {form.projects.length === 0 ? (
                <p className="text-sm text-slate-500 py-6 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                  Showcase your best projects! Click "Add Project" above.
                </p>
              ) : (
                <div className="space-y-5">
                  {form.projects.map((proj, idx) => (
                    <div key={idx} className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-slate-500">Project #{idx + 1}</span>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => handlePolishProject(idx)}
                            className="inline-flex items-center gap-1 text-xs font-bold text-violet-700 hover:underline"
                          >
                            <Wand2 className="w-3.5 h-3.5" /> AI Polish Description
                          </button>
                          <button
                            type="button"
                            onClick={() => setForm({ ...form, projects: form.projects.filter((_, i) => i !== idx) })}
                            className="text-rose-500"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          placeholder="Project Name"
                          value={proj.name}
                          onChange={(e) => {
                            const next = [...form.projects];
                            next[idx] = { ...proj, name: e.target.value };
                            setForm({ ...form, projects: next });
                          }}
                          className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                        />
                        <input
                          type="text"
                          placeholder="Technologies (comma-separated: React, Node.js)"
                          value={(proj.technologies || []).join(', ')}
                          onChange={(e) => {
                            const next = [...form.projects];
                            next[idx] = {
                              ...proj,
                              technologies: e.target.value.split(',').map((t) => t.trim()).filter(Boolean),
                            };
                            setForm({ ...form, projects: next });
                          }}
                          className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                        />
                        <input
                          type="url"
                          placeholder="GitHub Link"
                          value={proj.githubLink}
                          onChange={(e) => {
                            const next = [...form.projects];
                            next[idx] = { ...proj, githubLink: e.target.value };
                            setForm({ ...form, projects: next });
                          }}
                          className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                        />
                        <input
                          type="url"
                          placeholder="Live Project Link"
                          value={proj.liveLink}
                          onChange={(e) => {
                            const next = [...form.projects];
                            next[idx] = { ...proj, liveLink: e.target.value };
                            setForm({ ...form, projects: next });
                          }}
                          className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                        />
                      </div>
                      <textarea
                        rows={3}
                        placeholder="Describe what you built and the impact..."
                        value={proj.description}
                        onChange={(e) => {
                          const next = [...form.projects];
                          next[idx] = { ...proj, description: e.target.value };
                          setForm({ ...form, projects: next });
                        }}
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                      />
                      <div className="flex items-center gap-3">
                        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold cursor-pointer">
                          <Upload className="w-3.5 h-3.5" /> Upload Project Screenshot
                          <input type="file" accept="image/*" className="hidden" onChange={(e) => handlePhotoUpload(e, 'project', idx)} />
                        </label>
                        {proj.image && <span className="text-xs text-emerald-600 font-medium">✓ Image attached</span>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* STEP 6: Certifications & Achievements */}
          {step === 5 && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-slate-900">Step 6: Certifications & Achievements</h2>
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      certifications: [...form.certifications, { name: '', issuingOrganization: '', issueDate: '', credentialUrl: '' }],
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-violet-50 text-violet-700 text-xs font-bold"
                >
                  <Plus className="w-4 h-4" /> Add Certification
                </button>
              </div>
              {form.certifications.map((cert, idx) => (
                <div key={idx} className="grid grid-cols-1 sm:grid-cols-4 gap-3 p-4 rounded-2xl border border-slate-200 bg-slate-50/50">
                  <input
                    type="text"
                    placeholder="Certification Name"
                    value={cert.name}
                    onChange={(e) => {
                      const next = [...form.certifications];
                      next[idx] = { ...cert, name: e.target.value };
                      setForm({ ...form, certifications: next });
                    }}
                    className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Issuing Organization"
                    value={cert.issuingOrganization}
                    onChange={(e) => {
                      const next = [...form.certifications];
                      next[idx] = { ...cert, issuingOrganization: e.target.value };
                      setForm({ ...form, certifications: next });
                    }}
                    className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Issue Date"
                    value={cert.issueDate}
                    onChange={(e) => {
                      const next = [...form.certifications];
                      next[idx] = { ...cert, issueDate: e.target.value };
                      setForm({ ...form, certifications: next });
                    }}
                    className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                  />
                  <div className="flex gap-2">
                    <input
                      type="url"
                      placeholder="Credential URL"
                      value={cert.credentialUrl}
                      onChange={(e) => {
                        const next = [...form.certifications];
                        next[idx] = { ...cert, credentialUrl: e.target.value };
                        setForm({ ...form, certifications: next });
                      }}
                      className="flex-1 px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, certifications: form.certifications.filter((_, i) => i !== idx) })}
                      className="text-rose-500"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}

              <div className="space-y-3 pt-4 border-t border-slate-100">
                <label className="block text-xs font-semibold text-slate-700">Achievements / Honors</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="e.g. Winner - Smart India Hackathon 2024"
                    value={achievementInput}
                    onChange={(e) => setAchievementInput(e.target.value)}
                    className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!achievementInput.trim()) return;
                      setForm({ ...form, achievements: [...form.achievements, achievementInput.trim()] });
                      setAchievementInput('');
                    }}
                    className="px-4 py-2 rounded-xl gradient-bg text-white text-xs font-bold"
                  >
                    Add
                  </button>
                </div>
                <div className="space-y-1.5">
                  {form.achievements.map((a, i) => (
                    <div key={i} className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-slate-50 text-xs">
                      <span>★ {a}</span>
                      <button
                        type="button"
                        onClick={() => setForm({ ...form, achievements: form.achievements.filter((_, idx) => idx !== i) })}
                        className="text-rose-500"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 7: Social Links */}
          {step === 6 && (
            <div className="space-y-5">
              <h2 className="text-xl font-bold text-slate-900">Step 7: Social & Professional Links</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { key: 'linkedin', label: 'LinkedIn URL' },
                  { key: 'github', label: 'GitHub URL' },
                  { key: 'website', label: 'Personal Website' },
                  { key: 'dribbble', label: 'Dribbble URL' },
                  { key: 'behance', label: 'Behance URL' },
                  { key: 'instagram', label: 'Instagram URL' },
                  { key: 'other', label: 'Other Link' },
                ].map((item) => (
                  <div key={item.key}>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">{item.label}</label>
                    <input
                      type="url"
                      placeholder="https://..."
                      value={form.socialLinks[item.key]}
                      onChange={(e) =>
                        setForm({ ...form, socialLinks: { ...form.socialLinks, [item.key]: e.target.value } })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 8: Contact Info */}
          {step === 7 && (
            <div className="space-y-5">
              <h2 className="text-xl font-bold text-slate-900">Step 8: Contact Configuration</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Public Contact Email</label>
                  <input
                    type="email"
                    value={form.contactDetails.publicEmail}
                    onChange={(e) =>
                      setForm({ ...form, contactDetails: { ...form.contactDetails, publicEmail: e.target.value } })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Availability Status</label>
                  <select
                    value={form.contactDetails.availability}
                    onChange={(e) =>
                      setForm({ ...form, contactDetails: { ...form.contactDetails, availability: e.target.value } })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  >
                    <option value="Open to work">Open to work</option>
                    <option value="Freelance available">Freelance available</option>
                    <option value="Open to collaborations">Open to collaborations</option>
                    <option value="Not available">Not available</option>
                  </select>
                </div>
              </div>
              <label className="flex items-center gap-2.5 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={form.contactDetails.enableContactForm}
                  onChange={(e) =>
                    setForm({ ...form, contactDetails: { ...form.contactDetails, enableContactForm: e.target.checked } })
                  }
                />
                Enable visitor contact form on my published portfolio
              </label>
            </div>
          )}

          {/* STEP 9: Select Template */}
          {step === 8 && (
            <div className="space-y-5">
              <h2 className="text-xl font-bold text-slate-900">Step 9: Select Portfolio Template</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {templates.map((tpl) => {
                  const selected = form.templateId === tpl._id;
                  return (
                    <div
                      key={tpl._id}
                      onClick={() => setForm({ ...form, templateId: tpl._id })}
                      className={`rounded-2xl border-2 overflow-hidden cursor-pointer transition-all flex flex-col ${
                        selected ? 'border-violet-600 ring-2 ring-violet-600/20 shadow-md' : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div
                        className="h-24 p-4 text-white flex flex-col justify-between"
                        style={{ background: `linear-gradient(135deg, ${tpl.accentPreview || '#5b21b6'}, #0f172a)` }}
                      >
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/20">{tpl.category}</span>
                          {tpl.isPremium && <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-400 text-slate-950">PRO</span>}
                        </div>
                        <h3 className="font-bold text-sm">{tpl.name}</h3>
                      </div>
                      <div className="p-4 flex-1 flex flex-col justify-between gap-3 bg-white">
                        <p className="text-xs text-slate-600 line-clamp-3">{tpl.description}</p>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setPreviewTpl(tpl);
                            }}
                            className="flex-1 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold flex items-center justify-center gap-1"
                          >
                            <Eye className="w-3.5 h-3.5" /> Preview
                          </button>
                          <span
                            className={`flex-1 py-1.5 rounded-lg text-xs font-bold text-center ${
                              selected ? 'gradient-bg text-white' : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {selected ? 'Selected' : 'Use'}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 10: Generate Portfolio */}
          {step === 9 && (
            <div className="space-y-6 text-center py-6">
              <div className="w-16 h-16 rounded-2xl gradient-bg text-white flex items-center justify-center mx-auto shadow-lg">
                <Sparkles className="w-8 h-8" />
              </div>
              <div className="max-w-lg mx-auto space-y-2">
                <h2 className="text-2xl font-extrabold text-slate-900">Ready to Generate Your Portfolio!</h2>
                <p className="text-sm text-slate-600">
                  Selected Template: <strong>{selectedTemplate?.name || 'Default'}</strong> ({selectedTemplate?.category}).
                  Portify will save your profile to MongoDB and open the Live Visual Editor.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-4 pt-2">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleGeneratePortfolio(false)}
                  className="px-7 py-3.5 rounded-xl gradient-bg text-white text-sm font-bold shadow-lg hover:opacity-95 disabled:opacity-60"
                >
                  {submitting ? 'Generating...' : 'Generate Portfolio & Open Editor'}
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleGeneratePortfolio(true)}
                  className="px-7 py-3.5 rounded-xl bg-emerald-600 text-white text-sm font-bold shadow-md hover:bg-emerald-700 disabled:opacity-60"
                >
                  Generate & Publish Immediately
                </button>
              </div>
            </div>
          )}

          {/* Wizard Navigation Footer */}
          <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
            <button
              type="button"
              disabled={step === 0}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" /> Previous
            </button>
            {step < STEPS.length - 1 && (
              <button
                type="button"
                onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl gradient-bg text-white text-xs font-bold shadow-sm"
              >
                Next Step <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Live Preview Modal with User's Actual Form Data */}
      {previewTpl && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-6xl h-[88vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900">{previewTpl.name} — Live Data Preview</h3>
                <p className="text-xs text-slate-500">Populated with the details you entered</p>
              </div>
              <button onClick={() => setPreviewTpl(null)} className="p-2 rounded-xl hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              <TemplateRenderer portfolio={form} templateKey={previewTpl.componentKey} isPreview />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
