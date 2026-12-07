
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { chat, interests } from '../api/endpoints.js';
import Avatar from '../components/Avatar.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import Loader from '../components/Loader.jsx';
import { errorMessage, formatTime } from '../utils.js';

const POLL_MS = 4000;

function Conversation({ interestId, partner }) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const bottom = useRef(null);

  useEffect(() => {
    let active = true;
    let lastId;

    setMessages([]);
    setLoading(true);
    setError('');

    const fetchMessages = async (initial) => {
      try {
        const data = await chat.list(
          interestId,
          initial ? undefined : lastId
        );

        if (!active) return;

        if (data.length > 0) {
          lastId = data[data.length - 1].id;

          setMessages((current) =>
            initial
              ? data
              : [
                  ...current,
                  ...data.filter(
                    (m) => !current.some((c) => c.id === m.id)
                  ),
                ]
          );
        }

        setError('');
      } catch (e) {
        if (active) setError(errorMessage(e));
      } finally {
        if (active && initial) setLoading(false);
      }
    };

    fetchMessages(true);

    const timer = setInterval(
      () => fetchMessages(false),
      POLL_MS
    );

    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [interestId]);

  useEffect(() => {
    bottom.current?.scrollIntoView({
      block: 'end',
      behavior: 'smooth',
    });
  }, [messages]);

  const send = async (e) => {
    e.preventDefault();

    const content = draft.trim();
    if (!content) return;

    setSending(true);
    setError('');

    try {
      const message = await chat.send(interestId, content);

      setMessages((current) =>
        current.some((m) => m.id === message.id)
          ? current
          : [...current, message]
      );

      setDraft('');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex h-[70vh] min-h-[520px] flex-col bg-[#F8F0DC]">

      {/* CONVERSATION HEADER */}
      <div className="relative overflow-hidden border-b border-[#596333] bg-[#41491F] px-4 py-4 sm:px-6">
        <div className="pointer-events-none absolute -right-8 -top-16 h-36 w-36 rounded-full border-[20px] border-white/[0.05]" />

        <div className="relative z-10 flex items-center gap-3">
          <Link
            to={`/profiles/${partner.userId}`}
            className="shrink-0 rounded-full border-2 border-[#E8B5A4] bg-[#E9DDBD] p-0.5"
          >
            <Avatar
              name={partner.name}
              url={partner.photoUrl}
              size="h-12 w-12"
            />
          </Link>

          <div className="min-w-0 flex-1">
            <Link
              to={`/profiles/${partner.userId}`}
              className="block truncate font-serif text-lg font-bold text-[#FFF9ED] transition hover:text-[#E8B5A4]"
            >
              {partner.name}
            </Link>

            <p className="mt-1 text-[11px] font-medium text-[#D5C9A9]">
              Your flatmate connection
            </p>
          </div>

          <span className="inline-flex items-center gap-2 rounded-full border border-[#A7AD79]/40 bg-white/10 px-3 py-2 text-[10px] font-extrabold text-[#E9DDBD]">
            <span className="h-2 w-2 rounded-full bg-[#A7AD79]" />
            Connected
          </span>
        </div>
      </div>

      {/* MESSAGES */}
      <div
        className="relative flex-1 space-y-5 overflow-y-auto bg-[#F8F0DC] px-4 py-6 sm:px-6"
        aria-live="polite"
      >
        <div className="pointer-events-none sticky top-0 z-0 mx-auto h-0 w-40">
          <span className="absolute -top-2 left-0 text-2xl text-[#C97B63]/10">
            ✧
          </span>
        </div>

        {loading && (
          <div className="relative z-10 py-8">
            <Loader label="Opening conversation…" />
          </div>
        )}

        {!loading && messages.length === 0 && (
          <div className="relative z-10 flex h-full min-h-[250px] flex-col items-center justify-center text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-[26px] border border-[#D8CEB2] bg-[#FFF9ED] text-4xl text-[#C97B63] shadow-sm">
              ♡
            </div>

            <p className="mt-5 text-[10px] font-black uppercase tracking-[0.2em] text-[#C56E59]">
              A NEW CONNECTION
            </p>

            <h3 className="mt-2 font-serif text-2xl font-bold text-[#41491F]">
              Say hello to {partner.name}.
            </h3>

            <p className="mt-2 max-w-xs text-sm leading-6 text-[#82796E]">
              Every good conversation starts somewhere.
              Send a friendly message and get to know each other.
            </p>

            <span className="mt-4 font-serif text-lg italic text-[#C97B63]">
              Your next chapter starts here. ♥
            </span>
          </div>
        )}

        {messages.map((m) => (
          <div
            key={m.id}
            className={`relative z-10 flex ${
              m.mine ? 'justify-end' : 'justify-start'
            }`}
          >
            <div
              className={`max-w-[88%] px-4 py-3.5 shadow-sm sm:max-w-[75%] ${
                m.mine
                  ? 'rounded-[20px] rounded-br-[5px] bg-[#41491F] text-[#FFF9ED]'
                  : m.flagged
                    ? 'rounded-[20px] rounded-bl-[5px] border border-[#E8D1A9] bg-[#FFF1D8] italic text-[#946A31]'
                    : 'rounded-[20px] rounded-bl-[5px] border border-[#E5D8BA] bg-[#FFF9ED] text-[#5B4636]'
              }`}
            >
              {!m.mine && (
                <p className="mb-1.5 text-[9px] font-black uppercase tracking-[0.15em] text-[#C97B63]">
                  {partner.name}
                </p>
              )}

              <p className="whitespace-pre-wrap break-words text-sm leading-6">
                {m.content}
              </p>

              <div
                className={`mt-2 flex flex-wrap items-center justify-end gap-2 text-[9px] ${
                  m.mine ? 'text-[#D5C9A9]' : 'text-[#A39A8E]'
                }`}
              >
                <span>{formatTime(m.createdAt)}</span>

                {m.mine && m.flagged && (
                  <span>
                    · Flagged: the other person cannot see this
                  </span>
                )}

                {m.mine && !m.flagged && m.readAt && (
                  <span className="font-bold text-[#E8B5A4]">
                    · Seen ✓
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}

        <div ref={bottom} />
      </div>

      {/* COMPOSER */}
      <div className="border-t border-[#D8CEB2] bg-[#FFF9ED] p-3 sm:p-4">
        <ErrorMessage message={error} />

        <form onSubmit={send} className="mt-2 flex items-center gap-2">
          <input
            className="min-w-0 flex-1 rounded-full border border-[#D8CEB2] bg-[#F8F0DC] px-5 py-3.5 text-sm text-[#41491F] outline-none transition placeholder:text-[#A39A8D] focus:border-[#C97B63] focus:ring-2 focus:ring-[#C97B63]/15"
            maxLength={2000}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Write something nice..."
            aria-label="Message"
          />

          <button
            type="submit"
            disabled={sending || !draft.trim()}
            className="flex shrink-0 items-center gap-2 rounded-full bg-[#E85D8F] px-5 py-3.5 text-xs font-extrabold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#D94B7E] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <span>{sending ? 'Sending…' : 'Send'}</span>
            <span aria-hidden="true">↗</span>
          </button>
        </form>

        <p className="mt-3 text-center text-[10px] font-medium tracking-wide text-[#A39A8D]">
          Good conversations start with kindness. ♥
        </p>
      </div>
    </div>
  );
}

export default function Chat() {
  const { interestId } = useParams();
  const navigate = useNavigate();

  const [connections, setConnections] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    interests
      .connections()
      .then((data) => {
        if (active) setConnections(data);
      })
      .catch((e) => {
        if (active) setError(errorMessage(e));
      });

    return () => {
      active = false;
    };
  }, []);

  const selected = connections?.find(
    (c) => String(c.id) === interestId
  );

  return (
    <main className="min-h-screen bg-[#F5EBD5] px-4 py-8 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-[1320px]">

        {/* PAGE INTRO */}
        <section className="mb-8 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.23em] text-[#C56E59]">
              YOUR LITTLE CORNER
            </p>

            <h1 className="mt-2 font-serif text-4xl font-bold text-[#41491F] sm:text-5xl">
              Let's <span
                className="font-semibold italic text-[#C56E59]"
                style={{ fontFamily: "'Cormorant Garamond', serif" }}
              >
                talk.
              </span>
            </h1>

            <p className="mt-3 max-w-lg text-sm leading-7 text-[#756A58]">
              Get to know your future flatmates, one conversation at a time.
            </p>
          </div>

          {connections?.length > 0 && (
            <div className="flex items-center gap-3 rounded-2xl border border-[#D8CEB2] bg-[#FFF9ED] px-5 py-3 shadow-sm">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#41491F] text-lg text-[#E8B5A4]">
                ♡
              </span>

              <div>
                <p className="text-lg font-black text-[#41491F]">
                  {connections.length}
                </p>
                <p className="text-[9px] font-bold uppercase tracking-widest text-[#82796E]">
                  Connections
                </p>
              </div>
            </div>
          )}
        </section>

        <ErrorMessage message={error} />

        {/* LOADING */}
        {!connections && !error && (
          <div className="rounded-[28px] border border-[#D8CEB2] bg-[#FFF9ED] py-14">
            <Loader label="Loading your conversations…" />
          </div>
        )}

        {/* EMPTY CONNECTIONS */}
        {connections && connections.length === 0 && (
          <div className="relative overflow-hidden rounded-[30px] border border-[#D8CEB2] bg-[#FFF9ED] px-6 py-14 text-center shadow-sm sm:px-12">
            <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-[#E9DDBD]/60" />

            <div className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-[26px] bg-[#41491F] text-4xl text-[#E8B5A4] shadow-lg">
              ♡
            </div>

            <p className="relative mt-6 text-[10px] font-black uppercase tracking-[0.2em] text-[#C56E59]">
              EVERY FRIENDSHIP STARTS SOMEWHERE
            </p>

            <h2 className="relative mt-3 font-serif text-3xl font-bold text-[#41491F] sm:text-4xl">
              No conversations yet.
            </h2>

            <p className="relative mx-auto mt-3 max-w-sm text-sm leading-7 text-[#82796E]">
              Your chats will appear here once an interest is accepted.
              Start connecting with people to find your match.
            </p>

            <Link
              to="/interests"
              className="relative mt-7 inline-flex items-center gap-2 rounded-full bg-[#C97B63] px-7 py-3.5 text-sm font-extrabold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#B96852]"
            >
              Check your interests ↗
            </Link>
          </div>
        )}

        {/* CHAT LAYOUT */}
        {connections && connections.length > 0 && (
          <div className="grid overflow-hidden rounded-[28px] border border-[#D8CEB2] bg-[#FFF9ED] shadow-[0_15px_40px_rgba(65,73,31,0.09)] md:grid-cols-[290px_minmax(0,1fr)]">

            {/* SIDEBAR */}
            <aside
              className={`border-b border-[#D8CEB2] bg-[#E9DDBD] md:border-b-0 md:border-r ${
                interestId ? 'hidden md:block' : ''
              }`}
            >
              <div className="border-b border-[#D8CEB2] px-5 py-6">
                <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#C56E59]">
                  YOUR CIRCLE
                </p>

                <h2 className="mt-1 font-serif text-2xl font-bold text-[#41491F]">
                  Your chats.
                </h2>

                <p className="mt-1 text-xs text-[#82796E]">
                  People you've connected with
                </p>
              </div>

              <ul className="max-h-[70vh] space-y-1 overflow-y-auto p-3">
                {connections.map((c) => {
                  const active = String(c.id) === interestId;

                  return (
                    <li key={c.id}>
                      <button
                        type="button"
                        onClick={() => navigate(`/chat/${c.id}`)}
                        className={`flex w-full items-center gap-3 rounded-2xl border px-3 py-3.5 text-left transition duration-200 ${
                          active
                            ? 'border-[#A7AD79] bg-[#FFF9ED] shadow-sm'
                            : 'border-transparent hover:border-[#D8CEB2] hover:bg-[#F8F0DC]'
                        }`}
                      >
                        <div className="shrink-0 rounded-full border-2 border-[#C97B63]/60 bg-[#FFF9ED] p-0.5">
                          <Avatar
                            name={c.profile.name}
                            url={c.profile.photoUrl}
                            size="h-10 w-10"
                          />
                        </div>

                        <span className="min-w-0 flex-1">
                          <span className={`block truncate text-sm font-extrabold ${
                            active ? 'text-[#41491F]' : 'text-[#5B4636]'
                          }`}>
                            {c.profile.name}
                          </span>

                          <span className="mt-1 block text-[10px] text-[#93897D]">
                            Your connection
                          </span>
                        </span>

                        <span className="text-lg text-[#C97B63]">›</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </aside>

            {/* MAIN CONVERSATION */}
            <section className={interestId ? 'block' : 'hidden md:block'}>
              {selected ? (
                <>
                  <button
                    type="button"
                    className="px-5 pt-4 text-xs font-bold text-[#C56E59] transition hover:text-[#41491F] md:hidden"
                    onClick={() => navigate('/chat')}
                  >
                    ← All conversations
                  </button>

                  <Conversation
                    key={selected.id}
                    interestId={selected.id}
                    partner={selected.profile}
                  />
                </>
              ) : (
                <div className="hidden min-h-[70vh] flex-col items-center justify-center bg-[#F8F0DC] text-center md:flex">
                  <div className="flex h-20 w-20 items-center justify-center rounded-[26px] border border-[#D8CEB2] bg-[#FFF9ED] text-4xl text-[#C97B63] shadow-sm">
                    ♡
                  </div>

                  <p className="mt-6 text-[10px] font-black uppercase tracking-[0.2em] text-[#C56E59]">
                    YOUR CONVERSATION SPACE
                  </p>

                  <h2 className="mt-2 font-serif text-3xl font-bold text-[#41491F]">
                    Pick a conversation.
                  </h2>

                  <p className="mt-2 max-w-xs text-sm leading-6 text-[#82796E]">
                    Select someone from your connections to start chatting.
                  </p>
                </div>
              )}
            </section>
          </div>
        )}

        {/* FOOTER */}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-[#D8CEB2] py-6">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#82796E]">
            GOOD CONVERSATIONS START WITH KINDNESS.
          </p>

          <p
            className="font-serif text-lg font-bold italic text-[#C56E59]"
            style={{ fontFamily: "'Cormorant Garamond', serif" }}
          >
            Say hello. ♥
          </p>
        </div>
      </div>
    </main>
  );
}
