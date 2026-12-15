import { GraduationCap, FolderGit2, Award, Sparkles } from 'lucide-react';
import {
  getFontClass,
  getButtonRadius,
  SocialIconBar,
  PortfolioContactForm,
  ContactMetaRow,
  getOrderedSections,
} from './templateUtils';

export default function StudentFresherTemplate({ portfolio, isPreview }) {
  const p = portfolio.personalInformation || {};
  const about = portfolio.about || {};
  const theme = portfolio.themeSettings || {};
  const primary = theme.primaryColor || '#059669';
  const radius = getButtonRadius(theme.buttonStyle);
  const sections = getOrderedSections(portfolio);

  return (
    <div style={{ fontFamily: getFontClass(theme.fontFamily) }} className="min-h-screen bg-gradient-to-b from-emerald-50/50 to-white text-slate-900">
      <div className="max-w-5xl mx-auto px-6 py-12 space-y-12">
        {sections.map((sec) => {
          if (sec === 'hero') {
            return (
              <section key="hero" className="bg-white rounded-3xl border border-slate-200 p-8 md:p-10 shadow-sm text-center space-y-5">
                {p.profilePhoto ? (
                  <img
                    src={p.profilePhoto}
                    alt={p.fullName}
                    className="w-28 h-28 rounded-full mx-auto object-cover border-4 border-emerald-100 shadow-sm"
                  />
                ) : (
                  <div
                    className="w-24 h-24 rounded-full mx-auto flex items-center justify-center text-white text-3xl font-bold"
                    style={{ backgroundColor: primary }}
                  >
                    {(p.fullName || 'S').charAt(0).toUpperCase()}
                  </div>
                )}
                <div>
                  <span
                    className="inline-block px-3 py-1 rounded-full text-xs font-semibold mb-3"
                    style={{ backgroundColor: `${primary}15`, color: primary }}
                  >
                    {portfolio.contactDetails?.availability || 'Open to Internships & Full-Time Roles'}
                  </span>
                  <h1 className="text-3xl md:text-4xl font-extrabold">{p.fullName || portfolio.title}</h1>
                  {p.designation && <p className="text-lg font-medium text-slate-600 mt-1">{p.designation}</p>}
                </div>
                {p.shortIntro && <p className="text-slate-600 max-w-2xl mx-auto">{p.shortIntro}</p>}
                <div className="flex justify-center">
                  <SocialIconBar
                    socialLinks={portfolio.socialLinks}
                    className="justify-center"
                    iconClassName="px-3 py-1.5 rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200"
                  />
                </div>
              </section>
            );
          }

          if (sec === 'about' && (about.aboutMe || about.careerObjective)) {
            return (
              <section key="about" className="bg-white rounded-2xl border border-slate-200 p-7 space-y-3">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <Sparkles className="w-5 h-5" style={{ color: primary }} /> About & Career Objective
                </h2>
                {about.aboutMe && <p className="text-slate-700 leading-relaxed whitespace-pre-line">{about.aboutMe}</p>}
                {about.careerObjective && (
                  <p className="text-sm text-slate-600 bg-slate-50 p-4 rounded-xl border border-slate-100">
                    <strong>Goal: </strong>{about.careerObjective}
                  </p>
                )}
              </section>
            );
          }

          if (sec === 'education' && portfolio.education?.length > 0) {
            return (
              <section key="education" className="space-y-4">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <GraduationCap className="w-5 h-5" style={{ color: primary }} /> Academic Background
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {portfolio.education.map((edu, idx) => (
                    <div key={idx} className="bg-white rounded-2xl border border-slate-200 p-6">
                      <span className="text-xs font-semibold" style={{ color: primary }}>
                        {[edu.startYear, edu.endYear].filter(Boolean).join(' – ')}
                      </span>
                      <h3 className="font-bold text-lg mt-1">{edu.degree}</h3>
                      <p className="text-sm text-slate-600">{edu.institutionName}</p>
                      {edu.grade && <p className="text-xs font-semibold text-slate-500 mt-2">Score: {edu.grade}</p>}
                    </div>
                  ))}
                </div>
              </section>
            );
          }

          if (sec === 'projects' && portfolio.projects?.length > 0) {
            return (
              <section key="projects" className="space-y-4">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <FolderGit2 className="w-5 h-5" style={{ color: primary }} /> Academic & Personal Projects
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {portfolio.projects.map((proj, idx) => (
                    <div key={idx} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
                      <h3 className="font-bold text-lg">{proj.name}</h3>
                      {proj.description && <p className="text-sm text-slate-600">{proj.description}</p>}
                      {proj.technologies?.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {proj.technologies.map((t, i) => (
                            <span
                              key={i}
                              className="px-2.5 py-0.5 rounded-full text-xs font-medium"
                              style={{ backgroundColor: `${primary}15`, color: primary }}
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      )}
                      <div className="flex gap-4 text-xs font-semibold pt-2">
                        {proj.githubLink && <a href={proj.githubLink} target="_blank" rel="noopener noreferrer" className="underline">GitHub</a>}
                        {proj.liveLink && <a href={proj.liveLink} target="_blank" rel="noopener noreferrer" style={{ color: primary }} className="underline">Live Demo</a>}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );
          }

          if (sec === 'skills' && portfolio.skills?.length > 0) {
            return (
              <section key="skills" className="space-y-4">
                <h2 className="text-xl font-bold">Skills & Tools</h2>
                <div className="flex flex-wrap gap-2.5">
                  {portfolio.skills.map((s, idx) => (
                    <span key={idx} className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-sm font-medium shadow-xs">
                      {s.name}
                    </span>
                  ))}
                </div>
              </section>
            );
          }

          if (sec === 'experience' && portfolio.experiences?.length > 0) {
            return (
              <section key="experience" className="space-y-4">
                <h2 className="text-xl font-bold">Internships & Experience</h2>
                <div className="space-y-3">
                  {portfolio.experiences.map((exp, idx) => (
                    <div key={idx} className="bg-white rounded-2xl border border-slate-200 p-5">
                      <div className="flex justify-between gap-2">
                        <h3 className="font-bold">{exp.jobTitle} • {exp.companyName}</h3>
                        <span className="text-xs text-slate-500">{[exp.startDate, exp.isCurrent ? 'Present' : exp.endDate].filter(Boolean).join(' – ')}</span>
                      </div>
                      {exp.responsibilities && <p className="text-sm text-slate-600 mt-2">{exp.responsibilities}</p>}
                    </div>
                  ))}
                </div>
              </section>
            );
          }

          if (sec === 'certifications' && (portfolio.certifications?.length > 0 || portfolio.achievements?.length > 0)) {
            return (
              <section key="certifications" className="space-y-4">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <Award className="w-5 h-5" style={{ color: primary }} /> Certifications & Achievements
                </h2>
                <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-2">
                  {portfolio.certifications?.map((c, idx) => (
                    <p key={idx} className="text-sm">• <strong>{c.name}</strong> — {c.issuingOrganization}</p>
                  ))}
                  {portfolio.achievements?.map((a, idx) => (
                    <p key={`a-${idx}`} className="text-sm">★ {a}</p>
                  ))}
                </div>
              </section>
            );
          }

          if (sec === 'contact') {
            return (
              <section key="contact" className="bg-white rounded-3xl border border-slate-200 p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <h2 className="text-xl font-bold">Contact Me</h2>
                  <ContactMetaRow portfolio={portfolio} />
                </div>
                {portfolio.contactDetails?.enableContactForm !== false && (
                  <PortfolioContactForm
                    slug={portfolio.slug}
                    isPreview={isPreview}
                    primaryColor={primary}
                    buttonRadius={radius}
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
