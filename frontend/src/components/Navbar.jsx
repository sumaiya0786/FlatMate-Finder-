
import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const navLinks = [
  ['/dashboard', 'Matches'],
  ['/search', 'Discover'],
  ['/interests', 'Interests'],
  ['/shortlist', 'Shortlist'],
  ['/chat', 'Messages'],
  ['/profile/setup', 'My Profile'],
];

function BrandLogo() {
  return (
    <Link to="/" className="group flex shrink-0 items-center gap-3">
      <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#E8B5A4]/70 bg-[#F5EBD5]/95 shadow-md transition duration-300 group-hover:-rotate-3 group-hover:scale-105">
        <svg viewBox="0 0 48 48" className="h-9 w-9" fill="none">
          <path d="M6 22L24 7L42 22" stroke="#41491F" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M11 20V40H37V20" stroke="#41491F" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="19" cy="25" r="3.5" fill="#E85D8F" />
          <circle cx="29" cy="25" r="3.5" fill="#C97B63" />
          <path d="M13.5 35C13.5 31.5 16 29 19 29C22 29 24.5 31.5 24.5 35" stroke="#41491F" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M23.5 35C23.5 31.5 26 29 29 29C32 29 34.5 31.5 34.5 35" stroke="#41491F" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      </div>

      <div className="leading-none">
        <span className="block text-xl font-black tracking-tight text-[#FFF9ED]">
          FlatMate<span className="text-[#E85D8F]">.</span>
        </span>
        <span className="mt-1.5 block text-[9px] font-bold uppercase tracking-[0.22em] text-[#E5DFC9]">
          Find your people
        </span>
      </div>
    </Link>
  );
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const signOut = async () => {
    await logout();
    setOpen(false);
    navigate('/');
  };

  const links = user
    ? [
        ...navLinks,
        ...(user.role === 'ADMIN' ? [['/admin', 'Admin']] : []),
      ]
    : [];

  const linkClass = ({ isActive }) =>
    `whitespace-nowrap rounded-full px-3 py-2 text-[12px] font-bold transition-all duration-200 ${
      isActive
        ? 'bg-[#E85D8F] text-white shadow-md shadow-black/10'
        : 'text-[#FFF9ED] hover:bg-white/15 hover:text-white'
    }`;

  return (
    <header className="relative sticky top-0 z-50 border-b border-white/15 bg-[#303719]/75 shadow-[0_5px_25px_rgba(48,55,25,0.10)] backdrop-blur-xl">
      <div className="mx-auto flex min-h-[76px] max-w-[1440px] items-center justify-between gap-4 px-5 py-3 lg:px-10">

        <BrandLogo />

        {/* DESKTOP NAVIGATION */}
        <nav
          className="hidden items-center gap-1 xl:flex"
          aria-label="Main navigation"
        >
          {user &&
            links.map(([to, label]) => (
              <NavLink key={to} to={to} className={linkClass}>
                {label}
              </NavLink>
            ))}
        </nav>

        {/* ACCOUNT SECTION */}
        <div className="hidden shrink-0 items-center gap-3 md:flex">
          {user ? (
            <>
              <div className="flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 backdrop-blur-md">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E8B5A4] text-sm font-black text-[#41491F]">
                  {(user.name || user.email || 'U')
                    .charAt(0)
                    .toUpperCase()}
                </span>

                <span className="max-w-[100px] truncate text-sm font-bold text-[#FFF9ED]">
                  {user.name || 'My Account'}
                </span>
              </div>

              <button
                type="button"
                onClick={signOut}
                className="rounded-full border border-[#E8B5A4]/70 bg-[#C97B63]/90 px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-[#B96852]"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-full px-4 py-2.5 text-sm font-bold text-[#FFF9ED] transition hover:bg-white/10"
              >
                Log in
              </Link>

              <Link
                to="/register"
                className="rounded-full bg-[#E85D8F] px-5 py-2.5 text-sm font-extrabold text-white shadow-lg shadow-black/10 transition hover:-translate-y-0.5 hover:bg-[#D94B7E]"
              >
                Get started ↗
              </Link>
            </>
          )}
        </div>

        {/* MOBILE MENU BUTTON */}
        <button
          type="button"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-xl text-[#FFF9ED] transition hover:bg-white/20 xl:hidden"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-label="Toggle menu"
        >
          {open ? '✕' : '☰'}
        </button>
      </div>

      {/* MOBILE DROPDOWN */}
      {open && (
        <div className="absolute right-4 top-full z-50 w-[min(92vw,380px)] overflow-hidden rounded-3xl border border-[#D8CEB2] bg-[#F3EEE3]/95 p-5 shadow-[0_20px_45px_rgba(30,35,15,0.28)] backdrop-blur-2xl sm:right-6">
          {user ? (
            <>
              <div className="mb-4 flex items-center justify-between border-b border-[#D8CEB2] pb-4">
                <div>
                  <p className="-translate-y-2.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#808000]">
                    YOUR SPACE
                  </p>
                  <p className="mt-1 font-serif text-xl font-bold text-[#41491F]">
                    Where do you want to go?
                  </p>
                </div>

                <span className="rounded-full bg-[#E8B5A4]/30 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#41491F]">
                  FLATMATE
                </span>
              </div>

              <nav
                className="grid grid-cols-2 gap-2"
                aria-label="Mobile navigation"
              >
                {links.map(([to, label]) => (
                  <NavLink
                    key={to}
                    to={to}
                    onClick={() => setOpen(false)}
                    className={({ isActive }) =>
                      `group flex min-h-[58px] items-center justify-between rounded-2xl border px-3 py-3 text-sm font-bold transition-all duration-200 ${
                        isActive
                          ? 'border-[#E85D8F] bg-[#E85D8F] text-white shadow-lg shadow-[#E85D8F]/20'
                          : 'border-[#D8CEB2] bg-white/60 text-[#41491F] hover:border-[#C97B63] hover:bg-[#E9DDBD]'
                      }`
                    }
                  >
                    <span>{label}</span>
                    <span className="text-base opacity-60 transition group-hover:translate-x-1">
                      ↗
                    </span>
                  </NavLink>
                ))}
              </nav>

              <div className="mt-4 border-t border-[#D8CEB2] pt-4">
                <button
                  type="button"
                  onClick={signOut}
                  className="flex w-full items-center justify-between rounded-2xl border border-[#C97B63]/50 bg-[#C97B63]/15 px-4 py-3 text-sm font-bold text-[#8C4E3E] transition hover:bg-[#C97B63] hover:text-white"
                >
                  <span>Log out</span>
                  <span>↗</span>
                </button>
              </div>
            </>
          ) : (
            <div className="flex flex-col gap-2">
              <Link
                to="/login"
                onClick={() => setOpen(false)}
                className="rounded-2xl border border-[#D8CEB2] px-4 py-3 text-center text-sm font-bold text-[#41491F] transition hover:bg-[#E9DDBD]"
              >
                Log in
              </Link>

              <Link
                to="/register"
                onClick={() => setOpen(false)}
                className="rounded-2xl bg-[#E85D8F] px-4 py-3 text-center text-sm font-bold text-white transition hover:bg-[#D94B7E]"
              >
                Get started ↗
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
