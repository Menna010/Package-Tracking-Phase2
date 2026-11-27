import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

// Auth Service contract: passwords are required and must be 8–128 characters.
export const passwordRequirements = /^.{8,128}$/;

export const matchingFieldsValidator = (firstField: string, secondField: string): ValidatorFn =>
  (control: AbstractControl): ValidationErrors | null => {
    const first = control.get(firstField)?.value;
    const second = control.get(secondField)?.value;
    return first && second && first !== second ? { fieldsDoNotMatch: true } : null;
  };



export const backendErrorMessage = (error: unknown, fallback: string): string => {
  const response = error as {
    status?: number;
    error?: string | {
      error?: string;
      message?: string;
      errors?: Record<string, string | string[]>;
      details?: Array<{ field: string; message: string }>;
    };
  };

  const body = response.error;

  if (typeof body === 'string') {
    return body;
  }

  if (body && typeof body === 'object') {
    // Backend response: { error: "..." }
    if (body.error) {
      return body.error;
    }

    if (body.errors) {
      return Object.values(body.errors).flat().join(' ') || fallback;
    }

    if (body.details?.length) {
      return body.details.map((detail) => detail.message).join(' ');
    }

    if (body.message) {
      return body.message;
    }
  }

  if (response.status === 0) {
    return 'Unable to reach the authentication service. Please try again later.';
  }

  return fallback;
};
