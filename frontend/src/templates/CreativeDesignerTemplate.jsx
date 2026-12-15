import { ArrowUpRight } from 'lucide-react';
import {
  getFontClass,
  getButtonRadius,
  SocialIconBar,
  PortfolioContactForm,
  ContactMetaRow,
  getOrderedSections,
} from './templateUtils';

export default function CreativeDesignerTemplate({ portfolio, isPreview }) {
  const p = portfolio.personalInformation || {};
  const about = portfolio.about || {};
  const theme = portfolio.themeSettings || {};
  const primary = theme.primaryColor || '#db2777';
  const radius = getButtonRadius(theme.buttonStyle);
  const sections = getOrderedSections(portfolio);

  return (
    <div style={{ fontFamily: getFontClass(theme.fontFamily) }} className="min-h-screen bg-[#faf8f5] text-stone-900">
      {sections.map((sec) => {
        if (sec === 'hero') {
          return (
            <section key="hero" className="max-w-6xl mx-auto px-6 pt-16 pb-12">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
                <span className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: primary }}>
                  {p.designation || 'Creative Portfolio'}
                </span>
                <SocialIconBar
                  socialLinks={portfolio.socialLinks}
                  iconClassName="px-3 py-1 rounded-full border border-stone-300 text-stone-700 hover:bg-stone-900 hover:text-white"
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
                <div className="lg:col-span-8">
                  <h1 className="text-5xl sm:text-6xl font-extrabold tracking-tight leading-[1.05]">
                    {p.fullName || portfolio.title}
                  </h1>
                  {p.shortIntro && (
                    <p className="mt-6 text-xl text-stone-600 max-w-2xl leading-relaxed">{p.shortIntro}</p>
                  )}
                </div>
                <div className="lg:col-span-4 flex lg:justify-end">
                  {p.profilePhoto && (
                    <img
                      src={p.profilePhoto}
                      alt={p.fullName}
                      className="w-40 h-40 rounded-full object-cover border-4 border-white shadow-lg"
                    />
                  )}
                </div>
              </div>

              {p.backgroundImage && (
                <div className="mt-10 rounded-3xl overflow-hidden h-64 sm:h-80 shadow-md">
                  <img src={p.backgroundImage} alt="Studio cover" className="w-full h-full object-cover" />
                </div>
              )}
            </section>
          );
        }

        if (sec === 'projects' && portfolio.projects?.length > 0) {
          return (
            <section key="projects" className="max-w-6xl mx-auto px-6 py-12">
              <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-stone-500 mb-8">Selected Works</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {portfolio.projects.map((proj, idx) => (
                  <div key={idx} className="group bg-white rounded-3xl overflow-hidden border border-stone-200/80 shadow-sm">
                    {proj.image ? (
                      <div className="h-60 overflow-hidden bg-stone-100">
                        <img
                          src={proj.image}
                          alt={proj.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                    ) : (
                      <div
                        className="h-40 flex items-center justify-center text-white text-2xl font-bold"
                        style={{ backgroundColor: primary }}
                      >
                        {proj.name}
                      </div>
                    )}
                    <div className="p-7 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-xl font-bold">{proj.name}</h3>
                        {proj.liveLink && (
                          <a
                            href={proj.liveLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 rounded-full bg-stone-100 hover:bg-stone-900 hover:text-white transition-colors"
                          >
                            <ArrowUpRight className="w-4 h-4" />
                          </a>
                        )}
                      </div>
                      {proj.description && <p className="text-sm text-stone-600 leading-relaxed">{proj.description}</p>}
                      {proj.technologies?.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-2">
                          {proj.technologies.map((t, tIdx) => (
                            <span key={tIdx} className="px-3 py-1 rounded-full text-xs bg-stone-100 text-stone-700 font-medium">
                              {t}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          );
        }

        if (sec === 'about' && (about.aboutMe || about.careerObjective)) {
          return (
            <section key="about" className="max-w-6xl mx-auto px-6 py-12 border-t border-stone-200">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                <div className="md:col-span-4">
                  <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-stone-500">Studio Philosophy</h2>
                </div>
                <div className="md:col-span-8 space-y-4">
                  {about.aboutMe && <p className="text-lg text-stone-800 leading-relaxed whitespace-pre-line">{about.aboutMe}</p>}
                  {about.careerObjective && <p className="text-sm text-stone-500">{about.careerObjective}</p>}
                </div>
              </div>
            </section>
          );
        }

        if (sec === 'skills' && portfolio.skills?.length > 0) {
          return (
            <section key="skills" className="max-w-6xl mx-auto px-6 py-10 border-t border-stone-200">
              <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-stone-500 mb-6">Craft & Tools</h2>
              <div className="flex flex-wrap gap-3">
                {portfolio.skills.map((s, idx) => (
                  <span
                    key={idx}
                    className="px-4 py-2 rounded-full text-sm font-semibold border border-stone-300 bg-white"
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
            <section key="experience" className="max-w-6xl mx-auto px-6 py-10 border-t border-stone-200">
              <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-stone-500 mb-6">Experience</h2>
              <div className="space-y-6">
                {portfolio.experiences.map((exp, idx) => (
                  <div key={idx} className="grid grid-cols-1 md:grid-cols-12 gap-4">
                    <div className="md:col-span-4 text-sm text-stone-500">
                      {[exp.startDate, exp.isCurrent ? 'Present' : exp.endDate].filter(Boolean).join(' – ')}
                    </div>
                    <div className="md:col-span-8">
                      <h3 className="font-bold text-lg">{exp.jobTitle} — {exp.companyName}</h3>
                      {exp.responsibilities && <p className="text-sm text-stone-600 mt-1">{exp.responsibilities}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          );
        }

        if (sec === 'education' && portfolio.education?.length > 0) {
          return (
            <section key="education" className="max-w-6xl mx-auto px-6 py-10 border-t border-stone-200">
              <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-stone-500 mb-6">Education</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {portfolio.education.map((edu, idx) => (
                  <div key={idx}>
                    <h3 className="font-bold">{edu.degree}</h3>
                    <p className="text-sm text-stone-600">{edu.institutionName} ({[edu.startYear, edu.endYear].filter(Boolean).join('–')})</p>
                  </div>
                ))}
              </div>
            </section>
          );
        }

        if (sec === 'certifications' && (portfolio.certifications?.length > 0 || portfolio.achievements?.length > 0)) {
          return (
            <section key="certifications" className="max-w-6xl mx-auto px-6 py-10 border-t border-stone-200">
              <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-stone-500 mb-4">Recognition</h2>
              <div className="flex flex-wrap gap-3">
                {portfolio.certifications?.map((c, idx) => (
                  <span key={idx} className="px-4 py-2 rounded-xl bg-white border border-stone-200 text-sm">
                    {c.name}
                  </span>
                ))}
                {portfolio.achievements?.map((a, idx) => (
                  <span key={`a-${idx}`} className="px-4 py-2 rounded-xl bg-white border border-stone-200 text-sm">
                    {a}
                  </span>
                ))}
              </div>
            </section>
          );
        }

        if (sec === 'contact') {
          return (
            <section key="contact" className="bg-stone-900 text-white mt-12 py-16 px-6">
              <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-4">
                  <h2 className="text-3xl font-bold">Start a conversation.</h2>
                  <ContactMetaRow portfolio={portfolio} dark />
                  <SocialIconBar
                    socialLinks={portfolio.socialLinks}
                    iconClassName="px-3 py-1.5 rounded-full bg-stone-800 text-stone-200 hover:bg-stone-700"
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
