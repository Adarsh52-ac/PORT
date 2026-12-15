import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Wand2,
  Layout,
  Globe,
  FileDown,
  BarChart3,
  ShieldCheck,
  ChevronDown,
  Eye,
  Star,
  X,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import api from '../services/api';
import TemplateRenderer from '../templates/TemplateRenderer';

export const SAMPLE_PORTFOLIO = {
  title: 'Aarav Mehta — Full-Stack Engineer',
  slug: 'aarav-mehta',
  personalInformation: {
    fullName: 'Aarav Mehta',
    designation: 'Senior Full-Stack Engineer',
    location: 'Bengaluru, India',
    email: 'aarav@example.com',
    shortIntro:
      'Building resilient distributed systems, developer tools, and intuitive web applications with React, Node.js, and cloud-native architectures.',
  },
  about: {
    aboutMe:
      'I am a product-minded software engineer with 5+ years of experience shipping scalable SaaS platforms. I specialize in turning complex workflows into fast, accessible interfaces.',
    careerObjective: 'Leading high-impact engineering teams to build developer-first cloud products.',
    totalExperience: '5+ Years',
    currentCompany: 'CloudScale Systems',
  },
  experiences: [
    {
      jobTitle: 'Senior Software Engineer',
      companyName: 'CloudScale Systems',
      location: 'Bengaluru',
      startDate: '2023',
      isCurrent: true,
      responsibilities: 'Architected multi-tenant API gateway serving 12M+ daily requests with 99.98% uptime.',
    },
    {
      jobTitle: 'Frontend Engineer',
      companyName: 'FinStack Labs',
      location: 'Remote',
      startDate: '2021',
      endDate: '2023',
      responsibilities: 'Led React & TypeScript design system adoption across 4 product squads.',
    },
  ],
  education: [
    {
      degree: 'B.Tech in Computer Science',
      institutionName: 'NIT Surathkal',
      startYear: '2017',
      endYear: '2021',
      grade: '9.1 CGPA',
    },
  ],
  skills: [
    { name: 'React & Next.js', category: 'frameworks', level: 'Expert', proficiency: 95 },
    { name: 'Node.js & Express', category: 'frameworks', level: 'Expert', proficiency: 92 },
    { name: 'MongoDB & Redis', category: 'technical', level: 'Advanced', proficiency: 88 },
    { name: 'TypeScript', category: 'languages', level: 'Expert', proficiency: 94 },
  ],
  projects: [
    {
      name: 'PulseMetrics APM',
      description: 'Real-time application performance monitoring dashboard with sub-second alerting.',
      technologies: ['React', 'Node.js', 'WebSockets', 'MongoDB'],
      duration: '2024',
      liveLink: 'https://example.com',
      githubLink: 'https://github.com',
    },
    {
      name: 'DevFlow CLI',
      description: 'Open-source developer productivity CLI automating local microservice orchestration.',
      technologies: ['TypeScript', 'Docker', 'CLI'],
      duration: '2023',
      githubLink: 'https://github.com',
    },
  ],
  certifications: [
    { name: 'AWS Certified Solutions Architect', issuingOrganization: 'Amazon Web Services', issueDate: '2024' },
  ],
  socialLinks: {
    github: 'https://github.com',
    linkedin: 'https://linkedin.com',
    website: 'https://portify.app',
  },
  contactDetails: {
    publicEmail: 'aarav@example.com',
    availability: 'Open to work',
    enableContactForm: true,
  },
};

export default function LandingPage() {
  const [templates, setTemplates] = useState([]);
  const [previewTpl, setPreviewTpl] = useState(null);
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    api
      .get('/templates')
      .then((res) => setTemplates(res.data.templates || []))
      .catch(() => {});
  }, []);

  const features = [
    {
      icon: Wand2,
      title: 'AI Content Assistant',
      desc: 'Polish your About Me, project descriptions, and career summary without fabricating any credentials.',
    },
    {
      icon: Layout,
      title: '8 Distinct Templates',
      desc: 'Switch between developer, corporate, designer, student, and executive layouts anytime without losing data.',
    },
    {
      icon: Globe,
      title: 'Instant Public URL',
      desc: 'Publish to a clean, shareable link like portify.app/p/your-name with custom SEO metadata.',
    },
    {
      icon: FileDown,
      title: 'Multi-Page PDF Export',
      desc: 'Download a crisp, recruiter-ready PDF resume/portfolio synced with your live website content.',
    },
    {
      icon: BarChart3,
      title: 'Privacy-First Analytics',
      desc: 'Track daily, weekly, and monthly views with zero invasive tracking cookies.',
    },
    {
      icon: ShieldCheck,
      title: 'Live Visual Editor',
      desc: 'Customize colors, typography, section order, and visibility with instant autosave.',
    },
  ];

  const faqs = [
    {
      q: 'Do I need any coding skills to use Portify?',
      a: 'Not at all. Enter your information in our 10-step guided wizard, choose a template, and Portify automatically generates your live portfolio website.',
    },
    {
      q: 'Can I switch templates after creating my portfolio?',
      a: 'Yes! All 8 templates share the same normalized data model, so you can switch layouts anytime without re-entering your experience or projects.',
    },
    {
      q: 'Can I create multiple portfolios under one account?',
      a: 'Yes. You can maintain separate portfolios for different roles (e.g., Full-Stack Developer vs. Technical Consultant) from one dashboard.',
    },
    {
      q: 'Does the AI invent fake experience or degrees?',
      a: 'Never. Portify AI strictly refines grammar, clarity, and structure using only the facts you provide.',
    },
  ];

  return (
    <div id="top" className="min-h-screen flex flex-col bg-white">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-violet-50/70 via-white to-slate-50 pt-16 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-6 space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-violet-100 text-violet-800 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              Your Profile. Your Story. Your Portfolio. In Minutes.
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 leading-[1.08]">
              Create Your Professional Portfolio in <span className="gradient-text">Minutes.</span>
            </h1>

            <p className="text-lg text-slate-600 leading-relaxed max-w-xl">
              Turn your professional experience, skills and projects into a beautiful portfolio website without coding.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-7 py-3.5 text-sm font-bold text-white gradient-bg rounded-xl shadow-lg shadow-violet-600/25 hover:opacity-95 transition-all"
              >
                Get Started Free <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/templates"
                className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-bold text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
              >
                Explore Templates
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-3 text-xs font-medium text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" /> No credit card required
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Instant public URL
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" /> PDF export included
              </span>
            </div>
          </motion.div>

          {/* Hero Interactive Mockup */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="lg:col-span-6"
          >
            <div className="rounded-3xl border border-slate-200/90 bg-white shadow-2xl shadow-violet-900/10 overflow-hidden">
              <div className="bg-slate-100 px-4 py-2.5 border-b border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                </div>
                <div className="px-3 py-1 rounded-md bg-white text-[11px] font-medium text-slate-500 border border-slate-200">
                  portify.app/p/aarav-mehta
                </div>
                <span className="text-[11px] font-semibold text-emerald-600">● Live</span>
              </div>
              <div className="p-6 bg-gradient-to-br from-slate-950 via-slate-900 to-violet-950 text-white space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[11px] font-mono text-violet-300">~/portfolio</span>
                    <h3 className="text-2xl font-bold mt-1">Aarav Mehta</h3>
                    <p className="text-sm text-violet-300">Senior Full-Stack Engineer</p>
                  </div>
                  <div className="w-14 h-14 rounded-2xl gradient-bg flex items-center justify-center text-xl font-bold shadow-lg">
                    AM
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-white/10 p-3.5 border border-white/10">
                    <p className="text-xs font-semibold text-white">PulseMetrics APM</p>
                    <p className="text-[11px] text-slate-300 mt-1">React • Node.js • MongoDB</p>
                  </div>
                  <div className="rounded-xl bg-white/10 p-3.5 border border-white/10">
                    <p className="text-xs font-semibold text-white">DevFlow CLI</p>
                    <p className="text-[11px] text-slate-300 mt-1">TypeScript • Docker</p>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs text-slate-300">
                  <span>8 Templates Available</span>
                  <span className="px-2.5 py-1 rounded-full bg-violet-600 text-white font-semibold">Auto-Generated</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 bg-white border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-bold uppercase tracking-widest text-violet-700">How Portify Works</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-2">From Profile to Published in 3 Steps</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: 'Enter Your Details',
                desc: 'Fill out our guided 10-step wizard with your experience, projects, education, and skills—with optional AI polish.',
              },
              {
                step: '02',
                title: 'Pick a Template',
                desc: 'Choose from 8 professionally crafted templates. Portify maps all your data automatically with zero copy-pasting.',
              },
              {
                step: '03',
                title: 'Customize & Publish',
                desc: 'Fine-tune colors, fonts, and sections in the live editor, publish to a unique URL, or export as a multi-page PDF.',
              },
            ].map((item) => (
              <div key={item.step} className="rounded-2xl border border-slate-200 p-7 bg-slate-50/50 hover:bg-white hover:shadow-lg transition-all">
                <span className="inline-block text-xs font-extrabold px-3 py-1 rounded-full bg-violet-100 text-violet-700 mb-4">
                  Step {item.step}
                </span>
                <h3 className="text-xl font-bold text-slate-900 mb-2">{item.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Templates */}
      <section id="templates" className="py-20 bg-slate-50 border-t border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-violet-700">Template Library</span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-2">
                8 Distinct Layouts for Every Career Path
              </h2>
            </div>
            <Link to="/templates" className="inline-flex items-center gap-1.5 text-sm font-bold text-violet-700 hover:underline">
              Browse All Templates <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {templates.slice(0, 8).map((tpl) => (
              <div
                key={tpl._id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col"
              >
                <div
                  className="h-32 p-5 flex flex-col justify-between text-white"
                  style={{
                    background: `linear-gradient(135deg, ${tpl.accentPreview || '#5b21b6'}, #1e1b4b)`,
                  }}
                >
                  <div className="flex justify-between items-center">
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-white/20">
                      {tpl.category}
                    </span>
                    {tpl.isPremium && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-400 text-slate-950">
                        PRO
                      </span>
                    )}
                  </div>
                  <h3 className="font-bold text-lg">{tpl.name}</h3>
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <p className="text-xs text-slate-600 leading-relaxed">{tpl.description}</p>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setPreviewTpl(tpl)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50"
                    >
                      <Eye className="w-3.5 h-3.5" /> Preview
                    </button>
                    <Link
                      to={`/register?template=${tpl._id}`}
                      className="flex-1 text-center px-3 py-2 text-xs font-semibold rounded-xl text-white gradient-bg hover:opacity-95"
                    >
                      Use Template
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features & Benefits */}
      <section id="features" className="py-20 bg-white border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-bold uppercase tracking-widest text-violet-700">Platform Capabilities</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-2">
              Everything You Need to Stand Out
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feat) => {
              const Icon = feat.icon;
              return (
                <div key={feat.title} className="rounded-2xl border border-slate-200 p-6 hover:border-violet-200 hover:shadow-sm transition-all">
                  <div className="w-11 h-11 rounded-xl bg-violet-50 text-violet-700 flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2">{feat.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-extrabold">Trusted by Job Seekers & Creators</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                name: 'Riya Deshmukh',
                role: 'Product Designer',
                quote: 'I built and published my design portfolio in 12 minutes. Recruiters complimented the clean layout.',
              },
              {
                name: 'Karan Patel',
                role: 'Final-Year CS Student',
                quote: 'The Campus Launchpad template and instant PDF export saved me hours during placement season.',
              },
              {
                name: 'Elena Rostova',
                role: 'Freelance Consultant',
                quote: 'Being able to switch templates without retyping my projects is a game changer.',
              },
            ].map((t) => (
              <div key={t.name} className="rounded-2xl bg-slate-800/70 border border-slate-700 p-6 space-y-4">
                <div className="flex gap-1 text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <p className="text-sm text-slate-200 leading-relaxed">"{t.quote}"</p>
                <div>
                  <p className="font-bold text-sm">{t.name}</p>
                  <p className="text-xs text-slate-400">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Plans */}
      <section id="pricing" className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-bold uppercase tracking-widest text-violet-700">Simple Pricing</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-2">Start Free, Upgrade When Ready</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              {
                name: 'Starter',
                price: '$0',
                desc: 'Everything you need to launch your first portfolio.',
                items: ['Up to 3 portfolios', '6 Core Templates', 'Public URL & SEO', 'PDF Export'],
                cta: 'Get Started Free',
                featured: false,
              },
              {
                name: 'Pro Creator',
                price: '$12/mo',
                desc: 'For active job seekers and freelancers.',
                items: ['Unlimited portfolios', 'All 8+ Premium Templates', 'AI Writing Assistant', 'Detailed Analytics'],
                cta: 'Start Pro Trial',
                featured: true,
              },
              {
                name: 'Campus & Teams',
                price: '$39/mo',
                desc: 'For universities, bootcamps, and agencies.',
                items: ['Team & cohort management', 'Custom branding', 'Priority support', 'Admin analytics'],
                cta: 'Contact Sales',
                featured: false,
              },
            ].map((plan) => (
              <div
                key={plan.name}
                className={`rounded-3xl p-8 bg-white border flex flex-col justify-between ${
                  plan.featured ? 'border-violet-600 shadow-xl ring-2 ring-violet-600/20' : 'border-slate-200'
                }`}
              >
                <div>
                  <h3 className="text-lg font-bold text-slate-900">{plan.name}</h3>
                  <div className="text-3xl font-extrabold text-slate-900 mt-3">{plan.price}</div>
                  <p className="text-sm text-slate-500 mt-2">{plan.desc}</p>
                  <ul className="mt-6 space-y-3 text-sm text-slate-700">
                    {plan.items.map((it) => (
                      <li key={it} className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-violet-600 shrink-0" /> {it}
                      </li>
                    ))}
                  </ul>
                </div>
                <Link
                  to="/register"
                  className={`mt-8 block text-center py-3 rounded-xl text-sm font-bold transition-all ${
                    plan.featured
                      ? 'gradient-bg text-white shadow-md hover:opacity-95'
                      : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                  }`}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 bg-white border-t border-slate-100">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-extrabold text-center text-slate-900 mb-10">Frequently Asked Questions</h2>
          <div className="space-y-3">
            {faqs.map((faq, idx) => (
              <div key={idx} className="rounded-2xl border border-slate-200 overflow-hidden">
                <button
                  onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between font-semibold text-slate-900 hover:bg-slate-50"
                >
                  <span>{faq.q}</span>
                  <ChevronDown className={`w-4 h-4 transition-transform ${openFaq === idx ? 'rotate-180' : ''}`} />
                </button>
                {openFaq === idx && <div className="px-6 pb-5 text-sm text-slate-600 leading-relaxed">{faq.a}</div>}
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />

      {/* Live Template Preview Modal */}
      {previewTpl && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-6xl h-[88vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-white">
              <div>
                <h3 className="font-bold text-slate-900">{previewTpl.name}</h3>
                <p className="text-xs text-slate-500">{previewTpl.category} — Live Sample Preview</p>
              </div>
              <div className="flex items-center gap-3">
                <Link
                  to={`/register?template=${previewTpl._id}`}
                  className="px-4 py-2 text-xs font-bold text-white gradient-bg rounded-xl"
                >
                  Use This Template
                </Link>
                <button onClick={() => setPreviewTpl(null)} className="p-2 rounded-xl hover:bg-slate-100">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto">
              <TemplateRenderer portfolio={SAMPLE_PORTFOLIO} templateKey={previewTpl.componentKey} isPreview />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
