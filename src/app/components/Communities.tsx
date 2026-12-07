import React, { useMemo, useState } from 'react';
import { Flag, Heart, Lock, MessageCircle, Send, ShieldCheck, Users } from 'lucide-react';

interface CommunitiesProps {
  session: any;
  userProfile: any;
}

interface Comment {
  id: number;
  author: string;
  text: string;
  createdAt: string;
}

interface Post {
  id: number;
  group: 'general' | 'professional';
  author: string;
  text: string;
  createdAt: string;
  likes: number;
  comments: Comment[];
}

const STARTER_POSTS: Post[] = [
  {
    id: 1,
    group: 'general',
    author: 'RecenterHub Moderator',
    text: 'Welcome to the Nigeria community. Share what has helped you this week, ask for encouragement, and remember that personal experiences are not medical advice.',
    createdAt: new Date().toISOString(),
    likes: 4,
    comments: [],
  },
];

function loadPosts(): Post[] {
  try {
    const saved = JSON.parse(localStorage.getItem('recenterhub_community_posts') || 'null');
    return Array.isArray(saved) ? saved : STARTER_POSTS;
  } catch {
    return STARTER_POSTS;
  }
}

export function Communities({ session, userProfile }: CommunitiesProps) {
  const isProfessional = userProfile?.user?.userType === 'professional';
  const displayName = userProfile?.user?.name || session?.user?.email?.split('@')[0] || 'Community member';
  const [group, setGroup] = useState<'general' | 'professional'>('general');
  const [posts, setPosts] = useState<Post[]>(loadPosts);
  const [newPost, setNewPost] = useState('');
  const [commentDrafts, setCommentDrafts] = useState<Record<number, string>>({});

  const visiblePosts = useMemo(() => posts.filter((post) => post.group === group), [posts, group]);

  const savePosts = (next: Post[]) => {
    setPosts(next);
    localStorage.setItem('recenterhub_community_posts', JSON.stringify(next));
  };

  const chooseGroup = (nextGroup: 'general' | 'professional') => {
    if (nextGroup === 'professional' && !isProfessional) return;
    setGroup(nextGroup);
  };

  const publishPost = () => {
    if (!newPost.trim()) return;
    savePosts([
      {
        id: Date.now(),
        group,
        author: displayName,
        text: newPost.trim(),
        createdAt: new Date().toISOString(),
        likes: 0,
        comments: [],
      },
      ...posts,
    ]);
    setNewPost('');
  };

  const addComment = (postId: number) => {
    const text = commentDrafts[postId]?.trim();
    if (!text) return;
    savePosts(posts.map((post) => post.id === postId ? {
      ...post,
      comments: [...post.comments, { id: Date.now(), author: displayName, text, createdAt: new Date().toISOString() }],
    } : post));
    setCommentDrafts({ ...commentDrafts, [postId]: '' });
  };

  const reportPost = (post: Post) => {
    const reports = JSON.parse(localStorage.getItem('recenterhub_community_reports') || '[]');
    reports.push({ id: Date.now(), postId: post.id, content: post.text, reportedAt: new Date().toISOString(), status: 'pending' });
    localStorage.setItem('recenterhub_community_reports', JSON.stringify(reports));
    alert('Thank you. This post has been sent to the moderation queue.');
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl text-gray-900 mb-2">Nigeria Community</h1>
        <p className="text-gray-600">Join moderated peer-support conversations with people across Nigeria.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <button onClick={() => chooseGroup('general')} className={`p-5 rounded-xl border-2 text-left transition-colors ${group === 'general' ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200 bg-white'}`}>
          <div className="flex items-start gap-3">
            <Users className="w-6 h-6 text-indigo-600 mt-1" />
            <div><h2 className="font-semibold text-gray-900">Peer Support</h2><p className="text-sm text-gray-600 mt-1">Encouragement, shared experiences, and healthy coping ideas.</p></div>
          </div>
        </button>
        <button onClick={() => chooseGroup('professional')} disabled={!isProfessional} className={`p-5 rounded-xl border-2 text-left transition-colors disabled:opacity-50 ${group === 'professional' ? 'border-purple-500 bg-purple-50' : 'border-gray-200 bg-white'}`}>
          <div className="flex items-start gap-3">
            <Lock className="w-6 h-6 text-purple-600 mt-1" />
            <div><h2 className="font-semibold text-gray-900">Professional Network</h2><p className="text-sm text-gray-600 mt-1">A private discussion group for verified Nigerian providers.</p></div>
          </div>
        </button>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6 flex gap-3">
        <ShieldCheck className="w-5 h-5 text-blue-700 flex-shrink-0 mt-0.5" />
        <p className="text-sm text-blue-900">Be respectful, protect privacy, avoid medical advice, and report harmful or misleading content. Posts are reviewed by moderators.</p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5 mb-6">
        <label htmlFor="community-post" className="block font-semibold text-gray-900 mb-2">Start a conversation</label>
        <textarea id="community-post" value={newPost} onChange={(event) => setNewPost(event.target.value)} rows={3} maxLength={1000} placeholder="Share a reflection, question, or supportive thought..." className="w-full px-4 py-3 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-indigo-500 outline-none" />
        <div className="mt-3 flex justify-between items-center gap-3">
          <span className="text-xs text-gray-500">{newPost.length}/1000</span>
          <button onClick={publishPost} disabled={!newPost.trim()} className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"><Send className="w-4 h-4" />Post</button>
        </div>
      </div>

      <div className="space-y-4">
        {visiblePosts.length === 0 && <div className="bg-white rounded-xl border border-gray-200 p-10 text-center text-gray-600">No posts yet. Start the first conversation.</div>}
        {visiblePosts.map((post) => (
          <article key={post.id} className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3 mb-3">
              <div><p className="font-semibold text-gray-900">{post.author}</p><p className="text-xs text-gray-500">{new Date(post.createdAt).toLocaleString('en-NG')}</p></div>
              <button onClick={() => reportPost(post)} className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg" aria-label="Report post"><Flag className="w-4 h-4" /></button>
            </div>
            <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{post.text}</p>
            <div className="flex items-center gap-4 mt-4 pt-3 border-t border-gray-100">
              <button onClick={() => savePosts(posts.map((item) => item.id === post.id ? { ...item, likes: item.likes + 1 } : item))} className="inline-flex items-center gap-1.5 text-sm text-gray-600 hover:text-rose-600"><Heart className="w-4 h-4" />{post.likes}</button>
              <span className="inline-flex items-center gap-1.5 text-sm text-gray-600"><MessageCircle className="w-4 h-4" />{post.comments.length}</span>
            </div>
            {post.comments.length > 0 && <div className="mt-4 space-y-2">{post.comments.map((comment) => <div key={comment.id} className="bg-gray-50 rounded-lg p-3"><p className="text-xs font-semibold text-gray-700">{comment.author}</p><p className="text-sm text-gray-700 mt-1">{comment.text}</p></div>)}</div>}
            <div className="flex flex-col sm:flex-row gap-2 mt-4">
              <input value={commentDrafts[post.id] || ''} onChange={(event) => setCommentDrafts({ ...commentDrafts, [post.id]: event.target.value })} onKeyDown={(event) => event.key === 'Enter' && addComment(post.id)} placeholder="Write a supportive comment..." aria-label="Comment" className="flex-1 px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
              <button onClick={() => addComment(post.id)} disabled={!commentDrafts[post.id]?.trim()} className="px-4 py-2.5 bg-gray-900 text-white rounded-lg hover:bg-gray-800 disabled:opacity-50">Comment</button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
