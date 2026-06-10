import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { API_URL } from '../config';
import { 
  MessageSquare, Heart, Search, Image as ImageIcon, Send, 
  Trash2, Calendar, Tag, Sparkles, AlertCircle, Loader2, Plus, X 
} from 'lucide-react';

interface Comment {
  _id: string;
  author: string;
  authorName: string;
  authorAvatar?: string;
  content: string;
  createdAt: string;
}

interface Post {
  _id: string;
  title: string;
  content: string;
  category: 'Placements' | 'Accommodation' | 'Notes' | 'Internships' | 'General';
  image?: string;
  author: {
    _id: string;
    name: string;
    avatarUrl?: string;
    college?: string;
    role: string;
  };
  likes: string[];
  comments: Comment[];
  createdAt: string;
}

export const CommunityPage: React.FC = () => {
  const { user, token } = useAuth();
  
  // Feed States
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Filter States
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Create Post States
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newPostData, setNewPostData] = useState({
    title: '',
    content: '',
    category: 'General'
  });
  const [postImage, setPostImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [posting, setPosting] = useState(false);
  const [postError, setPostError] = useState<string | null>(null);
  
  // Inline Comment Inputs State
  const [commentInputs, setCommentInputs] = useState<{ [postId: string]: string }>({});
  const [expandedComments, setExpandedComments] = useState<{ [postId: string]: boolean }>({});

  const categories = ['All', 'Placements', 'Accommodation', 'Notes', 'Internships', 'General'];

  // Fetch Feed
  const fetchPosts = async () => {
    setLoading(true);
    setError(null);
    try {
      const queryParams = new URLSearchParams();
      if (activeCategory !== 'All') queryParams.append('category', activeCategory);
      if (searchTerm) queryParams.append('search', searchTerm);

      const res = await fetch(`${API_URL}/posts?${queryParams.toString()}`);
      const resData = await res.json();
      
      if (resData.success) {
        setPosts(resData.data);
      } else {
        setError(resData.message || 'Failed to fetch community posts.');
      }
    } catch (err) {
      console.error(err);
      setError('Could not connect to the server. Please verify the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [activeCategory]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchPosts();
  };

  // Image Select & Preview
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPostImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearImage = () => {
    setPostImage(null);
    setImagePreview(null);
  };

  // Create Post Submit
  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    
    setPosting(true);
    setPostError(null);

    const { title, content, category } = newPostData;
    if (!title.trim() || !content.trim()) {
      setPostError('Post title and content are required.');
      setPosting(false);
      return;
    }

    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('content', content);
      formData.append('category', category);
      if (postImage) {
        formData.append('image', postImage);
      }

      const res = await fetch(`${API_URL}/posts`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });
      const data = await res.json();

      if (data.success) {
        setPosts([data.data, ...posts]);
        setNewPostData({ title: '', content: '', category: 'General' });
        clearImage();
        setShowCreateForm(false);
      } else {
        setPostError(data.message || 'Failed to publish post.');
      }
    } catch (err) {
      setPostError('Server connection failed. Please try again.');
    } finally {
      setPosting(false);
    }
  };

  // Like Toggle
  const handleLikePost = async (postId: string) => {
    if (!token) return;
    try {
      const res = await fetch(`${API_URL}/posts/${postId}/like`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (data.success) {
        setPosts(posts.map(post => {
          if (post._id === postId) {
            return {
              ...post,
              likes: data.likes
            };
          }
          return post;
        }));
      }
    } catch (err) {
      console.error('Like toggle error:', err);
    }
  };

  // Comment Add
  const handleAddComment = async (postId: string) => {
    if (!token) return;
    const commentText = commentInputs[postId];
    if (!commentText || !commentText.trim()) return;

    try {
      const res = await fetch(`${API_URL}/posts/${postId}/comment`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ content: commentText })
      });
      const data = await res.json();
      if (data.success) {
        setPosts(posts.map(post => {
          if (post._id === postId) {
            return {
              ...post,
              comments: data.data
            };
          }
          return post;
        }));
        setCommentInputs({ ...commentInputs, [postId]: '' });
      }
    } catch (err) {
      console.error('Comment error:', err);
    }
  };

  // Delete Post
  const handleDeletePost = async (postId: string) => {
    if (!token) return;
    if (!window.confirm('Are you sure you want to delete this post?')) return;

    try {
      const res = await fetch(`${API_URL}/posts/${postId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (data.success) {
        setPosts(posts.filter(p => p._id !== postId));
      }
    } catch (err) {
      console.error('Delete post error:', err);
    }
  };

  const toggleComments = (postId: string) => {
    setExpandedComments({
      ...expandedComments,
      [postId]: !expandedComments[postId]
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        
        {/* Banner */}
        <div className="bg-gradient-to-r from-primary-600 to-indigo-600 rounded-3xl p-6 md:p-8 text-white shadow-xl shadow-primary-100 mb-8 relative overflow-hidden flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="absolute top-0 right-0 -mt-10 -mr-10 w-32 h-32 bg-white/10 rounded-full blur-xl"></div>
          <div className="relative z-10">
            <h1 className="text-2xl md:text-3xl font-black tracking-tight">Community Feed</h1>
            <p className="mt-1 text-primary-100 font-semibold text-xs md:text-sm">
              Connect with peers, share notes, find flatmates, check placement reviews
            </p>
          </div>
          {user && (
            <button
              onClick={() => setShowCreateForm(!showCreateForm)}
              className="px-5 py-3 bg-white text-primary-700 font-extrabold text-xs rounded-xl shadow hover:shadow-md transition cursor-pointer flex items-center space-x-1.5 z-10 shrink-0"
            >
              <Plus className="h-4 w-4" />
              <span>Share Something</span>
            </button>
          )}
        </div>

        {/* Post Creation Modal / Collapsible Form */}
        {showCreateForm && user && (
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-md shadow-slate-100/50 mb-8 animate-in slide-in-from-top-4 duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
              <h2 className="font-extrabold text-slate-800 flex items-center space-x-1.5">
                <Sparkles className="h-4.5 w-4.5 text-primary-500" />
                <span>Create Community Discussion</span>
              </h2>
              <button onClick={() => setShowCreateForm(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            {postError && (
              <div className="p-3.5 bg-rose-50 border border-rose-100 text-rose-700 text-xs font-semibold rounded-xl mb-4 flex items-center space-x-2">
                <AlertCircle className="h-4.5 w-4.5 shrink-0" />
                <span>{postError}</span>
              </div>
            )}

            <form onSubmit={handleCreatePost} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                
                {/* Title */}
                <div className="sm:col-span-2">
                  <input
                    type="text"
                    required
                    placeholder="Enter discussion title..."
                    value={newPostData.title}
                    onChange={(e) => setNewPostData({ ...newPostData, title: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition font-medium"
                  />
                </div>

                {/* Category Selection */}
                <div>
                  <select
                    value={newPostData.category}
                    onChange={(e) => setNewPostData({ ...newPostData, category: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:bg-white focus:outline-none cursor-pointer"
                  >
                    <option value="General">General</option>
                    <option value="Placements">Placements</option>
                    <option value="Accommodation">Accommodation</option>
                    <option value="Notes">Notes</option>
                    <option value="Internships">Internships</option>
                  </select>
                </div>

              </div>

              {/* Content body */}
              <textarea
                rows={4}
                required
                placeholder="What would you like to share? Write details..."
                value={newPostData.content}
                onChange={(e) => setNewPostData({ ...newPostData, content: e.target.value })}
                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition font-medium"
              />

              {/* Photo Upload Preview */}
              {imagePreview && (
                <div className="relative w-full max-h-60 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200">
                  <img src={imagePreview} alt="Upload Preview" className="w-full h-full object-contain max-h-60" />
                  <button
                    type="button"
                    onClick={clearImage}
                    className="absolute top-3 right-3 p-1.5 bg-slate-900/80 text-white rounded-full hover:bg-slate-900 transition cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <label className="flex items-center space-x-1.5 px-3 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 cursor-pointer transition select-none">
                  <ImageIcon className="h-4 w-4 text-primary-500" />
                  <span>Attach Photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>

                <button
                  type="submit"
                  disabled={posting}
                  className="px-6 py-2.5 bg-primary-600 hover:bg-primary-700 text-white font-bold text-xs rounded-xl shadow transition cursor-pointer flex items-center space-x-1 disabled:opacity-50"
                >
                  {posting ? (
                    <>
                      <Loader2 className="h-4.5 w-4.5 animate-spin" />
                      <span>Posting...</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      <span>Post Now</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Filters and Search Bar */}
        <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-sm mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Category Tabs */}
          <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition shrink-0 cursor-pointer ${
                  activeCategory === cat
                    ? 'bg-primary-600 text-white shadow-sm'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <form onSubmit={handleSearchSubmit} className="relative w-full md:max-w-xs">
            <input
              type="text"
              placeholder="Search feed discussions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-3 pr-9 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition font-medium"
            />
            <button type="submit" className="absolute right-3 top-2.5 hover:text-primary-600 text-slate-400">
              <Search className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>

        {/* Feed List */}
        {loading ? (
          <div className="space-y-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4 animate-pulse">
                <div className="flex items-center space-x-3">
                  <div className="h-10 w-10 rounded-full bg-slate-100" />
                  <div className="space-y-1.5 flex-grow">
                    <div className="h-4 bg-slate-200 rounded w-1/4" />
                    <div className="h-3 bg-slate-100 rounded w-1/3" />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="h-5 bg-slate-200 rounded w-3/4" />
                  <div className="h-3.5 bg-slate-100 rounded w-full" />
                  <div className="h-3.5 bg-slate-100 rounded w-5/6" />
                </div>
                <div className="flex space-x-4 pt-2 border-t border-slate-50">
                  <div className="h-5 bg-slate-200 rounded w-12" />
                  <div className="h-5 bg-slate-200 rounded w-16" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="p-8 bg-rose-50 border border-rose-100 rounded-3xl text-center space-y-3 shadow-sm">
            <AlertCircle className="h-10 w-10 text-rose-500 mx-auto" />
            <h3 className="font-extrabold text-rose-900 text-base">Server Connection Warning</h3>
            <p className="text-rose-700 text-xs font-semibold max-w-md mx-auto">{error}</p>
            <button onClick={fetchPosts} className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition">
              Reload Feed
            </button>
          </div>
        ) : posts.length === 0 ? (
          <div className="bg-white border border-slate-100 rounded-3xl p-16 text-center shadow-sm">
            <MessageSquare className="h-10 w-10 text-slate-300 mx-auto mb-3" />
            <h3 className="font-bold text-slate-900 text-sm">No discussions found</h3>
            <p className="text-slate-500 text-xs mt-1">Be the first to create a discussion in the {activeCategory} channel!</p>
          </div>
        ) : (
          <div className="space-y-6">
            {posts.map(post => {
              const hasLiked = user ? post.likes.includes(user.id) : false;
              const commentsOpen = expandedComments[post._id] || false;
              
              return (
                <div key={post._id} className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm hover:shadow-md transition group">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3">
                      <img
                        src={post.author.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&h=100&q=80'}
                        alt={post.author.name}
                        className="h-11 w-11 rounded-full object-cover ring-2 ring-primary-50 shrink-0"
                      />
                      <div>
                        <div className="flex items-center space-x-1.5">
                          <span className="font-bold text-slate-950 text-sm leading-none">{post.author.name}</span>
                          <span className={`px-1.5 py-0.5 rounded text-[9px] font-black uppercase ${
                            post.author.role === 'owner' 
                              ? 'bg-purple-50 text-purple-700 border border-purple-100' 
                              : 'bg-primary-50 text-primary-700 border border-primary-100'
                          }`}>
                            {post.author.role}
                          </span>
                        </div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase mt-0.5 truncate max-w-[200px] sm:max-w-xs">
                          {post.author.college || 'StayMate Member'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2.5">
                      <span className="text-[10px] bg-slate-100 font-bold text-slate-500 px-2 py-0.5 rounded-lg flex items-center space-x-1">
                        <Tag className="h-3 w-3" />
                        <span>{post.category}</span>
                      </span>
                      {user && post.author._id === user.id && (
                        <button
                          onClick={() => handleDeletePost(post._id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                          title="Delete Discussion"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="mt-4 space-y-3">
                    <h3 className="text-base font-extrabold text-slate-950 leading-tight">{post.title}</h3>
                    <p className="text-xs text-slate-700 font-medium leading-relaxed whitespace-pre-wrap">{post.content}</p>
                    
                    {post.image && (
                      <div className="rounded-2xl overflow-hidden max-h-96 bg-slate-50 border border-slate-100">
                        <img src={post.image} alt={post.title} className="w-full h-full object-cover max-h-96" />
                      </div>
                    )}
                  </div>

                  {/* Date and actions summary */}
                  <div className="flex items-center justify-between border-t border-slate-100 pt-4 mt-5 text-[11px] font-semibold text-slate-400">
                    <span className="flex items-center space-x-1 font-bold">
                      <Calendar className="h-3.5 w-3.5" />
                      <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                    </span>

                    <div className="flex items-center space-x-4">
                      {/* Like Action */}
                      <button
                        onClick={() => handleLikePost(post._id)}
                        disabled={!user}
                        className={`flex items-center space-x-1 py-1 px-2.5 rounded-lg transition ${
                          hasLiked 
                            ? 'text-rose-600 bg-rose-50 font-black' 
                            : 'hover:text-slate-700 hover:bg-slate-50'
                        } cursor-pointer`}
                      >
                        <Heart className={`h-4 w-4 ${hasLiked ? 'fill-rose-600' : ''}`} />
                        <span>{post.likes.length} Likes</span>
                      </button>

                      {/* Comments Toggle Action */}
                      <button
                        onClick={() => toggleComments(post._id)}
                        className={`flex items-center space-x-1 py-1 px-2.5 rounded-lg transition hover:bg-slate-50 hover:text-slate-700 cursor-pointer ${
                          commentsOpen ? 'bg-slate-50 text-slate-700' : ''
                        }`}
                      >
                        <MessageSquare className="h-4 w-4" />
                        <span>{post.comments.length} Comments</span>
                      </button>
                    </div>
                  </div>

                  {/* Comments Drawer / List */}
                  {commentsOpen && (
                    <div className="mt-4 border-t border-slate-100 pt-4 space-y-4 animate-in fade-in duration-200">
                      
                      {/* Comment Input */}
                      {user ? (
                        <div className="flex space-x-2">
                          <input
                            type="text"
                            placeholder="Add your thoughts or question..."
                            value={commentInputs[post._id] || ''}
                            onChange={(e) => setCommentInputs({ ...commentInputs, [post._id]: e.target.value })}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleAddComment(post._id);
                            }}
                            className="flex-1 px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition font-medium"
                          />
                          <button
                            onClick={() => handleAddComment(post._id)}
                            className="p-2 bg-primary-600 hover:bg-primary-700 text-white rounded-xl transition cursor-pointer"
                          >
                            <Send className="h-4.5 w-4.5" />
                          </button>
                        </div>
                      ) : (
                        <p className="text-xs text-slate-400 font-semibold text-center italic">
                          Please register or login to write a comment.
                        </p>
                      )}

                      {/* Comment list */}
                      {post.comments.length === 0 ? (
                        <p className="text-xs text-slate-400 text-center py-2 font-medium">No comments posted yet.</p>
                      ) : (
                        <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                          {post.comments.map(comment => (
                            <div key={comment._id} className="flex space-x-2.5 items-start p-2.5 bg-slate-50 rounded-2xl border border-slate-100/50">
                              <img
                                src={comment.authorAvatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=50&h=50&q=80'}
                                alt={comment.authorName}
                                className="h-7 w-7 rounded-full object-cover shrink-0"
                              />
                              <div className="flex-1 min-w-0">
                                <div className="flex justify-between items-baseline">
                                  <span className="font-bold text-slate-900 text-[11px] leading-tight">{comment.authorName}</span>
                                  <span className="text-[9px] text-slate-400">{new Date(comment.createdAt).toLocaleDateString()}</span>
                                </div>
                                <p className="text-xs text-slate-700 mt-1 leading-snug font-semibold">{comment.content}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                </div>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
};
