
import { useCallback, useEffect, useState } from 'react';
import { ai, matches } from '../api/endpoints.js';
import ErrorMessage from '../components/ErrorMessage.jsx';
import { Field, Select } from '../components/Field.jsx';
import Loader from '../components/Loader.jsx';
import MatchList from '../components/MatchList.jsx';
import Pagination from '../components/Pagination.jsx';
import { FOODS, GENDERS, OCCUPATIONS, SLEEP_SCHEDULES } from '../constants.js';
import { errorMessage } from '../utils.js';

const EMPTY = {
  city: '',
  locality: '',
  radiusKm: '',
  budgetMin: '',
  budgetMax: '',
  gender: '',
  occupation: '',
  ageMin: '',
  ageMax: '',
  smoking: '',
  drinking: '',
  food: '',
  sleepSchedule: '',
  pets: '',
  workFromHome: '',
};

const YES_NO = [
  { value: 'true', label: 'Yes' },
  { value: 'false', label: 'No' },
];

const fromApi = (filters) =>
  Object.fromEntries(
    Object.keys(EMPTY).map((key) => [
      key,
      filters[key] === null || filters[key] === undefined
        ? ''
        : String(filters[key]),
    ])
  );

const inputClass =
  'input w-full rounded-xl border border-[#D8CEB2] bg-[#FFFDF6] text-[#41491F] transition focus:border-[#C97B63] focus:ring-2 focus:ring-[#C97B63]/15';

function GroupHeading({ number, title, description }) {
  return (
    <div className="mb-5 flex items-start gap-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#41491F] font-serif text-sm font-bold text-[#F5EBD5]">
        {number}
      </span>
      <div>
        <h3 className="font-serif text-xl font-bold text-[#41491F]">
          {title}
        </h3>
        <p className="mt-1 text-xs leading-5 text-[#82796E]">
          {description}
        </p>
      </div>
    </div>
  );
}

export default function Search() {
  const [form, setForm] = useState(EMPTY);
  const [applied, setApplied] = useState(EMPTY);
  const [page, setPage] = useState(0);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [aiBusy, setAiBusy] = useState(false);
  const [aiNote, setAiNote] = useState('');

  const load = useCallback(async (filters, pageNumber) => {
    setLoading(true);
    setError('');

    try {
      setResult(await matches.search(filters, pageNumber));
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(applied, page);
  }, [load, applied, page]);

  const set = (key) => (value) =>
    setForm((f) => ({ ...f, [key]: value }));

  const input = (key) => ({
    value: form[key],
    onChange: (e) => set(key)(e.target.value),
  });

  const apply = (e) => {
    e.preventDefault();
    setAiNote('');
    setPage(0);
    setApplied({ ...form });
  };

  const reset = () => {
    setForm(EMPTY);
    setApplied(EMPTY);
    setPage(0);
    setAiNote('');
    setQuery('');
  };

  const askAi = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    setAiBusy(true);
    setError('');
    setAiNote('');

    try {
      const data = await ai.search(query.trim());
      const filters = fromApi(data.filters);

      setForm(filters);
      setApplied(filters);
      setPage(0);
      setResult(data.results);
      setLoading(false);

      setAiNote(
        data.aiGenerated
          ? 'Filters were set by AI from your sentence.'
          : 'AI is unavailable, so filters were read from keywords. Check them below.'
      );
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setAiBusy(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F5EBD5] px-4 py-8 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-[1320px]">

        {/* PAGE INTRO */}
        <section className="mb-9 flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#D8CEB2] bg-[#FFF9ED] px-4 py-2 text-[10px] font-black uppercase tracking-[0.22em] text-[#68734A]">
              <span className="h-2 w-2 rounded-full bg-[#E85D8F]" />
              DISCOVER YOUR PEOPLE
            </span>

            <h1 className="mt-5 font-serif text-4xl font-bold leading-tight text-[#41491F] sm:text-6xl">
              Find your next
              <br />
              <span
                className="font-semibold italic text-[#C56E59]"
                style={{ fontFamily: "'Cormorant Garamond', serif" }}
              >
                favorite flatmate.
              </span>
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-7 text-[#756A58] sm:text-base">
              Your space, your lifestyle, your kind of people.
              Find someone who feels right to share a home with.
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-[#D8CEB2] bg-[#FFF9ED] px-5 py-4 shadow-sm">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#41491F] text-xl text-[#E8B5A4]">
              ♡
            </span>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-[#C56E59]">
                YOUR SEARCH
              </p>
              <p className="mt-1 text-sm font-bold text-[#41491F]">
                Made around you.
              </p>
            </div>
          </div>
        </section>

        {/* AI SEARCH */}
        <section className="relative overflow-hidden rounded-[32px] bg-[#41491F] p-6 text-[#F5EBD5] shadow-[0_15px_35px_rgba(48,55,25,0.15)] sm:p-9 lg:p-10">
          <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full border-[35px] border-white/[0.06]" />
          <div className="pointer-events-none absolute -bottom-24 right-48 h-56 w-56 rounded-full bg-[#C97B63]/15" />

          <div className="relative z-10 flex flex-wrap items-start justify-between gap-5">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#A7AD79]/40 bg-[#596333] px-4 py-2 text-[10px] font-black uppercase tracking-[0.2em] text-[#F5EBD5]">
                <span className="text-[#E85D8F]">✦</span>
                SMART SEARCH
              </span>

              <h2 className="mt-5 font-serif text-3xl font-bold leading-tight text-[#000000] sm:text-4xl">
  Tell us who you're
  <br />
  <span
    className="font-semibold italic text-[#E8B5A4]"
    style={{ fontFamily: "'Cormorant Garamond', serif" }}
  >
    looking for.
  </span>
</h2>

              <p className="mt-3 max-w-lg text-sm leading-7 text-[#E5DFC9]">
                No need to fill every field. Just describe your ideal flatmate
                and let smart search help set your preferences.
              </p>
            </div>

            <div className="hidden h-24 w-24 items-center justify-center rounded-[28px] border border-white/15 bg-white/[0.07] text-5xl text-[#E8B5A4] lg:flex">
              ✧
            </div>
          </div>

          <form onSubmit={askAi} className="relative z-10 mt-7">
            <label
              htmlFor="smart-search"
              className="mb-2 block text-xs font-bold text-[#E9DDBD]"
            >
              Describe your ideal flatmate
            </label>

            <div className="flex flex-col gap-3 rounded-[22px] bg-[#FFF9ED] p-2 sm:flex-row">
              <input
                id="smart-search"
                className="min-w-0 flex-1 rounded-2xl border-0 bg-transparent px-4 py-3 text-sm text-[#41491F] outline-none placeholder:text-[#A39A8D] focus:ring-0"
                maxLength={300}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g. Quiet working flatmate near Vijay Nagar under ₹8000..."
                aria-label="Describe who you are looking for"
              />

              <button
                type="submit"
                className="rounded-2xl bg-[#E85D8F] px-7 py-3.5 text-sm font-extrabold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#D94B7E] disabled:cursor-not-allowed disabled:opacity-50"
                disabled={aiBusy || !query.trim()}
              >
                {aiBusy ? 'Thinking…' : '✦ Search with AI'}
              </button>
            </div>
          </form>

          {aiNote && (
            <p className="relative z-10 mt-4 rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-xs leading-5 text-[#F5EBD5]">
              <span className="mr-2 text-[#E8B5A4]">✦</span>
              {aiNote}
            </p>
          )}

          <p className="relative z-10 mt-4 text-[10px] font-semibold tracking-wide text-[#D5C9A9]">
            TIP: Mention a location, budget or lifestyle preference for better results.
          </p>
        </section>

        {/* MANUAL FILTERS */}
        <section className="mt-10 overflow-hidden rounded-[30px] border border-[#D8CEB2] bg-[#FFF9ED] shadow-[0_10px_30px_rgba(65,73,31,0.07)]">

          <div className="relative overflow-hidden bg-[#E9DDBD] px-6 py-7 sm:px-9">
            <div className="pointer-events-none absolute -right-8 -top-16 h-40 w-40 rounded-full border-[22px] border-[#41491F]/[0.06]" />

            <div className="relative flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.23em] text-[#C56E59]">
                  MAKE IT YOURS
                </p>
                <h2 className="mt-2 font-serif text-3xl font-bold text-[#41491F] sm:text-4xl">
                  Set your preferences.
                </h2>
                <p className="mt-2 text-sm text-[#756A58]">
                  Fine-tune your search to find a better fit.
                </p>
              </div>

              <span className="rounded-full border border-[#C9BE9F] bg-[#FFF9ED] px-4 py-2 text-xs font-extrabold text-[#41491F]">
                15 FILTERS
              </span>
            </div>
          </div>

          <form onSubmit={apply} className="space-y-5 p-5 sm:p-8">

            {/* LOCATION AND BUDGET */}
            <div className="rounded-[24px] border border-[#E5D8BA] bg-[#F8F0DC] p-5 sm:p-7">
              <GroupHeading
                number="01"
                title="Location & budget"
                description="Where would you like to live, and what is your monthly budget?"
              />

              <div className="grid gap-x-5 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
                <Field label="City">
                  {(id) => (
                    <input
                      id={id}
                      className={inputClass}
                      placeholder="e.g. Indore"
                      {...input('city')}
                    />
                  )}
                </Field>

                <Field label="Area / locality">
                  {(id) => (
                    <input
                      id={id}
                      className={inputClass}
                      placeholder="e.g. Vijay Nagar"
                      {...input('locality')}
                    />
                  )}
                </Field>

                <Field label="Within (km)">
                  {(id) => (
                    <input
                      id={id}
                      type="number"
                      min={0.5}
                      step={0.5}
                      placeholder="Distance"
                      className={inputClass}
                      {...input('radiusKm')}
                    />
                  )}
                </Field>

                <Field label="Budget from (₹)">
                  {(id) => (
                    <input
                      id={id}
                      type="number"
                      min={0}
                      placeholder="Minimum budget"
                      className={inputClass}
                      {...input('budgetMin')}
                    />
                  )}
                </Field>

                <Field label="Budget up to (₹)">
                  {(id) => (
                    <input
                      id={id}
                      type="number"
                      min={0}
                      placeholder="Maximum budget"
                      className={inputClass}
                      {...input('budgetMax')}
                    />
                  )}
                </Field>
              </div>
            </div>

            {/* ABOUT THE FLATMATE */}
            <div className="rounded-[24px] border border-[#D8CEB2] bg-[#F3F1E5] p-5 sm:p-7">
              <GroupHeading
                number="02"
                title="About your flatmate"
                description="Choose the age group, gender and occupation you prefer."
              />

              <div className="grid gap-x-5 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
                <Field label="Gender">
                  {(id) => (
                    <Select
                      id={id}
                      value={form.gender}
                      onChange={set('gender')}
                      options={GENDERS}
                      placeholder="Any gender"
                    />
                  )}
                </Field>

                <Field label="Occupation">
                  {(id) => (
                    <Select
                      id={id}
                      value={form.occupation}
                      onChange={set('occupation')}
                      options={OCCUPATIONS}
                      placeholder="Any occupation"
                    />
                  )}
                </Field>

                <Field label="Age from">
                  {(id) => (
                    <input
                      id={id}
                      type="number"
                      min={18}
                      placeholder="Minimum age"
                      className={inputClass}
                      {...input('ageMin')}
                    />
                  )}
                </Field>

                <Field label="Age to">
                  {(id) => (
                    <input
                      id={id}
                      type="number"
                      min={18}
                      placeholder="Maximum age"
                      className={inputClass}
                      {...input('ageMax')}
                    />
                  )}
                </Field>
              </div>
            </div>

            {/* LIFESTYLE */}
            <div className="rounded-[24px] border border-[#E8D5D5] bg-[#FAF0EB] p-5 sm:p-7">
              <GroupHeading
                number="03"
                title="Lifestyle & habits"
                description="Small everyday habits can make a big difference when sharing a home."
              />

              <div className="grid gap-x-5 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
                <Field label="Food preference">
                  {(id) => (
                    <Select
                      id={id}
                      value={form.food}
                      onChange={set('food')}
                      options={FOODS}
                      placeholder="Any preference"
                    />
                  )}
                </Field>

                <Field label="Sleep schedule">
                  {(id) => (
                    <Select
                      id={id}
                      value={form.sleepSchedule}
                      onChange={set('sleepSchedule')}
                      options={SLEEP_SCHEDULES}
                      placeholder="Any schedule"
                    />
                  )}
                </Field>

                <Field label="Smokes">
                  {(id) => (
                    <Select
                      id={id}
                      value={form.smoking}
                      onChange={set('smoking')}
                      options={YES_NO}
                      placeholder="Doesn't matter"
                    />
                  )}
                </Field>

                <Field label="Drinks">
                  {(id) => (
                    <Select
                      id={id}
                      value={form.drinking}
                      onChange={set('drinking')}
                      options={YES_NO}
                      placeholder="Doesn't matter"
                    />
                  )}
                </Field>

                <Field label="Pets">
                  {(id) => (
                    <Select
                      id={id}
                      value={form.pets}
                      onChange={set('pets')}
                      options={YES_NO}
                      placeholder="Doesn't matter"
                    />
                  )}
                </Field>

                <Field label="Works from home">
                  {(id) => (
                    <Select
                      id={id}
                      value={form.workFromHome}
                      onChange={set('workFromHome')}
                      options={YES_NO}
                      placeholder="Doesn't matter"
                    />
                  )}
                </Field>
              </div>
            </div>

            {/* FILTER ACTIONS */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E8DFC9] pt-6">
              <p className="max-w-sm text-xs leading-5 text-[#82796E]">
                You can leave any preference blank to keep your search flexible.
              </p>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={reset}
                  className="rounded-full border border-[#D8CEB2] bg-transparent px-6 py-3.5 text-sm font-bold text-[#5B4636] transition hover:border-[#C97B63] hover:bg-[#FAF0EB]"
                >
                  Clear all
                </button>

                <button
                  type="submit"
                  className="rounded-full bg-[#41491F] px-8 py-3.5 text-sm font-extrabold text-[#FFF9ED] shadow-md transition hover:-translate-y-0.5 hover:bg-[#303719] hover:shadow-lg"
                >
                  Apply filters <span className="ml-2 text-[#E8B5A4]">↗</span>
                </button>
              </div>
            </div>
          </form>
        </section>

        {/* SEARCH RESULTS */}
        <section className="mt-14">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.23em] text-[#C56E59]">
                A LITTLE CLOSER TO HOME
              </p>

              <h2 className="mt-2 font-serif text-3xl font-bold text-[#41491F] sm:text-4xl">
                Search <span
                  className="font-semibold italic text-[#C56E59]"
                  style={{ fontFamily: "'Cormorant Garamond', serif" }}
                >
                  results.
                </span>
              </h2>

              <p className="mt-2 text-sm text-[#756A58]">
                People who could be a good fit for your next home.
              </p>
            </div>

            <span className="rounded-full border border-[#D8CEB2] bg-[#FFF9ED] px-4 py-2 text-[10px] font-black uppercase tracking-widest text-[#68734A]">
              ✦ YOUR DISCOVERIES
            </span>
          </div>

          <ErrorMessage
            message={error}
            onRetry={() => load(applied, page)}
          />

          {loading && (
            <div className="rounded-[26px] border border-[#D8CEB2] bg-[#FFF9ED] px-5 py-14 text-center">
              <Loader label="Finding your flatmates…" />
            </div>
          )}

          {!loading && result && (
            <>
              <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-[22px] bg-[#41491F] px-6 py-5 text-[#F5EBD5] shadow-md">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#D5C9A9]">
                    YOUR DISCOVERIES
                  </p>
                  <p className="mt-1 text-lg font-bold">
                    {result.totalElements}{' '}
                    {result.totalElements === 1 ? 'person' : 'people'} found
                  </p>
                </div>

                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#E85D8F]/15 text-2xl text-[#E85D8F]">
                  ♥
                </span>
              </div>

              {result.content.length === 0 ? (
                <div className="rounded-[30px] border border-[#D8CEB2] bg-[#FFF9ED] px-6 py-14 text-center shadow-sm">
                  <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-[26px] bg-[#41491F] text-4xl text-[#E8B5A4]">
                    ⌕
                  </div>

                  <p className="mt-6 text-[10px] font-black uppercase tracking-[0.2em] text-[#C56E59]">
                    NOTHING HERE YET
                  </p>

                  <h3 className="mt-2 font-serif text-3xl font-bold text-[#41491F]">
                    No matches found.
                  </h3>

                  <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[#82796E]">
                    Try relaxing a few filters or widening your location
                    and budget to discover more potential flatmates.
                  </p>

                  <button
                    type="button"
                    onClick={reset}
                    className="mt-7 rounded-full bg-[#41491F] px-7 py-3.5 text-sm font-extrabold text-white transition hover:bg-[#303719]"
                  >
                    Clear filters ↗
                  </button>
                </div>
              ) : (
                <>
                  <MatchList
                    matches={result.content}
                    onChange={(content) =>
                      setResult({ ...result, content })
                    }
                  />

                  <div className="mt-7">
                    <Pagination
                      page={result.page}
                      totalPages={result.totalPages}
                      onChange={setPage}
                    />
                  </div>
                </>
              )}
            </>
          )}
        </section>

        {/* BOTTOM SIGNATURE */}
        <div className="mt-14 flex flex-wrap items-center justify-between gap-3 border-t border-[#D8CEB2] py-6">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#82796E]">
            FIND YOUR SPACE. FIND YOUR PEOPLE.
          </p>

          <p
            className="font-serif text-lg font-bold italic text-[#C56E59]"
            style={{ fontFamily: "'Cormorant Garamond', serif" }}
          >
            Made for belonging. ♥
          </p>
        </div>
      </div>
    </main>
  );
}
