import { useState } from 'react';
import { X, MessageSquare, CheckCircle } from 'lucide-react';

interface Props {
  onClose: () => void;
}

export function ContactModal({ onClose }: Props) {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !message) {
      setError('Please fill out all fields.');
      return;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    
    setIsSubmitting(true);
    setError(null);

    try {
      // TODO: Replace with the user's actual Google Apps Script Web App URL for contact
      const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycby2l6UyrM6HIXtBrKINHVijkxsMtzVfDgJj1yYxtAsAWLkIhxV2ARB2p_epRhsXH7dt/exec';
      
      const response = await fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        body: JSON.stringify({ email, message }),
      });

      if (!response.ok) throw new Error('Network response was not ok');
      
      setIsSuccess(true);
      setTimeout(() => {
        onClose();
      }, 2500);
    } catch (err) {
      console.error("Contact form error:", err);
      setError('Failed to send message. Please try again later.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-surface-app/80 backdrop-blur-sm">
        <div className="bg-surface-panel border border-border-panel rounded-2xl shadow-xl w-full max-w-md p-8 flex flex-col items-center justify-center text-center">
          <CheckCircle className="text-emerald-500 mb-4" size={48} />
          <h2 className="text-xl font-bold text-content-main mb-2">Message Sent!</h2>
          <p className="text-content-muted">We will get back to you as soon as possible.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-surface-app/80 backdrop-blur-sm">
      <div className="bg-surface-panel border border-border-panel rounded-2xl shadow-xl w-full max-w-md overflow-hidden flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between p-4 border-b border-border-panel bg-surface-panel/50">
          <h2 className="text-lg font-semibold text-content-main flex items-center gap-2">
             <MessageSquare className="text-indigo-700 dark:text-indigo-400" size={20} />
             Contact Support
          </h2>
          <button onClick={onClose} className="p-1 text-content-muted hover:text-content-main transition-colors rounded-lg hover:bg-surface-panel">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-5">
          
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-content-muted">
              Your Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full bg-surface-app border border-border-panel rounded-lg p-3 text-sm text-content-main focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 placeholder-slate-400 dark:placeholder-slate-600"
              required
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-content-muted">
              How can we help you?
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Describe your issue or ask a question..."
              rows={4}
              className="w-full bg-surface-app border border-border-panel rounded-lg p-3 text-sm text-content-main focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 placeholder-slate-400 dark:placeholder-slate-600 resize-none custom-scrollbar"
              required
            />
          </div>

          {error && <p className="text-red-400 text-sm text-center">{error}</p>}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-content-muted hover:text-content-main transition-colors"
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2 bg-btn-primary-bg hover:bg-btn-primary-hover text-btn-primary-text text-sm font-medium rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center min-w-[100px]"
            >
              {isSubmitting ? 'Sending...' : 'Send Message'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
