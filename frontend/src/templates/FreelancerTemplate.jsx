import { CheckCircle2, ArrowRight, ExternalLink } from 'lucide-react';
import {
  getFontClass,
  getButtonRadius,
  SocialIconBar,
  PortfolioContactForm,
  ContactMetaRow,
  getOrderedSections,
} from './templateUtils';

export default function FreelancerTemplate({ portfolio, isPreview }) {
  const p = portfolio.personalInformation || {};
  const about = portfolio.about || {};
  const theme = portfolio.themeSettings || {};
  const primary = theme.primaryColor || '#ea580c';
  const radius = getButtonRadius(theme.buttonStyle);
  const sections = getOrderedSections(portfolio);

  return (
    <div style={{ fontFamily: getFontClass(theme.fontFamily) }} className="min-h-screen bg-white text-slate-900">
      {sections.map((sec) => {
        if (sec === 'hero') {
          return (
            <section key="hero" className="bg-gradient-to-br from-orange-50 via-white to-amber-50 border-b border-slate-200 py-16 px-6">
              <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-10">
                <div className="space-y-5 max-w-2xl">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {portfolio.contactDetails?.availability || 'Available for Freelance Projects'}
                  </div>
                  <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">
                    Hi, I'm {p.fullName || portfolio.title}.
                  </h1>
                  {p.designation && (
                    <p className="text-xl font-bold" style={{ color: primary }}>
                      {p.designation}
                    </p>
                  )}
                  {p.shortIntro && <p className="text-slate-600 text-lg">{p.shortIntro}</p>}
                  <div className="flex flex-wrap gap-3 pt-2">
                    <a
                      href="#hire-me"
                      style={{ backgroundColor: primary, borderRadius: radius }}
                      className="inline-flex items-center gap-2 px-6 py-3 text-sm font-bold text-white shadow-md hover:opacity-90"
                    >
                      Hire Me <ArrowRight className="w-4 h-4" />
                    </a>
                  </div>
                </div>
                {p.profilePhoto && (
                  <img
                    src={p.profilePhoto}
                    alt={p.fullName}
                    className="w-44 h-44 rounded-3xl object-cover shadow-xl border-4 border-white"
                  />
                )}
              </div>
            </section>
          );
        }

        if (sec === 'projects' && portfolio.projects?.length > 0) {
          return (
            <section key="projects" className="max-w-5xl mx-auto px-6 py-14">
              <h2 className="text-2xl font-extrabold mb-8">Client Work & Case Studies</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {portfolio.projects.map((proj, idx) => (
                  <div key={idx} className="rounded-2xl border border-slate-200 p-6 hover:border-slate-300 transition-colors space-y-3">
                    {proj.image && <img src={proj.image} alt={proj.name} className="w-full h-44 object-cover rounded-xl mb-2" />}
                    <div className="flex justify-between items-center">
                      <h3 className="text-lg font-bold">{proj.name}</h3>
                      {proj.duration && <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100">{proj.duration}</span>}
                    </div>
                    {proj.description && <p className="text-sm text-slate-600">{proj.description}</p>}
                    {proj.liveLink && (
                      <a
                        href={proj.liveLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: primary }}
                        className="inline-flex items-center gap-1 text-xs font-bold hover:underline"
                      >
                        View Live Work <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </section>
          );
        }

        if (sec === 'about' && (about.aboutMe || about.careerObjective)) {
          return (
            <section key="about" className="max-w-5xl mx-auto px-6 py-10">
              <div className="bg-slate-50 rounded-3xl p-8 space-y-3">
                <h2 className="text-2xl font-extrabold">How I Help Clients</h2>
                {about.aboutMe && <p className="text-slate-700 leading-relaxed whitespace-pre-line">{about.aboutMe}</p>}
              </div>
            </section>
          );
        }

        if (sec === 'skills' && portfolio.skills?.length > 0) {
          return (
            <section key="skills" className="max-w-5xl mx-auto px-6 py-10">
              <h2 className="text-2xl font-extrabold mb-5">Services & Expertise</h2>
              <div className="flex flex-wrap gap-2.5">
                {portfolio.skills.map((s, idx) => (
                  <span
                    key={idx}
                    className="px-4 py-2 rounded-xl text-sm font-semibold"
                    style={{ backgroundColor: `${primary}14`, color: primary }}
                  >
                    {s.name}
                  </span>
                ))}
              </div>
            </section>
          );
        }

        if (sec === 'experience' && portfolio.experiences?.length > 0) {
          return (
            <section key="experience" className="max-w-5xl mx-auto px-6 py-10">
              <h2 className="text-2xl font-extrabold mb-5">Past Engagements</h2>
              <div className="space-y-4">
                {portfolio.experiences.map((exp, idx) => (
                  <div key={idx} className="border-l-4 pl-4 py-1" style={{ borderColor: primary }}>
                    <h3 className="font-bold">{exp.jobTitle} — {exp.companyName}</h3>
                    <p className="text-xs text-slate-500">{[exp.startDate, exp.isCurrent ? 'Present' : exp.endDate].filter(Boolean).join(' – ')}</p>
                    {exp.responsibilities && <p className="text-sm text-slate-600 mt-1">{exp.responsibilities}</p>}
                  </div>
                ))}
              </div>
            </section>
          );
        }

        if (sec === 'education' && portfolio.education?.length > 0) {
          return (
            <section key="education" className="max-w-5xl mx-auto px-6 py-8">
              <h2 className="text-2xl font-extrabold mb-4">Education</h2>
              {portfolio.education.map((edu, idx) => (
                <p key={idx} className="text-sm text-slate-700">
                  <strong>{edu.degree}</strong> — {edu.institutionName}
                </p>
              ))}
            </section>
          );
        }

        if (sec === 'certifications' && (portfolio.certifications?.length > 0 || portfolio.achievements?.length > 0)) {
          return (
            <section key="certifications" className="max-w-5xl mx-auto px-6 py-8">
              <h2 className="text-2xl font-extrabold mb-4">Certifications</h2>
              {portfolio.certifications?.map((c, idx) => (
                <p key={idx} className="text-sm text-slate-700">• {c.name} ({c.issuingOrganization})</p>
              ))}
            </section>
          );
        }

        if (sec === 'contact') {
          return (
            <section key="contact" id="hire-me" className="max-w-5xl mx-auto px-6 py-14">
              <div className="rounded-3xl bg-slate-900 text-white p-8 md:p-10 grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <h2 className="text-3xl font-extrabold">Ready to start a project?</h2>
                  <p className="text-sm text-slate-300">Share your project scope and timeline. I respond within 24 hours.</p>
                  <ContactMetaRow portfolio={portfolio} dark />
                  <SocialIconBar
                    socialLinks={portfolio.socialLinks}
                    iconClassName="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-200"
                  />
                </div>
                {portfolio.contactDetails?.enableContactForm !== false && (
                  <PortfolioContactForm
                    slug={portfolio.slug}
                    isPreview={isPreview}
                    primaryColor={primary}
                    buttonRadius={radius}
                    dark
                  />
                )}
              </div>
            </section>
          );
        }

        return null;
      })}
    </div>
  );
}
