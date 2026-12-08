import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  browserLocalPersistence,
  browserSessionPersistence,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
} from 'firebase/auth';
import {
  auth,
  firebaseConfigError,
  isFirebaseConfigured,
} from '../firebase/config';
import { ArrowLeftIcon, CheckCircleIcon, LogoIcon } from '../components/Icons';
import PasswordInput from '../components/PasswordInput';
import { getFirebaseAuthErrorMessage } from '../utils/firebaseErrors';
import { validateEmail, validateRequired } from '../utils/validation';

export default function LoginPage() {
  const navigate = useNavigate();
  const redirectTimerRef = useRef(null);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false,
  });
  const [errors, setErrors] = useState({});
  const [statusMessage, setStatusMessage] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  const handleChange = (event) => {
    const { name, type, value, checked } = event.target;
    const nextValue = type === 'checkbox' ? checked : value;

    setFormData((prev) => ({ ...prev, [name]: nextValue }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (statusMessage) {
      setStatusMessage(null);
    }
  };

  const validateForm = () => {
    const nextErrors = {};
    const emailError = validateEmail(formData.email);
    const passwordError = validateRequired(formData.password, 'Password');

    if (emailError) nextErrors.email = emailError;
    if (passwordError) nextErrors.password = passwordError;

    return nextErrors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = validateForm();

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setStatusMessage({
        type: 'error',
        text: 'Please fix the highlighted fields before continuing.',
      });
      return;
    }

    if (!isFirebaseConfigured || !auth) {
      setStatusMessage({
        type: 'error',
        text: firebaseConfigError,
      });
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      const persistenceMode = formData.rememberMe
        ? browserLocalPersistence
        : browserSessionPersistence;

      await setPersistence(auth, persistenceMode);
      await signInWithEmailAndPassword(
        auth,
        formData.email.trim(),
        formData.password
      );

      setStatusMessage({
        type: 'success',
        text: 'Signed in successfully! Redirecting to your dashboard...',
      });
      redirectTimerRef.current = setTimeout(() => {
        navigate('/dashboard', { replace: true });
      }, 600);
    } catch (error) {
      setStatusMessage({
        type: 'error',
        text: getFirebaseAuthErrorMessage(
          error,
          'Unable to sign in. Please verify your credentials and try again.'
        ),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!isFirebaseConfigured || !auth) {
      setStatusMessage({
        type: 'error',
        text: firebaseConfigError,
      });
      return;
    }

    const emailError = validateEmail(formData.email);
    if (emailError) {
      setErrors((prev) => ({ ...prev, email: emailError }));
      setStatusMessage({
        type: 'info',
        text: 'Enter your email address above, then click Forgot password? to receive a reset link.',
      });
      return;
    }

    try {
      await sendPasswordResetEmail(auth, formData.email.trim());
      setStatusMessage({
        type: 'success',
        text: `Password reset email sent to ${formData.email.trim()}. Please check your inbox.`,
      });
    } catch (error) {
      setStatusMessage({
        type: 'error',
        text: getFirebaseAuthErrorMessage(
          error,
          'Could not send password reset email. Please try again.'
        ),
      });
    }
  };

  return (
    <main id="main-content" className="auth-page">
      <div className="auth-card">
        <Link to="/" className="back-home-link">
          <ArrowLeftIcon size={16} />
          Back to Home
        </Link>

        <div className="auth-header">
          <Link to="/" className="auth-brand">
            <span className="brand-mark">
              <LogoIcon size={20} />
            </span>
            <span>StockWise AI</span>
          </Link>
          <h1 className="auth-title">Welcome back</h1>
          <p className="auth-subtitle">
            Sign in to manage inventory and review demand insights for your store.
          </p>
        </div>

        {statusMessage && (
          <div
            className={`auth-alert auth-alert-${statusMessage.type}`}
            role="status"
          >
            {statusMessage.type === 'success' && <CheckCircleIcon size={18} />}
            <span>{statusMessage.text}</span>
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="login-email" className="form-label">
              Email address
            </label>
            <input
              id="login-email"
              name="email"
              type="email"
              className={`form-input${errors.email ? ' form-input-error' : ''}`}
              placeholder="owner@yourshop.com"
              value={formData.email}
              onChange={handleChange}
              autoComplete="email"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'login-email-error' : undefined}
            />
            {errors.email && (
              <span id="login-email-error" className="field-error" role="alert">
                {errors.email}
              </span>
            )}
          </div>

          <PasswordInput
            id="login-password"
            name="password"
            label="Password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Enter your password"
            error={errors.password}
            autoComplete="current-password"
          />

          <div className="auth-options-row">
            <label htmlFor="remember-me" className="checkbox-label">
              <input
                id="remember-me"
                name="rememberMe"
                type="checkbox"
                className="checkbox-input"
                checked={formData.rememberMe}
                onChange={handleChange}
              />
              <span>Remember me</span>
            </label>

            <button
              type="button"
              className="forgot-link-btn"
              onClick={handleForgotPassword}
              disabled={isSubmitting}
            >
              Forgot password?
            </button>
          </div>

          <button
            type="submit"
            className="btn btn-primary auth-submit-btn"
            disabled={isSubmitting}
          >
            {isSubmitting && <span className="spinner" aria-hidden="true" />}
            {isSubmitting ? 'Signing in...' : 'Login'}
          </button>
        </form>

        <p className="auth-footer">
          Don&apos;t have an account?{' '}
          <Link to="/signup" className="auth-link">
            Create a new account
          </Link>
        </p>
      </div>
    </main>
  );
}
