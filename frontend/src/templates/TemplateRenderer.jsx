import ModernDeveloperTemplate from './ModernDeveloperTemplate';
import ProfessionalEmployeeTemplate from './ProfessionalEmployeeTemplate';
import CreativeDesignerTemplate from './CreativeDesignerTemplate';
import StudentFresherTemplate from './StudentFresherTemplate';
import CorporateExecutiveTemplate from './CorporateExecutiveTemplate';
import FreelancerTemplate from './FreelancerTemplate';
import MinimalPortfolioTemplate from './MinimalPortfolioTemplate';
import DarkDeveloperTemplate from './DarkDeveloperTemplate';

const TEMPLATE_MAP = {
  'modern-developer': ModernDeveloperTemplate,
  'professional-employee': ProfessionalEmployeeTemplate,
  'creative-designer': CreativeDesignerTemplate,
  'student-fresher': StudentFresherTemplate,
  'corporate-executive': CorporateExecutiveTemplate,
  freelancer: FreelancerTemplate,
  'minimal-portfolio': MinimalPortfolioTemplate,
  'dark-developer': DarkDeveloperTemplate,
};

export default function TemplateRenderer({ portfolio, templateKey, isPreview = false }) {
  const key = templateKey || portfolio?.templateId?.componentKey || 'modern-developer';
  const Component = TEMPLATE_MAP[key] || ModernDeveloperTemplate;
  return <Component portfolio={portfolio} isPreview={isPreview} />;
}
