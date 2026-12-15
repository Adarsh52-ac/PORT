import Template from '../models/Template.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import bcrypt from 'bcryptjs';

export const INITIAL_TEMPLATES = [
  {
    name: 'DevFolio Pro',
    description:
      'Sleek split-hero developer layout with interactive tech stack badges, timeline experience, and GitHub project showcase cards.',
    category: 'Modern Developer',
    componentKey: 'modern-developer',
    previewImage: '',
    isActive: true,
    isPremium: false,
    accentPreview: '#6d28d9',
  },
  {
    name: 'Corporate Clarity',
    description:
      'Structured, recruiter-friendly two-column layout tailored for experienced professionals, managers, and industry specialists.',
    category: 'Professional Employee',
    componentKey: 'professional-employee',
    previewImage: '',
    isActive: true,
    isPremium: false,
    accentPreview: '#1e40af',
  },
  {
    name: 'Atelier Studio',
    description:
      'Editorial grid showcase with bold typography, visual project gallery, and expressive studio-inspired section transitions.',
    category: 'Creative Designer',
    componentKey: 'creative-designer',
    previewImage: '',
    isActive: true,
    isPremium: false,
    accentPreview: '#db2777',
  },
  {
    name: 'Campus Launchpad',
    description:
      'Bright, approachable layout highlighting academic achievements, projects, internships, and technical skills for students and freshers.',
    category: 'Student and Fresher',
    componentKey: 'student-fresher',
    previewImage: '',
    isActive: true,
    isPremium: false,
    accentPreview: '#059669',
  },
  {
    name: 'Executive Suite',
    description:
      'Refined, high-trust leadership profile featuring key impact metrics, board/career history, and crisp serif-sans typography.',
    category: 'Corporate Executive',
    componentKey: 'corporate-executive',
    previewImage: '',
    isActive: true,
    isPremium: true,
    accentPreview: '#0f172a',
  },
  {
    name: 'SoloCraft',
    description:
      'Conversion-focused freelancer showcase with availability badge, service-oriented project cards, and prominent contact CTA.',
    category: 'Freelancer',
    componentKey: 'freelancer',
    previewImage: '',
    isActive: true,
    isPremium: false,
    accentPreview: '#ea580c',
  },
  {
    name: 'Zenith Minimal',
    description:
      'Ultra-clean Swiss-inspired whitespace layout where typography and your work speak for themselves without visual clutter.',
    category: 'Minimal Portfolio',
    componentKey: 'minimal-portfolio',
    previewImage: '',
    isActive: true,
    isPremium: false,
    accentPreview: '#18181b',
  },
  {
    name: 'Obsidian Terminal',
    description:
      'High-contrast dark-mode engineering portfolio with neon violet accents, code-inspired headers, and bento-grid project cards.',
    category: 'Dark Developer Portfolio',
    componentKey: 'dark-developer',
    previewImage: '',
    isActive: true,
    isPremium: true,
    accentPreview: '#8b5cf6',
  },
];

export const seedInitialData = async () => {
  for (const tpl of INITIAL_TEMPLATES) {
    await Template.findOneAndUpdate(
      { componentKey: tpl.componentKey },
      { $setOnInsert: tpl },
      { upsert: true, new: true }
    );
  }

  const adminEmail = process.env.ADMIN_EMAIL || 'admin@portify.app';
  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'Admin@1234', salt);
    await User.create({
      name: 'Portify Admin',
      email: adminEmail,
      passwordHash,
      role: 'admin',
      accountStatus: 'active',
      isEmailVerified: true,
    });
  }

  const existingAnnouncement = await Notification.findOne({ isGlobal: true });
  if (!existingAnnouncement) {
    await Notification.create({
      title: 'Welcome to Portify 2.0',
      message: '8 handcrafted portfolio templates, live visual editor, AI assistant, and instant PDF export are now live!',
      type: 'announcement',
      isGlobal: true,
    });
  }
};
