
import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FOODS,
  GENDERS,
  OCCUPATIONS,
  SLEEP_SCHEDULES,
  labelOf,
} from '../constants.js';
import { formatBudget } from '../utils.js';
import Avatar from './Avatar.jsx';
import Breakdown from './Breakdown.jsx';
import MatchCircle from './MatchCircle.jsx';

const interestLabel = (match) => {
  if (match.interestStatus === 'ACCEPTED') return 'Connected';
  if (match.interestStatus === 'REJECTED') return 'Declined';
  if (match.interestStatus === 'PENDING') {
    return match.interestDirection === 'SENT'
      ? 'Interest sent'
      : 'Wants to connect';
  }
  return null;
};

export default function MatchCard({
  match,
  busy,
  onInterest,
  onShortlist,
}) {
  const [open, setOpen] = useState(false);
  const { profile, preferences } = match;
  const status = interestLabel(match);

  return (
    <article className="group relative flex min-w-0 flex-col overflow-hidden rounded-[28px] border border-[#D8CEB2] bg-[#FFF9ED] shadow-[0_8px_25px_rgba(65,73,31,0.07)] transition-all duration-300 hover:-translate-y-2 hover:border-[#A7AD79] hover:shadow-[0_20px_40px_rgba(65,73,31,0.15)]">

      {/* PROFILE HEADER */}
      <div className="relative overflow-hidden bg-[#41491F] px-5 pb-6 pt-6 sm:px-6">
        <div className="pointer-events-none absolute -right-12 -top-16 h-44 w-44 rounded-full border-[24px] border-white/[0.06]" />
        <div className="pointer-events-none absolute -bottom-16 right-24 h-32 w-32 rounded-full bg-[#C97B63]/15" />

        <div className="relative z-10 mb-5 flex items-center justify-between">
          <span className="rounded-full border border-[#A7AD79]/40 bg-white/10 px-3 py-1.5 text-[9px] font-black uppercase tracking-[0.2em] text-[#FFF]">
            Potential flatmate
          </span>

          <span className="text-lg text-[#E85D8F]">✦</span>
        </div>

        <div className="relative z-10 flex items-center gap-3">
          <div className="shrink-0 rounded-full border-[3px] border-[#E8B5A4] bg-[#E9DDBD] p-1 shadow-lg">
            <Avatar
              name={profile.name}
              url={profile.photoUrl}
              size="h-[58px] w-[58px]"
            />
          </div>

          <div className="min-w-0 flex-1">
            <Link
              to={`/profiles/${profile.userId}`}
              className="block truncate font-serif text-xl font-bold text-[#FFF9ED] transition hover:text-[#E8B5A4]"
            >
              {profile.name}, {profile.age}
            </Link>

            <p className="mt-1 truncate text-xs font-medium text-[#D5C9A9]">
              {labelOf(OCCUPATIONS, profile.occupation)}
              <span className="mx-1.5 text-[#E85D8F]">•</span>
              {profile.locality}, {profile.city}
            </p>
          </div>

          <div className="shrink-0 rounded-2xl border border-white/15 bg-white/10 px-3 py-2 text-center backdrop-blur-sm">
            <div className="scale-[0.88]">
              <MatchCircle score={match.score} />
            </div>
            <p className="mt-0.5 text-[8px] font-black uppercase tracking-widest text-[#E9DDBD]">
              Match
            </p>
          </div>
        </div>

        <div className="relative z-10 mt-5 flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-black/10 px-4 py-3">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.17em] text-[#D5C9A9]">
              Monthly budget
            </p>
            <p className="mt-1 text-sm font-extrabold text-[#FFF9ED]">
              {formatBudget(profile.budgetMin, profile.budgetMax)}
              <span className="ml-1 text-[10px] font-medium text-[#D5C9A9]">
                / month
              </span>
            </p>
          </div>

          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E85D8F]/15 text-lg text-[#F1A2BD]">
            ₹
          </div>
        </div>
      </div>

      {/* LIFESTYLE DETAILS */}
      <div className="flex flex-1 flex-col px-5 pb-5 pt-5 sm:px-6">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#C56E59]">
            Lifestyle & preferences
          </p>

          <span className="text-xs text-[#C56E59]">♡</span>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {[
            labelOf(GENDERS, profile.gender),
            `${match.distanceKm} km away`,
            ...(preferences
              ? [
                  labelOf(FOODS, preferences.food),
                  labelOf(SLEEP_SCHEDULES, preferences.sleepSchedule),
                  preferences.smoking ? 'Smokes' : 'Non-smoker',
                ]
              : []),
          ].filter(Boolean).map((item, index) => (
            <span
              key={`${item}-${index}`}
              className={`rounded-full border px-3 py-2 text-[10px] font-bold transition ${
                index === 1
                  ? 'border-[#E8B5A4] bg-[#F7E7DF] text-[#A85F4F]'
                  : index === 2
                    ? 'border-[#D7DAB9] bg-[#E9EBCF] text-[#41491F]'
                    : 'border-[#E7D5B9] bg-[#F8F0DC] text-[#5B4636]'
              }`}
            >
              {item}
            </span>
          ))}
        </div>

        {/* MATCH BREAKDOWN */}
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          className="mt-5 flex w-full items-center justify-between rounded-xl border border-[#D8CEB2] bg-[#F8F0DC] px-4 py-3 text-left transition hover:border-[#A7AD79] hover:bg-[#E9DDBD]"
        >
          <span className="flex items-center gap-2 text-xs font-extrabold text-[#41491F]">
            <span className="text-base text-[#C97B63]">✧</span>
            {open ? 'Hide match breakdown' : 'Explore match breakdown'}
          </span>

          <span
            className={`text-sm font-bold text-[#C56E59] transition-transform duration-300 ${
              open ? 'rotate-180' : ''
            }`}
          >
            ↓
          </span>
        </button>

        {open && (
          <div className="mt-3 rounded-2xl border border-[#D8CEB2] bg-[#FBF5E8] p-3">
            <Breakdown breakdown={match.breakdown} />
          </div>
        )}

        {/* ACTIONS */}
        <div className="mt-auto pt-6">
          <div className="mb-3 h-px bg-[#E8DFC9]" />

          <div className="flex flex-wrap items-center gap-2">
            {status ? (
              <span className="inline-flex items-center gap-2 rounded-full border border-[#C9D9C6] bg-[#E8F2E8] px-3 py-2 text-[10px] font-extrabold text-[#416B50]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#629977]" />
                {status}
              </span>
            ) : (
              <button
                type="button"
                disabled={busy}
                onClick={() => onInterest(match)}
                className="rounded-full bg-[#41491F] px-4 py-3 text-[11px] font-extrabold text-[#FFF9ED] shadow-sm transition hover:-translate-y-0.5 hover:bg-[#303719] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {busy ? 'Please wait…' : 'Connect ↗'}
              </button>
            )}

            <button
              type="button"
              disabled={busy}
              onClick={() => onShortlist(match)}
              aria-pressed={Boolean(match.shortlisted)}
              className={`rounded-full border px-4 py-3 text-[11px] font-extrabold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                match.shortlisted
                  ? 'border-[#E8B5A4] bg-[#F7E3E7] text-[#B84E76] hover:bg-[#F2D4DC]'
                  : 'border-[#D8CEB2] bg-transparent text-[#5B4636] hover:border-[#C97B63] hover:bg-[#F7E7DF]'
              }`}
            >
              {match.shortlisted ? '♥ Saved' : '♡ Save'}
            </button>

            <Link
              to={`/profiles/${profile.userId}`}
              className="ml-auto inline-flex items-center gap-2 rounded-full bg-[#C97B63] px-4 py-3 text-[11px] font-extrabold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#B96852]"
            >
              View profile <span>↗</span>
            </Link>
          </div>
        </div>
      </div>

      {/* BOTTOM ACCENT */}
      <div className="h-1 w-full bg-gradient-to-r from-[#41491F] via-[#A7AD79] to-[#E85D8F]" />
    </article>
  );
}
