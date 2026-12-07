import { Link } from 'react-router-dom';
import { GENDERS, OCCUPATIONS, labelOf } from '../constants.js';
import { formatBudget } from '../utils.js';
import Avatar from './Avatar.jsx';

/** A compact person line used in the interest, shortlist and chat lists. Children render on the right. */
export default function ProfileRow({ profile, subtitle, children }) {
  return (
    <div className="card flex flex-wrap items-center gap-4">
      <Avatar name={profile.name} url={profile.photoUrl} />
      <div className="min-w-0 flex-1">
        <Link to={`/profiles/${profile.userId}`} className="font-display text-lg font-semibold text-brand-900 hover:underline">
          {profile.name}, {profile.age}
        </Link>
        <p className="text-sm text-slate-500">
          {labelOf(GENDERS, profile.gender)} · {labelOf(OCCUPATIONS, profile.occupation)} · {profile.locality}, {profile.city}
        </p>
        <p className="text-sm text-slate-500">{formatBudget(profile.budgetMin, profile.budgetMax)} / month</p>
        {subtitle && <p className="mt-1 text-xs text-slate-400">{subtitle}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </div>
  );
}
