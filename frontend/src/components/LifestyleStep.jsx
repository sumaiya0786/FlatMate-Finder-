import { useRef } from 'react';
import { FOODS, GENDER_PREFERENCES, SLEEP_SCHEDULES } from '../constants.js';
import Avatar from './Avatar.jsx';
import { Field, Select, Toggle } from './Field.jsx';

export default function LifestyleStep({
  prefs,
  setPrefs,
  bio,
  setBio,
  name,
  photoUrl,
  onPhoto,
  photoBusy,
  canGenerateBio,
  onGenerateBio,
  generating,
  onSubmit,
  onBack,
  saving,
}) {
  const fileInput = useRef(null);
  const set = (key) => (value) => setPrefs((p) => ({ ...p, [key]: value }));

  return (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      <div className="flex items-center gap-4">
        <Avatar name={name} url={photoUrl} size="h-20 w-20" />
        <div>
          <input
            ref={fileInput}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => e.target.files[0] && onPhoto(e.target.files[0])}
          />
          <button type="button" className="btn-secondary" disabled={photoBusy} onClick={() => fileInput.current.click()}>
            {photoBusy ? 'Uploading…' : photoUrl ? 'Change photo' : 'Upload photo'}
          </button>
          <p className="mt-1 text-xs text-slate-400">JPEG, PNG or WebP, up to 5 MB.</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Food preference">{(id) => <Select id={id} value={prefs.food} onChange={set('food')} options={FOODS} />}</Field>
        <Field label="Sleep schedule">{(id) => <Select id={id} value={prefs.sleepSchedule} onChange={set('sleepSchedule')} options={SLEEP_SCHEDULES} />}</Field>
        <Field label="I would like a flatmate who is">
          {(id) => <Select id={id} value={prefs.genderPreference} onChange={set('genderPreference')} options={GENDER_PREFERENCES} />}
        </Field>
        <Field label={`Cleanliness: ${prefs.cleanliness} / 5`} hint="1 = relaxed, 5 = spotless">
          {(id) => <input id={id} type="range" min={1} max={5} className="w-full accent-brand-600" value={prefs.cleanliness} onChange={(e) => set('cleanliness')(Number(e.target.value))} />}
        </Field>
        <Field label={`Noise tolerance: ${prefs.noiseTolerance} / 5`} hint="1 = need quiet, 5 = fine with noise">
          {(id) => <input id={id} type="range" min={1} max={5} className="w-full accent-brand-600" value={prefs.noiseTolerance} onChange={(e) => set('noiseTolerance')(Number(e.target.value))} />}
        </Field>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Toggle label="I smoke" checked={prefs.smoking} onChange={set('smoking')} />
        <Toggle label="I drink" checked={prefs.drinking} onChange={set('drinking')} />
        <Toggle label="Guests are fine" checked={prefs.guestsAllowed} onChange={set('guestsAllowed')} />
        <Toggle label="I have / like pets" checked={prefs.pets} onChange={set('pets')} />
        <Toggle label="I work from home" checked={prefs.workFromHome} onChange={set('workFromHome')} />
      </div>

      <Field label="About me" hint={canGenerateBio ? 'Edit the suggestion freely before saving.' : 'Save your lifestyle once to unlock the AI bio helper.'}>
        {(id) => (
          <>
            <textarea id={id} className="input min-h-28" maxLength={1000} value={bio} onChange={(e) => setBio(e.target.value)} placeholder="A few honest lines about you and your routine" />
            <button type="button" className="btn-secondary mt-2" disabled={!canGenerateBio || generating} onClick={onGenerateBio}>
              {generating ? 'Writing…' : 'Write a bio for me'}
            </button>
          </>
        )}
      </Field>

      <div className="flex justify-between">
        <button type="button" className="btn-secondary" onClick={onBack}>
          Back
        </button>
        <button type="submit" className="btn-primary" disabled={saving}>
          {saving ? 'Saving…' : 'Save and continue'}
        </button>
      </div>
    </form>
  );
}
