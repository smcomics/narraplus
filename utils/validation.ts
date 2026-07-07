export interface ValidationRules {
  [key: string]: {
    required?: boolean;
    minLength?: number;
    maxLength?: number;
    pattern?: RegExp;
    custom?: (value: any) => string | undefined;
  };
}

export interface ValidationErrors {
  [key: string]: string | undefined;
}

export const validateField = (
  fieldName: string,
  value: any,
  rules: ValidationRules
): string | undefined => {
  const fieldRules = rules[fieldName];
  if (!fieldRules) return undefined;

  // Required validation
  if (fieldRules.required && (!value || value.toString().trim() === '')) {
    return `${fieldName.replace(/_/g, ' ')} is required`;
  }

  // Min length validation
  if (fieldRules.minLength && value && value.length < fieldRules.minLength) {
    return `${fieldName.replace(/_/g, ' ')} must be at least ${
      fieldRules.minLength
    } characters`;
  }

  // Max length validation
  if (fieldRules.maxLength && value && value.length > fieldRules.maxLength) {
    return `${fieldName.replace(/_/g, ' ')} must be less than ${
      fieldRules.maxLength
    } characters`;
  }

  // Pattern validation
  if (fieldRules.pattern && value && !fieldRules.pattern.test(value)) {
    return `${fieldName.replace(/_/g, ' ')} is invalid`;
  }

  // Custom validation
  if (fieldRules.custom) {
    return fieldRules.custom(value);
  }

  return undefined;
};

export const validateForm = (
  data: { [key: string]: any },
  rules: ValidationRules
): ValidationErrors => {
  const errors: ValidationErrors = {};

  Object.keys(rules).forEach((fieldName) => {
    const error = validateField(fieldName, data[fieldName], rules);
    if (error) {
      errors[fieldName] = error;
    }
  });

  return errors;
};

// Common validation rules
export const validationRules: { [key: string]: ValidationRules } = {
  login: {
    email: {
      required: true,
      pattern: /\S+@\S+\.\S+/,
    },
    password: {
      required: true,
      minLength: 6,
    },
  },
  signup: {
    email: {
      required: true,
      pattern: /\S+@\S+\.\S+/,
    },
    username: {
      required: true,
      minLength: 3,
      maxLength: 20,
      pattern: /^[a-zA-Z0-9_]+$/,
    },
    phone: {
      required: false,
      pattern: /^\+?[\d\s\-\(\)]{10,}$/,
    },
    password: {
      required: true,
      minLength: 6,
    },
    referral_code: {
      required: false,
      // pattern: /^[a-zA-Z0-9]{6,12}$/,
      minLength: 6,
    },
  },
};

// Helper function to format phone numbers
export const formatPhoneNumber = (phone: string): string => {
  return phone.replace(/\D/g, ''); // Remove all non-digit characters
};
