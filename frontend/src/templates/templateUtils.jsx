import { useState } from 'react';
import {
  Linkedin,
  Github,
  Instagram,
  Globe,
  Dribbble,
  Twitter,
  ExternalLink,
  Send,
  CheckCircle2,
  MapPin,
  Mail,
  Phone,
} from 'lucide-react';
import api from '../services/api';

export const getFontClass = (fontFamily) => {
  switch (fontFamily) {
    case 'Playfair Display':
      return "'Playfair Display', Georgia, serif";
    case 'Space Grotesk':
      return "'Space Grotesk', sans-serif";
    case 'JetBrains Mono':
      return "'JetBrains Mono', monospace";
    case 'Plus Jakarta Sans':
      return "'Plus Jakarta Sans', sans-serif";
    default:
      return "'Inter', system-ui, sans-serif";
  }
};

export const getButtonRadius = (buttonStyle) => {
  switch (buttonStyle) {
    case 'pill':
      return '9999px';
    case 'sharp':
      return '4px';
    default:
      return '12px';
  }
};

export const SocialIconBar = ({ socialLinks = {}, className = '', iconClassName = '' }) => {
  const items = [
    { key: 'linkedin', label: 'LinkedIn', icon: Linkedin, url: socialLinks.linkedin },
    { key: 'github', label: 'GitHub', icon: Github, url: socialLinks.github },
    { key: 'website', label: 'Website', icon: Globe, url: socialLinks.website },
    { key: 'dribbble', label: 'Dribbble', icon: Dribbble, url: socialLinks.dribbble },
    { key: 'behance', label: 'Behance', icon: ExternalLink, url: socialLinks.behance },
    { key: 'instagram', label: 'Instagram', icon: Instagram, url: socialLinks.instagram },
    { key: 'twitter', label: 'Twitter', icon: Twitter, url: socialLinks.twitter },
    { key: 'other', label: 'Link', icon: ExternalLink, url: socialLinks.other },
  ].filter((item) => item.url && item.url.trim());

  if (items.length === 0) return null;

  return (
    <div className={`flex flex-wrap items-center gap-3 ${className}`}>
      {items.map((item) => {
        const Icon = item.icon;
        const href = item.url.startsWith('http') ? item.url : `https://${item.url}`;
        return (
          <a
            key={item.key}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={item.label}
            title={item.label}
            className={`inline-flex items-center gap-1.5 transition-all ${iconClassName}`}
          >
            <Icon className="w-4 h-4" />
            <span className="text-xs font-medium">{item.label}</span>
          </a>
        );
      })}
    </div>
  );
};

export const PortfolioContactForm = ({ slug, isPreview, primaryColor, buttonRadius, dark = false }) => {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState('idle');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isPreview) {
      setStatus('sent');
      setTimeout(() => setStatus('idle'), 2500);
      return;
    }
    setStatus('sending');
    try {
      await api.post(`/public/${slug}/contact`, form);
      setStatus('sent');
      setForm({ name: '', email: '', message: '' });
    } catch {
      setStatus('error');
    }
  };

  if (status === 'sent') {
    return (
      <div
        className={`p-6 rounded-2xl border flex items-center gap-3 ${
          dark ? 'bg-slate-800/70 border-slate-700 text-emerald-300' : 'bg-emerald-50 border-emerald-200 text-emerald-800'
        }`}
      >
        <CheckCircle2 className="w-5 h-5 shrink-0" />
        <span className="text-sm font-medium">Message sent! Thank you for reaching out.</span>
      </div>
    );
  }

  const inputClass = dark
    ? 'w-full px-4 py-2.5 rounded-xl bg-slate-800/80 border border-slate-700 text-white placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500'
    : 'w-full px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500';

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input
          type="text"
          required
          placeholder="Your Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className={inputClass}
        />
        <input
          type="email"
          required
          placeholder="Your Email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className={inputClass}
        />
      </div>
      <textarea
        rows={4}
        required
        placeholder="Write your message..."
        value={form.message}
        onChange={(e) => setForm({ ...form, message: e.target.value })}
        className={inputClass}
      />
      <button
        type="submit"
        disabled={status === 'sending'}
        style={{ backgroundColor: primaryColor, borderRadius: buttonRadius }}
        className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90 transition-opacity disabled:opacity-60"
      >
        <Send className="w-4 h-4" />
        {status === 'sending' ? 'Sending...' : 'Send Message'}
      </button>
      {status === 'error' && <p className="text-xs text-rose-500">Could not send message. Please try again.</p>}
    </form>
  );
};

export const ContactMetaRow = ({ portfolio, dark = false }) => {
  const email = portfolio.contactDetails?.publicEmail || portfolio.personalInformation?.email;
  const location = portfolio.contactDetails?.location || portfolio.personalInformation?.location;
  const phone = portfolio.personalInformation?.phone;

  return (
    <div className={`flex flex-wrap gap-4 text-sm ${dark ? 'text-slate-300' : 'text-slate-600'}`}>
      {email && (
        <a href={`mailto:${email}`} className="inline-flex items-center gap-1.5 hover:underline">
          <Mail className="w-4 h-4" /> {email}
        </a>
      )}
      {location && (
        <span className="inline-flex items-center gap-1.5">
          <MapPin className="w-4 h-4" /> {location}
        </span>
      )}
      {phone && (
        <span className="inline-flex items-center gap-1.5">
          <Phone className="w-4 h-4" /> {phone}
        </span>
      )}
    </div>
  );
};

export const getOrderedSections = (portfolio) => {
  const defaultOrder = ['hero', 'about', 'skills', 'experience', 'projects', 'education', 'certifications', 'contact'];
  const order = portfolio.sectionSettings?.order?.length ? portfolio.sectionSettings.order : defaultOrder;
  const visibility = portfolio.sectionSettings?.visibility || {};
  return order.filter((sec) => visibility[sec] !== false);
};
