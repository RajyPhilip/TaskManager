import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import styles from './AuthForm.module.css';

export function AuthForm() {
  const { login, register, continueAsGuest, authLoading, authError, clearAuthError } = useAuth();
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [validationError, setValidationError] = useState('');

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setValidationError('');
    clearAuthError();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError('');
    clearAuthError();

    if (mode === 'register' && name.trim().length < 2) {
      setValidationError('Name must be at least 2 characters.');
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setValidationError('Please enter a valid email address.');
      return;
    }

    if (password.length < 6) {
      setValidationError('Password must be at least 6 characters.');
      return;
    }

    if (mode === 'login') {
      await login({ email: email.trim(), password });
    } else {
      await register({ name: name.trim(), email: email.trim(), password });
    }
  };

  const displayedError = validationError || authError;

  return (
    <div className={styles.wrapper}>
      <div className={styles.card}>
        <h2 className={styles.heading}>
          {mode === 'login' ? 'Welcome back' : 'Create your account'}
        </h2>
        <p className={styles.subheading}>
          {mode === 'login'
            ? 'Sign in to sync your tasks across devices.'
            : 'Start managing your tasks with cloud sync.'}
        </p>

        <div className={styles.tabs} role="tablist" aria-label="Authentication mode">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            className={`${styles.tab} ${mode === 'login' ? styles.tabActive : ''}`}
            onClick={() => switchMode('login')}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            className={`${styles.tab} ${mode === 'register' ? styles.tabActive : ''}`}
            onClick={() => switchMode('register')}
          >
            Register
          </button>
        </div>

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          {mode === 'register' && (
            <div className={styles.field}>
              <label className={styles.label} htmlFor="auth-name">
                Full Name
              </label>
              <input
                id="auth-name"
                type="text"
                className={styles.input}
                placeholder="Alex Morgan"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
                required
              />
            </div>
          )}

          <div className={styles.field}>
            <label className={styles.label} htmlFor="auth-email">
              Email Address
            </label>
            <input
              id="auth-email"
              type="email"
              className={styles.input}
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="auth-password">
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              className={styles.input}
              placeholder="Minimum 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              required
            />
          </div>

          {displayedError && (
            <div className={styles.errorBox} role="alert">
              {displayedError}
            </div>
          )}

          <button type="submit" className={styles.submitBtn} disabled={authLoading}>
            {authLoading
              ? 'Please wait...'
              : mode === 'login'
              ? 'Sign In'
              : 'Create Account'}
          </button>
        </form>

        <div className={styles.divider}>or</div>

        <button type="button" className={styles.guestBtn} onClick={continueAsGuest}>
          Continue as Guest (Save in Browser)
        </button>
      </div>
    </div>
  );
}
