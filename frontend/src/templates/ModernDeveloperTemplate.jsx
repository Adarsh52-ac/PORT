import { Briefcase, Code2, ExternalLink, Github, GraduationCap, Award, Sparkles } from 'lucide-react';
import {
  getFontClass,
  getButtonRadius,
  SocialIconBar,
  PortfolioContactForm,
  ContactMetaRow,
  getOrderedSections,
} from './templateUtils';

export default function ModernDeveloperTemplate({ portfolio, isPreview }) {
  const p = portfolio.personalInformation || {};
  const about = portfolio.about || {};
  const theme = portfolio.themeSettings || {};
  const primary = theme.primaryColor || '#6d28d9';
  const accent = theme.accentColor || '#2563eb';
  const radius = getButtonRadius(theme.buttonStyle);
  const sections = getOrderedSections(portfolio);

  const renderSection = (sec) => {
    switch (sec) {
      case 'hero':
        return (
          <section key="hero" className="relative overflow-hidden bg-white border-b border-slate-200">
            <div
              className="absolute inset-0 opacity-10 pointer-events-none"
              style={{
                background: p.backgroundImage
                  ? `url(${p.backgroundImage}) center/cover`
                  : `radial-gradient(circle at top right, ${primary}, ${accent})`,
              }}
            />
            <div className="relative max-w-6xl mx-auto px-6 py-16 md:py-24 grid grid-cols-1 md:grid-cols-12 gap-10 items-center">
              <div className="md:col-span-8 space-y-5">
                {portfolio.contactDetails?.availability && (
                  <span
                    className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold"
                    style={{ backgroundColor: `${primary}15`, color: primary }}
                  >
                    <span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: primary }} />
                    {portfolio.contactDetails.availability}
                  </span>
                )}
                <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900">
                  {p.fullName || portfolio.title}
                </h1>
                {p.designation && (
                  <p className="text-xl font-semibold" style={{ color: primary }}>
                    {p.designation}
                  </p>
                )}
                {p.shortIntro && <p className="text-slate-600 text-lg leading-relaxed max-w-2xl">{p.shortIntro}</p>}
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <a
                    href="#contact"
                    style={{ backgroundColor: primary, borderRadius: radius }}
                    className="px-6 py-3 text-sm font-semibold text-white shadow-sm hover:opacity-90 transition-opacity"
                  >
                    Get in Touch
                  </a>
                  <a
                    href="#projects"
                    style={{ borderRadius: radius }}
                    className="px-6 py-3 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
                  >
                    View Projects
                  </a>
                </div>
                <SocialIconBar
                  socialLinks={portfolio.socialLinks}
                  className="pt-2"
                  iconClassName="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200"
                />
              </div>
              <div className="md:col-span-4 flex justify-center md:justify-end">
                {p.profilePhoto ? (
                  <img
                    src={p.profilePhoto}
                    alt={p.fullName}
                    className="w-48 h-48 md:w-56 md:h-56 rounded-3xl object-cover shadow-xl border-4 border-white"
                  />
                ) : (
                  <div
                    className="w-48 h-48 md:w-56 md:h-56 rounded-3xl flex items-center justify-center text-white text-5xl font-bold shadow-xl"
                    style={{ background: `linear-gradient(135deg, ${primary}, ${accent})` }}
                  >
                    {(p.fullName || 'P').charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
            </div>
          </section>
        );

      case 'about':
        if (!about.aboutMe && !about.careerObjective) return null;
        return (
          <section key="about" id="about" className="max-w-6xl mx-auto px-6 py-14">
            <h2 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-2.5">
              <Sparkles className="w-5 h-5" style={{ color: primary }} /> About Me
            </h2>
            <div className="bg-white rounded-2xl border border-slate-200 p-7 shadow-sm space-y-4">
              {about.aboutMe && <p className="text-slate-700 leading-relaxed whitespace-pre-line">{about.aboutMe}</p>}
              {about.careerObjective && (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 text-sm text-slate-600">
                  <strong className="text-slate-800">Career Objective: </strong>
                  {about.careerObjective}
                </div>
              )}
            </div>
          </section>
        );

      case 'skills':
        if (!portfolio.skills?.length) return null;
        return (
          <section key="skills" id="skills" className="max-w-6xl mx-auto px-6 py-10">
            <h2 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-2.5">
              <Code2 className="w-5 h-5" style={{ color: primary }} /> Technical Skills
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {portfolio.skills.map((skill, idx) => (
                <div key={idx} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-sm text-slate-900">{skill.name}</span>
                    {skill.level && <span className="text-[11px] font-medium text-slate-500">{skill.level}</span>}
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${skill.proficiency || 80}%`, backgroundColor: primary }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        );

      case 'experience':
        if (!portfolio.experiences?.length) return null;
        return (
          <section key="experience" id="experience" className="max-w-6xl mx-auto px-6 py-12">
            <h2 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-2.5">
              <Briefcase className="w-5 h-5" style={{ color: primary }} /> Work Experience
            </h2>
            <div className="space-y-4 border-l-2 border-slate-200 pl-6 ml-2">
              {portfolio.experiences.map((exp, idx) => (
                <div key={idx} className="relative bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                  <span
                    className="absolute -left-[33px] top-7 w-3.5 h-3.5 rounded-full border-2 border-white"
                    style={{ backgroundColor: primary }}
                  />
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-lg font-bold text-slate-900">{exp.jobTitle}</h3>
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
                      {[exp.startDate, exp.isCurrent ? 'Present' : exp.endDate].filter(Boolean).join(' – ')}
                    </span>
                  </div>
                  <p className="text-sm font-semibold mt-0.5" style={{ color: primary }}>
                    {exp.companyName} {exp.location ? `• ${exp.location}` : ''}
                  </p>
                  {exp.responsibilities && (
                    <p className="text-sm text-slate-600 mt-3 whitespace-pre-line leading-relaxed">
                      {exp.responsibilities}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        );

      case 'projects':
        if (!portfolio.projects?.length) return null;
        return (
          <section key="projects" id="projects" className="max-w-6xl mx-auto px-6 py-12">
            <h2 className="text-2xl font-bold text-slate-900 mb-6">Featured Projects</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {portfolio.projects.map((proj, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col"
                >
                  {proj.image && (
                    <img src={proj.image} alt={proj.name} className="w-full h-48 object-cover border-b border-slate-100" />
                  )}
                  <div className="p-6 flex-1 flex flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-lg font-bold text-slate-900">{proj.name}</h3>
                      {proj.duration && <span className="text-xs text-slate-400">{proj.duration}</span>}
                    </div>
                    {proj.description && (
                      <p className="text-sm text-slate-600 mt-2 flex-1 leading-relaxed">{proj.description}</p>
                    )}
                    {proj.technologies?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-4">
                        {proj.technologies.map((tech, tIdx) => (
                          <span
                            key={tIdx}
                            className="px-2.5 py-0.5 rounded-md text-xs font-medium"
                            style={{ backgroundColor: `${primary}12`, color: primary }}
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}
                    <div className="flex items-center gap-4 mt-5 pt-4 border-t border-slate-100 text-xs font-semibold">
                      {proj.liveLink && (
                        <a
                          href={proj.liveLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 hover:underline"
                          style={{ color: primary }}
                        >
                          <ExternalLink className="w-3.5 h-3.5" /> Live Demo
                        </a>
                      )}
                      {proj.githubLink && (
                        <a
                          href={proj.githubLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-slate-700 hover:underline"
                        >
                          <Github className="w-3.5 h-3.5" /> Source Code
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        );

      case 'education':
        if (!portfolio.education?.length) return null;
        return (
          <section key="education" id="education" className="max-w-6xl mx-auto px-6 py-10">
            <h2 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-2.5">
              <GraduationCap className="w-5 h-5" style={{ color: primary }} /> Education
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {portfolio.education.map((edu, idx) => (
                <div key={idx} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                  <h3 className="font-bold text-slate-900">{edu.degree}</h3>
                  <p className="text-sm font-medium mt-1" style={{ color: primary }}>
                    {edu.institutionName}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {[edu.university, [edu.startYear, edu.endYear].filter(Boolean).join(' – '), edu.grade ? `Grade: ${edu.grade}` : '']
                      .filter(Boolean)
                      .join(' • ')}
                  </p>
                  {edu.description && <p className="text-sm text-slate-600 mt-3">{edu.description}</p>}
                </div>
              ))}
            </div>
          </section>
        );

      case 'certifications':
        if (!portfolio.certifications?.length && !portfolio.achievements?.length) return null;
        return (
          <section key="certifications" id="certifications" className="max-w-6xl mx-auto px-6 py-10">
            <h2 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-2.5">
              <Award className="w-5 h-5" style={{ color: primary }} /> Certifications & Achievements
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {portfolio.certifications?.map((cert, idx) => (
                <div key={idx} className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
                  <h3 className="font-bold text-slate-900 text-sm">{cert.name}</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    {cert.issuingOrganization} {cert.issueDate ? `• ${cert.issueDate}` : ''}
                  </p>
                  {cert.credentialUrl && (
                    <a
                      href={cert.credentialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold mt-2 hover:underline"
                      style={{ color: primary }}
                    >
                      Verify Credential <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              ))}
              {portfolio.achievements?.map((ach, idx) => (
                <div key={`ach-${idx}`} className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm text-sm text-slate-700">
                  ★ {ach}
                </div>
              ))}
            </div>
          </section>
        );

      case 'contact':
        return (
          <section key="contact" id="contact" className="max-w-6xl mx-auto px-6 py-14">
            <div className="bg-white rounded-3xl border border-slate-200 p-8 md:p-10 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <h2 className="text-2xl font-bold text-slate-900">Let's Connect</h2>
                <p className="text-sm text-slate-600">
                  Have an opportunity, project, or question? Send a message directly or reach out via email.
                </p>
                <ContactMetaRow portfolio={portfolio} />
                <SocialIconBar
                  socialLinks={portfolio.socialLinks}
                  iconClassName="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200"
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

      default:
        return null;
    }
  };

  return (
    <div style={{ fontFamily: getFontClass(theme.fontFamily) }} className="min-h-screen bg-slate-50 text-slate-900">
      {sections.map(renderSection)}
    </div>
  );
}
