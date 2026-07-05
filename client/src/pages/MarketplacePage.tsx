import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { 
  ShoppingBag, Tag, X, Upload, Plus, Trash2, 
  AlertCircle, Check, Loader2, Search, Sparkles 
} from 'lucide-react';


import { useAuth } from '../context/AuthContext';

interface Item {
  _id?: string;
  id?: string;
  title: string;
  description: string;
  price: number;
  category: 'Sports / Travel' | 'Furniture' | 'Books & Notes' | 'Electronics' | 'Other';
  condition: 'New' | 'Like New' | 'Excellent' | 'Good' | 'Fair';
  image?: string;
  seller: any;
  createdAt: string;
}

export const MarketplacePage: React.FC = () => {
  const { user, token } = useAuth();
  const navigate = useNavigate();

  // State Lists & Fetching
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters State
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState('');

  // Listing creation state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    category: 'Books & Notes',
    condition: 'Good'
  });
  const [selectedPhoto, setSelectedPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  // Global Toast Feedback State
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const categories = ['All', 'Books & Notes', 'Electronics', 'Furniture', 'Sports / Travel', 'Other'];
  const conditions = ['New', 'Like New', 'Excellent', 'Good', 'Fair'];

  // Show floating feedback toast
  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // Fetch marketplace listings
  const fetchItems = async () => {
    setLoading(true);
    setError(null);
    try {
      let query = supabase.from('items').select('*, seller:profiles!seller_id(id, name, email, avatar_url)').order('created_at', { ascending: false });
      
      if (activeCategory !== 'All') {
        query = query.eq('category', activeCategory);
      }
      
      if (searchTerm) {
        query = query.or(`title.ilike.%${searchTerm}%,description.ilike.%${searchTerm}%`);
      }

      const { data, error } = await query;
      if (error) throw error;
      
      const mappedData = (data || []).map(item => ({
        ...item,
        _id: item.id,
        createdAt: item.created_at,
        seller: {
           _id: item.seller?.id,
           id: item.seller?.id,
           name: item.seller?.name,
           email: item.seller?.email,
           avatarUrl: item.seller?.avatar_url
        }
      }));
      
      setItems(mappedData as any);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Could not connect to the server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, [activeCategory]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchItems();
  };

  // Image upload selector helper
  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedPhoto(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearPhoto = () => {
    setSelectedPhoto(null);
    setPhotoPreview(null);
  };

  // Create Listing Submit
  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      showToast('Please login to sell items.', 'error');
      return;
    }

    setSubmitting(true);
    setModalError(null);

    const { title, description, price, category, condition } = formData;
    if (!title.trim() || !description.trim() || !price || !category || !condition) {
      setModalError('All fields are required.');
      setSubmitting(false);
      return;
    }

    try {
      let imageUrl = '';
      if (selectedPhoto) {
        const fileExt = selectedPhoto.name.split('.').pop();
        const fileName = `${user?.id}-${Math.random()}.${fileExt}`;
        const filePath = `items/${user?.id}/${fileName}`;
        
        const { error: uploadError } = await supabase.storage
          .from('item-images')
          .upload(filePath, selectedPhoto);
          
        if (!uploadError) {
           const { data } = supabase.storage.from('item-images').getPublicUrl(filePath);
           imageUrl = data.publicUrl;
        }
      }

      const payload = {
        title,
        description,
        price: Number(price),
        category,
        condition,
        seller_id: user?.id,
        image: imageUrl
      };

      const { data, error } = await supabase
        .from('items')
        .insert(payload)
        .select('*, seller:profiles!seller_id(id, name, email, avatar_url)')
        .single();

      if (!error && data) {
        const mappedItem = {
           ...data,
           _id: data.id,
           createdAt: data.created_at,
           seller: {
              _id: data.seller?.id,
              id: data.seller?.id,
              name: data.seller?.name,
              email: data.seller?.email,
              avatarUrl: data.seller?.avatar_url
           }
        };
        setItems([mappedItem as any, ...items]);
        setShowCreateModal(false);
        setFormData({
          title: '',
          description: '',
          price: '',
          category: 'Books & Notes',
          condition: 'Good'
        });
        clearPhoto();
        showToast('Marketplace item listed successfully!');
      } else {
        setModalError(error?.message || 'Failed to list item.');
      }
    } catch (err: any) {
      console.error(err);
      setModalError(err.message || 'Server connection error.');
    } finally {
      setSubmitting(false);
    }
  };

  // Delete Listing
  const handleDeleteItem = async (e: React.MouseEvent, itemId: string) => {
    e.stopPropagation();
    if (!token) return;

    const confirmDelete = window.confirm('Are you sure you want to remove this listing?');
    if (!confirmDelete) return;

    try {
      const { error } = await supabase
        .from('items')
        .delete()
        .eq('id', itemId);
        
      if (!error) {
        setItems(items.filter(item => (item._id || item.id) !== itemId));
        showToast('Listed item deleted.');
      } else {
        showToast(error.message || 'Failed to delete listing', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Network error while deleting.', 'error');
    }
  };

  // Contact Seller redirect to live chat
  const handleContactSeller = (e: React.MouseEvent, sellerId: string) => {
    e.stopPropagation();
    if (!user) {
      showToast('Please log in to contact this seller.', 'error');
      navigate('/login', { state: { from: '/marketplace' } });
      return;
    }

    if (sellerId === user?.id || sellerId === user?.id?.toString()) {
      showToast('This is your own listing.', 'error');
      return;
    }

    // Redirect to direct messages with user ID query parameter
    navigate(`/chat?userId=${sellerId}`);
  };

  // Loading Skeletons
  const renderSkeletons = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
      {[1, 2, 3].map(n => (
        <div key={n} className="bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-sm space-y-4 pb-6">
          <div className="h-48 bg-slate-100 animate-pulse w-full" />
          <div className="px-6 space-y-2">
            <div className="h-3.5 bg-slate-100 w-1/4 rounded animate-pulse" />
            <div className="h-5 bg-slate-200 w-3/4 rounded animate-pulse" />
            <div className="h-4 bg-slate-100 w-full rounded animate-pulse" />
          </div>
          <div className="px-6 pt-4 border-t border-slate-50 flex justify-between items-center">
            <div className="h-6 bg-slate-200 w-20 rounded animate-pulse" />
            <div className="h-8 bg-slate-200 w-28 rounded animate-pulse" />
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Toast Notification */}
      {toast && (
        <div className={`fixed bottom-5 right-5 z-50 px-5 py-3 rounded-2xl shadow-xl flex items-center space-x-2 animate-bounce text-white text-sm font-bold ${
          toast.type === 'success' ? 'bg-emerald-600' : 'bg-rose-600'
        }`}>
          {toast.type === 'success' ? <Check className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-8 border-b border-slate-100 mb-8 gap-4 text-center md:text-left">
        <div>
          <div className="inline-flex items-center space-x-2 bg-primary-50 px-3 py-1 rounded-full text-xs font-bold text-primary-700 mb-2">
            <Sparkles className="h-3.5 w-3.5" />
            <span>StayMate Student Trade</span>
          </div>
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Student Marketplace</h2>
          <p className="text-slate-500 font-semibold text-sm mt-1">Buy and sell study materials, furniture, cycles, and gear with peers</p>
        </div>
        {user && user.role === 'student' && (
          <button 
            onClick={() => setShowCreateModal(true)}
            className="flex items-center justify-center space-x-1.5 px-5 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-bold transition shadow-lg shadow-primary-200 cursor-pointer shrink-0"
          >
            <Plus className="h-4.5 w-4.5" />
            <span>List Item for Sale</span>
          </button>
        )}
      </div>

      {/* Filters and Search Bar */}
      <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-sm mb-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Category Tabs */}
        <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 lg:pb-0 scrollbar-none">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4.5 py-2 text-xs font-extrabold rounded-lg transition shrink-0 cursor-pointer ${
                activeCategory === cat
                  ? 'bg-primary-600 text-white shadow-sm'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <form onSubmit={handleSearchSubmit} className="relative w-full lg:max-w-xs">
          <input
            type="text"
            placeholder="Search products for sale..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-3.5 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition"
          />
          <button type="submit" className="absolute right-3.5 top-3 hover:text-primary-600 text-slate-400">
            <Search className="h-4 w-4" />
          </button>
        </form>
      </div>

      {/* Marketplace Grid */}
      {loading ? (
        renderSkeletons()
      ) : error ? (
        <div className="p-8 bg-rose-50 border border-rose-100 rounded-3xl text-center space-y-3">
          <AlertCircle className="h-10 w-10 text-rose-500 mx-auto" />
          <h3 className="font-extrabold text-rose-900 text-lg">Server Error</h3>
          <p className="text-rose-700 text-sm font-semibold max-w-md mx-auto">{error}</p>
          <button 
            onClick={fetchItems}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition"
          >
            Retry API Fetch
          </button>
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white border border-slate-100 rounded-3xl p-16 text-center shadow-sm">
          <ShoppingBag className="h-10 w-10 text-slate-300 mx-auto mb-3" />
          <h3 className="font-bold text-slate-900 text-sm">No items found</h3>
          <p className="text-slate-500 text-xs mt-1">Be the first to list items in the {activeCategory} category!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {items.map((item) => {
            const isMyListing = user && (item.seller?._id === user?.id || item.seller?._id === user?.id?.toString());
            return (
              <div 
                key={item._id || item.id} 
                className="bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-md hover:shadow-lg transition flex flex-col justify-between group relative"
              >
                <div>
                  {/* Photo Wrapper */}
                  <div className="relative h-48 bg-slate-100 overflow-hidden">
                    <img 
                      src={item.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=600'} 
                      alt={item.title} 
                      className="w-full h-full object-cover group-hover:scale-103 transition duration-500" 
                    />
                    <div className="absolute top-4 left-4 bg-slate-950/80 backdrop-blur-md text-white text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-md">
                      {item.condition}
                    </div>

                    {isMyListing && (
                      <button
                        onClick={(e) => handleDeleteItem(e, item._id || item.id || '')}
                        className="absolute top-3 right-3 p-2 bg-white/95 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-full transition shadow-md cursor-pointer"
                        title="Delete Listing"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  
                  {/* Content details */}
                  <div className="p-6 space-y-2">
                    <span className="text-[10px] font-bold text-primary-600 uppercase tracking-widest block">{item.category}</span>
                    <h3 className="text-base font-extrabold text-slate-955 leading-snug line-clamp-1">{item.title}</h3>
                    <p className="text-xs text-slate-600 font-semibold leading-relaxed line-clamp-2">{item.description}</p>
                    
                    {/* Seller details */}
                    <div className="flex items-center space-x-2 pt-3 border-t border-slate-50 mt-4">
                      <img 
                        src={item.seller?.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=50&h=50&q=80'} 
                        alt="Seller Profile"
                        className="h-6.5 w-6.5 rounded-full object-cover ring-2 ring-primary-50"
                      />
                      <span className="text-[10px] font-bold text-slate-500 truncate">Listed by {item.seller?.name || 'StayMate Member'}</span>
                    </div>
                  </div>
                </div>

                {/* Footer Pricing & CTA */}
                <div className="px-6 pb-6 pt-4 border-t border-slate-50 flex items-center justify-between bg-slate-50/20">
                  <span className="text-xl font-extrabold text-slate-950 font-mono">₹{item.price.toLocaleString()}</span>
                  {!isMyListing && user?.role === 'student' && (
                    <button 
                      onClick={(e) => handleContactSeller(e, item.seller?._id)}
                      className="px-4.5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer shadow"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      <span>Contact Seller</span>
                    </button>
                  )}
                  {isMyListing && (
                    <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100 uppercase tracking-wider">
                      Active Listing
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Listing Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl w-full max-w-lg p-6 sm:p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            
            <button 
              onClick={() => setShowCreateModal(false)}
              className="absolute right-6 top-6 p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center space-x-2.5 mb-6">
              <div className="p-2.5 bg-primary-50 text-primary-600 rounded-xl">
                <Tag className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-xl font-extrabold text-slate-900">List Item for Sale</h3>
                <p className="text-slate-500 font-semibold text-xs mt-0.5">Sell books, study desks, cycles, or other items to peers</p>
              </div>
            </div>

            {modalError && (
              <div className="p-4 bg-rose-50 border border-rose-100 text-rose-700 text-xs font-semibold rounded-2xl mb-4 flex items-center space-x-2">
                <AlertCircle className="h-5 w-5 shrink-0 text-rose-500" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              {/* Title */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Product Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Decathlon Mountain Bike (Red), Study Table..."
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition"
                />
              </div>

              {/* Description */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Description
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Describe the product's condition, usage, specifications, and where students can pick it up near campus..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-semibold focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Price */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Price (₹)
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    placeholder="Enter price"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition"
                  />
                </div>

                {/* Condition */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Item Condition
                  </label>
                  <select
                    value={formData.condition}
                    onChange={(e) => setFormData({ ...formData, condition: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:bg-white focus:outline-none cursor-pointer"
                  >
                    {conditions.map(cond => (
                      <option key={cond} value={cond}>{cond}</option>
                    ))}
                  </select>
                </div>

                {/* Category */}
                <div className="space-y-2 col-span-2">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Product Category
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:bg-white focus:outline-none cursor-pointer"
                  >
                    {categories.filter(c => c !== 'All').map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Photo Upload Select */}
              <div className="space-y-2 pt-2">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Product Image
                </label>
                {photoPreview ? (
                  <div className="relative w-full h-40 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200">
                    <img src={photoPreview} alt="Upload Preview" className="w-full h-full object-contain" />
                    <button
                      type="button"
                      onClick={clearPhoto}
                      className="absolute top-2 right-2 p-1.5 bg-slate-900/80 text-white rounded-full hover:bg-slate-900 transition cursor-pointer"
                    >
                      <X className="h-4.5 w-4.5" />
                    </button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-200 hover:border-primary-400 hover:bg-primary-50/10 p-6 rounded-2xl transition cursor-pointer select-none">
                    <Upload className="h-8 w-8 text-primary-500 mb-2" />
                    <span className="text-xs font-bold text-slate-700">Attach Product Image</span>
                    <span className="text-[10px] font-semibold text-slate-400 mt-1">PNG, JPG, JPEG, WEBP up to 5MB</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoChange}
                      className="hidden"
                    />
                  </label>
                )}
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-slate-100 flex space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateModal(false);
                    clearPhoto();
                  }}
                  className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-bold transition shadow-md shadow-primary-100 cursor-pointer disabled:opacity-50 flex items-center justify-center space-x-1"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Creating...</span>
                    </>
                  ) : (
                    <span>Publish Listing</span>
                  )}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};
