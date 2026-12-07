import { BREAKDOWN_LABELS } from '../constants.js';

const barColour = (value) => (value >= 75 ? 'bg-brand-500' : value >= 50 ? 'bg-amber-500' : 'bg-rose-500');

export default function Breakdown({ breakdown }) {
  return (
    <dl className="space-y-2">
      {Object.entries(BREAKDOWN_LABELS).map(([key, label]) => (
        <div key={key} className="flex items-center gap-3 text-xs">
          <dt className="w-16 shrink-0 text-slate-500">{label}</dt>
          <dd className="flex flex-1 items-center gap-2">
            <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-sand-100">
              <span className={`block h-full rounded-full ${barColour(breakdown[key])}`} style={{ width: `${breakdown[key]}%` }} />
            </span>
            <span className="w-8 text-right font-medium text-slate-700">{breakdown[key]}%</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}
