/**
 * Password Utility Functions
 * 
 * Centralized password hashing and validation
 * Used by both signup and backend verification
 */

import bcrypt from "bcryptjs";

const SALT_ROUNDS = 10;

/**
 * Password validation rules
 */
export const PASSWORD_RULES = {
  minLength: 8,
  requireUppercase: true,
  requireLowercase: true,
  requireNumber: true,
  requireSpecialChar: true,
  specialCharPattern: /[!@#$%^&*]/,
};

/**
 * Validate password against all rules
 */
export function validatePassword(password: string): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (password.length < PASSWORD_RULES.minLength) {
    errors.push(`At least ${PASSWORD_RULES.minLength} characters`);
  }
  if (PASSWORD_RULES.requireUppercase && !/[A-Z]/.test(password)) {
    errors.push("One uppercase letter (A-Z)");
  }
  if (PASSWORD_RULES.requireLowercase && !/[a-z]/.test(password)) {
    errors.push("One lowercase letter (a-z)");
  }
  if (PASSWORD_RULES.requireNumber && !/[0-9]/.test(password)) {
    errors.push("One number (0-9)");
  }
  if (
    PASSWORD_RULES.requireSpecialChar &&
    !PASSWORD_RULES.specialCharPattern.test(password)
  ) {
    errors.push("One special character (!@#$%^&*)");
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Hash password
 */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

/**
 * Compare password with hash
 */
export async function comparePassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}
