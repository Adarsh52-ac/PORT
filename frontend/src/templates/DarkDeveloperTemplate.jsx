import { Terminal, ExternalLink, Github } from 'lucide-react';
import {
  getFontClass,
  getButtonRadius,
  SocialIconBar,
  PortfolioContactForm,
  ContactMetaRow,
  getOrderedSections,
} from './templateUtils';

export default function DarkDeveloperTemplate({ portfolio, isPreview }) {
  const p = portfolio.personalInformation || {};
  const about = portfolio.about || {};
  const theme = portfolio.themeSettings || {};
  const primary = theme.primaryColor || '#8b5cf6';
  const radius = getButtonRadius(theme.buttonStyle);
  const sections = getOrderedSections(portfolio);

  return (
    <div style={{ fontFamily: getFontClass(theme.fontFamily || 'JetBrains Mono') }} className="min-h-screen bg-slate-950 text-slate-100">
      <div className="max-w-6xl mx-auto px-6 py-12 space-y-16">
        {sections.map((sec) => {
          if (sec === 'hero') {
            return (
              <section key="hero" className="relative rounded-3xl border border-slate-800 bg-slate-900/70 p-8 md:p-12 overflow-hidden">
                <div
                  className="absolute -top-24 -right-24 w-72 h-72 rounded-full blur-3xl opacity-25 pointer-events-none"
                  style={{ backgroundColor: primary }}
                />
                <div className="relative flex flex-col md:flex-row items-center gap-8 justify-between">
                  <div className="space-y-4 max-w-2xl">
                    <div className="inline-flex items-center gap-2 text-xs font-mono px-3 py-1 rounded-full bg-slate-800 text-violet-300 border border-slate-700">
                      <Terminal className="w-3.5 h-3.5" /> ~/portify/{portfolio.slug || 'dev'}
                    </div>
                    <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-white">
                      {p.fullName || portfolio.title}
                    </h1>
                    {p.designation && (
                      <p className="text-lg font-semibold" style={{ color: primary }}>
                        &gt; {p.designation}
                      </p>
                    )}
                    {p.shortIntro && <p className="text-slate-300 text-base leading-relaxed">{p.shortIntro}</p>}
                    <SocialIconBar
                      socialLinks={portfolio.socialLinks}
                      iconClassName="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-200 border border-slate-700 hover:border-violet-500"
                    />
                  </div>
                  {p.profilePhoto && (
                    <img
                      src={p.profilePhoto}
                      alt={p.fullName}
                      className="w-40 h-40 rounded-2xl object-cover border-2 border-slate-700 shadow-2xl"
                    />
                  )}
                </div>
              </section>
            );
          }

          if (sec === 'about' && (about.aboutMe || about.careerObjective)) {
            return (
              <section key="about" className="space-y-4">
                <h2 className="text-xl font-bold font-mono" style={{ color: primary }}>01. // About</h2>
                <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-7 space-y-3">
                  {about.aboutMe && <p className="text-slate-300 leading-relaxed whitespace-pre-line">{about.aboutMe}</p>}
                  {about.careerObjective && <p className="text-xs text-slate-400 font-mono">Objective: {about.careerObjective}</p>}
                </div>
              </section>
            );
          }

          if (sec === 'skills' && portfolio.skills?.length > 0) {
            return (
              <section key="skills" className="space-y-4">
                <h2 className="text-xl font-bold font-mono" style={{ color: primary }}>02. // Tech Stack</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {portfolio.skills.map((s, idx) => (
                    <div key={idx} className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
                      <div className="flex justify-between text-xs mb-2">
                        <span className="font-semibold text-white">{s.name}</span>
                        <span className="text-slate-400">{s.proficiency || 80}%</span>
                      </div>
                      <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${s.proficiency || 80}%`, backgroundColor: primary }} />
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );
          }

          if (sec === 'projects' && portfolio.projects?.length > 0) {
            return (
              <section key="projects" className="space-y-5">
                <h2 className="text-xl font-bold font-mono" style={{ color: primary }}>03. // Builds & Projects</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {portfolio.projects.map((proj, idx) => (
                    <div key={idx} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 flex flex-col justify-between space-y-4">
                      <div className="space-y-2">
                        <h3 className="text-lg font-bold text-white">{proj.name}</h3>
                        {proj.description && <p className="text-sm text-slate-400 leading-relaxed">{proj.description}</p>}
                        {proj.technologies?.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-2">
                            {proj.technologies.map((t, i) => (
                              <span key={i} className="px-2.5 py-0.5 rounded bg-slate-800 text-violet-300 text-xs font-mono">
                                {t}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="flex gap-4 text-xs font-mono pt-3 border-t border-slate-800">
                        {proj.liveLink && (
                          <a href={proj.liveLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-violet-400 hover:underline">
                            <ExternalLink className="w-3.5 h-3.5" /> Live
                          </a>
                        )}
                        {proj.githubLink && (
                          <a href={proj.githubLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-slate-300 hover:underline">
                            <Github className="w-3.5 h-3.5" /> Repo
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );
          }

          if (sec === 'experience' && portfolio.experiences?.length > 0) {
            return (
              <section key="experience" className="space-y-4">
                <h2 className="text-xl font-bold font-mono" style={{ color: primary }}>04. // Experience</h2>
                <div className="space-y-4">
                  {portfolio.experiences.map((exp, idx) => (
                    <div key={idx} className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
                      <div className="flex justify-between gap-2">
                        <h3 className="font-bold text-white">{exp.jobTitle} @ {exp.companyName}</h3>
                        <span className="text-xs font-mono text-slate-400">
                          {[exp.startDate, exp.isCurrent ? 'Present' : exp.endDate].filter(Boolean).join(' – ')}
                        </span>
                      </div>
                      {exp.responsibilities && <p className="text-sm text-slate-400 mt-2">{exp.responsibilities}</p>}
                    </div>
                  ))}
                </div>
              </section>
            );
          }

          if (sec === 'education' && portfolio.education?.length > 0) {
            return (
              <section key="education" className="space-y-3">
                <h2 className="text-xl font-bold font-mono" style={{ color: primary }}>05. // Education</h2>
                {portfolio.education.map((edu, idx) => (
                  <div key={idx} className="rounded-xl border border-slate-800 bg-slate-900/40 p-5 flex justify-between">
                    <div>
                      <h3 className="font-bold text-white">{edu.degree}</h3>
                      <p className="text-xs text-slate-400">{edu.institutionName}</p>
                    </div>
                    <span className="text-xs font-mono text-slate-500">{[edu.startYear, edu.endYear].filter(Boolean).join('–')}</span>
                  </div>
                ))}
              </section>
            );
          }

          if (sec === 'certifications' && (portfolio.certifications?.length > 0 || portfolio.achievements?.length > 0)) {
            return (
              <section key="certifications" className="space-y-3">
                <h2 className="text-xl font-bold font-mono" style={{ color: primary }}>06. // Credentials</h2>
                <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5 space-y-1.5 text-sm text-slate-300">
                  {portfolio.certifications?.map((c, idx) => (
                    <p key={idx}>• {c.name} — {c.issuingOrganization}</p>
                  ))}
                  {portfolio.achievements?.map((a, idx) => (
                    <p key={`a-${idx}`}>★ {a}</p>
                  ))}
                </div>
              </section>
            );
          }

          if (sec === 'contact') {
            return (
              <section key="contact" className="rounded-3xl border border-slate-800 bg-slate-900/70 p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <h2 className="text-2xl font-bold font-mono text-white">ping --contact</h2>
                  <ContactMetaRow portfolio={portfolio} dark />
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
              </section>
            );
          }

          return null;
        })}
      </div>
    </div>
  );
}
