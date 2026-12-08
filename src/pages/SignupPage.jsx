import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import {
  auth,
  firebaseConfigError,
  isFirebaseConfigured,
} from '../firebase/config';
import { saveUserProfile } from '../services/settingsService';
import { ArrowLeftIcon, CheckCircleIcon, LogoIcon } from '../components/Icons';
import PasswordInput from '../components/PasswordInput';
import { getFirebaseAuthErrorMessage } from '../utils/firebaseErrors';
import { validateEmail, validateRequired } from '../utils/validation';

export default function SignupPage() {
  const navigate = useNavigate();
  const redirectTimerRef = useRef(null);
  const [formData, setFormData] = useState({
    ownerName: '',
    shopName: '',
    email: '',
    password: '',
    confirmPassword: '',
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
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (name === 'password' && errors.confirmPassword) {
      setErrors((prev) => ({ ...prev, confirmPassword: '' }));
    }
    if (statusMessage) {
      setStatusMessage(null);
    }
  };

  const validateForm = () => {
    const nextErrors = {};

    const ownerError = validateRequired(formData.ownerName, 'Owner name');
    const shopError = validateRequired(formData.shopName, 'Shop name');
    const emailError = validateEmail(formData.email);
    const passwordError = validateRequired(formData.password, 'Password');
    const confirmError = validateRequired(
      formData.confirmPassword,
      'Confirm password'
    );

    if (ownerError) nextErrors.ownerName = ownerError;
    if (shopError) nextErrors.shopName = shopError;
    if (emailError) nextErrors.email = emailError;

    if (passwordError) {
      nextErrors.password = passwordError;
    } else if (formData.password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }

    if (confirmError) {
      nextErrors.confirmPassword = confirmError;
    } else if (formData.password !== formData.confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    return nextErrors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = validateForm();

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setStatusMessage({
        type: 'error',
        text: 'Please review and fix the errors below before creating your account.',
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
      const credential = await createUserWithEmailAndPassword(
        auth,
        formData.email.trim(),
        formData.password
      );

      await updateProfile(credential.user, {
        displayName: formData.ownerName.trim(),
      });

      try {
        await saveUserProfile(credential.user.uid, {
          ownerName: formData.ownerName.trim(),
          shopName: formData.shopName.trim(),
          email: formData.email.trim(),
        });
      } catch (profileErr) {
        // Non-blocking if Firestore rules/database are still being initialized
        console.warn('Could not persist profile to Firestore:', profileErr);
      }

      setStatusMessage({
        type: 'success',
        text: `Account created for ${formData.shopName.trim()}! Redirecting to your dashboard...`,
      });
      redirectTimerRef.current = setTimeout(() => {
        navigate('/dashboard', { replace: true });
      }, 600);
    } catch (error) {
      setStatusMessage({
        type: 'error',
        text: getFirebaseAuthErrorMessage(
          error,
          'Unable to create your account. Please try again.'
        ),
      });
    } finally {
      setIsSubmitting(false);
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
          <h1 className="auth-title">Create your account</h1>
          <p className="auth-subtitle">
            Set up StockWise AI for your shop to start planning smarter restocks.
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
            <label htmlFor="signup-owner" className="form-label">
              Owner name
            </label>
            <input
              id="signup-owner"
              name="ownerName"
              type="text"
              className={`form-input${errors.ownerName ? ' form-input-error' : ''}`}
              placeholder="Alex Rivera"
              value={formData.ownerName}
              onChange={handleChange}
              autoComplete="name"
              aria-invalid={Boolean(errors.ownerName)}
              aria-describedby={errors.ownerName ? 'signup-owner-error' : undefined}
            />
            {errors.ownerName && (
              <span id="signup-owner-error" className="field-error" role="alert">
                {errors.ownerName}
              </span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="signup-shop" className="form-label">
              Shop name
            </label>
            <input
              id="signup-shop"
              name="shopName"
              type="text"
              className={`form-input${errors.shopName ? ' form-input-error' : ''}`}
              placeholder="Green Valley Grocery"
              value={formData.shopName}
              onChange={handleChange}
              autoComplete="organization"
              aria-invalid={Boolean(errors.shopName)}
              aria-describedby={errors.shopName ? 'signup-shop-error' : undefined}
            />
            {errors.shopName && (
              <span id="signup-shop-error" className="field-error" role="alert">
                {errors.shopName}
              </span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="signup-email" className="form-label">
              Email address
            </label>
            <input
              id="signup-email"
              name="email"
              type="email"
              className={`form-input${errors.email ? ' form-input-error' : ''}`}
              placeholder="owner@yourshop.com"
              value={formData.email}
              onChange={handleChange}
              autoComplete="email"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'signup-email-error' : undefined}
            />
            {errors.email && (
              <span id="signup-email-error" className="field-error" role="alert">
                {errors.email}
              </span>
            )}
          </div>

          <PasswordInput
            id="signup-password"
            name="password"
            label="Password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Create a password"
            hint="At least 6 characters"
            error={errors.password}
            autoComplete="new-password"
          />

          <PasswordInput
            id="signup-confirm-password"
            name="confirmPassword"
            label="Confirm password"
            value={formData.confirmPassword}
            onChange={handleChange}
            placeholder="Re-enter your password"
            error={errors.confirmPassword}
            autoComplete="new-password"
          />

          <button
            type="submit"
            className="btn btn-primary auth-submit-btn"
            disabled={isSubmitting}
          >
            {isSubmitting && <span className="spinner" aria-hidden="true" />}
            {isSubmitting ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account?{' '}
          <Link to="/login" className="auth-link">
            Login
          </Link>
        </p>
      </div>
    </main>
  );
}
