import { useState } from 'react';
import { Star, Trash2, MessageSquare } from 'lucide-react';
import api from '../api/axios.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { formatShortDate } from '../utils/formatters.js';

export default function ReviewSection({ eventId, reviews = [], averageRating = 0, reviewCount = 0, onReviewsChange }) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (comment.trim().length < 3) {
      showToast('Please write at least 3 characters for your review', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await api.post(`/events/${eventId}/reviews`, {
        rating,
        comment: comment.trim(),
      });
      showToast(data.message, 'success');
      setComment('');
      onReviewsChange();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not submit review', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (reviewId) => {
    try {
      await api.delete(`/events/${eventId}/reviews/${reviewId}`);
      showToast('Review removed', 'info');
      onReviewsChange();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not delete review', 'error');
    }
  };

  return (
    <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-rose-600" />
            Audience Reviews &amp; Ratings
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Verified attendee impressions for this event
          </p>
        </div>

        <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 px-4 py-2 rounded-xl">
          <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
          <span className="text-lg font-extrabold text-slate-900">
            {reviewCount > 0 ? averageRating.toFixed(1) : 'New'}
          </span>
          <span className="text-xs text-slate-500">
            ({reviewCount} {reviewCount === 1 ? 'review' : 'reviews'})
          </span>
        </div>
      </div>

      {user ? (
        <form onSubmit={handleSubmit} className="bg-slate-50 rounded-xl border border-slate-200 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-semibold text-slate-700">
              Rate this experience
            </span>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="p-1 transition-transform hover:scale-110"
                  aria-label={`Rate ${star} stars`}
                >
                  <Star
                    className={`w-5 h-5 ${
                      star <= rating
                        ? 'text-amber-500 fill-amber-500'
                        : 'text-slate-300'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <textarea
            rows={2}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share your thoughts on the venue, acoustics, or lineup..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
          />

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-xs font-bold transition-colors"
            >
              {submitting ? 'Posting...' : 'Post / Update Review'}
            </button>
          </div>
        </form>
      ) : (
        <p className="text-sm text-slate-500 bg-slate-50 p-4 rounded-xl border border-slate-200">
          Sign in to leave a rating and review for this event.
        </p>
      )}

      <div className="space-y-3">
        {reviews.length === 0 ? (
          <p className="text-sm text-slate-500 text-center py-6">
            No reviews yet. Be the first to review!
          </p>
        ) : (
          reviews.map((rev) => {
            const isAuthor = user && rev.user?._id === user._id;
            return (
              <div
                key={rev._id}
                className="p-4 rounded-xl border border-slate-100 bg-slate-50/60 flex items-start justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5">
                    <span className="text-sm font-bold text-slate-900">
                      {rev.user?.name || 'StagePass User'}
                    </span>
                    <span className="inline-flex items-center gap-0.5 text-xs font-bold text-amber-600">
                      <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                      {rev.rating}.0
                    </span>
                    <span className="text-xs text-slate-400">
                      {formatShortDate(rev.createdAt)}
                    </span>
                  </div>
                  <p className="text-sm text-slate-700">{rev.comment}</p>
                </div>

                {isAuthor && (
                  <button
                    type="button"
                    onClick={() => handleDelete(rev._id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                    title="Delete my review"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
