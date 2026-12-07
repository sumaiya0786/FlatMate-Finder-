export const formatMoney = (amount) => `₹${Number(amount).toLocaleString('en-IN')}`;

export const formatBudget = (min, max) => `${formatMoney(min)} – ${formatMoney(max)}`;

export const initials = (name = '') =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

export const formatTime = (iso) =>
  new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

/** The API returns { message, errors }; show the field errors when there are any. */
export function errorMessage(error) {
  const body = error?.response?.data;
  if (body?.errors && Object.keys(body.errors).length > 0) {
    return Object.entries(body.errors)
      .map(([field, text]) => `${field}: ${text}`)
      .join('. ');
  }
  if (body?.message) return body.message;
  if (error?.code === 'ERR_NETWORK') return 'Cannot reach the server. Please check that the backend is running.';
  return 'Something went wrong. Please try again.';
}
