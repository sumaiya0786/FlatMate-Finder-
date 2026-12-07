import { assetUrl } from '../api/client.js';
import { initials } from '../utils.js';

export default function Avatar({ name, url, size = 'h-14 w-14' }) {
  const src = assetUrl(url);
  if (src) {
    return <img src={src} alt={name} className={`${size} shrink-0 rounded-full object-cover`} />;
  }
  return (
    <div className={`${size} flex shrink-0 items-center justify-center rounded-full bg-brand-100 font-semibold text-brand-700`} aria-hidden="true">
      {initials(name)}
    </div>
  );
}
