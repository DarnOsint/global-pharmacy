'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Pill, Delete, Loader2, AlertCircle, MapPin } from 'lucide-react';
import { useAuthStore } from '@/lib/auth';
import { useSettingsStore } from '@/lib/settings-store';
import { HOME_BY_ROLE, completeSignIn, signInWithPin, type PinSession } from '@/lib/pin-login';

export default function PinLoginPage() {
  const router = useRouter();
  const settings = useSettingsStore();
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [errorNonce, setErrorNonce] = useState(0);
  const [loading, setLoading] = useState(false);
  const [pending, setPending] = useState<PinSession | null>(null);
  const { isAuthenticated, user, hasHydrated } = useAuthStore();

  useEffect(() => {
    if (!hasHydrated || !isAuthenticated || !user) return;
    router.replace(HOME_BY_ROLE[user.role] || '/dashboard');
  }, [hasHydrated, isAuthenticated, user, router]);

  const fail = useCallback((message: string) => {
    setError(message);
    setErrorNonce((n) => n + 1);
    setPin('');
  }, []);

  const submit = useCallback(async (value: string) => {
    setLoading(true);
    setError('');
    const result = await signInWithPin(value);
    if ('error' in result) {
      fail(result.error);
      setLoading(false);
      return;
    }
    const { session } = result;
    if (session.locations.length === 0) {
      fail('No location is assigned to this account. Contact your administrator.');
      setLoading(false);
      return;
    }
    if (session.locations.length === 1) {
      try {
        await completeSignIn(session, session.locations[0].id);
      } catch (e) {
        fail(e instanceof Error ? e.message : 'Sign-in failed.');
        setLoading(false);
      }
      return;
    }
    setPending(session);
    setLoading(false);
  }, [fail]);

  const chooseLocation = useCallback(async (locationId: string) => {
    if (!pending) return;
    setLoading(true);
    try {
      await completeSignIn(pending, locationId);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Sign-in failed.');
      setLoading(false);
    }
  }, [pending]);

  const handleDigit = useCallback((digit: string) => {
    if (pin.length >= 4 || loading) return;
    const newPin = pin + digit;
    setPin(newPin);
    setError('');
    if (newPin.length === 4) {
      setTimeout(() => submit(newPin), 150);
    }
  }, [pin, loading, submit]);

  const handleDelete = useCallback(() => {
    setPin((p) => p.slice(0, -1));
    setError('');
  }, []);

  const handleClear = useCallback(() => {
    setPin('');
    setError('');
  }, []);

  useEffect(() => {
    if (pending) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') handleDigit(e.key);
      else if (e.key === 'Backspace') handleDelete();
      else if (e.key === 'Escape') handleClear();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleDigit, handleDelete, handleClear, pending]);

  const digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'];

  return (
    <div className="h-dvh overflow-hidden overscroll-none bg-[linear-gradient(165deg,#fffdf8_0%,#fdf3e6_50%,#f9ead9_100%)] text-[#3a2415] lg:grid lg:grid-cols-2">
      {/* ── Cyberville brand panel ── */}
      <aside className="relative hidden overflow-hidden bg-[radial-gradient(circle_at_30%_15%,#12306b_0%,#04050c_65%)] px-12 text-white lg:flex lg:flex-col lg:items-center lg:justify-center">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[#2f6fd6]/25 blur-3xl" />
          <div className="absolute -bottom-16 -right-16 h-80 w-80 rounded-full bg-[#35c8f5]/20 blur-3xl" />
        </div>

        <div className="relative flex flex-col items-center text-center">
          <div className="flex h-40 w-40 items-center justify-center rounded-full bg-white p-3 shadow-[0_24px_60px_rgba(0,0,0,0.35)] ring-1 ring-white/20">
            <img
              src="/cyberville/logo-mark.png"
              alt="Cyberville"
              className="h-full w-full object-contain"
            />
          </div>
          <h1 className="mt-6 text-2xl font-extrabold tracking-tight">Cyberville</h1>
          <p className="mt-2 text-sm text-white/60">Global Pharmacy · Pharmacy POS</p>
        </div>

        <p className="absolute bottom-8 text-xs text-white/40">
          Designed &amp; developed by Cyberville.tech
        </p>
      </aside>

      {/* ── Sign-in panel ── */}
      <main className="relative flex h-full min-h-0 items-center justify-center overflow-hidden px-4 py-2">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="absolute -top-32 right-[-10%] h-[380px] w-[640px] rounded-full bg-[radial-gradient(circle,rgba(244,63,94,0.10),transparent_60%)]" />
          <div className="absolute bottom-[-20%] left-[-10%] h-[380px] w-[560px] rounded-full bg-[radial-gradient(circle,rgba(255,176,94,0.16),transparent_60%)]" />
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                'linear-gradient(rgba(160,95,40,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(160,95,40,0.04) 1px, transparent 1px)',
              backgroundSize: '56px 56px',
              maskImage: 'radial-gradient(ellipse 80% 70% at 50% 30%, black 40%, transparent 100%)',
              WebkitMaskImage:
                'radial-gradient(ellipse 80% 70% at 50% 30%, black 40%, transparent 100%)',
            }}
          />
        </div>

        <div className="relative w-full max-w-sm">
          <div className="bg-white/90 backdrop-blur border border-[#f3ddc6] rounded-2xl p-3.5 sm:p-5 shadow-[0_24px_60px_rgba(160,90,30,0.16)] cv-fade-up" style={{ animationDelay: '0.08s' }}>
            {/* Store mark */}
            <div className="relative mx-auto mb-2 h-14 w-14 sm:mb-3 sm:h-16 sm:w-16">
              <div
                className="absolute inset-0 rounded-2xl cv-spin-slow"
                style={{
                  background:
                    'conic-gradient(from 0deg, #f43f5e, #2f6fd6, #22b7ef, #2f6fd6, #f43f5e)',
                }}
              />
              <div className="absolute inset-1.5 flex items-center justify-center overflow-hidden rounded-xl bg-[#fffdf8] shadow-sm">
                {settings.logoBase64 ? (
                  <img src={settings.logoBase64} alt="Store logo" className="h-9 w-9 object-contain sm:h-11 sm:w-11" />
                ) : (
                  <Pill className="h-6 w-6 text-[#f43f5e] sm:h-7 sm:w-7" />
                )}
              </div>
            </div>

            <div className="mb-2.5 text-center">
              <p className="text-sm font-semibold text-[#3a2415]">Global Pharmacy</p>
              <p className="text-[11px] text-[#9a6b45]">Cyberville POS · PharmacyOS</p>
            </div>

            {pending ? (
              <>
                <div className="mb-3 text-center">
                  <p className="text-[#3a2415] font-semibold text-sm">Choose a location</p>
                  <p className="text-[#9a6b45] text-xs mt-0.5">Pick the location to open</p>
                </div>
                <div className="space-y-2">
                  {pending.locations.map((loc) => (
                    <button
                      key={loc.id}
                      onClick={() => chooseLocation(loc.id)}
                      disabled={loading}
                      className="w-full h-10 px-4 rounded-xl bg-[#fff7ec] border border-[#f3ddc6] text-[#4a2b16] text-sm font-semibold flex items-center gap-3 transition-all hover:bg-[#ffe8d0] active:scale-95 disabled:opacity-40"
                    >
                      <MapPin className="h-4 w-4 text-[#f43f5e]" />
                      {loc.name}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => {
                    setPending(null);
                    setPin('');
                    setError('');
                  }}
                  disabled={loading}
                  className="w-full mt-2 h-9 rounded-xl border border-[#f3ddc6] bg-[#fff7ec] text-[#9a6b45] text-sm font-medium hover:bg-[#ffe8d0] transition-colors"
                >
                  Back
                </button>
              </>
            ) : (
              <>
                <div className="text-center mb-2">
                  <p className="text-[#3a2415] font-semibold text-sm">Staff sign-in</p>
                  <p className="text-[#9a6b45] text-xs mt-0.5">
                    {loading ? 'Verifying…' : 'Enter your 4-digit PIN to open Global Pharmacy'}
                  </p>
                </div>

                {/* PIN dots */}
                <div
                  key={errorNonce}
                  className={`flex justify-center gap-2.5 mb-3 ${errorNonce > 0 ? 'cv-shake' : ''}`}
                >
                  {[0, 1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className={`h-3 w-3 rounded-full transition-all duration-300 ${
                        i < pin.length
                          ? 'cv-pop bg-[#f43f5e] shadow-[0_0_10px_rgba(244,63,94,0.5)]'
                          : 'border-2 border-[#ecd7bf] bg-white/70'
                      }`}
                    />
                  ))}
                </div>

                {/* Loading */}
                {loading && (
                  <div className="flex items-center justify-center gap-2 mb-2 text-xs text-[#e11d48]">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Verifying…
                  </div>
                )}

                {/* Keypad */}
                <div className="grid grid-cols-3 gap-2">
                  {digits.map((d, i) => {
                    if (d === '') return <div key={i} />;
                    if (d === 'del') {
                      return (
                        <button
                          key={i}
                          onClick={handleDelete}
                          disabled={loading}
                          className="h-[clamp(2.25rem,6.5dvh,3rem)] rounded-xl bg-[linear-gradient(135deg,#f43f5e,#be123c)] text-white flex items-center justify-center transition-all active:scale-90 disabled:opacity-40 hover:brightness-110"
                        >
                          <Delete className="h-4 w-4 sm:h-5 sm:w-5" />
                        </button>
                      );
                    }
                    return (
                      <button
                        key={i}
                        onClick={() => handleDigit(d)}
                        disabled={loading || pin.length >= 4}
                        className="h-[clamp(2.25rem,6.5dvh,3rem)] rounded-xl bg-[#fff7ec] border border-[#f3ddc6] text-[#4a2b16] text-lg font-semibold flex items-center justify-center transition-all active:scale-95 disabled:opacity-40 hover:bg-[#ffe8d0] shadow-sm"
                      >
                        {d}
                      </button>
                    );
                  })}
                </div>

                <button
                  onClick={handleClear}
                  className="w-full mt-2 h-9 rounded-xl border border-[#f3ddc6] bg-[#fff7ec] text-[#9a6b45] text-xs font-medium hover:bg-[#ffe8d0] transition-colors"
                >
                  Clear
                </button>

                {error && (
                  <div className="flex items-start justify-center gap-2 mt-2 text-xs text-[#e11d48] cv-pop">
                    <AlertCircle className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}
              </>
            )}

            <p className="text-center text-[#b08a6d] text-[10px] mt-2">
              Forgot your PIN? Contact your administrator.
            </p>
          </div>

          <p className="text-center text-[#b08a6d] text-[10px] mt-1.5 cv-fade-up [@media(max-height:560px)]:hidden" style={{ animationDelay: '0.16s' }}>
            Offline capable — works without internet
          </p>
        </div>
      </main>
    </div>
  );
}
