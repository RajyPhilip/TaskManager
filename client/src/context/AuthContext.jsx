import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi } from '../services/api';
import { KEYS, safeGetItem, safeRemoveItem, safeSetItem } from '../utils/storage';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => safeGetItem(KEYS.USER, null));
  const [isGuest, setIsGuest] = useState(() => Boolean(safeGetItem(KEYS.GUEST, false)));
  const [initializing, setInitializing] = useState(true);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    let active = true;
    const token = safeGetItem(KEYS.TOKEN, null);

    if (!token) {
      setInitializing(false);
      return;
    }

    authApi
      .getMe()
      .then((res) => {
        if (!active) return;
        setUser(res.user);
        setIsGuest(false);
        safeSetItem(KEYS.USER, res.user);
      })
      .catch(() => {
        if (!active) return;
        safeRemoveItem(KEYS.TOKEN);
        safeRemoveItem(KEYS.USER);
        setUser(null);
      })
      .finally(() => {
        if (active) setInitializing(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const persistAuth = useCallback((token, userData) => {
    safeSetItem(KEYS.TOKEN, token);
    safeSetItem(KEYS.USER, userData);
    safeRemoveItem(KEYS.GUEST);
    setUser(userData);
    setIsGuest(false);
    setAuthError('');
  }, []);

  const login = useCallback(
    async (credentials) => {
      setAuthLoading(true);
      setAuthError('');
      try {
        const res = await authApi.login(credentials);
        persistAuth(res.token, res.user);
        return true;
      } catch (err) {
        setAuthError(err.message || 'Login failed.');
        return false;
      } finally {
        setAuthLoading(false);
      }
    },
    [persistAuth]
  );

  const runOtpAction = useCallback(async (apiFn, payload, fallbackMessage) => {
    setAuthLoading(true);
    setAuthError('');
    try {
      const res = await apiFn(payload);
      return { ok: true, message: res.message };
    } catch (err) {
      setAuthError(err.message || fallbackMessage);
      return { ok: false };
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const requestRegisterOtp = useCallback(
    (payload) =>
      runOtpAction(authApi.requestRegisterOtp, payload, 'Failed to send verification code.'),
    [runOtpAction]
  );

  const requestPasswordResetOtp = useCallback(
    (payload) =>
      runOtpAction(authApi.requestPasswordResetOtp, payload, 'Failed to send reset code.'),
    [runOtpAction]
  );

  const resetPasswordWithOtp = useCallback(
    (payload) =>
      runOtpAction(authApi.resetPasswordWithOtp, payload, 'Failed to reset password.'),
    [runOtpAction]
  );

  const verifyRegisterOtp = useCallback(
    async (payload) => {
      setAuthLoading(true);
      setAuthError('');
      try {
        const res = await authApi.verifyRegisterOtp(payload);
        persistAuth(res.token, res.user);
        return true;
      } catch (err) {
        setAuthError(err.message || 'Verification failed.');
        return false;
      } finally {
        setAuthLoading(false);
      }
    },
    [persistAuth]
  );

  const continueAsGuest = useCallback(() => {
    safeRemoveItem(KEYS.TOKEN);
    safeRemoveItem(KEYS.USER);
    safeSetItem(KEYS.GUEST, true);
    setUser(null);
    setIsGuest(true);
    setAuthError('');
  }, []);

  const logout = useCallback(() => {
    safeRemoveItem(KEYS.TOKEN);
    safeRemoveItem(KEYS.USER);
    safeRemoveItem(KEYS.GUEST);
    setUser(null);
    setIsGuest(false);
    setAuthError('');
  }, []);

  const clearAuthError = useCallback(() => setAuthError(''), []);

  const value = useMemo(
    () => ({
      user,
      isGuest,
      isAuthenticated: Boolean(user) || isGuest,
      initializing,
      authLoading,
      authError,
      login,
      requestRegisterOtp,
      verifyRegisterOtp,
      requestPasswordResetOtp,
      resetPasswordWithOtp,
      continueAsGuest,
      logout,
      clearAuthError,
    }),
    [
      user,
      isGuest,
      initializing,
      authLoading,
      authError,
      login,
      requestRegisterOtp,
      verifyRegisterOtp,
      requestPasswordResetOtp,
      resetPasswordWithOtp,
      continueAsGuest,
      logout,
      clearAuthError,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
