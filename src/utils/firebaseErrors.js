const AUTH_ERROR_MESSAGES = {
  'auth/invalid-credential': 'Incorrect email address or password.',
  'auth/wrong-password': 'Incorrect password. Please try again.',
  'auth/user-not-found': 'No account found with this email address.',
  'auth/email-already-in-use':
    'An account with this email already exists. Try logging in instead.',
  'auth/invalid-email': 'Please enter a valid email address.',
  'auth/weak-password': 'Password should be at least 6 characters long.',
  'auth/password-does-not-meet-requirements':
    'Password does not meet the project password requirements.',
  'auth/too-many-requests':
    'Too many attempts. Please wait a moment and try again.',
  'auth/operation-not-allowed':
    'Email/Password sign-in is not enabled in Firebase Authentication yet.',
  'auth/configuration-not-found':
    'Firebase Authentication is not set up yet. Open Firebase Console -> Authentication -> Get started, and enable Email/Password.',
  'auth/admin-restricted-operation':
    'Account creation is currently restricted in Firebase Authentication settings.',
  'auth/unauthorized-domain':
    'This domain (localhost) is not authorized in Firebase Console -> Authentication -> Settings -> Authorized domains.',
  'auth/invalid-api-key':
    'Invalid Firebase API key. Check VITE_FIREBASE_API_KEY in your .env file and restart the dev server.',
  'auth/api-key-not-valid.-please-pass-a-valid-api-key.':
    'Invalid Firebase API key. Check VITE_FIREBASE_API_KEY in your .env file and restart the dev server.',
  'auth/app-not-authorized':
    'This app is not authorized to use Firebase Authentication with the configured API key.',
  'auth/network-request-failed':
    'Network error. Please check your internet connection and try again.',
};

/**
 * Converts a Firebase Auth error into a user-friendly message.
 */
export function getFirebaseAuthErrorMessage(error, fallbackMessage) {
  console.error('Firebase Auth error:', error?.code, error?.message);

  if (error?.code && AUTH_ERROR_MESSAGES[error.code]) {
    return AUTH_ERROR_MESSAGES[error.code];
  }

  if (error?.code) {
    return `${fallbackMessage} (${error.code})`;
  }

  return fallbackMessage;
}
