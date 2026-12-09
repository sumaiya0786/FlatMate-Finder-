
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ai,
  interests,
  matches,
  profile,
  safety,
  shortlist,
} from '../api/endpoints.js';
import Avatar from '../components/Avatar.jsx';
import Breakdown from '../components/Breakdown.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import Loader from '../components/Loader.jsx';
import MatchCircle from '../components/MatchCircle.jsx';
import { Select } from '../components/Field.jsx';
import {
  FOODS,
  GENDERS,
  LOOKING_FOR,
  OCCUPATIONS,
  SLEEP_SCHEDULES,
  labelOf,
} from '../constants.js';
import { useAuth } from '../context/AuthContext.jsx';
import { errorMessage, formatBudget } from '../utils.js';

const REPORT_REASONS = [
  'Fake or misleading profile',
  'Harassment or abuse',
  'Spam or scam',
  'Inappropriate content',
  'Other',
].map((reason) => ({ value: reason, label: reason }));

const yesNo = (value) => (value ? 'Yes' : 'No');

const cardStyle =
  'rounded-[28px] border border-[#E5DDC8] bg-[#FFFDF7] p-5 shadow-[0_12px_35px_rgba(48,55,25,0.06)] sm:p-7';

const sectionTitle =
  'text-2xl font-extrabold tracking-tight text-[#303719]';

const detailItem = (label, value, icon) => (
  <div
    key={label}
    className="flex items-center gap-3 rounded-2xl bg-[#F6F2E8] p-4"
  >
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8E8D9] text-lg">
      {icon}
    </span>
    <div className="min-w-0 flex-1">
      <dt className="text-xs font-medium text-[#89846F]">{label}</dt>
      <dd className="mt-1 break-words text-sm font-bold text-[#41491F]">
        {value ?? 'Not specified'}
      </dd>
    </div>
  </div>
);

function Eyebrow({ children, light = false }) {
  return (
    <p
      className={`mb-2 text-[10px] font-extrabold uppercase tracking-[0.24em] ${
        light ? 'text-[#D8D9B5]' : 'text-[#9A7958]'
      }`}
    >
      {children}
    </p>
  );
}

export default function ProfileDetails() {
  const { userId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const isSelf = String(user?.id) === userId;

  const [person, setPerson] = useState(null);
  const [match, setMatch] = useState(null);
  const [matchNote, setMatchNote] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');
  const [explanation, setExplanation] = useState(null);
  const [icebreakers, setIcebreakers] = useState(null);
  const [reporting, setReporting] = useState(false);
  const [report, setReport] = useState({
    reason: REPORT_REASONS[0].value,
    details: '',
  });
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;

    setLoading(true);
    setError('');
    setMatchNote('');
    setPerson(null);
    setMatch(null);
    setExplanation(null);
    setIcebreakers(null);
    setNotice('');

    Promise.all([
      profile.get(userId),
      isSelf
        ? Promise.resolve(null)
        : matches.get(userId).catch((e) => ({
            failure: errorMessage(e),
          })),
    ])
      .then(([profileData, matchData]) => {
        if (!active) return;

        setPerson(profileData);

        if (matchData?.failure) {
          setMatchNote(matchData.failure);
        } else {
          setMatch(matchData);
        }
      })
      .catch((e) => {
        if (active) setError(errorMessage(e));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [userId, isSelf]);

  const run = async (name, action) => {
    setBusy(name);
    setError('');
    setNotice('');

    try {
      await action();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy('');
    }
  };

  const sendInterest = () =>
    run('interest', async () => {
      const sent = await interests.send(userId);

      setMatch((current) => ({
        ...current,
        interestId: sent.id,
        interestStatus: sent.status,
        interestDirection: sent.direction,
      }));
    });

  const toggleShortlist = () =>
    run('shortlist', async () => {
      await (
        match.shortlisted
          ? shortlist.remove(userId)
          : shortlist.add(userId)
      );

      setMatch((current) => ({
        ...current,
        shortlisted: !current.shortlisted,
      }));
    });

  const explain = () =>
    run('explain', async () => {
      setExplanation(await ai.explain(userId));
    });

  const suggestIcebreakers = () =>
    run('icebreakers', async () => {
      setIcebreakers(await ai.icebreakers(userId));
    });

  const block = () => {
    if (
      !window.confirm(
        `Block ${person.name}? You will no longer see each other.`,
      )
    ) {
      return;
    }

    run('block', async () => {
      await safety.block(userId);
      navigate('/dashboard', { replace: true });
    });
  };

  const submitReport = (e) => {
    e.preventDefault();

    run('report', async () => {
      await safety.report({
        reportedId: Number(userId),
        reason: report.reason,
        details: report.details.trim() || null,
      });

      setReporting(false);
      setNotice('Thank you. Your report was sent to our team.');
    });
  };

  if (loading) return <Loader />;

  if (!person) {
    return (
      <main className="min-h-screen bg-[#F5EEDC] px-4 py-16">
        <div className="mx-auto max-w-3xl rounded-[28px] bg-[#FFFDF7] p-8 shadow-xl">
          <ErrorMessage message={error || 'Profile not found.'} />
          <Link
            to="/dashboard"
            className="mt-5 inline-flex font-bold text-[#687342] hover:text-[#303719]"
          >
            ← Back to matches
          </Link>
        </div>
      </main>
    );
  }

  const prefs = person.preferences;
  const canChat = match?.interestStatus === 'ACCEPTED';

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#F5EEDC] px-4 py-7 sm:px-6 sm:py-10">
      <div className="pointer-events-none absolute -left-36 top-40 h-80 w-80 rounded-full bg-[#E8DCC1]/60 blur-3xl" />
      <div className="pointer-events-none absolute -right-36 top-[650px] h-96 w-96 rounded-full bg-[#E8B5A4]/20 blur-3xl" />

      <div className="relative mx-auto max-w-6xl">
        {/* Top navigation */}
        <div className="mb-6 flex items-center justify-between">
          <Link
            to={isSelf ? '/dashboard' : '/search'}
            className="inline-flex items-center gap-2 rounded-full border border-[#DCD3BD] bg-[#FFFDF7] px-5 py-2.5 text-sm font-bold text-[#41491F] shadow-sm transition hover:-translate-x-1 hover:bg-white"
          >
            <span>←</span>
            Back
          </Link>

          <span className="hidden text-xs font-bold uppercase tracking-[0.2em] text-[#89846F] sm:block">
            FlatMate / Profile
          </span>
        </div>

        {/* Main profile hero */}
        <section className="relative overflow-hidden rounded-[34px] bg-[#303719] text-[#F8F0DC] shadow-[0_24px_65px_rgba(48,55,25,0.22)]">
          <div className="absolute -right-20 -top-28 h-80 w-80 rounded-full border-[55px] border-white/[0.035]" />
          <div className="absolute -bottom-36 right-1/3 h-80 w-80 rounded-full bg-[#6C7445]/20 blur-2xl" />
          <div className="absolute bottom-0 left-0 h-1.5 w-full bg-gradient-to-r from-[#E8B5A4] via-[#D59A76] to-[#A7AD79]" />

          <div className="relative p-6 sm:p-9 lg:p-11">
            <div className="mb-9 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F5EBD5] text-lg text-[#41491F]">
                  ⌂
                </span>
                <span className="text-sm font-black tracking-tight text-[#F5EBD5]">
                  FlatMate<span className="text-[#E8B5A4]">.</span>
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#E9E2CB]">
                  Community profile
                </span>
                {isSelf && (
                  <span className="rounded-full bg-[#E8B5A4] px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#4A2F27]">
                    Your profile
                  </span>
                )}
              </div>
            </div>

            <div className="grid items-center gap-9 lg:grid-cols-[1fr_auto]">
              <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:gap-8">
                <div className="relative shrink-0">
                  <div className="absolute -inset-2 rounded-[30px] border border-[#D8D9B5]/40 rotate-6" />
                  <div className="relative rounded-[26px] border-[5px] border-[#F5EBD5] bg-[#E9DDBD] p-1 shadow-2xl">
                    <Avatar
                      name={person.name}
                      url={person.photoUrl}
                      size="h-32 w-32 sm:h-40 sm:w-40"
                    />
                  </div>
                  <span className="absolute -bottom-3 -right-3 flex h-11 w-11 items-center justify-center rounded-2xl border-4 border-[#303719] bg-[#E8B5A4] text-xl text-[#41491F]">
                    ♡
                  </span>
                </div>

                <div className="min-w-0">
                  <Eyebrow light>Meet your potential flatmate</Eyebrow>
                  <h1 className="break-words text-4xl font-black leading-[1.05] tracking-tight text-[#FFF9E9] sm:text-5xl lg:text-6xl">
                    {person.name}
                    <span className="text-[#E8B5A4]">
                      {person.age ? `, ${person.age}` : ''}
                    </span>
                  </h1>

                  <p className="mt-4 text-sm font-medium text-[#D8D9B5]">
                    {labelOf(GENDERS, person.gender)} 
                    {person.occupation
                      ? `  ·  ${labelOf(OCCUPATIONS, person.occupation)}`
                      : ''}
                  </p>

                  <p className="mt-2 flex items-center gap-2 text-sm text-[#E9E2CB]">
                    <span className="text-[#E8B5A4]">⌖</span>
                    {[person.locality, person.city].filter(Boolean).join(', ') ||
                      'Location not specified'}
                  </p>

                  <div className="mt-6 flex flex-wrap gap-2">
                    <span className="rounded-full bg-[#F5EBD5] px-4 py-2 text-xs font-extrabold text-[#41491F]">
                      ₹ {formatBudget(person.budgetMin, person.budgetMax)} / month
                    </span>
                    <span className="rounded-full border border-[#D8D9B5]/30 bg-white/10 px-4 py-2 text-xs font-bold text-[#F5EBD5]">
                      {labelOf(LOOKING_FOR, person.lookingFor)}
                    </span>
                    {person.moveInDate && (
                      <span className="rounded-full border border-[#E8B5A4]/40 bg-[#E8B5A4]/15 px-4 py-2 text-xs font-bold text-[#F4CFC3]">
                        Move-in: {person.moveInDate}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {match && (
                <div className="flex items-center gap-4 rounded-[26px] border border-white/10 bg-white/[0.08] p-5 backdrop-blur-sm sm:gap-5 lg:min-w-[210px] lg:flex-col lg:text-center">
                  <div className="shrink-0 rounded-full bg-[#F5EBD5] p-2">
                    <MatchCircle score={match.score} size={94} />
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-[#FFF9E9]">
                      Your compatibility
                    </p>
                    <p className="mt-1 text-xs leading-5 text-[#D8D9B5]">
                      A look at how your living habits align.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {person.bio && (
              <div className="mt-10 grid gap-4 border-t border-white/15 pt-7 sm:grid-cols-[150px_1fr]">
                <div>
                  <Eyebrow light>A little about me</Eyebrow>
                  <p className="text-sm font-bold text-[#F5EBD5]">
                    Beyond the basics
                  </p>
                </div>
                <p className="max-w-3xl text-sm leading-7 text-[#E9E2CB]">
                  {person.bio}
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Notifications */}
        <div className="mt-5 space-y-3">
          <ErrorMessage message={error} />

          {notice && (
            <div className="rounded-2xl border border-[#C9D3B5] bg-[#E8EDDF] px-5 py-4 text-sm font-semibold text-[#52613A]">
              ✓ {notice}
            </div>
          )}

          {matchNote && (
            <div className="rounded-2xl border border-[#E5DDC8] bg-[#FFFDF7] p-5 text-sm leading-6 text-[#756F5D]">
              {matchNote}{' '}
              <Link
                to="/profile/setup"
                className="font-extrabold text-[#687342] underline underline-offset-4"
              >
                Complete your profile
              </Link>{' '}
              to see how well you match.
            </div>
          )}
        </div>

        {/* Self profile action */}
        {isSelf ? (
          <Link
            to="/profile/setup"
            className="mt-6 inline-flex w-full items-center justify-center gap-3 rounded-2xl bg-[#C97B63] px-6 py-4 text-sm font-extrabold text-white shadow-lg shadow-[#C97B63]/20 transition hover:-translate-y-0.5 hover:bg-[#B86A54] sm:w-auto"
          >
            Edit my profile <span>↗</span>
          </Link>
        ) : (
          match && (
            <>
              {/* Connect panel */}
              <section className="mt-6 overflow-hidden rounded-[28px] border border-[#E5DDC8] bg-[#FFFDF7] shadow-[0_12px_35px_rgba(48,55,25,0.06)]">
                <div className="flex flex-col gap-4 border-b border-[#E9E1D0] px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
                  <div>
                    <Eyebrow>Make the first move</Eyebrow>
                    <h2 className="text-xl font-black text-[#303719]">
                      Connect with {person.name}
                    </h2>
                  </div>
                  <span className="w-fit rounded-full bg-[#E9EBDD] px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#687342]">
                    Your next chapter starts here
                  </span>
                </div>

                <div className="flex flex-wrap gap-3 p-5 sm:p-7">
                  {canChat ? (
                    <Link
                      to={`/chat/${match.interestId}`}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#41491F] px-6 py-3.5 text-sm font-extrabold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-[#303719]"
                    >
                      Open chat <span>↗</span>
                    </Link>
                  ) : match.interestStatus ? (
                    <span className="inline-flex items-center rounded-xl bg-[#E9EBDD] px-5 py-3.5 text-sm font-extrabold text-[#52613A]">
                      {match.interestStatus === 'PENDING'
                        ? match.interestDirection === 'SENT'
                          ? '✓ Interest sent'
                          : 'Wants to connect: see Interests'
                        : 'Interest declined'}
                    </span>
                  ) : (
                    <button
                      type="button"
                      className="rounded-xl bg-[#41491F] px-6 py-3.5 text-sm font-extrabold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-[#303719] disabled:opacity-50"
                      disabled={busy === 'interest'}
                      onClick={sendInterest}
                    >
                      {busy === 'interest' ? 'Sending...' : '♡ Send interest'}
                    </button>
                  )}

                  <button
                    type="button"
                    className="rounded-xl border border-[#D9DDC9] bg-[#EFF0E5] px-5 py-3.5 text-sm font-extrabold text-[#52613A] transition hover:bg-[#E4E8D7] disabled:opacity-50"
                    disabled={busy === 'shortlist'}
                    onClick={toggleShortlist}
                  >
                    {match.shortlisted ? '♥ Saved to shortlist' : '♡ Save to shortlist'}
                  </button>

                  <button
                    type="button"
                    className="rounded-xl border border-[#E5DDC8] bg-[#F8F2E5] px-5 py-3.5 text-sm font-extrabold text-[#65523D] transition hover:bg-[#F0E6D3] disabled:opacity-50"
                    disabled={busy === 'explain'}
                    onClick={explain}
                  >
                    {busy === 'explain' ? 'Thinking...' : '✦ Why this match?'}
                  </button>

                  <button
                    type="button"
                    className="rounded-xl border border-[#E5DDC8] bg-[#F8F2E5] px-5 py-3.5 text-sm font-extrabold text-[#65523D] transition hover:bg-[#F0E6D3] disabled:opacity-50"
                    disabled={busy === 'icebreakers'}
                    onClick={suggestIcebreakers}
                  >
                    {busy === 'icebreakers'
                      ? 'Thinking...'
                      : 'Conversation starters'}
                  </button>

                  <div className="flex flex-1 flex-wrap gap-3 sm:justify-end">
                    <button
                      type="button"
                      className="rounded-xl border border-[#E9CFC5] bg-[#FBF0EC] px-5 py-3.5 text-sm font-extrabold text-[#AD6653] transition hover:bg-[#F5E2DA] disabled:opacity-50"
                      disabled={busy === 'block'}
                      onClick={block}
                    >
                      Block
                    </button>

                    <button
                      type="button"
                      className="rounded-xl border border-[#EBCBD5] bg-[#F9E9ED] px-5 py-3.5 text-sm font-extrabold text-[#B65C79] transition hover:bg-[#F3DCE4]"
                      onClick={() => setReporting(!reporting)}
                    >
                      Report
                    </button>
                  </div>
                </div>
              </section>

              {/* AI match explanation */}
              {explanation && (
                <section className="relative mt-5 overflow-hidden rounded-[28px] bg-[#41491F] p-6 text-[#F8F0DC] shadow-lg sm:p-8">
                  <div className="absolute -right-12 -top-16 h-48 w-48 rounded-full border-[30px] border-white/[0.06]" />
                  <div className="relative">
                    <Eyebrow light>Personalised match insights</Eyebrow>
                    <h2 className="text-2xl font-black">Why you could click</h2>
                    <p className="mt-4 max-w-3xl text-sm leading-7 text-[#E9E2CB]">
                      {explanation.explanation}
                    </p>
                    {!explanation.aiGenerated && (
                      <p className="mt-4 text-xs text-[#D8D9B5]">
                        Generated from your compatibility score breakdown.
                      </p>
                    )}
                  </div>
                </section>
              )}

              {/* Conversation starters */}
              {icebreakers && (
                <section className={`${cardStyle} mt-5`}>
                  <Eyebrow>Break the ice</Eyebrow>
                  <h2 className={sectionTitle}>Not sure what to say?</h2>
                  <p className="mt-2 text-sm text-[#89846F]">
                    Try one of these conversation starters.
                  </p>

                  <ul className="mt-6 grid gap-3 md:grid-cols-2">
                    {icebreakers.suggestions.map((suggestion, index) => (
                      <li
                        key={`${suggestion}-${index}`}
                        className="flex gap-4 rounded-2xl border border-[#EAE2D1] bg-[#F8F3E8] p-4 text-sm leading-6 text-[#5B503D]"
                      >
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#E8B5A4] text-xs font-black text-[#51372D]">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <span className="pt-1">{suggestion}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {/* Report form */}
              {reporting && (
                <form
                  onSubmit={submitReport}
                  className={`${cardStyle} mt-5 space-y-5`}
                >
                  <div>
                    <Eyebrow>Community safety</Eyebrow>
                    <h2 className={sectionTitle}>Report {person.name}</h2>
                    <p className="mt-2 text-sm text-[#89846F]">
                      Tell us why you are reporting this profile.
                    </p>
                  </div>

                  <Select
                    value={report.reason}
                    onChange={(reason) =>
                      setReport((current) => ({ ...current, reason }))
                    }
                    options={REPORT_REASONS}
                  />

                  <textarea
                    className="input min-h-28 w-full rounded-2xl border border-[#E5DDC8] bg-[#F8F3E8] p-4 text-sm text-[#41491F] outline-none transition focus:border-[#8B9566]"
                    maxLength={1000}
                    placeholder="Add details (optional)"
                    value={report.details}
                    onChange={(e) =>
                      setReport((current) => ({
                        ...current,
                        details: e.target.value,
                      }))
                    }
                  />

                  <div className="flex flex-wrap gap-3">
                    <button
                      type="submit"
                      className="rounded-xl bg-[#41491F] px-6 py-3 text-sm font-extrabold text-white transition hover:bg-[#303719] disabled:opacity-50"
                      disabled={busy === 'report'}
                    >
                      {busy === 'report' ? 'Sending...' : 'Send report'}
                    </button>

                    <button
                      type="button"
                      className="rounded-xl border border-[#E5DDC8] px-6 py-3 text-sm font-extrabold text-[#756F5D] transition hover:bg-[#F2EBDD]"
                      onClick={() => setReporting(false)}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              {/* Compatibility */}
              <section className={`${cardStyle} mt-5`}>
                <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <Eyebrow>Beyond first impressions</Eyebrow>
                    <h2 className={sectionTitle}>How you match</h2>
                    <p className="mt-2 max-w-xl text-sm leading-6 text-[#89846F]">
                      See which lifestyle preferences contribute to your compatibility.
                    </p>
                  </div>
                  <span className="rounded-full bg-[#E9EBDD] px-4 py-2 text-xs font-extrabold text-[#687342]">
                    Compatibility
                  </span>
                </div>

                <div className="rounded-2xl border border-[#EAE2D1] bg-[#F9F5EB] p-4 sm:p-6">
                  <Breakdown breakdown={match.breakdown} />
                </div>

                {match.dealBreakers?.length > 0 && (
                  <div className="mt-5 rounded-2xl border border-[#EBCBD5] bg-[#F9E9ED] p-5">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[#B65C79]">
                      Must-have differences
                    </p>
                    <p className="mt-2 text-sm leading-6 text-[#895267]">
                      Does not meet a must-have: {match.dealBreakers.join(', ')}
                    </p>
                  </div>
                )}

                {match.distanceKm != null && (
                  <div className="mt-5 flex items-center gap-3 border-t border-[#EAE2D1] pt-5">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E9EBDD] text-lg">
                      ⌖
                    </span>
                    <div>
                      <p className="text-xs text-[#89846F]">Distance</p>
                      <p className="text-sm font-extrabold text-[#41491F]">
                        Approximately {match.distanceKm} km from your area
                      </p>
                    </div>
                  </div>
                )}
              </section>
            </>
          )
        )}

        {/* Lifestyle preferences */}
        {prefs && (
          <section className={`${cardStyle} mt-5`}>
            <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
              <div>
                <Eyebrow>Everyday habits</Eyebrow>
                <h2 className={sectionTitle}>Lifestyle & preferences</h2>
                <p className="mt-2 max-w-xl text-sm leading-6 text-[#89846F]">
                  A little more about what sharing a home could look like.
                </p>
              </div>
              <span className="rounded-full bg-[#F5E5DE] px-4 py-2 text-xs font-extrabold text-[#A96553]">
                Daily life
              </span>
            </div>

            <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {[
                ['Food preference', labelOf(FOODS, prefs.food), '🍲'],
                [
                  'Sleep schedule',
                  labelOf(SLEEP_SCHEDULES, prefs.sleepSchedule),
                  '🌙',
                ],
                ['Smoking', yesNo(prefs.smoking), '🚭'],
                ['Drinking', yesNo(prefs.drinking), '🥤'],
                ['Cleanliness', `${prefs.cleanliness} / 5`, '✨'],
                ['Noise tolerance', `${prefs.noiseTolerance} / 5`, '🎧'],
                ['Guests allowed', yesNo(prefs.guestsAllowed), '🫶'],
                ['Pets', yesNo(prefs.pets), '🐾'],
                ['Works from home', yesNo(prefs.workFromHome), '💻'],
              ].map(([label, value, icon]) => detailItem(label, value, icon))}
            </dl>
          </section>
        )}

        {/* Footer */}
        <footer className="pb-8 pt-10 text-center">
          <div className="mx-auto mb-3 h-px max-w-24 bg-[#D8CEB2]" />
          <p className="text-xs font-bold tracking-[0.12em] text-[#89846F]">
            FIND YOUR SPACE. FIND YOUR PEOPLE.
          </p>
          <p className="mt-2 text-lg text-[#C97B63]">♡</p>
        </footer>
      </div>
    </main>
  );
}

