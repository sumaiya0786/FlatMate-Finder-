
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const features = [
  {
    number: '01',
    icon: '⌂',
    title: 'A place that feels like yours',
    description: 'Discover people and spaces that fit your budget, location and everyday lifestyle.',
    color: 'bg-[#E8B5A4]',
  },
  {
    number: '02',
    icon: '♡',
    title: 'Compatibility beyond rent',
    description: 'Find meaningful matches based on habits, routines, sleep schedules and preferences.',
    color: 'bg-[#A7AD79]',
  },
  {
    number: '03',
    icon: '✳',
    title: 'Connections that feel right',
    description: 'Send interests, build mutual connections and start conversations with confidence.',
    color: 'bg-[#E9C2D0]',
  },
];

const steps = [
  {
    number: '01',
    title: 'Tell us about you',
    description: 'Create your profile with your budget, location and lifestyle.',
  },
  {
    number: '02',
    title: 'Discover your people',
    description: 'Explore compatible flatmates and compare what matters to you.',
  },
  {
    number: '03',
    title: 'Make it happen',
    description: 'Connect mutually and start planning your next home.',
  },
];

export default function Landing() {
  const { user } = useAuth();

  const action = user ? '/dashboard' : '/register';

  return (
    <main className="overflow-hidden bg-[#F5EBD5] text-[#393D22]">

      {/* HERO */}
      <section className="relative px-5 pb-16 pt-12 sm:px-8 lg:px-14 lg:pb-24 lg:pt-16">
        <div className="pointer-events-none absolute -left-28 top-16 h-72 w-72 rounded-full bg-[#E8B5A4]/30 blur-3xl" />
        <div className="pointer-events-none absolute right-0 top-0 h-96 w-96 rounded-full bg-[#A7AD79]/25 blur-3xl" />

        <div className="relative mx-auto grid max-w-[1380px] items-center gap-14 lg:grid-cols-[1.02fr_.98fr] lg:gap-8">

          {/* HERO TEXT */}
          <div className="relative z-10">
            <div className="mb-8 inline-flex items-center gap-3 rounded-full border border-[#343B1E]/60 bg-[] px-5 py-3">
              <span className="h-2.5 w-2.5 rounded-full bg-[#D76C72] shadow-[0_0_0_4px_rgba(215,108,114,.15)]" />
              <span className="text-[11px] font-extrabold uppercase tracking-[.2em] text-[#C54E59]">
                Your home. Your people. Your kind of life.
              </span>
            </div>

            <h1 className="max-w-[680px] font-serif text-[clamp(3.3rem,6.5vw,6.3rem)] font-bold leading-[.99] tracking-[-.045em] text-[#343B1E]">
              Home feels
              <br />
              better with
              <br />
             <span
  className="relative inline-block italic text-[#C56E59]"
  style={{ fontFamily: "'Cormorant Garamond', serif" }}
>
  the right
</span>
              <br />
              <span className="text-[#343B1E]">people.</span>
            </h1>

            <p className="mt-8 max-w-[510px] text-base leading-8 text-[#66634B] sm:text-lg">
              A flatmate is more than someone who shares your rent.
              Find someone who fits your rhythm, respects your space
              and makes everyday living feel easier.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                to={action}
                className="group inline-flex items-center gap-4 rounded-full bg-[#41491F] px-8 py-4 text-sm font-bold text-white shadow-[0_12px_28px_rgba(65,73,31,.24)] transition duration-300 hover:-translate-y-1 hover:bg-[#303719]"
              >
                {user ? 'Explore my matches' : 'Find my flatmate'}
                <span className="text-xl text-[#F0B7C5] transition group-hover:translate-x-1">→</span>
              </Link>

              {!user && (
                <Link
                  to="/login"
                  className="rounded-full border-2 border-[#777B51] px-7 py-4 text-sm font-bold text-[#41491F] transition hover:bg-[#E5E4CE]"
                >
                  I have an account
                </Link>
              )}
            </div>

            <div className="mt-12 flex flex-wrap gap-7 border-t border-[#D8CEB2] pt-7 sm:gap-10">
              <div>
                <p className="font-serif text-2xl font-bold text-[#41491F]">Lifestyle</p>
                <p className="mt-1 text-xs font-medium text-[#77765F]">Not just location</p>
              </div>
              <div className="h-11 w-px bg-[#D5C8A8]" />
              <div>
                <p className="font-serif text-2xl font-bold text-[#C56E59]">Mutual</p>
                <p className="mt-1 text-xs font-medium text-[#77765F]">Two-way connections</p>
              </div>
              <div className="h-11 w-px bg-[#D5C8A8]" />
              <div>
                <p className="font-serif text-2xl font-bold text-[#777F50]">Personal</p>
                <p className="mt-1 text-xs font-medium text-[#77765F]">Your preferences</p>
              </div>
            </div>
          </div>

          {/* HERO VISUAL */}
          <div className="relative mx-auto w-full max-w-[610px] lg:ml-auto">
            <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full border-[22px] border-[#DCA18F]/40" />
            <div className="absolute -bottom-8 -left-8 h-44 w-44 rounded-full bg-[#A7AD79]/40 blur-2xl" />

            <div className="relative rounded-[46%_46%_24px_24px] border-[10px] border-[#FFF9E9] bg-[#D6D5B9] p-2 shadow-[0_25px_70px_rgba(73,66,40,.20)]">
              <img
                src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1200&auto=format&fit=crop&q=90"
                alt="Warm and welcoming shared living room"
                className="h-[420px] w-full rounded-[44%_44%_18px_18px] object-cover sm:h-[570px]"
              />

              <div className="absolute inset-x-5 bottom-5 rounded-2xl bg-[#FFF9E9] p-5 shadow-xl sm:inset-x-8 sm:bottom-8 sm:p-6">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-extrabold uppercase tracking-[.2em] text-[#C56E59]">
                      More than a shared space
                    </p>
                    <h2 className="mt-2 font-serif text-2xl font-bold text-[#41491F] sm:text-3xl">
                      Feel at home.
                    </h2>
                    <p className="mt-1 text-xs text-[#77765F] sm:text-sm">
                      Find people who make it feel that way.
                    </p>
                  </div>
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#EBCBD3] text-3xl text-[#B85D70]">
                    ♡
                  </div>
                </div>
              </div>
            </div>

            {/* FLOATING NOTE */}
            <div className="absolute -left-4 top-20 rounded-2xl bg-[#41491F] px-5 py-4 text-white shadow-xl sm:-left-12">
              <p className="text-[10px] font-bold uppercase tracking-[.17em] text-[#D9DDBB]">
                The right match
              </p>
              <p className="mt-1 font-serif text-xl font-bold">Starts with you.</p>
            </div>

            <div className="absolute -right-2 top-[48%] rounded-2xl border border-[#E5D6B8] bg-[#E8B5A4] px-5 py-4 shadow-lg sm:-right-9">
              <p className="text-2xl">✳</p>
              <p className="mt-1 text-xs font-extrabold text-[#593C32]">Live better together</p>
            </div>
          </div>
        </div>
      </section>

      {/* BOLD DIVIDER */}
      <section className="bg-[#41491F] px-5 py-8 text-[#FFF9E9]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-10 gap-y-4 text-center">
          <span className="text-xs font-extrabold uppercase tracking-[.2em]">More than a room</span>
          <span className="text-xl text-[#E8B5A4]">✳</span>
          <span className="text-xs font-extrabold uppercase tracking-[.2em]">More than rent</span>
          <span className="text-xl text-[#E8B5A4]">✳</span>
          <span className="text-xs font-extrabold uppercase tracking-[.2em]">A place to belong</span>
        </div>
      </section>

      {/* FEATURES */}
      <section className="relative px-5 py-20 sm:px-8 lg:px-14 lg:py-28">
        <div className="mx-auto max-w-[1320px]">
          <div className="mb-14 grid gap-6 md:grid-cols-[1fr_380px] md:items-end">
            <div>
              <p className="mb-4 text-xs font-extrabold uppercase tracking-[.22em] text-[#C56E59]">
                A more thoughtful way to share
              </p>
              <h2 className="max-w-2xl font-serif text-4xl font-bold leading-tight text-[#41491F] sm:text-6xl">
                Your space matters.
                <br />
                <span className="text-[#C56E59]">So does your company.</span>
              </h2>
            </div>
            <p className="text-sm leading-7 text-[#77765F]">
              Finding a flatmate should be about how you live,
              not just where you live. Start with the things
              that make a home feel right.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {features.map((feature, index) => (
              <article
                key={feature.number}
                className={`group relative min-h-[320px] overflow-hidden rounded-[28px] p-7 shadow-[0_12px_30px_rgba(65,73,31,.08)] transition duration-300 hover:-translate-y-2 hover:shadow-[0_22px_40px_rgba(65,73,31,.16)] sm:p-9 ${
                  index === 1
                    ? 'bg-[#41491F] text-white'
                    : 'border border-[#E3D7BA] bg-[#FFF9E9] text-[#41491F]'
                }`}
              >
                <div className="absolute -bottom-16 -right-12 h-48 w-48 rounded-full border-[26px] border-white/10" />
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-extrabold tracking-[.2em] ${index === 1 ? 'text-[#E8B5A4]' : 'text-[#C56E59]'}`}>
                    {feature.number}
                  </span>
                  <span className={`flex h-14 w-14 items-center justify-center rounded-2xl text-3xl ${feature.color} text-[#41491F]`}>
                    {feature.icon}
                  </span>
                </div>
                <h3 className="relative mt-14 max-w-[260px] font-serif text-2xl font-bold leading-tight sm:text-3xl">
                  {feature.title}
                </h3>
                <p className={`relative mt-5 max-w-[290px] text-sm leading-7 ${index === 1 ? 'text-[#E9E9D6]' : 'text-[#77765F]'}`}>
                  {feature.description}
                </p>
                <div className="relative mt-8 h-1.5 w-14 rounded-full bg-[#D77D70] transition-all group-hover:w-24" />
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="bg-[#E8E6D3] px-5 py-20 sm:px-8 lg:px-14 lg:py-28">
        <div className="mx-auto grid max-w-[1320px] gap-14 lg:grid-cols-[.85fr_1.15fr] lg:items-center">
          <div>
            <p className="mb-4 text-xs font-extrabold uppercase tracking-[.2em] text-[#C56E59]">
              Easy as 1, 2, 3
            </p>
            <h2 className="font-serif text-4xl font-bold leading-tight text-[#41491F] sm:text-6xl">
              A new home
              <br />
              is closer than
              <span className="text-[#C56E59]"> you think.</span>
            </h2>
            <p className="mt-6 max-w-md text-sm leading-8 text-[#77765F]">
              Set up your profile, discover compatible people and
              connect when the feeling is mutual.
            </p>
            <Link
              to={action}
              className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#41491F] px-7 py-4 text-sm font-bold text-white transition hover:bg-[#303719]"
            >
              Get started <span className="text-[#E8B5A4]">→</span>
            </Link>
          </div>

          <div className="space-y-4">
            {steps.map((step, index) => (
              <div
                key={step.number}
                className="flex gap-5 rounded-3xl border border-[#D7D2B8] bg-[#FFF9E9] p-6 shadow-sm sm:gap-7 sm:p-8"
              >
                <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl font-serif text-xl font-bold text-white ${index === 1 ? 'bg-[#C56E59]' : 'bg-[#69774A]'}`}>
                  {step.number}
                </div>
                <div>
                  <h3 className="font-serif text-xl font-bold text-[#41491F] sm:text-2xl">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-7 text-[#77765F]">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="px-5 py-20 sm:px-8 lg:px-14 lg:py-28">
        <div className="relative mx-auto max-w-[1320px] overflow-hidden rounded-[36px] bg-[#303719] px-7 py-16 text-center shadow-[0_24px_60px_rgba(48,55,25,.2)] sm:px-12 sm:py-24">
          <div className="absolute -left-20 -top-28 h-80 w-80 rounded-full border-[45px] border-[#A7AD79]/20" />
          <div className="absolute -bottom-36 -right-16 h-96 w-96 rounded-full bg-[#C56E59]/20 blur-2xl" />
          <div className="relative z-10">
            <p className="mb-5 text-xs font-extrabold uppercase tracking-[.25em] text-[#E8B5A4]">
              Your next chapter starts here
            </p>
            <h2 className="mx-auto max-w-3xl font-serif text-4xl font-bold leading-tight text-[#FFF9E9] sm:text-6xl">
              Find your space.
              <br />
              Find your people.
            </h2>
            <p className="mx-auto mt-6 max-w-xl text-sm leading-8 text-[#E2DFC9]">
              Make room for better conversations, shared routines
              and a place that feels like home.
            </p>
            <Link
              to={action}
              className="mt-9 inline-flex items-center gap-3 rounded-full bg-[#E8B5A4] px-9 py-4 text-sm font-extrabold text-[#41491F] shadow-lg transition hover:-translate-y-1 hover:bg-[#F1C9BA]"
            >
              {user ? 'Explore my matches' : 'Find your flatmate'}
              <span className="text-xl">→</span>
            </Link>
          </div>
        </div>
      </section>

      
{/* FOOTER */}
<footer className="border-t border-[#69734B] bg-[#303719] px-5 py-8 sm:px-8 lg:px-14">
  <div className="mx-auto flex max-w-[1320px] flex-col items-center justify-between gap-5 sm:flex-row">

    <Link to="/" className="group flex items-center gap-3">
      <div className="flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-[#E8B5A4] bg-[#F5EBD5] shadow-md transition duration-300 group-hover:-rotate-3">
        <svg
          viewBox="0 0 48 48"
          className="h-8 w-8"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M6 22L24 7L42 22"
            stroke="#41491F"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M11 20V40H37V20"
            stroke="#41491F"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="19" cy="25" r="3.5" fill="#E85D8F" />
          <circle cx="29" cy="25" r="3.5" fill="#C97B63" />
          <path
            d="M13.5 35C13.5 31.5 16 29 19 29C22 29 24.5 31.5 24.5 35"
            stroke="#41491F"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M23.5 35C23.5 31.5 26 29 29 29C32 29 34.5 31.5 34.5 35"
            stroke="#41491F"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      </div>

      <div className="leading-none">
        <span className="block text-xl font-black tracking-tight text-[#F5EBD5]">
          <span className="text-[#E85D8F]"></span>
        </span>
        <span className="mt-1.5 block text-[9px] font-bold uppercase tracking-[0.2em] text-[#D5C9A9]">
         
        </span>
      </div>
    </Link>

    <p className="text-center text-xs font-medium text-[#D5C9A9]">
      Find people. Share spaces. Feel at home.
    </p>

    <p className="text-xs text-[#D5C9A9]">
      © {new Date().getFullYear()} FlatMate Finder
    </p>

  </div>
</footer>

    </main>
  );
}
