
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { shortlist } from '../api/endpoints.js';
import ErrorMessage from '../components/ErrorMessage.jsx';
import Loader from '../components/Loader.jsx';
import ProfileRow from '../components/ProfileRow.jsx';
import { errorMessage } from '../utils.js';

export default function Shortlist() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const [removingId, setRemovingId] = useState(null);

  const load = useCallback(async () => {
    setError('');
    try {
      setItems(await shortlist.list());
    } catch (e) {
      setError(errorMessage(e));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const remove = async (userId) => {
    setError('');
    setRemovingId(userId);

    try {
      await shortlist.remove(userId);
      setItems((current) =>
        current.filter((person) => person.userId !== userId)
      );
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <main className="min-h-screen bg-[#F5EBD5] px-4 py-8 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-[1120px]">

        {/* HERO */}
        <section className="relative overflow-hidden rounded-[32px] bg-[#41491F] px-7 py-11 text-[#F5EBD5] shadow-[0_15px_35px_rgba(48,55,25,0.14)] sm:px-11 sm:py-14">

          <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full border-[38px] border-white/[0.06]" />
          <div className="pointer-events-none absolute -bottom-24 right-44 h-56 w-56 rounded-full bg-[#C97B63]/15" />
          <div className="pointer-events-none absolute right-20 top-16 hidden h-28 w-28 rounded-full border border-[#E8B5A4]/25 sm:block" />

          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#A7AD79]/40 bg-[#596333] px-4 py-2 text-[10px] font-black uppercase tracking-[0.2em]">
              <span className="text-[#E85D8F]">♥</span>
              YOUR SAVED PEOPLE
            </span>

            <h1 className="mt-6 font-serif text-4xl font-bold leading-tight sm:text-6xl">
              Some people
              <br />
              are worth
              <span
                className="ml-2 font-semibold italic text-[#E8B5A4]"
                style={{ fontFamily: "'Cormorant Garamond', serif" }}
              >
                keeping close.
              </span>
            </h1>

            <p className="mt-4 max-w-lg text-sm leading-7 text-[#E5DFC9] sm:text-base">
              Keep interesting people close. Revisit their profiles,
              explore your options and connect when the time feels right.
            </p>

            <Link
              to="/dashboard"
              className="mt-7 inline-flex items-center gap-3 rounded-full bg-[#E85D8F] px-7 py-3.5 text-sm font-extrabold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-[#D94B7E]"
            >
              Explore your matches <span>↗</span>
            </Link>
          </div>

          {/* SAVED COUNT */}
          <div className="relative z-10 mt-9 flex flex-wrap gap-3 lg:absolute lg:bottom-12 lg:right-12 lg:mt-0">
            <div className="min-w-[150px] rounded-2xl border border-white/15 bg-white/[0.08] px-5 py-4 backdrop-blur-sm">
              <p className="font-serif text-4xl font-bold text-[#F5EBD5]">
                {items ? items.length : '—'}
              </p>
              <p className="mt-1 text-[9px] font-black uppercase tracking-[0.2em] text-[#E8B5A4]">
                Saved profiles
              </p>
            </div>

            <div className="flex min-w-[120px] items-center justify-center rounded-2xl bg-[#C97B63] px-5 py-4">
              <div>
                <p className="font-serif text-2xl font-bold italic text-white">
                  Your list.
                </p>
                <p className="mt-1 text-[9px] font-bold uppercase tracking-widest text-white/80">
                  Your choices.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION HEADING */}
        <section className="mb-6 mt-12 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.23em] text-[#C56E59]">
              YOUR PERSONAL COLLECTION
            </p>

            <h2 className="mt-2 font-serif text-3xl font-bold text-[#41491F] sm:text-4xl">
              Saved <span
                className="font-semibold italic text-[#C56E59]"
                style={{ fontFamily: "'Cormorant Garamond', serif" }}
              >
                profiles.
              </span>
            </h2>

            <p className="mt-2 text-sm leading-6 text-[#756A58]">
              The people who caught your attention.
            </p>
          </div>

          {items && items.length > 0 && (
            <span className="rounded-full border border-[#D8CEB2] bg-[#FFF9ED] px-4 py-2 text-xs font-extrabold text-[#68734A]">
              ♥ {items.length} {items.length === 1 ? 'saved person' : 'saved people'}
            </span>
          )}
        </section>

        {/* ERROR */}
        <ErrorMessage message={error} onRetry={load} />

        {/* LOADING */}
        {!items && !error && (
          <div className="rounded-[28px] border border-[#D8CEB2] bg-[#FFF9ED] px-5 py-14 text-center">
            <Loader label="Gathering your saved profiles…" />
          </div>
        )}

        {/* EMPTY STATE */}
        {items && items.length === 0 && (
          <div className="relative overflow-hidden rounded-[30px] border border-[#D8CEB2] bg-[#FFF9ED] px-6 py-14 text-center shadow-sm sm:px-12">

            <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-[#E9DDBD]/70" />
            <div className="pointer-events-none absolute -bottom-20 -left-12 h-48 w-48 rounded-full border-[25px] border-[#41491F]/[0.04]" />

            <div className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-[26px] bg-[#41491F] text-4xl text-[#E85D8F] shadow-lg">
              ♡
            </div>

            <p className="relative mt-6 text-[10px] font-black uppercase tracking-[0.22em] text-[#C56E59]">
              ROOM FOR NEW CONNECTIONS
            </p>

            <h2 className="relative mt-3 font-serif text-3xl font-bold text-[#41491F] sm:text-4xl">
              Your list is waiting.
            </h2>

            <p className="relative mx-auto mt-3 max-w-md text-sm leading-7 text-[#82796E]">
              You haven't saved anyone yet. Browse your matches and
              use the Save option to keep interesting profiles here.
            </p>

            <Link
              to="/dashboard"
              className="relative mt-7 inline-flex items-center gap-3 rounded-full bg-[#C97B63] px-7 py-3.5 text-sm font-extrabold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#B96852]"
            >
              Browse matches <span>↗</span>
            </Link>
          </div>
        )}

        {/* SAVED PROFILE CARDS */}
        {items && items.length > 0 && (
          <div className="grid gap-4">
            {items.map((person) => (
              <article
                key={person.userId}
                className="group relative overflow-hidden rounded-[26px] border border-[#D8CEB2] bg-[#FFF9ED] p-4 shadow-[0_6px_22px_rgba(65,73,31,0.05)] transition-all duration-300 hover:-translate-y-1 hover:border-[#A7AD79] hover:shadow-[0_15px_32px_rgba(65,73,31,0.12)] sm:p-5"
              >
                <div className="absolute bottom-0 left-0 top-0 w-1 bg-gradient-to-b from-[#E85D8F] via-[#C97B63] to-[#41491F]" />

                <div className="flex flex-wrap items-center justify-between gap-4 pl-2">
                  <div className="min-w-0 flex-1">
                    <ProfileRow profile={person} />
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to={`/profiles/${person.userId}`}
                      className="inline-flex items-center gap-2 rounded-full bg-[#41491F] px-5 py-3 text-xs font-extrabold text-[#FFF9ED] shadow-sm transition hover:-translate-y-0.5 hover:bg-[#303719]"
                    >
                      View profile <span className="text-[#E8B5A4]">↗</span>
                    </Link>

                    <button
                      type="button"
                      disabled={removingId === person.userId}
                      onClick={() => remove(person.userId)}
                      className="inline-flex items-center gap-2 rounded-full border border-[#E8C9CC] bg-[#FAE8E9] px-5 py-3 text-xs font-extrabold text-[#AD5865] transition hover:border-[#D99AA4] hover:bg-[#F5DADD] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {removingId === person.userId ? 'Removing…' : '♥ Remove'}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* FOOTER */}
        <div className="mt-14 flex flex-wrap items-center justify-between gap-3 border-t border-[#D8CEB2] py-6">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#82796E]">
            KEEP THE CONNECTIONS THAT MATTER.
          </p>

          <p
            className="font-serif text-lg font-bold italic text-[#C56E59]"
            style={{ fontFamily: "'Cormorant Garamond', serif" }}
          >
            Saved with love. ♥
          </p>
        </div>
      </div>
    </main>
  );
}
