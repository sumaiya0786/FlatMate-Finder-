
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import ErrorMessage from '../components/ErrorMessage.jsx';
import { Field } from '../components/Field.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { auth } from '../api/endpoints.js';
import { oauthStartUrl } from '../api/client.js';
import { errorMessage } from '../utils.js';

function BrandLogo({ light = false }) {
  return (
    <Link to="/" className="inline-flex items-center gap-3">
      <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${
        light ? 'bg-[#F5EBD5] text-[#303719]' : 'bg-[#41491F] text-[#F5EBD5]'
      }`}>
        <svg viewBox="0 0 40 40" fill="none" className="h-7 w-7">
          <path d="M5 18L20 6L35 18V34H5V18Z" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round"/>
          <path d="M15 34V23H25V34" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round"/>
          <circle cx="15" cy="17" r="2.5" fill="#E85D8F"/>
          <circle cx="25" cy="17" r="2.5" fill="#E85D8F"/>
        </svg>
      </div>
      <span className={`text-xl font-black tracking-tight ${
        light ? 'text-[#F5EBD5]' : 'text-[#303719]'
      }`}>
        FlatMate<span className="text-[#E85D8F]">.</span>
      </span>
    </Link>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" className="h-5 w-5">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z" transform="translate(0 4)"/>
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.74 7.18l7.66 5.95c4.47-4.13 7.12-10.2 7.12-17.6Z"/>
      <path fill="#FBBC05" d="M10.53 28.59a14.4 14.4 0 0 1 0-9.18l-7.98-6.19a23.9 23.9 0 0 0 0 21.56l7.98-6.19Z" transform="translate(0 4)"/>
      <path fill="#34A853" d="M24 48c6.47 0 11.9-2.13 15.86-5.85l-7.66-5.95c-2.13 1.43-4.85 2.3-8.2 2.3-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z" transform="translate(0 -4)"/>
    </svg>
  );
}

export default function Auth({ mode }) {
  const isRegister = mode === 'register';
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [forgotStep, setForgotStep] = useState(null);
  const [otp, setOtp] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(location.search);

    if (params.get('google_error') === '1') {
      setError('Google sign-in failed. Please try again or use your email and password.');
      navigate(location.pathname, {
        replace: true,
        state: location.state,
      });
    }
  }, [location.search, location.pathname, location.state, navigate]);

  const startGoogleLogin = () => {
    setError('');
    setBusy(true);
    window.location.assign(oauthStartUrl);
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setSuccess('');

    try {
      const user = await (isRegister ? register : login)(form);

      navigate(
        isRegister
          ? '/profile/setup'
          : location.state?.from ?? (user.role === 'ADMIN' ? '/admin' : '/dashboard'),
        { replace: true }
      );
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const requestOtp = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setSuccess('');

    try {
      await auth.forgotPassword(form.email.trim());
      setForgotStep('otp');
      setSuccess('If your email is registered, an OTP has been sent. Check your inbox.');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const verifyOtp = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setSuccess('');

    try {
      const response = await auth.verifyResetOtp(form.email.trim(), otp);
      setResetToken(response.resetToken);
      setForgotStep('password');
      setSuccess('OTP verified. You can now set a new password.');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const updatePassword = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (newPassword.length < 8) {
      setError('Password must contain at least 8 characters.');
      return;
    }

    setBusy(true);

    try {
      await auth.resetPassword(form.email.trim(), resetToken, newPassword);

      setForgotStep(null);
      setOtp('');
      setResetToken('');
      setNewPassword('');
      setConfirmPassword('');
      setForm({ email: form.email, password: '' });
      setSuccess('Password reset successfully. Please log in with your new password.');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const backToLogin = () => {
    setForgotStep(null);
    setOtp('');
    setResetToken('');
    setNewPassword('');
    setConfirmPassword('');
    setError('');
    setSuccess('');
  };

  const forgotMode = !isRegister && forgotStep !== null;

  const heading = () => {
    if (forgotStep === 'email') return 'Forgot password.';
    if (forgotStep === 'otp') return 'Verify your email.';
    if (forgotStep === 'password') return 'New password.';
    return isRegister ? 'Create your account.' : 'Welcome back.';
  };

  const description = () => {
    if (forgotStep === 'email') {
      return 'Enter your registered email address. We will send you a 6-digit reset code.';
    }
    if (forgotStep === 'otp') {
      return `Enter the 6-digit OTP sent to ${form.email}.`;
    }
    if (forgotStep === 'password') {
      return 'Choose a new password for your FlatMate Finder account.';
    }
    return isRegister
      ? 'Join FlatMate Finder and start discovering people who could make your next place feel like home.'
      : 'Your next chapter starts here. Log in to explore your matches and find your people.';
  };

  return (
    <main className="relative min-h-[calc(100vh-80px)] overflow-hidden bg-[#F5EBD5] px-4 py-8 sm:px-7 sm:py-12">
      <div className="pointer-events-none absolute -left-32 top-20 h-80 w-80 rounded-full bg-[#A7AD79]/25 blur-3xl" />
      <div className="pointer-events-none absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-[#E85D8F]/10 blur-3xl" />

      <div className="relative mx-auto grid min-h-[650px] max-w-6xl overflow-hidden rounded-[2rem] border border-[#D8CEB2] bg-[#FFFDF8] shadow-[0_30px_90px_rgba(48,55,25,0.18)] md:grid-cols-[1.02fr_0.98fr]">

        <section className="relative hidden flex-col justify-between overflow-hidden bg-[#303719] p-10 text-[#F5EBD5] md:flex lg:p-14">
          <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full border-[45px] border-white/[0.06]" />
          <div className="pointer-events-none absolute -bottom-32 -left-28 h-96 w-96 rounded-full bg-[#A7AD79]/10" />
          <div className="pointer-events-none absolute right-10 top-1/2 h-40 w-40 rounded-full border border-[#E85D8F]/20" />

          <div className="relative z-10">
            <BrandLogo light />
          </div>

          <div className="relative z-10 my-12">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#A7AD79]/40 bg-[#A7AD79]/15 px-4 py-2">
              <span className="h-2 w-2 rounded-full bg-[#E85D8F]" />
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E5DABF]">
                More than just a room
              </span>
            </div>

            <h2 className="font-serif text-5xl font-bold leading-[1.13] lg:text-[58px]">
              Find your
              <br />
              space.
              <br />
              Find your
              <br />
              <span className="italic text-[#E8B5A4]">people.</span>
            </h2>

            <p className="mt-7 max-w-sm text-sm leading-7 text-[#E5DABF]/75">
              A home feels different when you share it with the right people.
              Discover flatmates who match your lifestyle, habits and vibe.
            </p>
          </div>

          <div className="relative z-10">
            <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-5 backdrop-blur-md">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#E8B5A4]">
                  The FlatMate feeling
                </span>
                <span className="text-2xl text-[#E85D8F]">“</span>
              </div>
              <p className="text-sm leading-6 text-[#F5EBD5]/90">
                It's not just about finding a room. It's about finding
                the right people to make it feel like home.
              </p>
            </div>

            <p className="mt-6 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#F5EBD5]/40">
              Find comfort. Find connection. Find home.
            </p>
          </div>

          <div className="pointer-events-none absolute bottom-24 right-12 h-3 w-3 rounded-full bg-[#E85D8F]" />
          <div className="pointer-events-none absolute right-24 top-32 h-2 w-2 rounded-full bg-[#A7AD79]" />
        </section>

        <section className="flex items-center px-6 py-10 sm:px-10 lg:px-14 lg:py-14">
          <div className="mx-auto w-full max-w-md">

            <div className="mb-10 md:hidden">
              <BrandLogo />
            </div>

            <div className="mb-9">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#D8CEB2] bg-[#F5EBD5]/70 px-4 py-2">
                <span className="h-2 w-2 rounded-full bg-[#E85D8F]" />
                <span className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#41491F]">
                  {forgotMode
                    ? 'Account recovery'
                    : isRegister
                      ? 'Your new beginning'
                      : 'Good to have you back'}
                </span>
              </div>

              <h1 className="font-serif text-4xl font-bold leading-tight tracking-tight text-[#303719] sm:text-5xl">
                {heading()}
              </h1>

              <p className="mt-4 max-w-sm text-sm leading-7 text-[#827967]">
                {description()}
              </p>
            </div>

            <div className="mb-5 space-y-3">
              <ErrorMessage message={error} />

              {success && (
                <div
                  role="status"
                  className="rounded-xl border border-[#A7AD79]/50 bg-[#A7AD79]/15 px-4 py-3 text-sm leading-6 text-[#41491F]"
                >
                  {success}
                </div>
              )}
            </div>

            {!forgotMode && (
              <form className="space-y-6" onSubmit={submit}>
                <Field label="Email address">
                  {(id) => (
                    <input
                      id={id}
                      type="email"
                      className="input"
                      placeholder="you@example.com"
                      required
                      autoComplete="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                    />
                  )}
                </Field>

                <Field
                  label="Password"
                  hint={isRegister ? 'At least 8 characters, with a letter and a digit.' : undefined}
                >
                  {(id) => (
                    <div className="relative">
                      <input
                        id={id}
                        type={showPassword ? 'text' : 'password'}
                        className="input pr-16"
                        placeholder="Enter your password"
                        required
                        minLength={isRegister ? 8 : undefined}
                        autoComplete={isRegister ? 'new-password' : 'current-password'}
                        value={form.password}
                        onChange={(e) => setForm({ ...form, password: e.target.value })}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-[#687044] transition hover:text-[#E85D8F]"
                      >
                        {showPassword ? 'HIDE' : 'SHOW'}
                      </button>
                    </div>
                  )}
                </Field>

                {!isRegister && (
                  <div className="-mt-3 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setForgotStep('email');
                        setError('');
                        setSuccess('');
                      }}
                      className="text-sm font-bold text-[#C97B63] transition hover:text-[#E85D8F]"
                    >
                      Forgot password?
                    </button>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={busy}
                  className="group flex w-full items-center justify-center gap-3 rounded-full bg-[#41491F] px-6 py-4 text-sm font-bold text-[#FFFDF8] shadow-lg shadow-[#41491F]/20 transition duration-300 hover:-translate-y-1 hover:bg-[#303719] hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {busy
                    ? 'Please wait...'
                    : isRegister
                      ? 'Create my account'
                      : 'Log in to my account'}

                  {!busy && (
                    <span className="text-xl text-[#E8B5A4] transition-transform group-hover:translate-x-1">
                      →
                    </span>
                  )}
                </button>
              </form>
            )}

            {forgotStep === 'email' && (
              <form className="space-y-6" onSubmit={requestOtp}>
                <Field label="Registered email address">
                  {(id) => (
                    <input
                      id={id}
                      type="email"
                      className="input"
                      placeholder="you@example.com"
                      required
                      autoComplete="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                    />
                  )}
                </Field>

                <button
                  type="submit"
                  disabled={busy || !form.email.trim()}
                  className="flex w-full items-center justify-center gap-3 rounded-full bg-[#41491F] px-6 py-4 text-sm font-bold text-[#FFFDF8] shadow-lg transition hover:bg-[#303719] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {busy ? 'Sending OTP...' : 'Send OTP'}
                  {!busy && <span className="text-xl text-[#E8B5A4]">→</span>}
                </button>
              </form>
            )}

            {forgotStep === 'otp' && (
              <form className="space-y-6" onSubmit={verifyOtp}>
                <Field label="6-digit OTP">
                  {(id) => (
                    <input
                      id={id}
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]{6}"
                      maxLength={6}
                      className="input text-center text-xl font-bold tracking-[0.4em]"
                      placeholder="000000"
                      required
                      autoComplete="one-time-code"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    />
                  )}
                </Field>

                <button
                  type="submit"
                  disabled={busy || otp.length !== 6}
                  className="flex w-full items-center justify-center gap-3 rounded-full bg-[#41491F] px-6 py-4 text-sm font-bold text-[#FFFDF8] shadow-lg transition hover:bg-[#303719] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {busy ? 'Verifying...' : 'Verify OTP'}
                  {!busy && <span className="text-xl text-[#E8B5A4]">→</span>}
                </button>

                <button
                  type="button"
                  disabled={busy}
                  onClick={requestOtp}
                  className="w-full text-sm font-bold text-[#C97B63] transition hover:text-[#E85D8F] disabled:opacity-50"
                >
                  Resend OTP
                </button>
              </form>
            )}

            {forgotStep === 'password' && (
              <form className="space-y-6" onSubmit={updatePassword}>
                <Field label="New password" hint="At least 8 characters.">
                  {(id) => (
                    <div className="relative">
                      <input
                        id={id}
                        type={showNewPassword ? 'text' : 'password'}
                        className="input pr-16"
                        placeholder="Enter new password"
                        required
                        minLength={8}
                        maxLength={72}
                        autoComplete="new-password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-[#687044] transition hover:text-[#E85D8F]"
                      >
                        {showNewPassword ? 'HIDE' : 'SHOW'}
                      </button>
                    </div>
                  )}
                </Field>

                <Field label="Confirm new password">
                  {(id) => (
                    <input
                      id={id}
                      type="password"
                      className="input"
                      placeholder="Re-enter new password"
                      required
                      minLength={8}
                      maxLength={72}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                    />
                  )}
                </Field>

                <button
                  type="submit"
                  disabled={busy}
                  className="flex w-full items-center justify-center gap-3 rounded-full bg-[#41491F] px-6 py-4 text-sm font-bold text-[#FFFDF8] shadow-lg transition hover:bg-[#303719] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {busy ? 'Updating password...' : 'Reset password'}
                  {!busy && <span className="text-xl text-[#E8B5A4]">→</span>}
                </button>
              </form>
            )}

            <div className="my-8 flex items-center gap-4">
              <div className="h-px flex-1 bg-[#E9DDBD]" />
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A69A83]">
                OR
              </span>
              <div className="h-px flex-1 bg-[#E9DDBD]" />
            </div>

            {!forgotMode && (
              <button
                type="button"
                onClick={startGoogleLogin}
                disabled={busy}
                className="flex w-full items-center justify-center gap-3 rounded-full border border-[#D8CEB2] bg-white px-6 py-4 text-sm font-bold text-[#41491F] shadow-sm transition hover:-translate-y-0.5 hover:border-[#A7AD79] hover:bg-[#FFFDF8] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <GoogleIcon />
                Continue with Google
              </button>
            )}

            <div className={forgotMode ? '' : 'mt-8'}>
              {forgotMode ? (
                <p className="text-center text-sm text-[#827967]">
                  Remember your password?{' '}
                  <button
                    type="button"
                    onClick={backToLogin}
                    className="font-extrabold text-[#41491F] transition hover:text-[#E85D8F]"
                  >
                    Back to login
                  </button>
                </p>
              ) : (
                <p className="text-center text-sm text-[#827967]">
                  {isRegister ? 'Already have an account?' : 'New to FlatMate Finder?'}{' '}
                  <Link
                    to={isRegister ? '/login' : '/register'}
                    className="font-extrabold text-[#41491F] transition hover:text-[#E85D8F]"
                  >
                    {isRegister ? 'Log in' : 'Create an account'}
                  </Link>
                </p>
              )}
            </div>

            <div className="mt-9 text-center">
              <Link
                to="/"
                className="inline-flex items-center gap-2 text-xs font-bold text-[#92866F] transition hover:text-[#C97B63]"
              >
                ← Back to home
              </Link>
            </div>

            <div className="mt-10 flex items-center justify-center gap-2">
              <span className="h-px w-8 bg-[#D8CEB2]" />
              <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#B1A58F]">
                Find your people
              </span>
              <span className="h-px w-8 bg-[#D8CEB2]" />
            </div>

          </div>
        </section>
      </div>
    </main>
  );
}
