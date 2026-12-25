/** Shows field errors from the API next to their inputs. Returns the message to show for the form as a whole. */
export function applyServerErrors(error, setError) {
  Object.entries(error.fields ?? {}).forEach(([field, message]) => setError(field, { type: 'server', message }));
  return error.message;
}
export const required = (label) => ({ required: `${label} is required.`, validate: (v) => typeof v !== 'string' || v.trim() !== '' || `${label} is required.` });
export const emailRules = { ...required('Email'), pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email address.' } };
export const phonePattern = { value: /^[+()\d\s-]{7,20}$/, message: 'Enter a valid phone number.' };
export const phoneRules = { ...required('Phone number'), pattern: phonePattern };
export const passwordRules = { required: 'Password is required.', minLength: { value: 8, message: 'Use at least 8 characters.' }, validate: (v) => (/[a-z]/i.test(v) && /\d/.test(v)) || 'Include at least one letter and one number.' };
