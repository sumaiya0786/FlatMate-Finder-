
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { interests, safety } from '../api/endpoints.js';
import ErrorMessage from '../components/ErrorMessage.jsx';
import Loader from '../components/Loader.jsx';
import ProfileRow from '../components/ProfileRow.jsx';
import { errorMessage } from '../utils.js';

const TABS = [
  ['received', 'Received', '♡'],
  ['sent', 'Sent', '↗'],
  ['connections', 'Connections', '✧'],
  ['blocked', 'Blocked', '⊘'],
];

const STATUS_TAGS = {
  PENDING: 'Waiting',
  ACCEPTED: 'Accepted',
  REJECTED: 'Declined',
};

const STATUS_STYLES = {
  PENDING: 'border-[#E8D5B9] bg-[#F8EBDD] text-[#A66C42]',
  ACCEPTED: 'border-[#CBD8B9] bg-[#EAF0DD] text-[#52673C]',
  REJECTED: 'border-[#E8C7CB] bg-[#FAE8E9] text-[#AD5865]',
};

export default function Interests() {
  const [tab, setTab] = useState('received');
  const [lists, setLists] = useState(null);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    setError('');
    try {
      const [received, sent, connections, blocked] = await Promise.all([
        interests.received(),
        interests.sent(),
        interests.connections(),
        safety.blocked(),
      ]);

      setLists({ received, sent, connections, blocked });
    } catch (e) {
      setError(errorMessage(e));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const respond = async (interest, accept) => {
    setBusyId(interest.id);
    setError('');

    try {
      await (accept
        ? interests.accept(interest.id)
        : interests.reject(interest.id));

      await load();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusyId(null);
    }
  };

  const unblock = async (person) => {
    setBusyId(person.userId);
    setError('');

    try {
      await safety.unblock(person.userId);
      await load();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusyId(null);
    }
  };

  const items = lists?.[tab] ?? [];
  const pendingCount =
    lists?.received?.filter((i) => i.status === 'PENDING').length ?? 0;

  const totalConnections = lists?.connections?.length ?? 0;

  const emptyContent = {
    received: {
      icon: '♡',
      eyebrow: 'A LITTLE QUIET HERE',
      title: 'No requests just yet.',
      description:
        'When someone sends you an interest, their profile will appear here. Your next connection could be around the corner.',
    },
    sent: {
      icon: '↗',
      eyebrow: 'MAKE THE FIRST MOVE',
      title: 'No sent interests yet.',
      description:
        'Explore your matches and send an interest to someone you would like to connect with.',
    },
    connections: {
      icon: '✧',
      eyebrow: 'GOOD THINGS TAKE TIME',
      title: 'Your people are waiting.',
      description:
        'Accepted interests will appear here. Once connected, you can start chatting and get to know each other.',
    },
    blocked: {
      icon: '⊘',
      eyebrow: 'YOUR SPACE, YOUR RULES',
      title: 'Your blocked list is empty.',
      description:
        'People you block will appear here. You can unblock them whenever you want.',
    },
  };

  const empty = emptyContent[tab];

  return (
    <main className="min-h-screen bg-[#F5EBD5] px-4 py-8 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-[1120px]">

        {/* HERO */}
        <section className="relative overflow-hidden rounded-[32px] bg-[#41491F] px-7 py-10 text-[#F5EBD5] shadow-[0_15px_35px_rgba(48,55,25,0.14)] sm:px-11 sm:py-13">

          <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full border-[38px] border-white/[0.06]" />
          <div className="pointer-events-none absolute -bottom-28 right-40 h-64 w-64 rounded-full bg-[#C97B63]/15" />
          <div className="pointer-events-none absolute right-16 top-20 h-24 w-24 rounded-full border border-[#E8B5A4]/20" />

          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#A7AD79]/40 bg-[#596333] px-4 py-2 text-[10px] font-black uppercase tracking-[0.2em]">
              <span className="text-[#E85D8F]">✦</span>
              YOUR CONNECTIONS
            </span>

            <h1 className="mt-6 font-serif text-4xl font-bold leading-tight  text-[#000000] sm:text-6xl">
              People make
              <br />
              a place feel like
              <span
                className="ml-2 font-semibold italic text-[#E8B5A4]"
                style={{ fontFamily: "'Cormorant Garamond', serif" }}
              >
                home.
              </span>
            </h1>

            <p className="mt-4 max-w-lg text-sm leading-7 text-[#E5DFC9] sm:text-base">
              Every connection starts somewhere. Manage your interests,
              welcome new people and keep track of the connections you make.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/search"
                className="rounded-full bg-[#E85D8F] px-6 py-3 text-sm font-extrabold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-[#D94B7E]"
              >
                Discover people ↗
              </Link>

              <Link
                to="/dashboard"
                className="rounded-full border border-[#D5C9A9]/40 px-6 py-3 text-sm font-bold text-[#F5EBD5] transition hover:bg-white/10"
              >
                View matches
              </Link>
            </div>
          </div>

          {/* HERO SIDE INFO */}
          <div className="relative z-10 mt-8 flex flex-wrap gap-3 lg:absolute lg:bottom-10 lg:right-10 lg:mt-0 lg:flex-col">
            <div className="min-w-[140px] rounded-2xl border border-white/10 bg-white/[0.08] px-5 py-4 backdrop-blur-sm">
              <p className="font-serif text-3xl font-bold text-[#F5EBD5]">
                {pendingCount}
              </p>
              <p className="mt-1 text-[9px] font-black uppercase tracking-[0.18em] text-[#E8B5A4]">
                Pending requests
              </p>
            </div>

            <div className="min-w-[140px] rounded-2xl border border-white/10 bg-[#C97B63] px-5 py-4">
              <p className="font-serif text-3xl font-bold text-white">
                {totalConnections}
              </p>
              <p className="mt-1 text-[9px] font-black uppercase tracking-[0.18em] text-white/80">
                Connections
              </p>
            </div>
          </div>
        </section>

        {/* TABS */}
        <section className="mt-10">
          <div className="mb-5">
            <p className="text-[10px] font-black uppercase tracking-[0.23em] text-[#C56E59]">
              YOUR LITTLE CIRCLE
            </p>

            <h2 className="mt-2 font-serif text-3xl font-bold text-[#41491F] sm:text-4xl">
              Stay connected.
            </h2>

            <p className="mt-2 text-sm text-[#756A58]">
              All your interactions, together in one place.
            </p>
          </div>

          <div
            className="grid grid-cols-2 gap-2 rounded-[24px] border border-[#D8CEB2] bg-[#FFF9ED] p-2 sm:grid-cols-4"
            role="tablist"
            aria-label="Interest categories"
          >
            {TABS.map(([key, label, icon]) => {
              const active = tab === key;
              const count = lists?.[key]?.length ?? 0;

              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(key)}
                  className={`relative flex min-w-0 items-center justify-center gap-2 rounded-[17px] px-3 py-4 text-xs font-extrabold transition-all duration-200 sm:text-sm ${
                    active
                      ? 'bg-[#41491F] text-[#FFF9ED] shadow-md'
                      : 'text-[#756A58] hover:bg-[#F2EAD8] hover:text-[#41491F]'
                  }`}
                >
                  <span className={`text-lg ${active ? 'text-[#E8B5A4]' : 'text-[#C97B63]'}`}>
                    {icon}
                  </span>

                  <span>{label}</span>

                  {key === 'received' && pendingCount > 0 ? (
                    <span className="rounded-full bg-[#E85D8F] px-2 py-0.5 text-[10px] font-black text-white">
                      {pendingCount}
                    </span>
                  ) : (
                    lists && (
                      <span className={`rounded-full px-2 py-0.5 text-[10px] ${
                        active
                          ? 'bg-white/15 text-white'
                          : 'bg-[#E9DDBD] text-[#68734A]'
                      }`}>
                        {count}
                      </span>
                    )
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* CONTENT HEADING */}
        <section className="mb-5 mt-9 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#C56E59]">
              MANAGE YOUR PEOPLE
            </p>

            <h2
              className="mt-1 font-serif text-3xl font-bold text-[#41491F]"
            >
              {TABS.find(([key]) => key === tab)?.[1]}
              <span
                className="ml-2 font-semibold italic text-[#C56E59]"
                style={{ fontFamily: "'Cormorant Garamond', serif" }}
              >
                list.
              </span>
            </h2>
          </div>

          {lists && (
            <span className="rounded-full border border-[#D8CEB2] bg-[#FFF9ED] px-4 py-2 text-xs font-extrabold text-[#68734A]">
              {items.length} {items.length === 1 ? 'person' : 'people'}
            </span>
          )}
        </section>

        {/* ERROR */}
        <ErrorMessage message={error} onRetry={load} />

        {/* LOADING */}
        {!lists && !error && (
          <div className="rounded-[28px] border border-[#D8CEB2] bg-[#FFF9ED] px-5 py-14 text-center">
            <Loader label="Loading your connections…" />
          </div>
        )}

        {/* EMPTY STATE */}
        {lists && items.length === 0 && (
          <div className="relative overflow-hidden rounded-[30px] border border-[#D8CEB2] bg-[#FFF9ED] px-6 py-14 text-center shadow-sm sm:px-12">

            <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-[#E9DDBD]/60" />
            <div className="pointer-events-none absolute -bottom-20 -left-12 h-48 w-48 rounded-full border-[25px] border-[#41491F]/[0.04]" />

            <div className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-[26px] bg-[#41491F] text-4xl text-[#E8B5A4] shadow-lg">
              {empty.icon}
            </div>

            <p className="relative mt-6 text-[10px] font-black uppercase tracking-[0.22em] text-[#C56E59]">
              {empty.eyebrow}
            </p>

            <h3 className="relative mt-3 font-serif text-3xl font-bold text-[#41491F] sm:text-4xl">
              {empty.title}
            </h3>

            <p className="relative mx-auto mt-3 max-w-md text-sm leading-7 text-[#82796E]">
              {empty.description}
            </p>

            {(tab === 'sent' || tab === 'connections') && (
              <Link
                to={tab === 'sent' ? '/dashboard' : '/search'}
                className="relative mt-7 inline-flex rounded-full bg-[#C97B63] px-7 py-3.5 text-sm font-extrabold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#B96852]"
              >
                {tab === 'sent' ? 'Browse your matches' : 'Discover people'} ↗
              </Link>
            )}

            {tab === 'received' && (
              <Link
                to="/search"
                className="relative mt-7 inline-flex rounded-full bg-[#41491F] px-7 py-3.5 text-sm font-extrabold text-white transition hover:bg-[#303719]"
              >
                Find flatmates ↗
              </Link>
            )}
          </div>
        )}

        {/* BLOCKED PROFILES */}
        {tab === 'blocked' && items.length > 0 && (
          <div className="space-y-4">
            {items.map((person) => (
              <article
                key={person.userId}
                className="group relative overflow-hidden rounded-[24px] border border-[#E5CECE] bg-[#FFF9ED] p-4 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#C97B63] hover:shadow-lg sm:p-5"
              >
                <div className="absolute bottom-0 left-0 top-0 w-1 bg-[#C97B63]" />

                <div className="flex flex-wrap items-center justify-between gap-3 pl-2">
                  <div className="min-w-0 flex-1">
                    <ProfileRow profile={person} />
                  </div>

                  <button
                    type="button"
                    disabled={busyId === person.userId}
                    onClick={() => unblock(person)}
                    className="rounded-full border border-[#D8CEB2] bg-[#F8F0DC] px-5 py-3 text-xs font-extrabold text-[#5B4636] transition hover:border-[#C97B63] hover:bg-[#F7E7DF] disabled:opacity-50"
                  >
                    {busyId === person.userId ? 'Please wait…' : 'Unblock ↗'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* INTERESTS AND CONNECTIONS */}
        {tab !== 'blocked' && items.length > 0 && (
          <div className="space-y-4">
            {items.map((interest) => (
              <article
                key={interest.id}
                className="group relative overflow-hidden rounded-[24px] border border-[#D8CEB2] bg-[#FFF9ED] p-4 shadow-[0_5px_20px_rgba(65,73,31,0.04)] transition duration-300 hover:-translate-y-1 hover:border-[#A7AD79] hover:shadow-[0_12px_28px_rgba(65,73,31,0.10)] sm:p-5"
              >
                <div className={`absolute bottom-0 left-0 top-0 w-1 ${
                  interest.status === 'ACCEPTED'
                    ? 'bg-[#8F9F7A]'
                    : interest.status === 'REJECTED'
                      ? 'bg-[#C97B63]'
                      : 'bg-[#E85D8F]'
                }`} />

                <div className="flex flex-wrap items-center justify-between gap-4 pl-2">

                  <div className="min-w-0 flex-1">
                    <ProfileRow
                      profile={interest.profile}
                      subtitle={
                        tab === 'connections'
                          ? undefined
                          : STATUS_TAGS[interest.status]
                      }
                    />

                    {tab !== 'connections' && (
                      <span className={`mt-3 inline-flex rounded-full border px-3 py-1.5 text-[9px] font-black uppercase tracking-widest ${
                        STATUS_STYLES[interest.status] || STATUS_STYLES.PENDING
                      }`}>
                        {STATUS_TAGS[interest.status] || interest.status}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {tab === 'received' && interest.status === 'PENDING' && (
                      <>
                        <button
                          type="button"
                          disabled={busyId === interest.id}
                          onClick={() => respond(interest, true)}
                          className="rounded-full bg-[#41491F] px-5 py-3 text-xs font-extrabold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#303719] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {busyId === interest.id ? 'Please wait…' : '✓ Accept'}
                        </button>

                        <button
                          type="button"
                          disabled={busyId === interest.id}
                          onClick={() => respond(interest, false)}
                          className="rounded-full border border-[#E5C6CB] bg-[#FAE8E9] px-5 py-3 text-xs font-extrabold text-[#AD5865] transition hover:bg-[#F5DADD] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          Decline
                        </button>
                      </>
                    )}

                    {interest.status === 'ACCEPTED' && (
                      <Link
                        to={`/chat/${interest.id}`}
                        className="inline-flex items-center gap-2 rounded-full bg-[#C97B63] px-6 py-3 text-xs font-extrabold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#B96852]"
                      >
                        <span>Message</span>
                        <span>↗</span>
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* FOOTER */}
        <div className="mt-14 flex flex-wrap items-center justify-between gap-3 border-t border-[#D8CEB2] py-6">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#82796E]">
            GOOD CONNECTIONS START HERE.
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
