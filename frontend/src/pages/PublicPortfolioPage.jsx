import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FileDown, Flag, Sparkles, X } from 'lucide-react';
import api from '../services/api';
import TemplateRenderer from '../templates/TemplateRenderer';
import { useToast } from '../context/ToastContext';

export default function PublicPortfolioPage() {
  const { slug } = useParams();
  const { addToast } = useToast();
  const [portfolio, setPortfolio] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');

  useEffect(() => {
    setLoading(true);
    api
      .get(`/public/${slug}`)
      .then((res) => {
        const p = res.data.portfolio;
        setPortfolio(p);
        document.title = p.seoSettings?.metaTitle || `${p.personalInformation?.fullName || p.title} — Portify`;
        api.post(`/analytics/${p._id}/view`, { section: 'hero' }).catch(() => {});
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [slug]);

  const handleReport = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/public/${slug}/report`, { reason: reportReason });
      addToast('Report submitted. Thank you.', 'success');
      setReportOpen(false);
      setReportReason('');
    } catch {
      addToast('Could not submit report.', 'error');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-9 h-9 border-4 border-violet-200 border-t-violet-700 rounded-full animate-spin" />
      </div>
    );
  }

  if (notFound || !portfolio) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 px-4 text-center">
        <h1 className="text-3xl font-extrabold text-slate-900">Portfolio Not Available</h1>
        <p className="text-sm text-slate-600 mt-2 max-w-md">
          This portfolio either does not exist or has not been published yet.
        </p>
        <Link to="/" className="mt-6 px-5 py-2.5 rounded-xl gradient-bg text-white text-sm font-bold">
          Go to Portify Home
        </Link>
      </div>
    );
  }

  return (
    <div className="relative">
      <TemplateRenderer portfolio={portfolio} />

      {/* Subtle Floating Action Bar */}
      <div className="fixed bottom-4 left-4 z-40 flex items-center gap-2 bg-white/90 backdrop-blur-md border border-slate-200 shadow-lg rounded-full px-3.5 py-2 text-xs">
        <Link to="/" className="inline-flex items-center gap-1 font-bold text-violet-700 hover:underline">
          <Sparkles className="w-3.5 h-3.5" /> Built with Portify
        </Link>
        <span className="text-slate-300">|</span>
        <a
          href={`${import.meta.env.VITE_API_URL || '/api'}/public/${slug}/pdf`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-semibold text-slate-700 hover:text-violet-700"
        >
          <FileDown className="w-3.5 h-3.5" /> PDF
        </a>
        <button
          onClick={() => setReportOpen(true)}
          title="Report content"
          className="inline-flex items-center gap-1 text-slate-400 hover:text-rose-600 ml-1"
        >
          <Flag className="w-3.5 h-3.5" />
        </button>
      </div>

      {reportOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-slate-900">Report Portfolio</h3>
              <button onClick={() => setReportOpen(false)}>
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>
            <form onSubmit={handleReport} className="space-y-3">
              <textarea
                rows={3}
                required
                placeholder="Describe why this portfolio should be reviewed..."
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                className="w-full p-3 rounded-xl border border-slate-200 text-sm"
              />
              <button type="submit" className="w-full py-2.5 rounded-xl bg-rose-600 text-white text-sm font-bold">
                Submit Report
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
