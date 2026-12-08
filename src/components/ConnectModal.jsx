import React, { useState, useEffect } from 'react';
import { UserPlus, X, Send, Check, AlertCircle } from 'lucide-react';
import { connectionService } from '../services/api';
import { Button } from './ui';

/**
 * Reusable modal allowing a Scout to send a connection request with an optional intro note.
 * Once the athlete accepts, direct messaging unlocks in Messages.
 */
export default function ConnectModal({ isOpen, target, onClose, onSuccess }) {
  const [notes, setNotes] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (isOpen && target) {
      setNotes(
        `Hi ${target.name || 'there'}, I came across your ${target.sport || 'athletic'} profile on Grassroots Radar and would like to connect.`
      );
      setError(null);
      setSent(false);
    }
  }, [isOpen, target]);

  if (!isOpen || !target) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!target.userId) {
      setError('This athlete profile does not have a messaging user ID linked yet.');
      return;
    }

    setSending(true);
    setError(null);
    try {
      const { data } = await connectionService.sendRequest(target.userId, notes.trim());
      setSent(true);
      if (onSuccess) onSuccess(data);
      setTimeout(() => {
        onClose();
      }, 900);
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.error || 'Could not send connection request.';
      setError(msg);
    } finally {
      setSending(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(5, 7, 11, 0.78)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
        zIndex: 1200,
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '460px',
          background: 'var(--color-paper-2, #12141a)',
          border: '1px solid var(--color-rule, #262a36)',
          borderRadius: 'var(--radius-base, 4px)',
          padding: '1.5rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.6)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3
            style={{
              margin: 0,
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              fontFamily: 'var(--font-heading, "Saira Condensed", sans-serif)',
              fontSize: '1.35rem',
              fontWeight: 800,
              textTransform: 'uppercase',
              color: 'var(--color-ink, #f0f2f5)',
            }}
          >
            <UserPlus size={18} color="var(--color-accent)" />
            <span>Connect with {target.name}</span>
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--color-ink-muted, #8b92a5)',
              cursor: 'pointer',
              padding: '4px',
            }}
          >
            <X size={18} />
          </button>
        </div>

        <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--color-ink-muted, #8b92a5)', lineHeight: 1.45 }}>
          Send a scout connection request. Once <strong>{target.name}</strong> accepts, direct chat unlocks in your Messages box.
        </p>

        {error && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.7rem 0.9rem',
              background: 'rgba(239, 68, 68, 0.12)',
              border: '1px solid rgba(239, 68, 68, 0.35)',
              borderRadius: 'var(--radius-base, 4px)',
              color: '#ef4444',
              fontSize: '0.82rem',
            }}
          >
            <AlertCircle size={15} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        {sent ? (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.6rem',
              padding: '0.9rem 1rem',
              background: 'rgba(34, 197, 94, 0.14)',
              border: '1px solid rgba(34, 197, 94, 0.35)',
              borderRadius: 'var(--radius-base, 4px)',
              color: '#22c55e',
              fontSize: '0.88rem',
              fontWeight: 600,
            }}
          >
            <Check size={18} />
            <span>Connection request sent to {target.name}!</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                  color: 'var(--color-ink-muted, #8b92a5)',
                  marginBottom: '0.4rem',
                }}
              >
                Introduction Note
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                maxLength={500}
                placeholder="Introduce yourself, your club/academy, and why you want to connect..."
                style={{
                  width: '100%',
                  background: 'var(--color-paper-1, #0a0b0e)',
                  border: '1px solid var(--color-rule, #262a36)',
                  borderRadius: 'var(--radius-base, 4px)',
                  color: 'var(--color-ink, #f0f2f5)',
                  padding: '0.7rem 0.85rem',
                  fontSize: '0.88rem',
                  fontFamily: 'inherit',
                  resize: 'vertical',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
              <Button type="button" variant="outline" size="sm" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm" disabled={sending}>
                <Send size={14} />
                <span>{sending ? 'Sending...' : 'Send Connection Request'}</span>
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
