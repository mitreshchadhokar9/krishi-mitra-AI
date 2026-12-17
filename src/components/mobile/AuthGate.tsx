import React, { useState } from 'react';
import { CheckCircle2, MailCheck, Sprout } from 'lucide-react';
import { sendEmailVerification, type User as FirebaseUser } from 'firebase/auth';
import {
  loginWithEmail,
  loginWithGoogle,
  logoutFarmer,
  registerWithEmail,
  requestPasswordReset,
} from '../../services/krishiBackend';
import { LanguageCode } from '../../types/krishi';
import { MOBILE_TRANSLATIONS } from '../../data/translations';
import { MODULE_TRANSLATIONS } from '../../data/moduleTranslations';

interface AuthGateProps {
  unverifiedUser: FirebaseUser | null;
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  onVerifiedRefresh: () => Promise<void>;
  onRegisteredProfileIntent: (intent: {
    fullName: string;
    mobileNumber: string;
    preferredLanguage: LanguageCode;
  }) => void;
}

export const AuthGate: React.FC<AuthGateProps> = ({
  unverifiedUser,
  language,
  onChangeLanguage,
  onVerifiedRefresh,
  onRegisteredProfileIntent,
}) => {
  const [mode, setMode] = useState<'login' | 'register' | 'reset'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const brandName = MOBILE_TRANSLATIONS[language].brandName;
  const a = MODULE_TRANSLATIONS[language].authGate;
  const h = MODULE_TRANSLATIONS[language].header;

  const mapAuthError = (err: unknown): string => {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes('auth/operation-not-allowed')) {
      return a.errInvalidCreds;
    }
    if (msg.includes('auth/invalid-credential') || msg.includes('auth/wrong-password')) {
      return a.errInvalidCreds;
    }
    if (msg.includes('auth/email-already-in-use')) {
      return a.errAlreadyInUse;
    }
    if (msg.includes('auth/weak-password')) {
      return a.errWeakPass;
    }
    if (msg.includes('auth/popup-closed-by-user')) {
      return a.errPopupClosed;
    }
    return msg;
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setInfoMsg(null);
    setBusy(true);
    try {
      await loginWithGoogle();
    } catch (err) {
      setErrorMsg(mapAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setBusy(true);

    try {
      if (mode === 'login') {
        await loginWithEmail(email, password);
      } else if (mode === 'register') {
        onRegisteredProfileIntent({
          fullName: fullName.trim() || MODULE_TRANSLATIONS[language].profile.farmerFallback,
          mobileNumber: mobileNumber.trim(),
          preferredLanguage: language,
        });
        await registerWithEmail(email, password, fullName, mobileNumber, language);
        setInfoMsg(`${a.verifyBodyPrefix} ${email}.`);
      } else {
        await requestPasswordReset(email);
        setInfoMsg(`${a.resetSentPrefix}${email}`);
        setMode('login');
      }
    } catch (err) {
      setErrorMsg(mapAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  if (unverifiedUser) {
    return (
      <div className="min-h-screen bg-[#FFFDF0] text-[#14291B] flex flex-col">
        <header className="bg-[#E7EDE0] border-b border-[#CFD9C4] px-4 py-3">
          <div className="max-w-md mx-auto flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-xl bg-[#19733D] flex items-center justify-center">
                <Sprout className="w-5 h-5 text-white" />
              </span>
              <span className="font-serif-heading font-bold text-lg text-[#14291B]">
                {brandName}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="inline-flex bg-[#FFFDF0] border border-[#CFD9C4] rounded-lg p-0.5 text-[11px] font-medium">
                {(['en', 'hi', 'mr'] as const).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => onChangeLanguage(code)}
                    className={`px-2 py-1 rounded-md cursor-pointer ${
                      language === code ? 'bg-[#19733D] text-white font-semibold' : 'text-[#14291B]'
                    }`}
                  >
                    {code === 'en' ? 'EN' : code === 'hi' ? 'हिंदी' : 'मराठी'}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => void logoutFarmer()}
                className="text-xs font-semibold text-[#19733D] hover:underline cursor-pointer"
              >
                {h.signOut}
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white border border-[#DDE3D5] rounded-2xl p-6 shadow-xs space-y-4 text-center">
            <div className="w-12 h-12 rounded-full bg-[#E7EDE0] text-[#19733D] flex items-center justify-center mx-auto">
              <MailCheck className="w-6 h-6" />
            </div>
            <h1 className="font-serif-heading font-bold text-xl text-[#14291B]">
              {a.verifyTitle}
            </h1>
            <p className="text-sm text-[#4A6151] leading-relaxed">
              {a.verifyBodyPrefix} <strong className="text-[#14291B]">{unverifiedUser.email}</strong>.{' '}
              {a.verifyBodySuffix}
            </p>
            {infoMsg && <p className="text-xs text-[#19733D] font-medium">{infoMsg}</p>}
            {errorMsg && <p className="text-xs text-[#DC2626] font-medium">{errorMsg}</p>}
            <div className="space-y-2.5 pt-2">
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  setErrorMsg(null);
                  try {
                    await onVerifiedRefresh();
                  } catch (err) {
                    setErrorMsg(mapAuthError(err));
                  } finally {
                    setBusy(false);
                  }
                }}
                className="w-full py-2.5 text-sm font-semibold text-white bg-[#19733D] hover:bg-[#145A30] rounded-xl cursor-pointer"
              >
                {busy ? a.checkingBtn : a.checkStatusBtn}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  setErrorMsg(null);
                  try {
                    await sendEmailVerification(unverifiedUser);
                    setInfoMsg(a.resendSuccess);
                  } catch (err) {
                    setErrorMsg(mapAuthError(err));
                  } finally {
                    setBusy(false);
                  }
                }}
                className="w-full py-2 text-xs font-semibold text-[#19733D] hover:underline cursor-pointer"
              >
                {a.resendEmailBtn}
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFFDF0] text-[#14291B] flex flex-col">
      <header className="bg-[#E7EDE0] border-b border-[#CFD9C4] px-4 py-3">
        <div className="max-w-md mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-[#19733D] flex items-center justify-center shrink-0">
              <Sprout className="w-5 h-5 text-white" />
            </span>
            <div>
              <span className="font-serif-heading font-bold text-lg text-[#14291B] block leading-tight">
                {brandName}
              </span>
              <span className="text-[11px] text-[#4A6151]">{a.brandSubtitle}</span>
            </div>
          </div>
          <div className="inline-flex bg-[#FFFDF0] border border-[#CFD9C4] rounded-lg p-0.5 text-[11px] font-medium">
            {(['en', 'hi', 'mr'] as const).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => onChangeLanguage(code)}
                className={`px-2 py-1 rounded-md cursor-pointer ${
                  language === code ? 'bg-[#19733D] text-white font-semibold' : 'text-[#14291B]'
                }`}
              >
                {code === 'en' ? 'EN' : code === 'hi' ? 'हिंदी' : 'मराठी'}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white border border-[#DDE3D5] rounded-2xl p-6 shadow-xs space-y-5">
          <div>
            <h1 className="font-serif-heading font-bold text-2xl text-[#14291B]">
              {mode === 'login'
                ? a.loginTab
                : mode === 'register'
                ? a.registerTab
                : a.forgotPasswordBtn}
            </h1>
            <p className="text-sm text-[#4A6151] mt-1">{a.welcomeSubtitle}</p>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B]">
              {errorMsg}
            </div>
          )}

          {infoMsg && (
            <div className="p-3 rounded-xl bg-[#E7EDE0] border border-[#CFD9C4] text-xs text-[#14291B] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#19733D] shrink-0" />
              <span>{infoMsg}</span>
            </div>
          )}

          {/* Google Sign-In */}
          <button
            type="button"
            disabled={busy}
            onClick={handleGoogleSignIn}
            className="w-full py-2.5 px-4 bg-[#FFFDF0] border border-[#CFD9C4] hover:border-[#19733D] rounded-xl text-sm font-semibold text-[#14291B] flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <span>{a.continueGoogleBtn}</span>
          </button>

          <div className="flex items-center gap-3 text-xs text-[#6A7B70]">
            <span className="flex-1 h-px bg-[#DDE3D5]" />
            <span>{a.orContinueWith}</span>
            <span className="flex-1 h-px bg-[#DDE3D5]" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-[#14291B] mb-1">
                    {a.fullNameLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={a.fullNamePlaceholder}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl focus:outline-none focus:border-[#19733D]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#14291B] mb-1">
                    {a.mobileLabel}
                  </label>
                  <input
                    type="tel"
                    required
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value)}
                    placeholder={a.mobilePlaceholder}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl focus:outline-none focus:border-[#19733D]"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#14291B] mb-1">
                {a.emailLabel}
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={a.emailPlaceholder}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl focus:outline-none focus:border-[#19733D]"
              />
            </div>

            {mode !== 'reset' && (
              <div>
                <label className="block text-xs font-semibold text-[#14291B] mb-1">
                  {a.passwordLabel}
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={a.passwordPlaceholder}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl focus:outline-none focus:border-[#19733D]"
                />
              </div>
            )}

            {mode === 'register' && (
              <p className="text-[11px] text-[#4A6151] leading-relaxed">{a.registerConsentNote}</p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#19733D] hover:bg-[#145A30] disabled:opacity-60 rounded-xl transition-colors cursor-pointer"
            >
              {busy
                ? a.pleaseWait
                : mode === 'login'
                ? a.signInBtn
                : mode === 'register'
                ? a.createAccountBtn
                : a.forgotPasswordBtn}
            </button>
          </form>

          <div className="pt-2 border-t border-[#EAEEE3] flex flex-wrap items-center justify-between gap-2 text-xs">
            {mode === 'login' ? (
              <>
                <button
                  type="button"
                  onClick={() => setMode('register')}
                  className="font-semibold text-[#19733D] hover:underline cursor-pointer"
                >
                  {a.registerTab}
                </button>
                <button
                  type="button"
                  onClick={() => setMode('reset')}
                  className="text-[#4A6151] hover:text-[#14291B] cursor-pointer"
                >
                  {a.forgotPasswordBtn}
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setMode('login')}
                className="font-semibold text-[#19733D] hover:underline cursor-pointer"
              >
                {a.backToSignIn}
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};
