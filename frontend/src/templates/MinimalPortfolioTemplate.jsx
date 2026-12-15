import {
  getFontClass,
  getButtonRadius,
  SocialIconBar,
  PortfolioContactForm,
  ContactMetaRow,
  getOrderedSections,
} from './templateUtils';

export default function MinimalPortfolioTemplate({ portfolio, isPreview }) {
  const p = portfolio.personalInformation || {};
  const about = portfolio.about || {};
  const theme = portfolio.themeSettings || {};
  const primary = theme.primaryColor || '#18181b';
  const radius = getButtonRadius(theme.buttonStyle);
  const sections = getOrderedSections(portfolio);

  return (
    <div style={{ fontFamily: getFontClass(theme.fontFamily) }} className="min-h-screen bg-white text-zinc-900">
      <div className="max-w-3xl mx-auto px-6 py-16 space-y-14">
        {sections.map((sec) => {
          if (sec === 'hero') {
            return (
              <section key="hero" className="space-y-5 pb-10 border-b border-zinc-200">
                <div className="flex items-center gap-5">
                  {p.profilePhoto && (
                    <img src={p.profilePhoto} alt={p.fullName} className="w-16 h-16 rounded-full object-cover grayscale" />
                  )}
                  <div>
                    <h1 className="text-3xl font-bold tracking-tight">{p.fullName || portfolio.title}</h1>
                    {p.designation && <p className="text-sm text-zinc-500 mt-0.5">{p.designation}</p>}
                  </div>
                </div>
                {p.shortIntro && <p className="text-base text-zinc-700 leading-relaxed">{p.shortIntro}</p>}
                <SocialIconBar
                  socialLinks={portfolio.socialLinks}
                  iconClassName="text-zinc-600 hover:text-zinc-900 underline-offset-4 hover:underline"
                />
              </section>
            );
          }

          if (sec === 'about' && (about.aboutMe || about.careerObjective)) {
            return (
              <section key="about" className="space-y-3">
                <h2 className="text-xs font-bold uppercase tracking-widest text-zinc-400">About</h2>
                {about.aboutMe && <p className="text-zinc-700 leading-relaxed whitespace-pre-line">{about.aboutMe}</p>}
              </section>
            );
          }

          if (sec === 'experience' && portfolio.experiences?.length > 0) {
            return (
              <section key="experience" className="space-y-5">
                <h2 className="text-xs font-bold uppercase tracking-widest text-zinc-400">Experience</h2>
                <div className="space-y-5">
                  {portfolio.experiences.map((exp, idx) => (
                    <div key={idx} className="flex flex-col sm:flex-row sm:justify-between gap-1">
                      <div>
                        <h3 className="font-semibold text-zinc-900">{exp.jobTitle} — {exp.companyName}</h3>
                        {exp.responsibilities && <p className="text-sm text-zinc-600 mt-1">{exp.responsibilities}</p>}
                      </div>
                      <span className="text-xs text-zinc-400 shrink-0">
                        {[exp.startDate, exp.isCurrent ? 'Present' : exp.endDate].filter(Boolean).join(' – ')}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            );
          }

          if (sec === 'projects' && portfolio.projects?.length > 0) {
            return (
              <section key="projects" className="space-y-5">
                <h2 className="text-xs font-bold uppercase tracking-widest text-zinc-400">Projects</h2>
                <div className="space-y-5">
                  {portfolio.projects.map((proj, idx) => (
                    <div key={idx} className="pb-4 border-b border-zinc-100 last:border-0">
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold">{proj.name}</h3>
                        <div className="flex gap-3 text-xs">
                          {proj.liveLink && <a href={proj.liveLink} target="_blank" rel="noopener noreferrer" className="underline">Live</a>}
                          {proj.githubLink && <a href={proj.githubLink} target="_blank" rel="noopener noreferrer" className="underline">Code</a>}
                        </div>
                      </div>
                      {proj.description && <p className="text-sm text-zinc-600 mt-1">{proj.description}</p>}
                    </div>
                  ))}
                </div>
              </section>
            );
          }

          if (sec === 'skills' && portfolio.skills?.length > 0) {
            return (
              <section key="skills" className="space-y-3">
                <h2 className="text-xs font-bold uppercase tracking-widest text-zinc-400">Skills</h2>
                <p className="text-sm text-zinc-700 leading-relaxed">
                  {portfolio.skills.map((s) => s.name).join(' · ')}
                </p>
              </section>
            );
          }

          if (sec === 'education' && portfolio.education?.length > 0) {
            return (
              <section key="education" className="space-y-3">
                <h2 className="text-xs font-bold uppercase tracking-widest text-zinc-400">Education</h2>
                {portfolio.education.map((edu, idx) => (
                  <div key={idx} className="flex justify-between text-sm">
                    <span><strong>{edu.degree}</strong>, {edu.institutionName}</span>
                    <span className="text-zinc-400">{[edu.startYear, edu.endYear].filter(Boolean).join('–')}</span>
                  </div>
                ))}
              </section>
            );
          }

          if (sec === 'certifications' && (portfolio.certifications?.length > 0 || portfolio.achievements?.length > 0)) {
            return (
              <section key="certifications" className="space-y-3">
                <h2 className="text-xs font-bold uppercase tracking-widest text-zinc-400">Certifications</h2>
                {portfolio.certifications?.map((c, idx) => (
                  <p key={idx} className="text-sm text-zinc-700">{c.name} — {c.issuingOrganization}</p>
                ))}
              </section>
            );
          }

          if (sec === 'contact') {
            return (
              <section key="contact" className="pt-8 border-t border-zinc-200 space-y-5">
                <h2 className="text-xs font-bold uppercase tracking-widest text-zinc-400">Contact</h2>
                <ContactMetaRow portfolio={portfolio} />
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
