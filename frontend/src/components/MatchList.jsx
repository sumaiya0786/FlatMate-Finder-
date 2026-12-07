import { useState } from 'react';
import { interests, shortlist } from '../api/endpoints.js';
import { errorMessage } from '../utils.js';
import ErrorMessage from './ErrorMessage.jsx';
import MatchCard from './MatchCard.jsx';

/** A grid of match cards that performs the card actions and reports changes through onChange. */
export default function MatchList({ matches, onChange }) {
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');

  const update = (userId, patch) =>
    onChange(matches.map((m) => (m.profile.userId === userId ? { ...m, ...patch } : m)));

  const run = async (userId, action) => {
    setBusyId(userId);
    setError('');
    try {
      await action();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusyId(null);
    }
  };

  const sendInterest = (match) =>
    run(match.profile.userId, async () => {
      const sent = await interests.send(match.profile.userId);
      update(match.profile.userId, { interestId: sent.id, interestStatus: sent.status, interestDirection: sent.direction });
    });

  const toggleShortlist = (match) =>
    run(match.profile.userId, async () => {
      if (match.shortlisted) {
        await shortlist.remove(match.profile.userId);
      } else {
        await shortlist.add(match.profile.userId);
      }
      update(match.profile.userId, { shortlisted: !match.shortlisted });
    });

  return (
    <div className="space-y-4">
      <ErrorMessage message={error} />
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {matches.map((match) => (
          <MatchCard key={match.profile.userId} match={match} busy={busyId === match.profile.userId} onInterest={sendInterest} onShortlist={toggleShortlist} />
        ))}
      </div>
    </div>
  );
}
