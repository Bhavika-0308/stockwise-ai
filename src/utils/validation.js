const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validates an email string and returns an error message or an empty string.
 */
export function validateEmail(email) {
  const trimmed = email.trim();
  if (!trimmed) {
    return 'Email address is required.';
  }
  if (!EMAIL_REGEX.test(trimmed)) {
    return 'Please enter a valid email address.';
  }
  return '';
}

/**
 * Validates that a required text field is not empty.
 */
export function validateRequired(value, label) {
  if (!value.trim()) {
    return `${label} is required.`;
  }
  return '';
}
