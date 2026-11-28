import React, { useState, useEffect } from 'react';
import { MessageSquare, Send, Trash2, X, RefreshCw } from 'lucide-react';
import { reelService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Button, Badge } from './ui';
import './ReelComments.css';

export default function ReelComments({ postId, initialCount = 0, onCountChange, onClose }) {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const fetchComments = async () => {
    if (!postId) return;
    try {
      setLoading(true);
      setError(null);
      const { data } = await reelService.getComments(postId, 0, 50);
      const items = Array.isArray(data) ? data : (data?.content || []);
      setComments(items);
      if (onCountChange) onCountChange(items.length);
    } catch (err) {
      console.warn("Failed to load comments:", err);
      setError("Unable to load comments.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComments();
  }, [postId]);

  const handleAddComment = async (e) => {
    e.preventDefault();
    const content = newComment.trim();
    if (!content || submitting) return;

    setSubmitting(true);
    try {
      const { data } = await reelService.addComment(postId, content);
      setComments(prev => [...prev, data]);
      setNewComment('');
      if (onCountChange) onCountChange(comments.length + 1);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to post comment.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await reelService.deleteComment(commentId);
      setComments(prev => prev.filter(c => c.id !== commentId));
      if (onCountChange) onCountChange(Math.max(0, comments.length - 1));
    } catch (err) {
      alert('Failed to delete comment.');
    }
  };

  return (
    <div className="reel-comments-panel">
      <div className="comments-header">
        <div className="comments-title-wrap">
          <MessageSquare size={16} />
          <span className="comments-title">Comments</span>
          <span className="comments-count font-mono">({comments.length})</span>
        </div>
        {onClose && (
          <button type="button" className="comments-close-btn" onClick={onClose}>
            <X size={16} />
          </button>
        )}
      </div>

      <div className="comments-list">
        {loading ? (
          <div className="comments-status">
            <RefreshCw size={20} className="spin text-accent" />
            <span>Loading discussion…</span>
          </div>
        ) : comments.length === 0 ? (
          <div className="comments-status empty">
            <span>No comments yet. Start the sporting discussion!</span>
          </div>
        ) : (
          comments.map(c => {
            const isMine = c.isMyComment || c.userId === user?.id;
            return (
              <div key={c.id} className="comment-item">
                <div className="comment-avatar">
                  {c.userPhotoUrl ? (
                    <img src={c.userPhotoUrl} alt="" className="avatar-img" />
                  ) : (
                    <span>{c.userName ? c.userName.charAt(0).toUpperCase() : 'U'}</span>
                  )}
                </div>
                <div className="comment-body">
                  <div className="comment-meta-row">
                    <span className="comment-author">{c.userName || 'Sports Fan'}</span>
                    {c.userRole && (
                      <Badge variant={c.userRole === 'SCOUT' ? 'accent' : 'secondary'} size="sm">
                        {c.userRole}
                      </Badge>
                    )}
                    {c.createdAt && (
                      <span className="comment-time font-mono">
                        {new Date(c.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                      </span>
                    )}
                  </div>
                  <p className="comment-text">{c.content}</p>
                </div>
                {isMine && (
                  <button
                    type="button"
                    className="comment-delete-btn"
                    title="Delete your comment"
                    onClick={() => handleDeleteComment(c.id)}
                  >
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>

      <form onSubmit={handleAddComment} className="comment-input-bar">
        <input 
          type="text"
          className="comment-input-field"
          placeholder="Add a constructive sporting comment or feedback..."
          value={newComment}
          onChange={e => setNewComment(e.target.value)}
          maxLength={500}
        />
        <Button 
          type="submit" 
          variant="primary" 
          size="sm"
          disabled={!newComment.trim() || submitting}
        >
          <Send size={13} />
          <span>Post</span>
        </Button>
      </form>
    </div>
  );
}
