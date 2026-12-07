
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ai, profile } from '../api/endpoints.js';
import BasicsStep from '../components/BasicsStep.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import LifestyleStep from '../components/LifestyleStep.jsx';
import Loader from '../components/Loader.jsx';
import RequirementsStep from '../components/RequirementsStep.jsx';
import { REQUIREMENT_FIELDS } from '../constants.js';
import { errorMessage } from '../utils.js';

const STEPS = [
  { label: 'Basics', description: 'Your personal details', number: '01', icon: '♙' },
  { label: 'Lifestyle', description: 'Your everyday habits', number: '02', icon: '✧' },
  { label: 'Requirements', description: 'Your ideal flatmate', number: '03', icon: '♡' },
];

const DEFAULT_PREFS = {
  smoking: false,
  drinking: false,
  food: 'VEG',
  sleepSchedule: 'EARLY_BIRD',
  cleanliness: 3,
  guestsAllowed: true,
  pets: false,
  noiseTolerance: 3,
  genderPreference: 'ANY',
  workFromHome: false,
};

const EMPTY_BASICS = {
  name: '',
  age: '',
  gender: '',
  occupation: '',
  city: '',
  locality: '',
  latitude: '',
  longitude: '',
  budgetMin: '',
  budgetMax: '',
  moveInDate: '',
  lookingFor: '',
};

const toProfileRequest = (basics, bio) => ({
  name: basics.name.trim(),
  age: Number(basics.age),
  gender: basics.gender,
  occupation: basics.occupation,
  bio: bio.trim() || null,
  city: basics.city.trim(),
  locality: basics.locality.trim(),
  latitude: Number(basics.latitude),
  longitude: Number(basics.longitude),
  budgetMin: Number(basics.budgetMin),
  budgetMax: Number(basics.budgetMax),
  moveInDate: basics.moveInDate,
  lookingFor: basics.lookingFor,
});

const basicsFrom = (p) =>
  Object.fromEntries(
    Object.keys(EMPTY_BASICS).map((key) => [key, p?.[key] ?? ''])
  );

const requirementsFrom = (saved) =>
  Object.fromEntries(
    REQUIREMENT_FIELDS.map((field) => {
      const found = saved.find((r) => r.category === field.category);

      return [
        field.category,
        {
          enabled: Boolean(found),
          value: found?.value ?? field.initial ?? '',
          ageMin: found?.ageMin ?? 22,
          ageMax: found?.ageMax ?? 30,
          radiusKm: found?.radiusKm ?? 5,
          importance: found?.importance ?? 'IMPORTANT',
        },
      ];
    })
  );

const toRequirementDtos = (reqs) =>
  REQUIREMENT_FIELDS.filter((field) => reqs[field.category].enabled).map(
    (field) => {
      const req = reqs[field.category];

      return {
        category: field.category,
        importance: req.importance,
        value: field.kind === 'select' ? req.value : null,
        ageMin: field.kind === 'age' ? Number(req.ageMin) : null,
        ageMax: field.kind === 'age' ? Number(req.ageMax) : null,
        radiusKm: field.kind === 'radius' ? Number(req.radiusKm) : null,
      };
    }
  );

export default function ProfileSetup() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState(0);
  const [mine, setMine] = useState(null);
  const [basics, setBasics] = useState(EMPTY_BASICS);
  const [prefs, setPrefs] = useState(DEFAULT_PREFS);
  const [bio, setBio] = useState('');
  const [reqs, setReqs] = useState(() => requirementsFrom([]));
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    profile
      .mine()
      .then((data) => {
        setMine(data);
        setBasics(basicsFrom(data.profile));
        setBio(data.profile?.bio ?? '');

        if (data.profile?.preferences) {
          setPrefs(data.profile.preferences);
        }

        setReqs(requirementsFrom(data.requirements));
      })
      .catch((e) => setError(errorMessage(e)))
      .finally(() => setLoading(false));
  }, []);

  const run = async (name, action) => {
    setBusy(name);
    setError('');

    try {
      await action();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy('');
    }
  };

  const saveBasics = () =>
    run('save', async () => {
      setMine(await profile.save(toProfileRequest(basics, bio)));
      setStep(1);
    });

  const saveLifestyle = () =>
    run('save', async () => {
      let data = await profile.savePreferences(prefs);

      if (bio.trim() !== (data.profile.bio ?? '')) {
        data = await profile.save(
          toProfileRequest(basicsFrom(data.profile), bio)
        );
      }

      setMine(data);
      setStep(2);
    });

  const saveRequirements = () =>
    run('save', async () => {
      await profile.saveRequirements(toRequirementDtos(reqs));
      navigate('/dashboard');
    });

  const uploadPhoto = (file) =>
    run('photo', async () => {
      setMine(await profile.uploadPhoto(file));
    });

  const generateBio = () =>
    run('bio', async () => {
      setBio((await ai.bio()).bio);
    });

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F5EBD5] px-4">
        <div className="rounded-[28px] border border-[#D8CEB2] bg-[#FFF9ED] px-10 py-12 text-center shadow-sm">
          <Loader label="Preparing your profile…" />
        </div>
      </main>
    );
  }

  const progress = ((step + 1) / 3) * 100;

  return (
    <main className="min-h-screen bg-[#F5EBD5] px-4 py-8 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-[1080px]">

        {/* HERO */}
        <section className="relative overflow-hidden rounded-[32px] bg-[#41491F] px-7 py-10 text-[#F5EBD5] shadow-[0_15px_35px_rgba(48,55,25,0.14)] sm:px-11 sm:py-14">

          <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full border-[38px] border-white/[0.06]" />
          <div className="pointer-events-none absolute -bottom-24 right-44 h-56 w-56 rounded-full bg-[#C97B63]/15" />
          <div className="pointer-events-none absolute right-16 top-16 hidden h-28 w-28 rounded-full border border-[#E8B5A4]/20 sm:block" />

          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#A7AD79]/40 bg-[#596333] px-4 py-2 text-[10px] font-black uppercase tracking-[0.2em]">
              <span className="text-[#E85D8F]">✦</span>
              YOUR FLATMATE FINDER PROFILE
            </span>

            <h1 className="mt-6 font-serif text-4xl font-bold leading-tight sm:text-6xl">
              {mine?.complete ? 'A little update' : "Let's make it"}
              <br />
              <span
                className="font-semibold italic text-[#E8B5A4]"
                style={{ fontFamily: "'Cormorant Garamond', serif" }}
              >
                feel like you.
              </span>
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-7 text-[#E5DFC9] sm:text-base">
              Tell us about yourself, your lifestyle and the kind of
              person you'd love to share a home with.
            </p>
          </div>

          <div className="relative z-10 mt-8 flex flex-wrap gap-3 lg:absolute lg:bottom-10 lg:right-10 lg:mt-0">
            <div className="rounded-2xl border border-white/10 bg-white/[0.08] px-5 py-4 backdrop-blur-sm">
              <p className="font-serif text-3xl font-bold text-[#F5EBD5]">
                03
              </p>
              <p className="mt-1 text-[9px] font-black uppercase tracking-[0.18em] text-[#E8B5A4]">
                Simple steps
              </p>
            </div>

            <div className="rounded-2xl bg-[#C97B63] px-5 py-4">
              <p className="font-serif text-2xl font-bold italic text-white">
                Your story.
              </p>
              <p className="mt-1 text-[9px] font-bold uppercase tracking-widest text-white/80">
                Your space.
              </p>
            </div>
          </div>
        </section>

        {/* INTRO */}
        <section className="mb-6 mt-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#C56E59]">
              THE JOURNEY STARTS HERE
            </p>
            <h2 className="mt-2 font-serif text-3xl font-bold text-[#41491F] sm:text-4xl">
              Build your <span
                className="font-semibold italic text-[#C56E59]"
                style={{ fontFamily: "'Cormorant Garamond', serif" }}
              >
                profile.
              </span>
            </h2>
          </div>

          <span className="rounded-full border border-[#D8CEB2] bg-[#FFF9ED] px-4 py-2 text-xs font-extrabold text-[#68734A]">
            STEP {step + 1} OF 3
          </span>
        </section>

        {/* PROGRESS TRACKER */}
        <section className="mb-6 rounded-[26px] border border-[#D8CEB2] bg-[#FFF9ED] p-5 shadow-sm sm:p-7">

          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#C56E59]">
                YOUR PROGRESS
              </p>
              <p className="mt-1 text-sm font-bold text-[#41491F]">
                {step + 1} of 3 sections
              </p>
            </div>

            <span className="rounded-full bg-[#F7E3E7] px-3 py-2 text-xs font-black text-[#B84E76]">
              {Math.round(progress)}% complete
            </span>
          </div>

          <div
            className="mb-6 h-2 overflow-hidden rounded-full bg-[#E9DDBD]"
            role="progressbar"
            aria-valuenow={Math.round(progress)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Profile setup progress"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#41491F] via-[#8F9F7A] to-[#E85D8F] transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>

          <ol className="grid grid-cols-3 gap-2 sm:gap-4" aria-label="Profile setup steps">
            {STEPS.map((item, index) => {
              const active = index === step;
              const completed = index < step;
              const disabled = index > 0 && !mine?.profile;

              return (
                <li key={item.label} className="min-w-0">
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => setStep(index)}
                    aria-current={active ? 'step' : undefined}
                    className={`flex h-full w-full flex-col items-start gap-3 rounded-[19px] border p-3 text-left transition-all duration-200 sm:flex-row sm:items-center sm:p-4 ${
                      active
                        ? 'border-[#41491F] bg-[#41491F] shadow-md'
                        : completed
                          ? 'border-[#A7AD79] bg-[#EFF0DF] hover:bg-[#E7EACF]'
                          : 'border-[#E5DCC6] bg-[#F8F0DC] hover:border-[#C97B63]'
                    } disabled:cursor-not-allowed disabled:opacity-40`}
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-black sm:h-11 sm:w-11 ${
                        active
                          ? 'bg-[#E85D8F] text-white'
                          : completed
                            ? 'bg-[#D9E1C6] text-[#41491F]'
                            : 'bg-[#E9DDBD] text-[#756A58]'
                      }`}
                    >
                      {completed ? '✓' : item.icon}
                    </span>

                    <span className="min-w-0">
                      <span className={`block truncate text-xs font-black sm:text-sm ${
                        active ? 'text-[#FFF9ED]' : 'text-[#41491F]'
                      }`}>
                        {item.label}
                      </span>

                      <span className={`mt-1 hidden text-[10px] leading-4 sm:block ${
                        active ? 'text-[#D5C9A9]' : 'text-[#82796E]'
                      }`}>
                        {item.description}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </section>

        {/* FORM PANEL */}
        <section className="overflow-hidden rounded-[30px] border border-[#D8CEB2] bg-[#FFF9ED] shadow-[0_12px_35px_rgba(65,73,31,0.07)]">

          {/* FORM HEADER */}
          <div className="relative overflow-hidden border-b border-[#D8CEB2] bg-[#E9DDBD] px-6 py-6 sm:px-9">
            <div className="pointer-events-none absolute -right-8 -top-16 h-40 w-40 rounded-full border-[22px] border-[#41491F]/[0.06]" />

            <div className="relative flex items-center justify-between gap-4">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#C56E59]">
                  SECTION {STEPS[step].number}
                </p>

                <h2 className="mt-2 font-serif text-2xl font-bold text-[#41491F] sm:text-3xl">
                  {step === 0 && 'A little about you.'}
                  {step === 1 && 'Your everyday life.'}
                  {step === 2 && 'Your ideal flatmate.'}
                </h2>

                <p className="mt-2 text-xs leading-5 text-[#756A58] sm:text-sm">
                  {step === 0 && 'Let people know who you are and where you want to live.'}
                  {step === 1 && 'Share the habits that make your home feel comfortable.'}
                  {step === 2 && 'Tell us what you are looking for in a person and a home.'}
                </p>
              </div>

              <span className="hidden font-serif text-5xl font-bold italic text-[#41491F]/15 sm:block">
                {STEPS[step].number}
              </span>
            </div>
          </div>

          {/* FORM BODY */}
          <div className="p-5 sm:p-8 lg:p-9">

            <div className="mb-5">
              <ErrorMessage message={error} />
            </div>

            {step === 0 && (
              <BasicsStep
                form={basics}
                setForm={setBasics}
                onSubmit={saveBasics}
                saving={busy === 'save'}
              />
            )}

            {step === 1 && (
              <LifestyleStep
                prefs={prefs}
                setPrefs={setPrefs}
                bio={bio}
                setBio={setBio}
                name={basics.name}
                photoUrl={mine?.profile?.photoUrl}
                onPhoto={uploadPhoto}
                photoBusy={busy === 'photo'}
                canGenerateBio={Boolean(mine?.profile?.preferences)}
                onGenerateBio={generateBio}
                generating={busy === 'bio'}
                onSubmit={saveLifestyle}
                onBack={() => setStep(0)}
                saving={busy === 'save'}
              />
            )}

            {step === 2 && (
              <RequirementsStep
                reqs={reqs}
                setReqs={setReqs}
                onSubmit={saveRequirements}
                onBack={() => setStep(1)}
                saving={busy === 'save'}
              />
            )}
          </div>
        </section>

        {/* BOTTOM NOTE */}
        <section className="mt-6 flex flex-wrap items-start gap-4 rounded-[22px] border border-[#E8B5A4]/50 bg-[#FAF0EB] px-5 py-5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#C97B63] text-xl text-white">
            ♡
          </span>

          <div className="min-w-0 flex-1">
            <p className="font-serif text-lg font-bold text-[#41491F]">
              Your comfort comes first.
            </p>
            <p className="mt-1 text-xs leading-6 text-[#82796E]">
              Your preferences help FlatMate Finder suggest compatible
              flatmates. You can update your profile anytime.
            </p>
          </div>

          <span className="font-serif text-xl italic text-[#C56E59]">
            Made for belonging.
          </span>
        </section>

        {/* FOOTER */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#D8CEB2] py-6">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#82796E]">
            YOUR SPACE. YOUR STORY.
          </p>

          <p
            className="font-serif text-lg font-bold italic text-[#C56E59]"
            style={{ fontFamily: "'Cormorant Garamond', serif" }}
          >
            Find your people. ♥
          </p>
        </div>
      </div>
    </main>
  );
}
