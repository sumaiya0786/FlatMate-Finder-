
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { matches, profile } from '../api/endpoints.js';
import ErrorMessage from '../components/ErrorMessage.jsx';
import Loader from '../components/Loader.jsx';
import MatchList from '../components/MatchList.jsx';
import Pagination from '../components/Pagination.jsx';
import { errorMessage } from '../utils.js';

export default function Dashboard() {
  const [complete, setComplete] = useState(null);
  const [page, setPage] = useState(0);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async (pageNumber) => {
    setLoading(true);
    setError('');

    try {
      const mine = await profile.mine();
      setComplete(mine.complete);

      if (mine.complete) {
        setResult(await matches.list(pageNumber));
      }
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(page);
  }, [load, page]);

  return (
    <main className="min-h-screen bg-[#F5EBD5] px-4 py-8 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-[1320px]">

        {/* HERO */}
        <section className="relative overflow-hidden rounded-[32px] bg-[#41491F] px-7 py-12 text-[#F5EBD5] shadow-xl sm:px-12 sm:py-16 lg:px-16">
          <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full border-[45px] border-[#A7AD79]/15" />
          <div className="pointer-events-none absolute -bottom-32 right-48 h-72 w-72 rounded-full bg-[#C97B63]/20" />
          <div className="pointer-events-none absolute right-10 top-16 hidden h-40 w-40 rounded-full border border-[#E8B5A4]/30 lg:block" />

          <div className="relative z-10 max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#A7AD79]/50 bg-[#596333] px-4 py-2 text-[10px] font-bold uppercase tracking-[0.22em] text-[#F5EBD5]">
              <span className="h-2 w-2 rounded-full bg-[#E85D8F]" />
              YOUR PERSONAL SPACE
            </span>

          <h1 className="mt-7 font-serif text-4xl font-bold leading-[1.15] tracking-tight text-[#E8E2CF] sm:text-6xl">
  Find your people.
  <br />
  <span
    className="font-semibold italic text-[#E8B5A4]"
    style={{ fontFamily: "'Cormorant Garamond', serif" }}
  >
    Feel at home.
  </span>
</h1>

            <p className="mt-5 max-w-xl text-sm leading-7 text-[#E8E2CF] sm:text-base">
              A home is more than four walls. Discover people whose
              routines, lifestyle and little habits feel right with yours.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/search"
                className="inline-flex items-center gap-3 rounded-full bg-[#E85D8F] px-7 py-3.5 text-sm font-extrabold text-white shadow-lg transition hover:-translate-y-1 hover:bg-[#D94B7E]"
              >
                Explore flatmates <span>↗</span>
              </Link>

              <Link
                to="/profile/setup"
                className="inline-flex items-center gap-2 rounded-full border border-[#D5C9A9]/50 px-7 py-3.5 text-sm font-bold text-[#F5EBD5] transition hover:bg-white/10"
              >
                Edit my profile
              </Link>
            </div>
          </div>

          <div className="relative z-10 mt-10 flex flex-wrap gap-3 lg:absolute lg:bottom-12 lg:right-12 lg:mt-0 lg:max-w-[300px] lg:justify-end">
            <div className="rounded-2xl border border-white/15 bg-[#596333]/80 px-5 py-4 backdrop-blur-sm">
              <p className="text-2xl font-black text-[#F5EBD5]">♡</p>
              <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-[#E8B5A4]">
                Shared spaces
              </p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-[#C97B63] px-5 py-4 shadow-lg">
              <p className="font-serif text-2xl font-bold italic text-white">
                Your vibe.
              </p>
              <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-white/80">
                Your people.
              </p>
            </div>
          </div>
        </section>

        {/* SECTION HEADING */}
        <section className="mt-14 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.25em] text-[#C56E59]">
              A LITTLE CLOSER TO HOME
            </p>

            <h2 className="mt-2 font-serif text-4xl font-bold text-[#41491F] sm:text-5xl">
              Your <span
                className="font-semibold italic text-[#C56E59]"
                style={{ fontFamily: "'Cormorant Garamond', serif" }}
              >
                matches.
              </span>
            </h2>

            <p className="mt-3 max-w-lg text-sm leading-7 text-[#756A58]">
              Meet people who could turn an ordinary living space
              into a place you love coming back to.
            </p>
          </div>

          <Link
            to="/search"
            className="rounded-full border border-[#41491F] px-5 py-3 text-xs font-extrabold text-[#41491F] transition hover:bg-[#41491F] hover:text-white"
          >
            Discover more ↗
          </Link>
        </section>

        {/* CONTENT */}
        <div className="mt-8">
          <ErrorMessage
            message={error}
            onRetry={() => load(page)}
          />

          {loading && (
            <div className="rounded-[28px] border border-[#D8CEB2] bg-[#FBF7EB] px-5 py-14 text-center">
              <Loader label="Finding your matches…" />
            </div>
          )}

          {!loading && complete === false && (
            <div className="relative overflow-hidden rounded-[30px] bg-[#E9DDBD] px-6 py-14 text-center sm:px-12">
              <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-[#C97B63]/15" />

              <div className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-[26px] bg-[#41491F] text-4xl text-[#E8B5A4] shadow-lg">
                ♡
              </div>

              <p className="relative mt-6 text-[10px] font-black uppercase tracking-[0.25em] text-[#C56E59]">
                ONE LAST STEP
              </p>

              <h2 className="relative mt-3 font-serif text-3xl font-bold text-[#41491F] sm:text-4xl">
                Your story starts here.
              </h2>

              <p className="relative mx-auto mt-4 max-w-md text-sm leading-7 text-[#756A58]">
                Add your budget, preferred area, lifestyle and requirements
                so we can find people who fit your expectations.
              </p>

              <Link
                to="/profile/setup"
                className="relative mt-8 inline-flex items-center gap-3 rounded-full bg-[#41491F] px-8 py-4 text-sm font-extrabold text-white shadow-lg transition hover:-translate-y-1 hover:bg-[#303719]"
              >
                Complete my profile <span>↗</span>
              </Link>
            </div>
          )}

          {!loading && result && result.content.length === 0 && (
            <div className="rounded-[30px] border border-[#D8CEB2] bg-[#FBF7EB] px-6 py-14 text-center sm:px-12">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-[26px] bg-[#41491F] text-4xl text-[#E8B5A4]">
                ⌕
              </div>

              <h2 className="mt-6 font-serif text-3xl font-bold text-[#41491F] sm:text-4xl">
                No matches just yet.
              </h2>

              <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-[#756A58]">
                Try widening your budget or distance, or relaxing a
                must-have requirement to discover more potential flatmates.
              </p>

              <Link
                to="/profile/setup"
                className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#C97B63] px-8 py-4 text-sm font-extrabold text-white transition hover:-translate-y-1 hover:bg-[#B96852]"
              >
                Edit requirements <span>↗</span>
              </Link>
            </div>
          )}

          {!loading && result && result.content.length > 0 && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#41491F] px-6 py-5 text-[#F5EBD5] shadow-md">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D5C9A9]">
                    YOUR DISCOVERIES
                  </p>
                  <p className="mt-1 text-sm font-semibold">
                    {result.content.length} potential matches on this page
                  </p>
                </div>
                <span className="text-2xl text-[#E85D8F]">♥</span>
              </div>

              <MatchList
                matches={result.content}
                onChange={(content) =>
                  setResult({ ...result, content })
                }
              />

              <Pagination
                page={result.page}
                totalPages={result.totalPages}
                onChange={setPage}
              />
            </div>
          )}
        </div>

        {/* FOOTER LINE */}
        <div className="mt-16 flex flex-wrap items-center justify-between gap-3 border-t border-[#D8CEB2] py-6">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#82796E]">
            FIND YOUR SPACE. FIND YOUR PEOPLE.
          </p>
          <p className="font-serif text-lg font-bold italic text-[#C56E59]">
            Made for belonging. ♥
          </p>
        </div>
      </div>
    </main>
  );
}
