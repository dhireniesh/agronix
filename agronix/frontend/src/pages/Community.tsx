import { useState, useEffect } from 'react';
import axios from 'axios';
import io from 'socket.io-client';
import Layout from '../components/Layout';
import { MessageCircle, Heart, Share2, Send, Users, Trash2, RefreshCw, AlertTriangle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';
import { API_BASE } from '../config';

const socket = io(`${API_BASE}`);

const Community = () => {
    const { t } = useTranslation();
    const { user } = useAuth();
    const [posts, setPosts] = useState<any[]>([]);
    const [newPost, setNewPost] = useState('');
    const [category, setCategory] = useState('General');
    const [loading, setLoading] = useState(false);
    const [initialLoading, setInitialLoading] = useState(true);
    const [fetchError, setFetchError] = useState('');
    const [room, setRoom] = useState('General');

    // Comment State
    const [activeCommentId, setActiveCommentId] = useState<string | null>(null);
    const [commentText, setCommentText] = useState('');
    const [commentLoading, setCommentLoading] = useState(false);

    const fetchPosts = async () => {
        setFetchError('');
        try {
            const token = JSON.parse(localStorage.getItem('userInfo') || '{}').token;
            const { data } = await axios.get(`${API_BASE}/api/community/posts?category=${category}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setPosts(data);
        } catch (error: any) {
            console.error(error);
            setFetchError(error.response?.data?.message || 'Could not load community posts. Check your connection and try again.');
        } finally {
            setInitialLoading(false);
        }
    };

    useEffect(() => {
        fetchPosts();
        socket.emit('join_room', room);
        socket.on('receive_message', (data) => {
            // Check if post already exists to prevent dupes from identical socket/api calls
            setPosts(prev => {
                const exists = prev.find(p => p._id === data._id);
                if (exists) return prev;
                return [data, ...prev];
            });
        });
        return () => {
            socket.off('receive_message');
        };
    }, [room, category]);

    const handleCreatePost = async (e: any) => {
        e.preventDefault();
        if (!newPost.trim()) return;
        setLoading(true);

        try {
            const token = JSON.parse(localStorage.getItem('userInfo') || '{}').token;
            const { data } = await axios.post(`${API_BASE}/api/community/posts`, {
                content: newPost,
                category
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            // Socket emit for real-time (optional based on backend implementation)
            socket.emit('send_message', data);

            setPosts(prev => [data, ...prev]);
            setNewPost('');
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleLike = async (postId: string) => {
        try {
            const token = JSON.parse(localStorage.getItem('userInfo') || '{}').token;

            // Optimistic Update
            setPosts(prev => prev.map(post => {
                if (post._id === postId) {
                    const isLiked = post.likes.includes(user?._id);
                    return {
                        ...post,
                        likes: isLiked
                            ? post.likes.filter((id: string) => id !== user?._id)
                            : [...post.likes, user?._id]
                    };
                }
                return post;
            }));

            await axios.put(`${API_BASE}/api/community/posts/${postId}/like`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
        } catch (error) {
            console.error("Like failed", error);
            fetchPosts(); // Revert on error
        }
    };

    const handleComment = async (postId: string) => {
        if (!commentText.trim()) return;
        setCommentLoading(true);
        try {
            const token = JSON.parse(localStorage.getItem('userInfo') || '{}').token;
            const { data } = await axios.post(`${API_BASE}/api/community/posts/${postId}/comment`, {
                text: commentText
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            // Update post in list with new comment data
            setPosts(prev => prev.map(p => p._id === postId ? data : p));
            setCommentText('');
            setActiveCommentId(null);
        } catch (error) {
            console.error("Comment failed", error);
        } finally {
            setCommentLoading(false);
        }
    };

    const handleShare = (post: any) => {
        const text = `Check out this post on Agronix:\n\n"${post.content}"\n- by ${post.user.name}`;
        if (navigator.clipboard) {
            navigator.clipboard.writeText(text);
            alert("Post copied to clipboard!");
        } else {
            alert("Sharing not supported on this browser");
        }
    };

    const handleDelete = async (postId: string) => {
        if (!window.confirm('Delete this post? This cannot be undone.')) return;
        const previousPosts = posts;
        setPosts(prev => prev.filter(p => p._id !== postId)); // optimistic
        try {
            const token = JSON.parse(localStorage.getItem('userInfo') || '{}').token;
            await axios.delete(`${API_BASE}/api/community/posts/${postId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
        } catch (error) {
            console.error('Delete failed', error);
            setPosts(previousPosts); // revert on failure
            alert('Could not delete the post. Please try again.');
        }
    };

    return (
        <Layout>
            <div className="max-w-3xl mx-auto">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
                        <Users className="text-green-600" />
                        {t('community')}
                    </h1>
                    <div className="flex items-center gap-3">
                        <div className="bg-white border rounded-lg p-1 flex">
                            {['General', 'Market', 'Pests'].map(c => (
                                <button
                                    key={c}
                                    onClick={() => { setCategory(c); setRoom(c); }}
                                    className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${category === c ? 'bg-green-100 text-green-700' : 'text-gray-500 hover:text-gray-700'}`}
                                >
                                    {c}
                                </button>
                            ))}
                        </div>
                        <button
                            onClick={fetchPosts}
                            title="Refresh"
                            className="p-2 bg-white border rounded-lg text-gray-500 hover:text-green-600 hover:border-green-300 transition-colors"
                        >
                            <RefreshCw size={18} />
                        </button>
                    </div>
                </div>

                {fetchError && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6 flex items-center justify-between gap-3">
                        <span className="flex items-center gap-2"><AlertTriangle size={18} /> {fetchError}</span>
                        <button onClick={fetchPosts} className="text-sm underline hover:text-red-900 whitespace-nowrap">Try Again</button>
                    </div>
                )}

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-8 relative z-20">
                    <form onSubmit={handleCreatePost}>
                        <div className="relative z-30">
                            <textarea
                                className="w-full p-4 border rounded-xl focus:ring-2 focus:ring-green-500 outline-none resize-none bg-white transition-all text-gray-800 placeholder-gray-400"
                                rows={3}
                                placeholder={`Message #${category}...`}
                                value={newPost}
                                onChange={e => setNewPost(e.target.value)}
                                disabled={false} // Explicitly enabled
                                style={{ pointerEvents: 'auto', opacity: 1 }}
                            />
                        </div>
                        <div className="flex justify-end items-center mt-4">
                            <button
                                type="submit"
                                disabled={loading || !newPost.trim()}
                                className="bg-green-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-green-700 disabled:opacity-50 flex items-center gap-2 transition-all shadow-md shadow-green-200"
                            >
                                <Send size={18} />Post
                            </button>
                        </div>
                    </form>
                </div>

                <div className="space-y-6">
                    {initialLoading && (
                        <div className="text-center py-16 text-gray-400">
                            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-green-600 mx-auto mb-3"></div>
                            Loading posts...
                        </div>
                    )}
                    {!initialLoading && posts.map((post: any) => {
                        const isLiked = post.likes?.includes(user?._id);
                        const isOwnPost = post.user?._id === user?._id;
                        return (
                            <div key={post._id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 transition-all hover:shadow-md">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-gradient-to-br from-green-100 to-green-200 rounded-full flex items-center justify-center text-green-700 font-bold border border-green-200">
                                            {post.user?.name?.[0] || 'U'}
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-gray-900">{post.user?.name || 'Unknown User'}</h3>
                                            <p className="text-xs text-gray-500">{new Date(post.createdAt || Date.now()).toLocaleDateString()} • <span className="text-green-600 font-medium">{post.category}</span></p>
                                        </div>
                                    </div>
                                    {isOwnPost && (
                                        <button
                                            onClick={() => handleDelete(post._id)}
                                            title="Delete post"
                                            className="text-gray-400 hover:text-red-500 transition-colors p-1"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    )}
                                </div>

                                <p className="text-gray-800 mb-4 whitespace-pre-wrap leading-relaxed">{post.content}</p>

                                <div className="flex items-center gap-6 pt-4 border-t border-gray-50 text-gray-500">
                                    <button
                                        onClick={() => handleLike(post._id)}
                                        className={`flex items-center gap-2 transition-colors group ${isLiked ? 'text-red-500' : 'hover:text-red-500'}`}
                                    >
                                        <Heart size={20} className={`transition-transform ${isLiked ? 'fill-current scale-110' : 'group-hover:scale-110'}`} />
                                        <span>{post.likes?.length || 0}</span>
                                    </button>
                                    <button
                                        onClick={() => {
                                            setActiveCommentId(activeCommentId === post._id ? null : post._id);
                                            setCommentText('');
                                        }}
                                        className={`flex items-center gap-2 transition-colors ${activeCommentId === post._id ? 'text-blue-500' : 'hover:text-blue-500'}`}
                                    >
                                        <MessageCircle size={20} />
                                        <span>{post.comments?.length || 0}</span>
                                    </button>
                                    <button
                                        onClick={() => handleShare(post)}
                                        className="flex items-center gap-2 hover:text-green-500 transition-colors"
                                    >
                                        <Share2 size={20} />
                                    </button>
                                </div>

                                {/* Comments Section */}
                                {activeCommentId === post._id && (
                                    <div className="mt-4 pt-4 border-t border-gray-100 animate-in slide-in-from-top-2">
                                        <div className="space-y-3 mb-4 max-h-60 overflow-y-auto custom-scrollbar">
                                            {post.comments?.map((comment: any, idx: number) => (
                                                <div key={idx} className="bg-gray-50 p-3 rounded-lg text-sm">
                                                    <div className="flex justify-between items-center mb-1">
                                                        <span className="font-bold text-gray-700">{comment.user?.name || 'User'}</span>
                                                        <span className="text-xs text-gray-400">{new Date(comment.createdAt).toLocaleDateString()}</span>
                                                    </div>
                                                    <p className="text-gray-600">{comment.text}</p>
                                                </div>
                                            ))}
                                            {(!post.comments || post.comments.length === 0) && (
                                                <p className="text-sm text-gray-400 text-center italic">No comments yet.</p>
                                            )}
                                        </div>
                                        <div className="flex gap-2">
                                            <input
                                                type="text"
                                                value={commentText}
                                                onChange={(e) => setCommentText(e.target.value)}
                                                placeholder="Write a comment..."
                                                className="flex-1 p-2 border rounded-lg focus:outline-none focus:border-green-500 text-sm"
                                                onKeyDown={(e) => e.key === 'Enter' && handleComment(post._id)}
                                            />
                                            <button
                                                onClick={() => handleComment(post._id)}
                                                disabled={commentLoading || !commentText.trim()}
                                                className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                                            >
                                                <Send size={16} />
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                    {!initialLoading && posts.length === 0 && !fetchError && (
                        <div className="text-center py-10 text-gray-400">
                            <MessageCircle size={48} className="mx-auto mb-2 opacity-20" />
                            <p>No messages yet in #{category}. Be the first!</p>
                        </div>
                    )}
                </div>
            </div>
        </Layout>
    );
};

export default Community;
