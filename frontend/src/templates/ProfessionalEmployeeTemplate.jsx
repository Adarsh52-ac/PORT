import {
  getFontClass,
  getButtonRadius,
  SocialIconBar,
  PortfolioContactForm,
  ContactMetaRow,
  getOrderedSections,
} from './templateUtils';

export default function ProfessionalEmployeeTemplate({ portfolio, isPreview }) {
  const p = portfolio.personalInformation || {};
  const about = portfolio.about || {};
  const theme = portfolio.themeSettings || {};
  const primary = theme.primaryColor || '#1e40af';
  const radius = getButtonRadius(theme.buttonStyle);
  const visibility = portfolio.sectionSettings?.visibility || {};
  const sections = getOrderedSections(portfolio);

  return (
    <div style={{ fontFamily: getFontClass(theme.fontFamily) }} className="min-h-screen bg-slate-100 py-8 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Sidebar */}
        <aside className="lg:col-span-4 bg-slate-900 text-white p-8 flex flex-col justify-between gap-8">
          <div className="space-y-6">
            <div className="flex flex-col items-start gap-4">
              {p.profilePhoto ? (
                <img src={p.profilePhoto} alt={p.fullName} className="w-28 h-28 rounded-2xl object-cover border-2 border-white/20" />
              ) : (
                <div
                  className="w-24 h-24 rounded-2xl flex items-center justify-center text-3xl font-bold"
                  style={{ backgroundColor: primary }}
                >
                  {(p.fullName || 'P').charAt(0).toUpperCase()}
                </div>
              )}
              <div>
                <h1 className="text-2xl font-bold">{p.fullName || portfolio.title}</h1>
                {p.designation && <p className="text-sm text-blue-300 font-medium mt-1">{p.designation}</p>}
                {portfolio.contactDetails?.availability && (
                  <span className="inline-block mt-3 px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-white">
                    {portfolio.contactDetails.availability}
                  </span>
                )}
              </div>
            </div>

            {p.shortIntro && <p className="text-sm text-slate-300 leading-relaxed">{p.shortIntro}</p>}

            <div className="pt-4 border-t border-slate-800 space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Contact Details</h3>
              <ContactMetaRow portfolio={portfolio} dark />
            </div>

            {visibility.skills !== false && portfolio.skills?.length > 0 && (
              <div className="pt-4 border-t border-slate-800 space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Core Competencies</h3>
                <div className="space-y-2.5">
                  {portfolio.skills.map((skill, idx) => (
                    <div key={idx}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="font-medium text-slate-200">{skill.name}</span>
                        <span className="text-slate-400">{skill.level}</span>
                      </div>
                      <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${skill.proficiency || 80}%`, backgroundColor: primary }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-slate-800">
            <SocialIconBar
              socialLinks={portfolio.socialLinks}
              iconClassName="px-2.5 py-1.5 rounded-lg bg-slate-800 text-slate-200 hover:bg-slate-700"
            />
          </div>
        </aside>

        {/* Right Main Column */}
        <main className="lg:col-span-8 p-8 md:p-10 space-y-10">
          {sections.map((sec) => {
            if (sec === 'about' && (about.aboutMe || about.careerObjective)) {
              return (
                <section key="about" className="space-y-3">
                  <h2 className="text-lg font-bold uppercase tracking-wider border-b border-slate-200 pb-2" style={{ color: primary }}>
                    Executive Profile
                  </h2>
                  {about.aboutMe && <p className="text-slate-700 text-sm leading-relaxed whitespace-pre-line">{about.aboutMe}</p>}
                  {about.careerObjective && (
                    <p className="text-sm text-slate-600 italic">Objective: {about.careerObjective}</p>
                  )}
                </section>
              );
            }

            if (sec === 'experience' && portfolio.experiences?.length > 0) {
              return (
                <section key="experience" className="space-y-4">
                  <h2 className="text-lg font-bold uppercase tracking-wider border-b border-slate-200 pb-2" style={{ color: primary }}>
                    Professional Experience
                  </h2>
                  <div className="space-y-5">
                    {portfolio.experiences.map((exp, idx) => (
                      <div key={idx} className="space-y-1">
                        <div className="flex flex-wrap justify-between gap-2">
                          <h3 className="font-bold text-slate-900">{exp.jobTitle}</h3>
                          <span className="text-xs font-medium text-slate-500">
                            {[exp.startDate, exp.isCurrent ? 'Present' : exp.endDate].filter(Boolean).join(' – ')}
                          </span>
                        </div>
                        <p className="text-sm font-semibold text-slate-700">
                          {exp.companyName} {exp.location ? `• ${exp.location}` : ''}
                        </p>
                        {exp.responsibilities && (
                          <p className="text-sm text-slate-600 whitespace-pre-line leading-relaxed pt-1">{exp.responsibilities}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              );
            }

            if (sec === 'projects' && portfolio.projects?.length > 0) {
              return (
                <section key="projects" className="space-y-4">
                  <h2 className="text-lg font-bold uppercase tracking-wider border-b border-slate-200 pb-2" style={{ color: primary }}>
                    Key Projects
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {portfolio.projects.map((proj, idx) => (
                      <div key={idx} className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2">
                        <h3 className="font-bold text-slate-900 text-sm">{proj.name}</h3>
                        {proj.description && <p className="text-xs text-slate-600 leading-relaxed">{proj.description}</p>}
                        {proj.technologies?.length > 0 && (
                          <p className="text-[11px] font-medium" style={{ color: primary }}>
                            {proj.technologies.join(' • ')}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              );
            }

            if (sec === 'education' && portfolio.education?.length > 0) {
              return (
                <section key="education" className="space-y-4">
                  <h2 className="text-lg font-bold uppercase tracking-wider border-b border-slate-200 pb-2" style={{ color: primary }}>
                    Education
                  </h2>
                  <div className="space-y-3">
                    {portfolio.education.map((edu, idx) => (
                      <div key={idx} className="flex flex-wrap justify-between gap-2">
                        <div>
                          <h3 className="font-bold text-slate-900 text-sm">{edu.degree}</h3>
                          <p className="text-xs text-slate-600">
                            {edu.institutionName} {edu.grade ? `• ${edu.grade}` : ''}
                          </p>
                        </div>
                        <span className="text-xs text-slate-500">
                          {[edu.startYear, edu.endYear].filter(Boolean).join(' – ')}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              );
            }

            if (sec === 'certifications' && (portfolio.certifications?.length > 0 || portfolio.achievements?.length > 0)) {
              return (
                <section key="certifications" className="space-y-3">
                  <h2 className="text-lg font-bold uppercase tracking-wider border-b border-slate-200 pb-2" style={{ color: primary }}>
                    Certifications & Honors
                  </h2>
                  <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-5">
                    {portfolio.certifications?.map((c, idx) => (
                      <li key={idx}>
                        <span className="font-medium">{c.name}</span>
                        {c.issuingOrganization ? ` — ${c.issuingOrganization}` : ''}
                      </li>
                    ))}
                    {portfolio.achievements?.map((a, idx) => (
                      <li key={`a-${idx}`}>{a}</li>
                    ))}
                  </ul>
                </section>
              );
            }

            if (sec === 'contact' && portfolio.contactDetails?.enableContactForm !== false) {
              return (
                <section key="contact" className="space-y-4">
                  <h2 className="text-lg font-bold uppercase tracking-wider border-b border-slate-200 pb-2" style={{ color: primary }}>
                    Direct Inquiry
                  </h2>
                  <PortfolioContactForm
                    slug={portfolio.slug}
                    isPreview={isPreview}
                    primaryColor={primary}
                    buttonRadius={radius}
                  />
                </section>
              );
            }

            return null;
          })}
        </main>
      </div>
    </div>
  );
}
