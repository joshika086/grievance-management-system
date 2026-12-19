// Frontend-only error helper (no backend HTTP client required)

export const getErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  if (!error) return fallback;
  if (typeof error === 'string') return error;
  return error?.message || fallback;
};
