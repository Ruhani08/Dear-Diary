import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react';
import { useDiary } from '../../context/DiaryContext';
import { StickerGraphic, WashiTapeStrip } from '../common/Decorations';

type AuthView = 'login' | 'signup' | 'forgot' | 'verify';

export const AuthScreen: React.FC = () => {
  const {
    supabaseReady,
    enterOfflineMode,
    isPasswordRecovery,
    signInWithEmail,
    signUpWithEmail,
    signInWithGoogle,
    sendPasswordReset,
    updateUserPassword,
    resendVerificationEmail,
    showToast,
  } = useDiary();

  const [view, setView] = useState<AuthView>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  // Password reset screen triggered by recovery link
  if (isPasswordRecovery) {
    const handlePasswordUpdate = async (e: React.FormEvent) => {
      e.preventDefault();
      setErrorMsg('');
      if (password.length < 6) {
        setErrorMsg('Password must be at least 6 characters long.');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg('Passwords do not match.');
        return;
      }
      setBusy(true);
      const { error } = await updateUserPassword(password);
      setBusy(false);
      if (error) {
        setErrorMsg(error);
      } else {
        showToast('Password updated! Welcome back 💌');
      }
    };

    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-[var(--bg-page)] bg-scrapbook-dots">
        <div className="diary-card max-w-md w-full p-7 relative">
          <WashiTapeStrip pattern="pink-gingham" rotation={-4} className="absolute -top-3 left-10" />
          <div className="text-center mb-5">
            <KeyRound className="w-10 h-10 text-[var(--accent)] mx-auto mb-2" />
            <h1 className="font-hand text-4xl font-bold">Reset Your Password</h1>
            <p className="text-xs text-[var(--text-muted)] mt-1">Choose a strong new password for your diary.</p>
          </div>
          {errorMsg && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}
          <form onSubmit={handlePasswordUpdate} className="space-y-3.5">
            <div>
              <label className="text-xs font-bold text-[var(--text-muted)] block mb-1">New Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/60 text-sm outline-none focus:border-[var(--accent)]"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[var(--text-muted)] block mb-1">Confirm New Password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/60 text-sm outline-none focus:border-[var(--accent)]"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="w-full py-3 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-bold transition disabled:opacity-60"
            >
              {busy ? 'Updating...' : 'Save New Password'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');

    if (view === 'signup') {
      if (!fullName.trim()) {
        setErrorMsg('Please enter your name or nickname.');
        return;
      }
      if (password.length < 6) {
        setErrorMsg('Password must be at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg('Passwords do not match.');
        return;
      }
      setBusy(true);
      const { error, needsVerification } = await signUpWithEmail(fullName, email, password);
      setBusy(false);
      if (error) {
        setErrorMsg(error);
      } else if (needsVerification) {
        setView('verify');
      } else {
        showToast('Account created! Welcome to Dear Diary 🌸');
      }
      return;
    }

    if (view === 'login') {
      setBusy(true);
      const { error } = await signInWithEmail(email, password);
      setBusy(false);
      if (error) {
        setErrorMsg(error);
      }
      return;
    }

    if (view === 'forgot') {
      setBusy(true);
      const { error } = await sendPasswordReset(email);
      setBusy(false);
      if (error) {
        setErrorMsg(error);
      } else {
        setInfoMsg('If an account exists for this email, a password reset link has been sent. Check your inbox!');
      }
    }
  };

  const handleGoogleLogin = async () => {
    setErrorMsg('');
    const { error } = await signInWithGoogle();
    if (error) setErrorMsg(error);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 bg-[var(--bg-page)] bg-scrapbook-dots">
      <div className="max-w-4xl w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Left Aesthetic Welcome Card */}
        <div className="lg:col-span-6 diary-card p-7 sm:p-8 relative overflow-hidden">
          <WashiTapeStrip pattern="pink-gingham" rotation={-5} className="absolute -top-2 left-8" />
          <div className="flex items-center gap-3 mb-4 pt-2">
            <StickerGraphic stickerId="bow" size={44} />
            <div>
              <h1 className="font-hand text-4xl font-bold leading-none text-[var(--text-main)]">
                Dear Diary
              </h1>
              <span className="text-xs text-[var(--text-muted)]">Your private digital home</span>
            </div>
          </div>

          <p className="font-hand text-2xl text-[var(--accent)] leading-snug mb-4">
            &ldquo;A quiet, cozy corner of the internet to keep your thoughts, memories, and growth safe.&rdquo;
          </p>

          <ul className="space-y-2.5 text-sm text-[var(--text-main)]">
            <li className="flex items-center gap-2.5">
              <Sparkles className="w-4 h-4 text-[var(--accent)] shrink-0" />
              <span>1-click daily journaling, voice notes &amp; 10 cozy templates</span>
            </li>
            <li className="flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[var(--accent)] shrink-0" />
              <span>Private, distraction-free space that belongs only to you</span>
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[var(--accent)] shrink-0" />
              <span>Memory museum, time capsules, habits &amp; creative studio</span>
            </li>
          </ul>
        </div>

        {/* Right Card */}
        <div className="lg:col-span-6 diary-card p-7 sm:p-8 relative">
          {!supabaseReady ? (
            <div className="text-center space-y-5 py-4">
              <div className="flex justify-center">
                <StickerGraphic stickerId="blossom" size={48} />
              </div>
              <div className="space-y-2">
                <h2 className="font-hand text-4xl font-bold">Your Little Corner</h2>
                <p className="text-sm text-[var(--text-muted)] max-w-sm mx-auto leading-relaxed">
                  Everything you write, record, and create here stays completely private on your device.
                </p>
              </div>
              <button
                type="button"
                onClick={enterOfflineMode}
                className="w-full py-3.5 px-5 rounded-2xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-bold flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition cursor-pointer"
              >
                <span>Open My Diary</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : view === 'verify' ? (
            <div className="text-center space-y-4 py-4">
              <Mail className="w-12 h-12 text-[var(--accent)] mx-auto" />
              <h2 className="font-hand text-3xl font-bold">Verify Your Email 💌</h2>
              <p className="text-sm text-[var(--text-muted)]">
                We sent a confirmation link to <strong>{email}</strong>. Click the link in your email to activate your diary account.
              </p>
              <div className="flex flex-col gap-2 pt-2">
                <button
                  type="button"
                  onClick={async () => {
                    const { error } = await resendVerificationEmail(email);
                    if (error) setErrorMsg(error);
                    else showToast('Verification email sent again 💌');
                  }}
                  className="py-2.5 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-bold hover:bg-[var(--accent)] hover:text-white transition"
                >
                  Resend Verification Email
                </button>
                <button
                  type="button"
                  onClick={() => setView('login')}
                  className="text-xs font-bold text-[var(--text-muted)] hover:underline"
                >
                  Back to Sign In
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-hand text-3xl font-bold">
                  {view === 'login' ? 'Welcome Back' : view === 'signup' ? 'Create Your Diary' : 'Recover Password'}
                </h2>
                {view !== 'forgot' && (
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMsg('');
                      setInfoMsg('');
                      setView(view === 'login' ? 'signup' : 'login');
                    }}
                    className="text-xs font-bold text-[var(--accent)] hover:underline"
                  >
                    {view === 'login' ? 'Create account' : 'Have an account? Sign in'}
                  </button>
                )}
              </div>

              {errorMsg && (
                <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {infoMsg && (
                <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{infoMsg}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-3.5">
                {view === 'signup' && (
                  <div>
                    <label className="text-xs font-bold text-[var(--text-muted)] block mb-1">
                      Full Name or Nickname
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="e.g., Maya, Bestie..."
                        required
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none focus:border-[var(--accent)]"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="text-xs font-bold text-[var(--text-muted)] block mb-1">Email Address</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      required
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none focus:border-[var(--accent)]"
                    />
                  </div>
                </div>

                {view !== 'forgot' && (
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="text-xs font-bold text-[var(--text-muted)]">Password</label>
                      {view === 'login' && (
                        <button
                          type="button"
                          onClick={() => {
                            setErrorMsg('');
                            setView('forgot');
                          }}
                          className="text-[11px] font-bold text-[var(--accent)] hover:underline"
                        >
                          Forgot password?
                        </button>
                      )}
                    </div>
                    <div className="relative">
                      <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        required
                        minLength={6}
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none focus:border-[var(--accent)]"
                      />
                    </div>
                  </div>
                )}

                {view === 'signup' && (
                  <div>
                    <label className="text-xs font-bold text-[var(--text-muted)] block mb-1">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                      <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        required
                        minLength={6}
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/50 text-sm outline-none focus:border-[var(--accent)]"
                      />
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full py-3 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-bold shadow-sm transition disabled:opacity-60 cursor-pointer"
                >
                  {busy
                    ? 'Please wait...'
                    : view === 'login'
                    ? 'Open My Diary'
                    : view === 'signup'
                    ? 'Create Private Account'
                    : 'Send Reset Link'}
                </button>
              </form>

              {view === 'forgot' ? (
                <button
                  type="button"
                  onClick={() => setView('login')}
                  className="w-full mt-3 text-xs font-bold text-[var(--text-muted)] hover:underline"
                >
                  Back to Sign In
                </button>
              ) : (
                <>
                  <div className="my-4 flex items-center gap-3 text-xs text-[var(--text-muted)]">
                    <div className="flex-1 h-px bg-[var(--border-color)]" />
                    <span>or</span>
                    <div className="flex-1 h-px bg-[var(--border-color)]" />
                  </div>

                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={handleGoogleLogin}
                      className="w-full py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/40 hover:bg-[var(--bg-card-alt)] text-xs font-bold flex items-center justify-center gap-2 transition"
                    >
                      <span>Continue with Google</span>
                    </button>

                    <button
                      type="button"
                      onClick={enterOfflineMode}
                      className="w-full py-2 rounded-xl text-[11px] font-semibold text-[var(--text-muted)] hover:text-[var(--text-main)] transition"
                    >
                      Continue privately on this device →
                    </button>
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
