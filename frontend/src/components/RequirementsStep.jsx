import { IMPORTANCE, REQUIREMENT_FIELDS } from '../constants.js';
import { Select } from './Field.jsx';

export default function RequirementsStep({ reqs, setReqs, onSubmit, onBack, saving }) {
  const patch = (category, changes) => setReqs((r) => ({ ...r, [category]: { ...r[category], ...changes } }));

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      <p className="text-sm text-slate-500">
        Tick what matters to you in a flatmate and say how much. <strong>Must have</strong> filters people out, the rest only change the score.
      </p>

      {REQUIREMENT_FIELDS.map((field) => {
        const req = reqs[field.category];
        return (
          <div key={field.category} className={`rounded-xl border p-4 ${req.enabled ? 'border-brand-200 bg-brand-50/40' : 'border-sand-200 bg-white'}`}>
            <label className="flex cursor-pointer items-center gap-3 text-sm font-medium text-slate-700">
              <input type="checkbox" className="h-4 w-4 accent-brand-600" checked={req.enabled} onChange={(e) => patch(field.category, { enabled: e.target.checked })} />
              {field.label}
            </label>

            {req.enabled && (
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {field.kind === 'select' && (
                  <Select value={req.value} onChange={(value) => patch(field.category, { value })} options={field.options} />
                )}
                {field.kind === 'age' && (
                  <div className="flex items-center gap-2">
                    <input type="number" className="input" min={18} max={100} aria-label="Minimum age" value={req.ageMin} onChange={(e) => patch(field.category, { ageMin: e.target.value })} />
                    <span className="text-slate-400">to</span>
                    <input type="number" className="input" min={18} max={100} aria-label="Maximum age" value={req.ageMax} onChange={(e) => patch(field.category, { ageMax: e.target.value })} />
                  </div>
                )}
                {field.kind === 'radius' && (
                  <input type="number" className="input" min={0.5} max={500} step={0.5} aria-label="Radius in km" value={req.radiusKm} onChange={(e) => patch(field.category, { radiusKm: e.target.value })} />
                )}
                <Select value={req.importance} onChange={(importance) => patch(field.category, { importance })} options={IMPORTANCE} />
              </div>
            )}
          </div>
        );
      })}

      <div className="flex justify-between pt-2">
        <button type="button" className="btn-secondary" onClick={onBack}>
          Back
        </button>
        <button type="submit" className="btn-primary" disabled={saving}>
          {saving ? 'Saving…' : 'Finish and see matches'}
        </button>
      </div>
    </form>
  );
}
