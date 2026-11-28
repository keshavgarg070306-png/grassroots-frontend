import React, { useState, useEffect, useRef } from 'react';
import { ShieldCheck, ArrowRight, RotateCw, X, AlertCircle } from 'lucide-react';
import api from '../api/axios';

export default function OtpModal({ email, userName, onVerified, onClose }) {
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [resendCooldown, setResendCooldown] = useState(30);
  const [resending, setResending] = useState(false);
  const inputRefs = useRef([]);

  // Cooldown countdown timer
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown(prev => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  // Focus first input on mount
  useEffect(() => {
    if (inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, []);

  const handleChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;

    const newDigits = [...digits];
    // Handle pasting multi-digit code
    if (value.length > 1) {
      const pasted = value.slice(0, 6).split('');
      pasted.forEach((char, i) => {
        if (i < 6) newDigits[i] = char;
      });
      setDigits(newDigits);
      const nextIndex = Math.min(pasted.length, 5);
      inputRefs.current[nextIndex]?.focus();
      if (pasted.length === 6) {
        submitOtp(newDigits.join(''));
      }
      return;
    }

    newDigits[index] = value;
    setDigits(newDigits);

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto submit on 6th digit
    if (newDigits.every(d => d !== '') && index === 5) {
      submitOtp(newDigits.join(''));
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const submitOtp = async (otpCode) => {
    const code = otpCode || digits.join('');
    if (code.length !== 6) {
      setError('Please enter all 6 digits of your verification code.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const { data } = await api.post('/api/auth/verify-otp', {
        email,
        otp: code
      });
      onVerified(data);
    } catch (err) {
      const msg = err.response?.data?.error || err.response?.data?.message || 'Verification failed. Invalid or expired code.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0 || resending) return;
    setResending(true);
    setError(null);
    try {
      await api.post('/api/auth/resend-otp', { email });
      setResendCooldown(45);
      setDigits(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    } catch (err) {
      const msg = err.response?.data?.error || err.response?.data?.message || 'Failed to resend code.';
      setError(msg);
    } finally {
      setResending(false);
    }
  };

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(5, 5, 8, 0.85)',
      backdropFilter: 'blur(8px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999,
      padding: '1rem'
    }}>
      <div style={{
        background: '#101016',
        border: '1px solid rgba(0, 255, 136, 0.3)',
        borderRadius: '16px',
        padding: '2.5rem',
        maxWidth: '440px',
        width: '100%',
        boxShadow: '0 24px 64px rgba(0, 0, 0, 0.8), 0 0 32px rgba(0, 255, 136, 0.1)',
        position: 'relative'
      }}>
        {onClose && (
          <button 
            onClick={onClose}
            style={{
              position: 'absolute',
              top: '1rem',
              right: '1rem',
              background: 'transparent',
              border: 'none',
              color: '#888',
              cursor: 'pointer',
              padding: '0.25rem'
            }}
          >
            <X size={20} />
          </button>
        )}

        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{
            width: '48px',
            height: '48px',
            background: 'rgba(0, 255, 136, 0.1)',
            border: '1px solid rgba(0, 255, 136, 0.3)',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1rem',
            color: 'var(--gr-green, #00ff88)'
          }}>
            <ShieldCheck size={24} />
          </div>
          <h3 style={{ color: '#fff', fontSize: '1.25rem', fontFamily: 'Rajdhani', fontWeight: 800, letterSpacing: '1px', margin: '0 0 0.5rem' }}>
            VERIFY EMAIL ADDRESS
          </h3>
          <p style={{ color: '#888', fontSize: '0.85rem', lineHeight: 1.5, margin: 0 }}>
            Enter the 6-digit code sent to <br />
            <strong style={{ color: '#fff' }}>{email}</strong>
          </p>
        </div>

        {error && (
          <div style={{
            background: 'rgba(239, 68, 68, 0.12)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            color: '#ef4444',
            padding: '0.75rem',
            borderRadius: '8px',
            marginBottom: '1.5rem',
            fontSize: '0.8rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {/* 6-Digit Inputs */}
        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', marginBottom: '2rem' }}>
          {digits.map((digit, index) => (
            <input
              key={index}
              ref={el => (inputRefs.current[index] = el)}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={e => handleChange(index, e.target.value)}
              onKeyDown={e => handleKeyDown(index, e)}
              style={{
                width: '46px',
                height: '56px',
                background: '#161620',
                border: digit ? '1px solid var(--gr-green, #00ff88)' : '1px solid #282836',
                borderRadius: '8px',
                color: '#fff',
                fontSize: '1.5rem',
                fontWeight: 700,
                textAlign: 'center',
                outline: 'none',
                transition: 'all 0.2s',
                boxShadow: digit ? '0 0 12px rgba(0, 255, 136, 0.2)' : 'none'
              }}
            />
          ))}
        </div>

        <button
          onClick={() => submitOtp()}
          disabled={loading || digits.some(d => !d)}
          style={{
            width: '100%',
            padding: '0.9rem',
            background: 'var(--gr-green, #00ff88)',
            border: 'none',
            borderRadius: '8px',
            color: '#000',
            fontWeight: 800,
            fontSize: '0.9rem',
            letterSpacing: '1px',
            textTransform: 'uppercase',
            cursor: digits.some(d => !d) || loading ? 'not-allowed' : 'pointer',
            opacity: digits.some(d => !d) || loading ? 0.6 : 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.5rem',
            marginBottom: '1.5rem'
          }}
        >
          {loading ? 'Verifying...' : 'Verify & Enter Radar'}
          {!loading && <ArrowRight size={16} />}
        </button>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
          <button
            onClick={handleResend}
            disabled={resendCooldown > 0 || resending}
            style={{
              background: 'transparent',
              border: 'none',
              color: resendCooldown > 0 ? '#555' : 'var(--gr-green, #00ff88)',
              fontSize: '0.8rem',
              cursor: resendCooldown > 0 ? 'default' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem'
            }}
          >
            <RotateCw size={12} className={resending ? 'spin' : ''} />
            {resendCooldown > 0 ? `Resend Code in ${resendCooldown}s` : 'Resend Verification Code'}
          </button>
        </div>
      </div>
    </div>
  );
}
