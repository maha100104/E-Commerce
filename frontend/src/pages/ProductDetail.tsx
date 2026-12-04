import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { StoreLayout } from '../components/StoreLayout';

export const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, loading: authLoading, fetchWithAuth } = useAuth();
  const { addToCart, toggleWishlist, isInWishlist } = useStore();

  const [product, setProduct] = useState<any | null>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Edit review states
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editReviewId, setEditReviewId] = useState<number | null>(null);
  const [editRating, setEditRating] = useState(5);
  const [editComment, setEditComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (!user || !id) return;
    const fetchProductDetails = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetchWithAuth(`/products/${id}`);
        if (!res.ok) {
          if (res.status === 404) {
            throw new Error('Product not found');
          }
          throw new Error('Failed to load product details');
        }
        const data = await res.json();
        setProduct(data.product);
        setReviews(data.reviews || []);
      } catch (err: any) {
        console.error(err);
        setError(err.message || 'An error occurred');
      } finally {
        setLoading(false);
      }
    };
    fetchProductDetails();
  }, [user, id]);

  if (authLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[var(--bg-app)]">
        <div className="w-6 h-6 border-2 border-[var(--primary-glow)] border-t-[var(--primary)] rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const renderStars = (rating: number) => {
    const stars = [];
    const floor = Math.floor(rating);
    for (let i = 1; i <= 5; i++) {
      if (i <= floor) {
        stars.push(<span key={i} className="text-amber-400">★</span>);
      } else if (i - 0.5 <= rating) {
        stars.push(<span key={i} className="text-amber-400">⯪</span>);
      } else {
        stars.push(<span key={i} className="text-[var(--text-muted)]">★</span>);
      }
    }
    return stars;
  };

  const isWishlisted = product ? isInWishlist(product.id) : false;
  const originalPrice = product 
    ? (product.price / (1 - (product.discountPercentage || 0) / 100)).toFixed(2)
    : '0.00';
  
  // Calculate expiry information
  const expiryDate = product?.expiryDate ? new Date(product.expiryDate) : null;
  const today = new Date();
  const daysUntilExpiry = expiryDate ? Math.ceil((expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)) : null;
  const isExpiringSoon = daysUntilExpiry !== null && daysUntilExpiry > 0 && daysUntilExpiry <= 7;
  const isExpired = daysUntilExpiry !== null && daysUntilExpiry <= 0;

  return (
    <StoreLayout pageTitle="Product Details">
      <div className="mb-6">
        <button
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md border border-[var(--border-color)] bg-[var(--bg-card)] text-[var(--text-main)] hover:border-[var(--primary)] transition-all cursor-pointer"
          onClick={() => navigate('/dashboard')}
        >
          <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Catalog
        </button>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <div className="w-10 h-10 border-4 border-[var(--primary-glow)] border-t-[var(--primary)] rounded-full animate-spin" />
          <span className="text-xs text-[var(--text-muted)] font-medium">Loading product specifications...</span>
        </div>
      ) : error ? (
        <div className="flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/20 text-red-500 rounded-lg text-xs">
          <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <span>{error}</span>
        </div>
      ) : product ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-[var(--bg-card)] border border-[var(--border-color)] p-6 rounded-2xl shadow-lg">
            {/* Gallery Section */}
            <div className="relative flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 dark:from-slate-900 dark:to-slate-800 border border-[var(--border-color)] rounded-xl p-6 aspect-square max-h-[500px]">
              {/* Expiry Badge on Image */}
              {expiryDate && (
                <div className={`absolute top-4 right-4 z-10 ${isExpiringSoon && !isExpired ? 'bg-gradient-to-br from-orange-500 to-red-500 text-white animate-pulse' : isExpired ? 'bg-gray-800 text-white' : 'bg-white dark:bg-slate-800 text-gray-700 dark:text-gray-300 border border-[var(--border-color)]'} backdrop-blur-sm px-3 py-2 rounded-lg shadow-xl`}>
                  <div className="flex flex-col items-center text-center">
                    <svg className="w-5 h-5 mb-1" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd"/>
                    </svg>
                    <span className="text-[9px] font-semibold opacity-90">
                      {isExpired ? 'EXPIRED' : isExpiringSoon ? `Exp in ${daysUntilExpiry}d` : 'Expires'}
                    </span>
                    <span className="text-xs font-bold">
                      {expiryDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' })}
                    </span>
                  </div>
                </div>
              )}
              
              <img
                src={product.thumbnail}
                alt={product.title}
                className="object-contain w-full h-full max-h-[420px] hover:scale-105 transition-all duration-300"
              />
            </div>

            {/* Info Panel Section */}
            <div className="flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider flex-wrap">
                  <span className="bg-[var(--bg-hover)] border border-[var(--border-color)] px-2 py-1 rounded">{product.brand || 'Generic'}</span>
                  {product.discountPercentage > 0 && (
                    <span className="bg-gradient-to-r from-red-500 to-pink-500 text-white px-2.5 py-1 rounded flex items-center gap-1 shadow">
                      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.305 2.305 0 01-.567-.267C8.07 8.34 8 8.114 8 8c0-.114.07-.34.433-.582zM11 12.849v-1.698c.22.071.412.164.567.267.364.243.433.468.433.582 0 .114-.07.34-.433.582a2.305 2.305 0 01-.567.267z"/>
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a1 1 0 10-2 0v.092a4.535 4.535 0 00-1.676.662C6.602 6.234 6 7.009 6 8c0 .99.602 1.765 1.324 2.246.48.32 1.054.545 1.676.662v1.941c-.391-.127-.68-.317-.843-.504a1 1 0 10-1.51 1.31c.562.649 1.413 1.076 2.353 1.253V15a1 1 0 102 0v-.092a4.535 4.535 0 001.676-.662C13.398 13.766 14 12.991 14 12c0-.99-.602-1.765-1.324-2.246A4.535 4.535 0 0011 9.092V7.151c.391.127.68.317.843.504a1 1 0 101.511-1.31c-.563-.649-1.413-1.076-2.354-1.253V5z" clipRule="evenodd"/>
                      </svg>
                      {product.discountPercentage}% OFF
                    </span>
                  )}
                  {product.offer && (
                    <span className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-2.5 py-1 rounded text-[9px] font-bold shadow">
                      ⚡ {product.offer}
                    </span>
                  )}
                  {isExpiringSoon && !isExpired && (
                    <span className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-2.5 py-1 rounded text-[9px] font-bold animate-pulse shadow">
                      ⏰ Expires Soon
                    </span>
                  )}
                  {isExpired && (
                    <span className="bg-gray-700 text-white px-2.5 py-1 rounded text-[9px] font-bold">
                      ⚠️ EXPIRED
                    </span>
                  )}
                </div>
                <h1 className="text-2xl md:text-3xl font-extrabold text-[var(--text-heading)] leading-tight">{product.title}</h1>
              </div>

              <div className="flex items-center gap-3 text-xs bg-[var(--bg-hover)] border border-[var(--border-color)] p-3 rounded-lg">
                <div className="flex gap-0.5 text-amber-500 text-base">
                  {renderStars(product.rating || 0)}
                </div>
                <span className="font-bold text-[var(--text-heading)]">
                  {product.rating ? product.rating.toFixed(1) : '0.0'}
                </span>
                <span className="text-[var(--text-muted)]">/ 5.0</span>
                <span className="text-[var(--text-muted)]">|</span>
                <span className="text-[var(--text-main)] font-semibold">{reviews.length} Reviews</span>
                <button
                  onClick={() => toggleWishlist(product)}
                  className={`ml-auto w-9 h-9 flex items-center justify-center rounded-full border-2 cursor-pointer transition-all hover:scale-110 shadow-sm ${
                    isWishlisted 
                      ? 'bg-red-500 border-red-500 text-white' 
                      : 'bg-[var(--bg-card)] text-[var(--text-muted)] border-[var(--border-color)] hover:text-red-500 hover:border-red-500'
                  }`}
                  title={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                >
                  <svg width="16" height="16" fill={isWishlisted ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                </button>
              </div>

              <div className="flex items-baseline gap-3 py-3 px-4 border-y-2 border-[var(--border-color)] bg-gradient-to-r from-[var(--primary-glow)] to-transparent rounded-lg">
                <span className="text-4xl font-black text-[var(--text-heading)]">₹{product.price.toFixed(0)}</span>
                {product.discountPercentage > 0 && (
                  <>
                    <span className="text-lg text-[var(--text-muted)] line-through font-medium">₹{Math.round(Number(originalPrice))}</span>
                    <span className="bg-gradient-to-r from-red-500 to-pink-500 text-white font-black text-xs px-3 py-1 rounded-full uppercase tracking-wider shadow">
                      Save {product.discountPercentage}%
                    </span>
                  </>
                )}
              </div>

              <div className="space-y-2 bg-[var(--bg-hover)] border border-[var(--border-color)] p-4 rounded-lg">
                <h4 className="text-xs font-bold text-[var(--text-heading)] uppercase tracking-wider flex items-center gap-2">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd"/>
                  </svg>
                  Product Description
                </h4>
                <p className="text-sm text-[var(--text-main)] leading-relaxed">{product.description}</p>
              </div>

              <div className="flex items-center gap-3 text-sm font-bold bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border border-green-200 dark:border-green-800 p-3 rounded-lg">
                <svg className={`w-5 h-5 flex-shrink-0 ${product.stock > 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`} fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
                </svg>
                <span className="text-[var(--text-main)]">Availability:</span>
                {product.stock > 0 ? (
                  <span className="text-green-700 dark:text-green-400">✓ In Stock ({product.stock} units available)</span>
                ) : (
                  <span className="text-red-700 dark:text-red-400">✗ Out of Stock</span>
                )}
              </div>

              <div className="pt-4 border-t border-[var(--border-color)]">
                <button
                  className={`w-full flex items-center justify-center gap-2 font-black py-4 rounded-lg text-base transition-all shadow-lg ${
                    product.stock <= 0 || isExpired
                      ? 'bg-gray-300 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed'
                      : 'bg-gradient-to-r from-[var(--primary)] to-[var(--primary-light)] hover:from-[var(--primary-hover)] hover:to-[var(--primary)] text-white active:scale-[0.98] cursor-pointer hover:shadow-xl hover:shadow-[var(--primary)]/30'
                  }`}
                  onClick={() => product.stock > 0 && !isExpired && addToCart(product)}
                  disabled={product.stock <= 0 || isExpired}
                >
                  <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  {isExpired ? 'PRODUCT EXPIRED' : product.stock <= 0 ? 'OUT OF STOCK' : 'ADD TO CART'}
                </button>
              </div>
            </div>
          </div>

          {/* Reviews Section */}
          <div className="mt-12 space-y-6">
            <h3 className="text-lg font-bold text-[var(--text-heading)]">Customer Reviews ({reviews.length})</h3>
            {reviews.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">No reviews yet for this product.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {reviews.map((rev) => (
                  <div key={rev.id} className="bg-[var(--bg-card)] border border-[var(--border-color)] p-5 rounded-xl space-y-3">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-[var(--primary-glow)] text-[var(--primary)] font-bold text-xs flex items-center justify-center uppercase">
                          {rev.reviewerAvatar}
                        </div>
                        <div>
                          <div className="text-xs font-bold text-[var(--text-main)]">{rev.reviewerName}</div>
                          <div className="text-[10px] text-[var(--text-muted)] flex items-center gap-2 flex-wrap">
                            <span>{rev.date}</span>
                            {rev.userId === user.id && (
                              <>
                                <span className="text-white/20 select-none">|</span>
                                <button
                                  onClick={() => {
                                    setEditReviewId(rev.id);
                                    setEditRating(rev.rating);
                                    setEditComment(rev.comment);
                                    setSubmitError('');
                                    setIsEditModalOpen(true);
                                  }}
                                  className="text-teal-400 hover:text-teal-300 font-semibold underline cursor-pointer transition-all"
                                >
                                  Edit
                                </button>
                                <span className="text-white/20 select-none">|</span>
                                <button
                                  onClick={async () => {
                                    if (window.confirm("Are you sure you want to delete this review?")) {
                                      try {
                                        const res = await fetchWithAuth(`/reviews/${rev.id}`, { method: 'DELETE' });
                                        if (res.ok) {
                                          // Reload reviews
                                          const detailsRes = await fetchWithAuth(`/products/${id}`);
                                          if (detailsRes.ok) {
                                            const detailsData = await detailsRes.json();
                                            setReviews(detailsData.reviews || []);
                                          }
                                        }
                                      } catch (err) {
                                        console.error(err);
                                      }
                                    }
                                  }}
                                  className="text-red-400 hover:text-red-300 font-semibold underline cursor-pointer transition-all"
                                >
                                  Delete
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-0.5 text-amber-500 text-xs">
                        {renderStars(rev.rating)}
                      </div>
                    </div>
                    <p className="text-xs text-[var(--text-muted)] leading-relaxed italic">
                      “{rev.comment}”
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      ) : null}
      {/* Edit Review Modal */}
      {isEditModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200"
          onClick={() => setIsEditModalOpen(false)}
        >
          <div
            className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl p-6 max-w-md w-full space-y-5 shadow-xl animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-bold text-[var(--text-heading)]">Edit Review</h3>

            <div className="space-y-4">
              {/* Star Rating Selector */}
              <div>
                <label className="block text-[10px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">
                  Rating *
                </label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setEditRating(num)}
                      className={`text-2xl transition-all cursor-pointer focus:outline-none hover:scale-110 active:scale-95 ${
                        num <= editRating ? 'text-amber-400' : 'text-white/20'
                      }`}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>

              {/* Comment text area */}
              <div>
                <label className="block text-[10px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">
                  Comment / Review *
                </label>
                <textarea
                  className="w-full px-3.5 py-2.5 text-xs rounded-md border border-[var(--border-color)] bg-[var(--bg-app)] text-[var(--text-main)] outline-none focus:border-[var(--primary)] focus:ring-1 focus:ring-[var(--primary)] transition-all"
                  rows={4}
                  placeholder="Share your experience..."
                  value={editComment}
                  onChange={(e) => setEditComment(e.target.value)}
                />
              </div>
            </div>

            {submitError && <div className="text-red-500 text-[11px] font-semibold">{submitError}</div>}

            <div className="flex justify-end gap-3 pt-2">
              <button
                className="px-4 py-2 border border-[var(--border-color)] hover:bg-white/5 rounded-md text-xs font-semibold text-[var(--text-main)] cursor-pointer"
                onClick={() => setIsEditModalOpen(false)}
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  if (editRating < 1 || editRating > 5) {
                    setSubmitError('Please select a rating (1-5 stars).');
                    return;
                  }
                  if (!editComment.trim()) {
                    setSubmitError('Please write a comment.');
                    return;
                  }
                  setSubmittingReview(true);
                  setSubmitError('');
                  try {
                    const res = await fetchWithAuth(`/reviews/${editReviewId}`, {
                      method: 'PUT',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ rating: editRating, comment: editComment.trim() }),
                    });

                    if (res.ok) {
                      setIsEditModalOpen(false);
                      // Reload reviews
                      const detailsRes = await fetchWithAuth(`/products/${id}`);
                      if (detailsRes.ok) {
                        const detailsData = await detailsRes.json();
                        setReviews(detailsData.reviews || []);
                      }
                    } else {
                      const data = await res.json();
                      setSubmitError(data.message || 'Failed to update review.');
                    }
                  } catch (err) {
                    console.error(err);
                    setSubmitError('Network error.');
                  } finally {
                    setSubmittingReview(false);
                  }
                }}
                disabled={submittingReview}
                className="px-4 py-2 bg-[var(--primary)] text-slate-900 font-bold rounded-md text-xs hover:opacity-90 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition-all"
              >
                {submittingReview ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </StoreLayout>
  );
};
