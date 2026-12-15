import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Eye, X } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import api from '../services/api';
import TemplateRenderer from '../templates/TemplateRenderer';
import { SAMPLE_PORTFOLIO } from './LandingPage';
import { useAuth } from '../context/AuthContext';

export default function TemplatesPage() {
  const { user } = useAuth();
  const [templates, setTemplates] = useState([]);
  const [category, setCategory] = useState('All');
  const [previewTpl, setPreviewTpl] = useState(null);

  useEffect(() => {
    api
      .get('/templates')
      .then((res) => setTemplates(res.data.templates || []))
      .catch(() => {});
  }, []);

  const categories = ['All', ...new Set(templates.map((t) => t.category))];
  const filtered = category === 'All' ? templates : templates.filter((t) => t.category === category);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">Portfolio Template Library</h1>
          <p className="text-slate-600 mt-2">
            Every template is responsive, customizable, and automatically populated with your profile data.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-2 mb-10">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                category === cat
                  ? 'gradient-bg text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filtered.map((tpl) => (
            <div key={tpl._id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs flex flex-col">
              <div
                className="h-36 p-5 flex flex-col justify-between text-white"
                style={{ background: `linear-gradient(135deg, ${tpl.accentPreview || '#5b21b6'}, #0f172a)` }}
              >
                <div className="flex justify-between items-center">
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-white/20">{tpl.category}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/20">
                    {tpl.isPremium ? 'PRO' : 'FREE'}
                  </span>
                </div>
                <h3 className="font-bold text-lg">{tpl.name}</h3>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <p className="text-xs text-slate-600 leading-relaxed">{tpl.description}</p>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPreviewTpl(tpl)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 hover:bg-slate-50"
                  >
                    <Eye className="w-3.5 h-3.5" /> Preview
                  </button>
                  <Link
                    to={user ? `/create?template=${tpl._id}` : `/register?template=${tpl._id}`}
                    className="flex-1 text-center px-3 py-2 text-xs font-semibold rounded-xl text-white gradient-bg"
                  >
                    Use This
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
      <Footer />

      {previewTpl && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-6xl h-[88vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900">{previewTpl.name}</h3>
                <p className="text-xs text-slate-500">{previewTpl.category}</p>
              </div>
              <div className="flex items-center gap-3">
                <Link
                  to={user ? `/create?template=${previewTpl._id}` : `/register?template=${previewTpl._id}`}
                  className="px-4 py-2 text-xs font-bold text-white gradient-bg rounded-xl"
                >
                  Use This Template
                </Link>
                <button onClick={() => setPreviewTpl(null)} className="p-2 rounded-xl hover:bg-slate-100">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto">
              <TemplateRenderer portfolio={SAMPLE_PORTFOLIO} templateKey={previewTpl.componentKey} isPreview />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
