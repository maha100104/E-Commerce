import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { useNavigate, Navigate } from 'react-router-dom';
import { StoreLayout } from '../components/StoreLayout';
import { FaFilter } from 'react-icons/fa';

export const DashboardPage: React.FC = () => {
  const { user, loading, fetchWithAuth } = useAuth();
  const { addToCart, toggleWishlist, isInWishlist, wishlist, cart } = useStore();
  const navigate = useNavigate();
  const [products, setProducts] = useState<any[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [productError, setProductError] = useState<string | null>(null);
  const [searchInputValue, setSearchInputValue] = useState('');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [priceRange, setPriceRange] = useState(100000);
  const [tempCategory, setTempCategory] = useState('all');
  const [tempPriceRange, setTempPriceRange] = useState(100000);
  const [searchQuery, setSearchQuery] = useState('');

  // Debounce search input and reset pagination when search input changes
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(searchInputValue);
      setPage(1);
      setPageCursors(['']);
    }, 1000);
    return () => clearTimeout(timer);
  }, [searchInputValue]);

  const [selectedCategory, setSelectedCategory] = useState('all');

  // Pagination states
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [pageCursors, setPageCursors] = useState<string[]>(['']);
  const limit = 10;

  // Fetch products from backend when category, page, search query, or priceRange changes
  useEffect(() => {
    if (!user) return;
    const fetchProducts = async () => {
      setLoadingProducts(true);
      setProductError(null);
      try {
        const cursor = page === 1 ? '' : (pageCursors[page - 1] || '');
        let url = `/products?limit=${limit}`;

        if (selectedCategory !== 'all') {
          url += `&category=${selectedCategory}`;
        }

        if (cursor && cursor.trim() !== '') {
          url += `&cursor=${cursor}`;
        }

        if (searchQuery.trim() !== '') {
          url += `&search=${encodeURIComponent(searchQuery.trim())}`;
        }

        // Add price limits
        url += `&minPrice=100&maxPrice=${priceRange}`;

        const res = await fetchWithAuth(url);
        if (!res.ok) throw new Error('Failed to load products');
        const data = await res.json();
        setProducts(data.products || []);
        setTotalCount(data.totalCount || 0);
        setTotalPages(data.totalPages || 1);
        if (data.pageCursors) {
          setPageCursors(data.pageCursors);
        }
      } catch (err: any) {
        console.error(err);
        setProductError(err.message || 'Failed to fetch products');
      } finally {
        setLoadingProducts(false);
      }
    };
    fetchProducts();
  }, [user, selectedCategory, page, searchQuery, priceRange]);

  // Protect the route
  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[var(--bg-app)]">
        <div className="w-6 h-6 border-2 border-[var(--primary-glow)] border-t-[var(--primary)] rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const categories = ['all', 'beauty', 'fragrances'];

  const filteredProducts = products;

  return (
    <StoreLayout pageTitle="E-Commerce" activeTab="dashboard">
      <div className="p-6 text-[var(--text-main)] space-y-6">
        {/* Store Hero Banner */}
        <div className="relative overflow-hidden bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 rounded-2xl shadow-2xl">
          {/* Decorative circles */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-black/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/3" />
          
          <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center p-6 md:p-8 gap-6">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                <div className="bg-white/20 backdrop-blur-sm p-2.5 rounded-xl shadow-lg border border-white/30">
                  <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                  </svg>
                </div>
                <div>
                  <h1 className="text-2xl md:text-3xl font-black text-white drop-shadow-lg">Welcome back, {user.name}! 👋</h1>
                  <p className="text-sm text-white/90 mt-0.5">Your personal shopping paradise</p>
                </div>
              </div>
              <p className="text-sm text-white/85 max-w-2xl leading-relaxed">
                Discover premium products with exclusive deals. Add items to your wishlist and cart for a seamless shopping experience.
              </p>
            </div>
            
            <div className="flex items-center gap-3">
              {/* Wishlist Card */}
              <div className="group relative bg-white/15 backdrop-blur-md border-2 border-white/30 px-5 py-4 rounded-xl shadow-xl hover:bg-white/25 hover:scale-105 transition-all duration-300 cursor-pointer">
                <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent rounded-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative flex flex-col items-center">
                  <svg className="w-6 h-6 text-white mb-2 drop-shadow" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd"/>
                  </svg>
                  <div className="text-3xl font-black text-white drop-shadow-lg">{wishlist.length}</div>
                  <span className="text-[9px] uppercase tracking-widest text-white/90 font-bold mt-1">Wishlist</span>
                </div>
              </div>
              
              {/* Cart Card */}
              <div className="group relative bg-white/15 backdrop-blur-md border-2 border-white/30 px-5 py-4 rounded-xl shadow-xl hover:bg-white/25 hover:scale-105 transition-all duration-300 cursor-pointer">
                <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent rounded-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative flex flex-col items-center">
                  <svg className="w-6 h-6 text-white mb-2 drop-shadow" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"/>
                  </svg>
                  <div className="text-3xl font-black text-white drop-shadow-lg">{cart.reduce((sum, item) => sum + item.quantity, 0)}</div>
                  <span className="text-[9px] uppercase tracking-widest text-white/90 font-bold mt-1">Cart Items</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Catalog Controls */}
        <div className="flex flex-col gap-4">
          <div className="flex gap-3 items-center">
            <div className="relative max-w-xs w-full">
              <svg
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                className="w-full pl-10 pr-4 py-2 text-xs rounded-md border border-[var(--border-color)] bg-[var(--bg-card)] text-[var(--text-main)] outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary-glow)] transition-all"
                placeholder="Search products..."
                value={searchInputValue}
                onChange={(e) => setSearchInputValue(e.target.value)}
              />
            </div>
            <div className="relative">
              <button
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-md border text-xs font-semibold cursor-pointer transition-all h-[38px] ${isFilterOpen
                  ? 'bg-[var(--primary)] text-slate-900 border-[var(--primary)]'
                  : 'bg-[var(--bg-card)] text-[var(--text-main)] border-[var(--border-color)] hover:border-[var(--primary)]'
                  }`}
                onClick={() => setIsFilterOpen(!isFilterOpen)}
              >
                <FaFilter size={12} />
                <span>Filter</span>
              </button>

              {/* Popover Filter Panel */}
              {isFilterOpen && (
                <div className="absolute right-0 top-full mt-2 w-[calc(100vw-2rem)] sm:w-80 bg-[var(--bg-card)] border border-[var(--border-color)] rounded-lg p-5 flex flex-col gap-4 shadow-lg z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  {/* Popover Header & Close Button */}
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-[var(--text-heading)] text-sm">Filter Catalog</span>
                    <button
                      onClick={() => setIsFilterOpen(false)}
                      className="text-[var(--text-muted)] hover:text-[var(--text-main)] text-xl cursor-pointer"
                    >
                      &times;
                    </button>
                  </div>

                  {/* Category List */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">Category Filter</h4>
                    <div className="flex gap-2 flex-wrap">
                      {categories.map((cat) => (
                        <button
                          key={cat}
                          className={`px-3 py-1 rounded-full text-[10px] font-semibold border capitalize cursor-pointer transition-all ${tempCategory === cat
                            ? 'bg-[var(--primary)] text-slate-900 border-[var(--primary)]'
                            : 'bg-[var(--bg-app)] text-[var(--text-main)] border-[var(--border-color)] hover:border-[var(--primary)]'
                            }`}
                          onClick={() => setTempCategory(cat)}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Price Slider */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <h4 className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">Price Range</h4>
                      <span className="text-xs font-bold text-[var(--primary)]">₹100 - ₹{tempPriceRange}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-[10px] text-[var(--text-muted)]">₹100</span>
                      <input
                        type="range"
                        min="100"
                        max="100000"
                        step="50"
                        value={tempPriceRange}
                        onChange={(e) => setTempPriceRange(Number(e.target.value))}
                        className="flex-1 accent-[var(--primary)] cursor-pointer h-1.5 rounded-lg bg-[var(--border-color)] outline-none"
                      />
                      <span className="text-[10px] text-[var(--text-muted)]">₹1L+</span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2 justify-end mt-2">
                    <button
                      onClick={() => {
                        setTempCategory('all');
                        setTempPriceRange(100000);
                        setSelectedCategory('all');
                        setPriceRange(100000);
                        setPage(1);
                        setPageCursors(['']);
                        setIsFilterOpen(false);
                      }}
                      className="px-4 py-2 border border-[var(--border-color)] hover:bg-white/5 rounded-md text-[10px] font-semibold text-[var(--text-main)] cursor-pointer transition-all"
                    >
                      Reset
                    </button>
                    <button
                      onClick={() => {
                        setSelectedCategory(tempCategory);
                        setPriceRange(tempPriceRange);
                        setPage(1);
                        setPageCursors(['']);
                        setIsFilterOpen(false);
                      }}
                      className="px-4 py-2 bg-[var(--primary)] text-slate-900 hover:opacity-90 active:scale-95 rounded-md text-[10px] font-semibold cursor-pointer transition-all"
                    >
                      Apply
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Products Display */}
        {loadingProducts ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {Array.from({ length: 10 }).map((_, index) => (
              <div key={index} className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl overflow-hidden animate-pulse flex flex-col h-full">
                <div className="aspect-square bg-white/5" />
                <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="h-3 bg-white/10 rounded w-1/3" />
                    <div className="h-4 bg-white/15 rounded w-3/4" />
                    <div className="h-3 bg-white/10 rounded w-1/2" />
                  </div>
                  <div className="h-8 bg-white/10 rounded w-full mt-2" />
                </div>
              </div>
            ))}
          </div>
        ) : productError ? (
          <div className="flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/20 text-red-500 rounded-lg text-xs">
            <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <span>{productError}</span>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center text-[var(--text-muted)] space-y-3">
            <svg className="w-12 h-12 text-[var(--text-muted)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h3 className="font-semibold text-base text-[var(--text-heading)]">No Products Found</h3>
            <p className="text-xs">Try adjusting your search query or filters.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
              {filteredProducts.map((product) => {
                const discountAmt = product.discountPercentage || 0;
                const originalPrice = (product.price / (1 - discountAmt / 100)).toFixed(2);
                const isWishlisted = isInWishlist(product.id);
                
                // Calculate days until expiry
                const expiryDate = product.expiryDate ? new Date(product.expiryDate) : null;
                const today = new Date();
                const daysUntilExpiry = expiryDate ? Math.ceil((expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)) : null;
                const isExpiringSoon = daysUntilExpiry !== null && daysUntilExpiry > 0 && daysUntilExpiry <= 7;
                const isExpired = daysUntilExpiry !== null && daysUntilExpiry <= 0;

                return (
                  <div
                    key={product.id}
                    className="group relative bg-[var(--bg-card)] border border-[var(--border-color)] hover:border-[var(--primary)] rounded-xl overflow-hidden flex flex-col h-full transition-all duration-200 cursor-pointer shadow-sm hover:shadow-xl hover:shadow-[var(--primary)]/20"
                    onClick={() => navigate(`/dashboard/${product.id}`)}
                  >
                    {/* Top Badges Container */}
                    <div className="absolute top-2 left-2 z-10 flex flex-col gap-1.5">
                      {/* Discount Badge */}
                      {discountAmt > 0 && (
                        <div className="bg-gradient-to-r from-red-500 to-pink-500 text-white text-[10px] font-black px-2.5 py-1 rounded shadow-lg flex items-center gap-1">
                          <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.305 2.305 0 01-.567-.267C8.07 8.34 8 8.114 8 8c0-.114.07-.34.433-.582zM11 12.849v-1.698c.22.071.412.164.567.267.364.243.433.468.433.582 0 .114-.07.34-.433.582a2.305 2.305 0 01-.567.267z"/>
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a1 1 0 10-2 0v.092a4.535 4.535 0 00-1.676.662C6.602 6.234 6 7.009 6 8c0 .99.602 1.765 1.324 2.246.48.32 1.054.545 1.676.662v1.941c-.391-.127-.68-.317-.843-.504a1 1 0 10-1.51 1.31c.562.649 1.413 1.076 2.353 1.253V15a1 1 0 102 0v-.092a4.535 4.535 0 001.676-.662C13.398 13.766 14 12.991 14 12c0-.99-.602-1.765-1.324-2.246A4.535 4.535 0 0011 9.092V7.151c.391.127.68.317.843.504a1 1 0 101.511-1.31c-.563-.649-1.413-1.076-2.354-1.253V5z" clipRule="evenodd"/>
                          </svg>
                          {Math.round(discountAmt)}% OFF
                        </div>
                      )}
                      
                      {/* Expiry Badge */}
                      {isExpiringSoon && !isExpired && (
                        <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white text-[9px] font-bold px-2 py-0.5 rounded shadow-md flex items-center gap-1 animate-pulse">
                          <svg className="w-2.5 h-2.5" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd"/>
                          </svg>
                          Expires in {daysUntilExpiry}d
                        </div>
                      )}
                      
                      {isExpired && (
                        <div className="bg-gray-800 text-white text-[9px] font-bold px-2 py-0.5 rounded shadow-md opacity-90">
                          EXPIRED
                        </div>
                      )}
                    </div>

                    {/* Wishlist Heart */}
                    <button
                      className={`absolute top-2 right-2 z-10 w-9 h-9 flex items-center justify-center rounded-full backdrop-blur-sm transition-all cursor-pointer hover:scale-110 shadow-md ${
                        isWishlisted
                          ? 'bg-red-500/90 text-white'
                          : 'bg-white/80 dark:bg-slate-800/80 text-gray-400 hover:text-red-500 border border-[var(--border-color)]'
                      }`}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleWishlist(product);
                      }}
                      title={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                    >
                      <svg width="16" height="16" fill={isWishlisted ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                      </svg>
                    </button>

                    {/* Product Image */}
                    <div className="relative aspect-square bg-gradient-to-br from-gray-50 to-gray-100 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center p-4 overflow-hidden border-b border-[var(--border-color)]">
                      <img
                        src={product.thumbnail}
                        alt={product.title}
                        className="object-contain w-full h-full max-h-44 group-hover:scale-110 transition-transform duration-300"
                        loading="lazy"
                      />
                      
                      {/* Expiry Date Corner Badge - Always at bottom right */}
                      {expiryDate && (
                        <div className={`absolute bottom-2 right-2 ${
                          isExpired 
                            ? 'bg-gray-800 text-white opacity-80' 
                            : isExpiringSoon 
                            ? 'bg-gradient-to-br from-orange-500 to-red-500 text-white animate-pulse shadow-lg' 
                            : 'bg-white dark:bg-slate-800 text-gray-700 dark:text-gray-300 border-2 border-[var(--border-color)] shadow-md'
                        } backdrop-blur-sm px-2.5 py-1.5 rounded-lg transition-all`}>
                          <div className="flex flex-col items-center leading-tight">
                            <span className="text-[7px] font-bold opacity-80 uppercase tracking-wider">
                              {isExpired ? 'Expired' : 'Exp'}
                            </span>
                            <span className="text-[11px] font-black">
                              {expiryDate.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Product Info */}
                    <div className="p-3 flex-1 flex flex-col gap-1.5 bg-[var(--bg-card)]">
                      {/* Brand */}
                      <span className="text-[10px] font-semibold text-[var(--text-muted)] uppercase tracking-wider truncate">
                        {product.brand || 'Generic'}
                      </span>

                      {/* Product Title */}
                      <h4 className="font-semibold text-sm text-[var(--text-heading)] line-clamp-2 leading-tight min-h-[2.5rem]" title={product.title}>
                        {product.title}
                      </h4>

                      {/* Offer Badge */}
                      {product.offer && (
                        <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 text-[10px] font-bold px-2 py-1 rounded flex items-center gap-1">
                          <svg className="w-3 h-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M5 2a1 1 0 011 1v1h1a1 1 0 010 2H6v1a1 1 0 01-2 0V6H3a1 1 0 010-2h1V3a1 1 0 011-1zm0 10a1 1 0 011 1v1h1a1 1 0 110 2H6v1a1 1 0 11-2 0v-1H3a1 1 0 110-2h1v-1a1 1 0 011-1zM12 2a1 1 0 01.967.744L14.146 7.2 17.5 9.134a1 1 0 010 1.732l-3.354 1.935-1.18 4.455a1 1 0 01-1.933 0L9.854 12.8 6.5 10.866a1 1 0 010-1.732l3.354-1.935 1.18-4.455A1 1 0 0112 2z" clipRule="evenodd"/>
                          </svg>
                          <span className="truncate">{product.offer}</span>
                        </div>
                      )}

                      {/* Rating */}
                      <div className="flex items-center gap-1.5 text-xs">
                        <div className="flex items-center bg-green-600 text-white px-1.5 py-0.5 rounded gap-0.5">
                          <span className="font-bold">{product.rating}</span>
                          <svg className="w-2.5 h-2.5 fill-current" viewBox="0 0 20 20">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                        </div>
                        <span className="text-[var(--text-muted)]">({Math.floor((product.id * 17) % 150) + 12})</span>
                      </div>

                      {/* Price */}
                      <div className="flex items-baseline gap-2 mt-1">
                        <span className="text-xl font-bold text-[var(--primary)]">₹{product.price.toFixed(0)}</span>
                        {discountAmt > 0 && (
                          <span className="text-xs text-[var(--text-muted)] line-through">₹{Math.round(Number(originalPrice))}</span>
                        )}
                      </div>

                      {/* Stock Status */}
                      <span className={`text-[10px] font-semibold ${
                        product.stock === 0 ? 'text-red-600 dark:text-red-400' : 
                        product.stock < 10 ? 'text-orange-600 dark:text-orange-400' : 
                        'text-green-600 dark:text-green-400'
                      }`}>
                        {product.stock === 0 ? '⚠️ Out of stock' : product.stock < 10 ? `🔥 Only ${product.stock} left` : '✓ In stock'}
                      </span>
                    </div>

                    {/* Add to Cart Button */}
                    <div className="p-2.5 bg-[var(--bg-hover)] border-t border-[var(--border-color)]">
                      <button
                        className={`w-full flex items-center justify-center gap-2 font-bold py-2.5 rounded-md text-xs transition-all ${
                          product.stock === 0 || isExpired
                            ? 'bg-gray-300 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed'
                            : 'bg-gradient-to-r from-[var(--primary)] to-[var(--primary-light)] hover:from-[var(--primary-hover)] hover:to-[var(--primary)] text-white shadow-md hover:shadow-lg hover:shadow-[var(--primary)]/30 active:scale-95 cursor-pointer'
                        }`}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (product.stock > 0 && !isExpired) addToCart(product);
                        }}
                        disabled={product.stock === 0 || isExpired}
                      >
                        <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                        {product.stock === 0 ? 'Out of Stock' : isExpired ? 'Expired' : 'ADD TO CART'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {totalPages > 1 && (() => {
              const groupIndex = Math.floor((page - 1) / 3);
              const startPage = groupIndex * 3 + 1;
              const endPage = Math.min(totalPages, startPage + 2);
              const visiblePages = [];
              for (let i = startPage; i <= endPage; i++) {
                visiblePages.push(i);
              }
              return (
                <div className="flex justify-center items-center gap-1.5 mt-8">
                  <button
                    className="px-3 py-1.5 bg-[var(--bg-card)] border border-[var(--border-color)] text-xs rounded-md font-medium text-[var(--text-main)] hover:border-[var(--primary)] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition-all"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                  >
                    Prev
                  </button>
                  {visiblePages.map((pageNum) => (
                    <button
                      key={pageNum}
                      className={`px-3.5 py-1.5 text-xs rounded-md font-semibold border transition-all cursor-pointer ${page === pageNum
                        ? 'bg-[var(--primary)] text-slate-900 border-[var(--primary)]'
                        : 'bg-[var(--bg-card)] text-[var(--text-main)] border-[var(--border-color)] hover:border-[var(--primary)]'
                        }`}
                      onClick={() => setPage(pageNum)}
                    >
                      {pageNum}
                    </button>
                  ))}
                  <button
                    className="px-3 py-1.5 bg-[var(--bg-card)] border border-[var(--border-color)] text-xs rounded-md font-medium text-[var(--text-main)] hover:border-[var(--primary)] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition-all"
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                  >
                    Next
                  </button>
                </div>
              );
            })()}
          </>
        )}
      </div>
    </StoreLayout>
  );
};

