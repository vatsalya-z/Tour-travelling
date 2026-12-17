const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateEmailField(email: string): string | undefined {
  const clean = email.trim();
  if (!clean) {
    return "Email address is required.";
  }
  if (!EMAIL_REGEX.test(clean)) {
    return "Please enter a valid email address.";
  }
  return undefined;
}

export function validateLoginIdentifierField(
  identifier: string
): string | undefined {
  const clean = identifier.trim();
  if (!clean) {
    return "Full name or email is required.";
  }
  if (clean.length < 2) {
    return "Please enter at least 2 characters.";
  }
  if (clean.includes("@") && !EMAIL_REGEX.test(clean)) {
    return "Please enter a valid email address.";
  }
  return undefined;
}

export function validateLoginPasswordField(
  password: string
): string | undefined {
  if (!password) {
    return "Password is required.";
  }
  if (password.length < 6) {
    return "Password must be at least 6 characters.";
  }
  return undefined;
}

export function validateFullNameField(fullName: string): string | undefined {
  const clean = fullName.trim();
  if (!clean) {
    return "Full name is required.";
  }
  if (clean.length < 2) {
    return "Please enter at least 2 characters for your name.";
  }
  return undefined;
}

export function validateSignupPasswordField(
  password: string
): string | undefined {
  if (!password) {
    return "Password is required.";
  }
  if (password.length < 8) {
    return "Password must be at least 8 characters long.";
  }
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return "Include at least one letter and one number.";
  }
  return undefined;
}

export function validateConfirmPasswordField(
  password: string,
  confirmPassword: string
): string | undefined {
  if (!confirmPassword) {
    return "Please confirm your password.";
  }
  if (password !== confirmPassword) {
    return "Passwords do not match.";
  }
  return undefined;
}
