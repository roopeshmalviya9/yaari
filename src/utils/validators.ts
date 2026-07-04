export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function isValidUsername(username: string): boolean {
  return /^[a-zA-Z0-9_]{3,30}$/.test(username);
}

export function isValidPassword(password: string): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  if (password.length < 6) errors.push('At least 6 characters');
  if (password.length > 128) errors.push('At most 128 characters');
  return { valid: errors.length === 0, errors };
}

export function isValidMessageText(text: string, maxLength: number): boolean {
  return text.trim().length > 0 && text.trim().length <= maxLength;
}

export function isValidName(name: string): boolean {
  return name.trim().length >= 2 && name.trim().length <= 50;
}
