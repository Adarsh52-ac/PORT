import {
  getFontClass,
  getButtonRadius,
  SocialIconBar,
  PortfolioContactForm,
  ContactMetaRow,
  getOrderedSections,
} from './templateUtils';

export default function CorporateExecutiveTemplate({ portfolio, isPreview }) {
  const p = portfolio.personalInformation || {};
  const about = portfolio.about || {};
  const theme = portfolio.themeSettings || {};
  const primary = theme.primaryColor || '#0f172a';
  const radius = getButtonRadius(theme.buttonStyle);
  const sections = getOrderedSections(portfolio);

  return (
    <div style={{ fontFamily: getFontClass(theme.fontFamily || 'Playfair Display') }} className="min-h-screen bg-slate-50 text-slate-900">
      {sections.map((sec) => {
        if (sec === 'hero') {
          return (
            <section key="hero" style={{ backgroundColor: primary }} className="text-white py-16 px-6">
              <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center gap-8">
                {p.profilePhoto && (
                  <img
                    src={p.profilePhoto}
                    alt={p.fullName}
                    className="w-36 h-36 rounded-2xl object-cover border-2 border-white/25 shadow-xl shrink-0"
                  />
                )}
                <div className="space-y-3 text-center md:text-left">
                  <p className="text-xs uppercase tracking-[0.25em] text-amber-300 font-semibold">
                    {about.currentCompany || 'Executive Leadership'}
                  </p>
                  <h1 className="text-4xl md:text-5xl font-bold">{p.fullName || portfolio.title}</h1>
                  {p.designation && <p className="text-xl text-slate-200">{p.designation}</p>}
                  {p.shortIntro && <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">{p.shortIntro}</p>}
                </div>
              </div>
              <div className="max-w-5xl mx-auto mt-10 pt-8 border-t border-white/15 grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold">{about.totalExperience || `${portfolio.experiences?.length || 0} Roles`}</div>
                  <div className="text-xs text-slate-300 uppercase tracking-wider">Experience</div>
                </div>
                <div>
                  <div className="text-2xl font-bold">{portfolio.projects?.length || 0}+</div>
                  <div className="text-xs text-slate-300 uppercase tracking-wider">Key Initiatives</div>
                </div>
                <div>
                  <div className="text-2xl font-bold">{portfolio.certifications?.length || 0}</div>
                  <div className="text-xs text-slate-300 uppercase tracking-wider">Credentials</div>
                </div>
              </div>
            </section>
          );
        }

        if (sec === 'about' && (about.aboutMe || about.careerObjective)) {
          return (
            <section key="about" className="max-w-5xl mx-auto px-6 py-12">
              <div className="bg-white border border-slate-200 p-8 rounded-2xl shadow-xs space-y-4">
                <h2 className="text-2xl font-bold border-b border-slate-100 pb-3">Executive Summary</h2>
                {about.aboutMe && <p className="text-slate-700 leading-relaxed whitespace-pre-line">{about.aboutMe}</p>}
                {about.careerObjective && <p className="text-sm text-slate-500 italic">{about.careerObjective}</p>}
              </div>
            </section>
          );
        }

        if (sec === 'experience' && portfolio.experiences?.length > 0) {
          return (
            <section key="experience" className="max-w-5xl mx-auto px-6 py-8 space-y-5">
              <h2 className="text-2xl font-bold">Leadership & Career History</h2>
              {portfolio.experiences.map((exp, idx) => (
                <div key={idx} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-2">
                  <div className="flex flex-wrap justify-between gap-2">
                    <h3 className="text-lg font-bold">{exp.jobTitle}</h3>
                    <span className="text-xs font-semibold text-slate-500">
                      {[exp.startDate, exp.isCurrent ? 'Present' : exp.endDate].filter(Boolean).join(' – ')}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-slate-600">{exp.companyName}</p>
                  {exp.responsibilities && <p className="text-sm text-slate-600 whitespace-pre-line pt-1">{exp.responsibilities}</p>}
                </div>
              ))}
            </section>
          );
        }

        if (sec === 'projects' && portfolio.projects?.length > 0) {
          return (
            <section key="projects" className="max-w-5xl mx-auto px-6 py-8 space-y-5">
              <h2 className="text-2xl font-bold">Strategic Initiatives & Case Studies</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {portfolio.projects.map((proj, idx) => (
                  <div key={idx} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-2">
                    <h3 className="font-bold text-lg">{proj.name}</h3>
                    {proj.description && <p className="text-sm text-slate-600">{proj.description}</p>}
                  </div>
                ))}
              </div>
            </section>
          );
        }

        if (sec === 'skills' && portfolio.skills?.length > 0) {
          return (
            <section key="skills" className="max-w-5xl mx-auto px-6 py-8">
              <h2 className="text-2xl font-bold mb-4">Board & Core Competencies</h2>
              <div className="flex flex-wrap gap-2">
                {portfolio.skills.map((s, idx) => (
                  <span key={idx} className="px-4 py-2 rounded-lg bg-white border border-slate-200 text-sm font-medium">
                    {s.name}
                  </span>
                ))}
              </div>
            </section>
          );
        }

        if (sec === 'education' && portfolio.education?.length > 0) {
          return (
            <section key="education" className="max-w-5xl mx-auto px-6 py-8">
              <h2 className="text-2xl font-bold mb-4">Education</h2>
              <div className="space-y-3">
                {portfolio.education.map((edu, idx) => (
                  <div key={idx} className="bg-white border border-slate-200 rounded-xl p-5 flex justify-between">
                    <div>
                      <h3 className="font-bold">{edu.degree}</h3>
                      <p className="text-sm text-slate-600">{edu.institutionName}</p>
                    </div>
                    <span className="text-xs text-slate-500">{[edu.startYear, edu.endYear].filter(Boolean).join('–')}</span>
                  </div>
                ))}
              </div>
            </section>
          );
        }

        if (sec === 'certifications' && (portfolio.certifications?.length > 0 || portfolio.achievements?.length > 0)) {
          return (
            <section key="certifications" className="max-w-5xl mx-auto px-6 py-8">
              <h2 className="text-2xl font-bold mb-4">Board Memberships & Credentials</h2>
              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-2 text-sm">
                {portfolio.certifications?.map((c, idx) => (
                  <p key={idx}>• {c.name} — {c.issuingOrganization}</p>
                ))}
                {portfolio.achievements?.map((a, idx) => (
                  <p key={`a-${idx}`}>• {a}</p>
                ))}
              </div>
            </section>
          );
        }

        if (sec === 'contact') {
          return (
            <section key="contact" className="max-w-5xl mx-auto px-6 py-12">
              <div className="bg-white border border-slate-200 rounded-2xl p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <h2 className="text-2xl font-bold">Executive Inquiries</h2>
                  <ContactMetaRow portfolio={portfolio} />
                  <SocialIconBar
                    socialLinks={portfolio.socialLinks}
                    iconClassName="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700"
                  />
                </div>
                {portfolio.contactDetails?.enableContactForm !== false && (
                  <PortfolioContactForm
                    slug={portfolio.slug}
                    isPreview={isPreview}
                    primaryColor={primary}
                    buttonRadius={radius}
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
