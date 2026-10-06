import { useState } from 'react';
import { X, Star, CheckCircle } from 'lucide-react';

interface Props {
  onClose: () => void;
}

export function FeedbackModal({ onClose }: Props) {
  const [rating, setRating] = useState<number>(0);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [review, setReview] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) {
      setError('Please select a star rating.');
      return;
    }
    
    setIsSubmitting(true);
    setError(null);

    try {
      // TODO: Replace with the user's actual Google Apps Script Web App URL
      const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyjhGpihZbR4gsqMZi6nT7Aw9-gQLVnHDvzDalOoDG0SpJA0ICyIpbfTGubmd9SoPqQRA/exec';
      
      const response = await fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        body: JSON.stringify({ rating, review }),
      });

      if (!response.ok) throw new Error('Network response was not ok');
      
      setIsSuccess(true);
      setTimeout(() => {
        onClose();
      }, 2500);
    } catch (err) {
      console.error("Feedback form error:", err);
      setError('Failed to send feedback. Please try again later.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
        <div className="bg-surface-panel border border-border-panel rounded-2xl shadow-xl w-full max-w-md p-8 flex flex-col items-center justify-center text-center">
          <CheckCircle className="text-emerald-500 mb-4" size={48} />
          <h2 className="text-xl font-bold text-content-main mb-2">Thank You!</h2>
          <p className="text-content-muted">Your feedback has been recorded.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-surface-panel border border-border-panel rounded-2xl shadow-xl w-full max-w-md overflow-hidden flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between p-4 border-b border-border-panel">
          <h2 className="text-lg font-semibold text-content-main flex items-center gap-2">
             <Star className="text-amber-500" size={20} fill="currentColor" />
             Leave a Review
          </h2>
          <button onClick={onClose} className="p-1 text-content-muted hover:text-content-main transition-colors rounded-lg">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-6">
          
          <div className="flex flex-col items-center gap-2">
            <p className="text-sm text-content-muted">How would you rate your experience?</p>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  className="focus:outline-none transition-transform hover:scale-110"
                >
                  <Star 
                    size={32} 
                    className={`transition-colors ${
                      star <= (hoverRating || rating) 
                        ? 'text-amber-700 dark:text-amber-400 fill-amber-400' 
                        : 'text-slate-300 dark:text-slate-700'
                    }`} 
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-content-main">
              Any thoughts or feature requests? (Optional)
            </label>
            <textarea
              value={review}
              onChange={(e) => setReview(e.target.value)}
              placeholder="What do you love? What could be better?"
              rows={4}
              className="w-full bg-surface-app border border-border-panel rounded-lg p-3 text-sm text-content-main focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 resize-none custom-scrollbar"
            />
          </div>

          {error && <p className="text-red-500 text-sm text-center">{error}</p>}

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
              {isSubmitting ? 'Sending...' : 'Submit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
