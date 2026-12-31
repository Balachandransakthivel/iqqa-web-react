import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, Lock, Mail, Phone, User, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface AuthFormProps {
  initialTab?: 'login' | 'register';
  onSuccess?: () => void;
  onClose?: () => void;
  standalone?: boolean;
}

export const AuthFormCard: React.FC<AuthFormProps> = ({
  initialTab = 'login',
  onSuccess,
  onClose,
  standalone = false,
}) => {
  const { loginWithPassword, registerAccount } = useApp();
  const [tab, setTab] = useState<'login' | 'register'>(initialTab);

  // Login fields
  const [identifier, setIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setTab(initialTab);
    setError(null);
  }, [initialTab]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await loginWithPassword(identifier, loginPassword);
      if (!res.ok) {
        setError(res.message);
        return;
      }
      onSuccess?.();
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() && !phone.trim()) {
      setError('Please enter at least an email or phone number.');
      return;
    }
    if (regPassword.length < 12) {
      setError('Password must be at least 12 characters long.');
      return;
    }
    if (regPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await registerAccount({
        name,
        email: email.trim() || undefined,
        phone: phone.trim() || undefined,
        password: regPassword,
      });
      if (!res.ok) {
        setError(res.message);
        return;
      }
      onSuccess?.();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={standalone ? 'card auth-standalone-card' : ''}>
      <div className="auth-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <img
            src="/assets/images/iqqa_logo_2.png"
            alt="IQQA"
            style={{
              width: 44,
              height: 44,
              borderRadius: 11,
              objectFit: 'cover',
              background: '#000',
              border: '1px solid #000',
              flexShrink: 0,
            }}
          />
          <div>
            <h2 style={{ margin: 0, fontSize: 19, fontWeight: 800 }}>
              {tab === 'login' ? 'Welcome back' : 'Create account'}
            </h2>
            <p style={{ margin: '2px 0 0', fontSize: 12.5, color: 'var(--secondary-text)' }}>
              {tab === 'login'
                ? 'Sign in with your IQQA customer account'
                : 'Register to browse live stores & place orders'}
            </p>
          </div>
        </div>
        {onClose && (
          <button
            type="button"
            className="icon-circle-btn"
            onClick={onClose}
            aria-label="Close login modal"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Same screen Login / Register toggle */}
      <div className="auth-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'login'}
          className={`auth-tab ${tab === 'login' ? 'active' : ''}`}
          onClick={() => {
            setTab('login');
            setError(null);
          }}
        >
          Login
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'register'}
          className={`auth-tab ${tab === 'register' ? 'active' : ''}`}
          onClick={() => {
            setTab('register');
            setError(null);
          }}
        >
          Register
        </button>
      </div>

      {tab === 'login' ? (
        <form onSubmit={(e) => void handleLogin(e)} className="auth-form">
          <div className="form-group">
            <label className="form-label">Email or Phone Number</label>
            <div className="input-with-icon">
              <Mail size={16} />
              <input
                className="form-input"
                placeholder="you@example.com or 9876543210"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div className="input-with-icon">
              <Lock size={16} />
              <input
                className="form-input"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="input-eye-btn"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {error && <div className="form-error">{error}</div>}

          <button
            type="submit"
            className="btn btn-primary btn-full"
            style={{ minHeight: 46 }}
            disabled={submitting}
          >
            {submitting ? 'Signing in...' : 'Login'}
          </button>

          <p className="auth-switch-hint">
            New to IQQA?{' '}
            <button
              type="button"
              onClick={() => {
                setTab('register');
                setError(null);
              }}
            >
              Create an account
            </button>
          </p>
        </form>
      ) : (
        <form onSubmit={(e) => void handleRegister(e)} className="auth-form">
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <div className="input-with-icon">
              <User size={16} />
              <input
                className="form-input"
                placeholder="Enter your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Email</label>
              <div className="input-with-icon">
                <Mail size={16} />
                <input
                  className="form-input"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Phone (optional if email)</label>
              <div className="input-with-icon">
                <Phone size={16} />
                <input
                  className="form-input"
                  type="tel"
                  placeholder="9876543210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Password (min 12 chars)</label>
              <div className="input-with-icon">
                <Lock size={16} />
                <input
                  className="form-input"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Min 12 characters"
                  minLength={12}
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <div className="input-with-icon">
                <Lock size={16} />
                <input
                  className="form-input"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Re-enter password"
                  minLength={12}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>
            </div>
          </div>

          <label className="auth-show-pass">
            <input
              type="checkbox"
              checked={showPassword}
              onChange={(e) => setShowPassword(e.target.checked)}
            />
            Show password
          </label>

          {error && <div className="form-error">{error}</div>}

          <button
            type="submit"
            className="btn btn-primary btn-full"
            style={{ minHeight: 46 }}
            disabled={submitting}
          >
            {submitting ? 'Creating account...' : 'Create Account'}
          </button>

          <p className="auth-switch-hint">
            Already have an account?{' '}
            <button
              type="button"
              onClick={() => {
                setTab('login');
                setError(null);
              }}
            >
              Login
            </button>
          </p>
        </form>
      )}

      <div className="auth-local-note">
        Connected to the shared IQQA customer API (HttpOnly session cookie).
      </div>
    </div>
  );
};

export const AuthModal: React.FC = () => {
  const { authModalOpen, authModalTab, closeAuthModal } = useApp();

  if (!authModalOpen) return null;

  return (
    <div className="modal-backdrop" onClick={closeAuthModal}>
      <div
        className="modal-sheet"
        style={{ maxWidth: 480 }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Login or Register"
      >
        <AuthFormCard
          initialTab={authModalTab}
          onSuccess={closeAuthModal}
          onClose={closeAuthModal}
        />
      </div>
    </div>
  );
};
