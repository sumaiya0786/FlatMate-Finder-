
import { useState } from 'react';
import { GENDERS, LOOKING_FOR, OCCUPATIONS } from '../constants.js';
import { Field, Select } from './Field.jsx';

const inputStyle =
  'w-full rounded-2xl border border-[#D8CEB2] bg-[#FFFDF6] px-4 py-3.5 text-sm text-[#41491F] outline-none transition duration-200 placeholder:text-[#A39A8D] hover:border-[#A7AD79] focus:border-[#C97B63] focus:ring-2 focus:ring-[#C97B63]/15';

const selectStyle =
  '[&_select]:!w-full [&_select]:!rounded-2xl [&_select]:!border-[#D8CEB2] [&_select]:!bg-[#FFFDF6] [&_select]:!text-[#41491F] [&_select]:!py-3.5 [&_select]:hover:!border-[#A7AD79] [&_select]:focus:!border-[#C97B63] [&_select]:focus:!ring-2 [&_select]:focus:!ring-[#C97B63]/15';

function SectionHeading({ icon, number, title, description }) {
  return (
    <div className="mb-6 flex items-start gap-3">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#41491F] text-xl text-[#E8B5A4] shadow-sm">
        {icon}
      </div>

      <div className="min-w-0">
        <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#C56E59]">
          SECTION {number}
        </p>
        <h3 className="mt-1 font-serif text-xl font-bold text-[#41491F]">
          {title}
        </h3>
        <p className="mt-1 text-xs leading-5 text-[#82796E]">
          {description}
        </p>
      </div>
    </div>
  );
}

export default function BasicsStep({
  form,
  setForm,
  onSubmit,
  saving,
}) {
  const [geoError, setGeoError] = useState('');
  const [locating, setLocating] = useState(false);

  const set = (key) => (value) =>
    setForm((f) => ({ ...f, [key]: value }));

  const text = (key) => ({
    value: form[key],
    onChange: (e) => set(key)(e.target.value),
  });

  const useMyLocation = () => {
    setGeoError('');

    if (!navigator.geolocation) {
      setGeoError(
        'Your browser does not support location lookup. Please enter the coordinates manually.'
      );
      return;
    }

    setLocating(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setForm((f) => ({
          ...f,
          latitude: position.coords.latitude.toFixed(5),
          longitude: position.coords.longitude.toFixed(5),
        }));
        setLocating(false);
      },
      (error) => {
        setLocating(false);

        if (error.code === 1) {
          setGeoError(
            'Location permission was denied. Allow location access or enter coordinates manually.'
          );
        } else {
          setGeoError(
            'Could not read your location. Please try again or enter coordinates manually.'
          );
        }
      },
      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  };

  return (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      {/* ABOUT YOU */}
      <section className="rounded-[26px] border border-[#D8CEB2] bg-[#F8F0DC] p-5 sm:p-7">
        <SectionHeading
          icon="♙"
          number="01"
          title="Let's get to know you."
          description="Start with the basics. Introduce yourself to your future flatmates."
        />

        <div className="grid gap-x-5 gap-y-5 sm:grid-cols-2">
          <Field label="Your full name">
            {(id) => (
              <input
                id={id}
                className={inputStyle}
                required
                maxLength={100}
                placeholder="Enter your name"
                {...text('name')}
              />
            )}
          </Field>

          <Field label="Your age">
            {(id) => (
              <input
                id={id}
                type="number"
                className={inputStyle}
                required
                min={18}
                max={100}
                placeholder="Your age"
                {...text('age')}
              />
            )}
          </Field>

          <Field label="Gender">
            {(id) => (
              <div className={selectStyle}>
                <Select
                  id={id}
                  value={form.gender}
                  onChange={set('gender')}
                  options={GENDERS}
                  placeholder="Choose gender"
                />
              </div>
            )}
          </Field>

          <Field label="What do you do?">
            {(id) => (
              <div className={selectStyle}>
                <Select
                  id={id}
                  value={form.occupation}
                  onChange={set('occupation')}
                  options={OCCUPATIONS}
                  placeholder="Choose occupation"
                />
              </div>
            )}
          </Field>
        </div>
      </section>

      {/* LOCATION */}
      <section className="rounded-[26px] border border-[#D8CEB2] bg-[#F3F1E5] p-5 sm:p-7">
        <SectionHeading
          icon="⌖"
          number="02"
          title="Where will home be?"
          description="Choose the city and neighbourhood where you want to find a place."
        />

        <div className="grid gap-x-5 gap-y-5 sm:grid-cols-2">
          <Field label="Your city">
            {(id) => (
              <input
                id={id}
                className={inputStyle}
                required
                maxLength={100}
                placeholder="e.g. Bhopal"
                {...text('city')}
              />
            )}
          </Field>

          <Field label="Preferred area / locality">
            {(id) => (
              <input
                id={id}
                className={inputStyle}
                required
                maxLength={150}
                placeholder="e.g. Vijay Nagar"
                {...text('locality')}
              />
            )}
          </Field>
        </div>

        {/* COORDINATES */}
        <fieldset className="mt-6 rounded-[21px] border border-[#D8CEB2] bg-[#FFF9ED] p-4 sm:p-5">
          <legend className="px-2 text-xs font-extrabold text-[#41491F]">
            LOCATION COORDINATES
          </legend>

          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs leading-5 text-[#82796E]">
              Pinpoint your preferred area for distance-based matching.
            </p>

            <span className="rounded-full bg-[#E9EBCF] px-3 py-1.5 text-[9px] font-black uppercase tracking-wider text-[#596333]">
              Location details
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Latitude">
              {(id) => (
                <input
                  id={id}
                  type="number"
                  step="any"
                  className={inputStyle}
                  required
                  min={-90}
                  max={90}
                  placeholder="e.g. 23.07546"
                  {...text('latitude')}
                />
              )}
            </Field>

            <Field label="Longitude">
              {(id) => (
                <input
                  id={id}
                  type="number"
                  step="any"
                  className={inputStyle}
                  required
                  min={-180}
                  max={180}
                  placeholder="e.g. 76.85234"
                  {...text('longitude')}
                />
              )}
            </Field>
          </div>

          <button
            type="button"
            className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#A7AD79] bg-[#E9EBD5] px-5 py-3 text-xs font-extrabold text-[#41491F] transition hover:-translate-y-0.5 hover:border-[#41491F] hover:bg-[#DCE3C9] disabled:cursor-not-allowed disabled:opacity-60"
            onClick={useMyLocation}
            disabled={locating}
          >
            <span className="text-base">⌖</span>
            {locating ? 'Finding your location…' : 'Use my current location'}
          </button>

          {geoError && (
            <p className="mt-3 rounded-xl border border-[#E8B5A4] bg-[#FAF0EB] px-3 py-2 text-xs leading-5 text-[#A34F45]">
              {geoError}
            </p>
          )}

          <div className="mt-4 flex items-start gap-2 rounded-xl bg-[#F3F1E5] px-3 py-3">
            <span className="text-sm text-[#68734A]">♧</span>
            <p className="text-[10px] leading-5 text-[#82796E]">
              These coordinates help calculate distance to other people.
              Other users only see your area name.
            </p>
          </div>
        </fieldset>
      </section>

      {/* BUDGET AND MOVE-IN */}
      <section className="rounded-[26px] border border-[#E8D5D5] bg-[#FAF0EB] p-5 sm:p-7">
        <SectionHeading
          icon="₹"
          number="03"
          title="Let's talk about your plans."
          description="Set a comfortable budget and tell us when and how you want to move."
        />

        <div className="grid gap-x-5 gap-y-5 sm:grid-cols-2">
          <Field label="Minimum budget (₹ / month)">
            {(id) => (
              <input
                id={id}
                type="number"
                className={inputStyle}
                required
                min={0}
                step={500}
                placeholder="e.g. 5000"
                {...text('budgetMin')}
              />
            )}
          </Field>

          <Field label="Maximum budget (₹ / month)">
            {(id) => (
              <input
                id={id}
                type="number"
                className={inputStyle}
                required
                min={0}
                step={500}
                placeholder="e.g. 10000"
                {...text('budgetMax')}
              />
            )}
          </Field>

          <Field label="When do you want to move in?">
            {(id) => (
              <input
                id={id}
                type="date"
                className={inputStyle}
                required
                {...text('moveInDate')}
              />
            )}
          </Field>

          <Field label="What are you looking for?">
            {(id) => (
              <div className={selectStyle}>
                <Select
                  id={id}
                  value={form.lookingFor}
                  onChange={set('lookingFor')}
                  options={LOOKING_FOR}
                  placeholder="Choose an option"
                />
              </div>
            )}
          </Field>
        </div>

        <div className="mt-5 flex items-start gap-2 rounded-xl border border-[#E8B5A4]/50 bg-[#FFF9ED] px-4 py-3">
          <span className="text-base text-[#C97B63]">♡</span>
          <p className="text-[10px] leading-5 text-[#82796E]">
            Choose a realistic budget range so we can help you discover
            flatmates whose expectations align with yours.
          </p>
        </div>
      </section>

      {/* ACTION */}
      <div className="flex flex-col-reverse items-stretch justify-between gap-4 border-t border-[#E5DCC6] pt-6 sm:flex-row sm:items-center">
        <p className="max-w-xs text-[10px] leading-5 text-[#82796E]">
          Your details help us build a profile that feels like you.
        </p>

        <button
          type="submit"
          className="inline-flex items-center justify-center gap-3 rounded-full bg-[#41491F] px-8 py-4 text-sm font-extrabold text-[#FFF9ED] shadow-md transition hover:-translate-y-1 hover:bg-[#303719] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
          disabled={
            saving ||
            !form.gender ||
            !form.occupation ||
            !form.lookingFor
          }
        >
          {saving ? 'Saving your details…' : 'Save and continue'}
          {!saving && (
            <span className="text-lg text-[#E8B5A4]">↗</span>
          )}
        </button>
      </div>
    </form>
  );
}
