import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import styles from './AuthForm.module.css';

const HIGHLIGHTS = [
  {
    num: '01',
    title: 'Seamless Sync Across Devices',
    desc: 'Keep your tasks backed up to your account anywhere you sign in, or try it right away in Guest Mode.',
  },
  {
    num: '02',
    title: 'Smart Priorities & Deadlines',
    desc: 'Spot overdue items early, group work by category and tags, and find anything with instant search.',
  },
  {
    num: '03',
    title: 'Built for Speed & Focus',
    desc: 'Edit tasks inline, sort by urgency or due date, and switch effortlessly between Light and Dark themes.',
  },
];

export function AuthForm() {
  const {
    login,
    requestRegisterOtp,
    verifyRegisterOtp,
    continueAsGuest,
    authLoading,
    authError,
    clearAuthError,
  } = useAuth();

  const [mode, setMode] = useState('login');
  const [registerStep, setRegisterStep] = useState('details'); // 'details' | 'otp'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (resendCooldown <= 0) return undefined;
    const timer = setTimeout(() => setResendCooldown((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setRegisterStep('details');
    setOtp('');
    setStatusMessage('');
    setValidationError('');
    clearAuthError();
  };

  const validateRegistrationDetails = () => {
    if (name.trim().length < 2) {
      return 'Name must be at least 2 characters.';
    }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      return 'Please enter a valid email address.';
    }
    if (password.length < 6) {
      return 'Password must be at least 6 characters.';
    }
    return '';
  };

  const handleRequestOtp = async () => {
    const err = validateRegistrationDetails();
    if (err) {
      setValidationError(err);
      return;
    }

    setValidationError('');
    clearAuthError();

    const result = await requestRegisterOtp({
      name: name.trim(),
      email: email.trim(),
      password,
    });

    if (result.ok) {
      setRegisterStep('otp');
      setResendCooldown(30);
      setStatusMessage(result.message || `Verification code sent to ${email.trim()}.`);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError('');
    clearAuthError();

    if (mode === 'login') {
      if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
        setValidationError('Please enter a valid email address.');
        return;
      }
      if (password.length < 6) {
        setValidationError('Password must be at least 6 characters.');
        return;
      }
      await login({ email: email.trim(), password });
      return;
    }

    if (registerStep === 'details') {
      await handleRequestOtp();
      return;
    }

    const cleanOtp = otp.trim();
    if (!/^\d{6}$/.test(cleanOtp)) {
      setValidationError('Please enter the 6-digit verification code from your email.');
      return;
    }

    await verifyRegisterOtp({
      email: email.trim(),
      otp: cleanOtp,
    });
  };

  const displayedError = validationError || authError;
  const isOtpStep = mode === 'register' && registerStep === 'otp';

  return (
    <div className={styles.page}>
      <section className={styles.hero} aria-label="TaskFlow overview">
        <div className={styles.heroContent}>
          <span className={styles.heroEyebrow}>Personal Productivity</span>
          <h2 className={styles.heroTitle}>Turn daily plans into finished work.</h2>
          <p className={styles.heroText}>
            Capture tasks in seconds, organize them by priority and due date, and pick up right
            where you left off.
          </p>
        </div>

        <div className={styles.featureList}>
          {HIGHLIGHTS.map((item) => (
            <div key={item.num} className={styles.featureItem}>
              <span className={styles.featureBadge} aria-hidden="true">
                {item.num}
              </span>
              <div>
                <h3 className={styles.featureTitle}>{item.title}</h3>
                <p className={styles.featureDesc}>{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.formPane} aria-label="Authentication form">
        <div className={styles.card}>
          <h2 className={styles.heading}>
            {mode === 'login'
              ? 'Welcome back'
              : isOtpStep
              ? 'Verify your email'
              : 'Create your account'}
          </h2>
          <p className={styles.subheading}>
            {mode === 'login'
              ? 'Sign in to access your synced task workspace.'
              : isOtpStep
              ? `Enter the 6-digit code sent to ${email.trim()}.`
              : 'We will send a 6-digit verification code to your email.'}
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
            {isOtpStep ? (
              <>
                {statusMessage && <div className={styles.infoBox}>{statusMessage}</div>}

                <div className={styles.field}>
                  <label className={styles.label} htmlFor="auth-otp">
                    6-Digit Verification Code
                  </label>
                  <input
                    id="auth-otp"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    className={`${styles.input} ${styles.otpInput}`}
                    placeholder="000000"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    autoFocus
                    required
                  />
                </div>

                <div className={styles.otpActions}>
                  <button
                    type="button"
                    className={styles.linkBtn}
                    onClick={() => {
                      setRegisterStep('details');
                      setOtp('');
                      setStatusMessage('');
                      setValidationError('');
                      clearAuthError();
                    }}
                  >
                    Change email
                  </button>
                  <button
                    type="button"
                    className={styles.linkBtn}
                    disabled={authLoading || resendCooldown > 0}
                    onClick={handleRequestOtp}
                  >
                    {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend code'}
                  </button>
                </div>
              </>
            ) : (
              <>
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
              </>
            )}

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
                : isOtpStep
                ? 'Verify & Create Account'
                : 'Send Verification Code'}
            </button>
          </form>

          <div className={styles.divider}>or</div>

          <button type="button" className={styles.guestBtn} onClick={continueAsGuest}>
            Continue as Guest
          </button>
        </div>
      </section>
    </div>
  );
}
