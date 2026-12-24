import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, ArrowRight, ArrowLeft, Globe, LogOut, ShieldAlert } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { BrandLogo } from '../../components/common/BrandLogo';
import { SEOHead } from '../../components/common/SEOHead';

export const AdminLoginPage: React.FC = () => {
  const { lang, setLanguage, showToast } = useApp();
  const {
    authReady,
    firebaseUser,
    isActiveUser,
    deniedReason,
    authError,
    signInWithGoogle,
    signInWithEmail,
    sendResetLink,
    logout,
  } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'login' | 'reset'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const BackIcon = lang === 'ar' ? ArrowRight : ArrowLeft;

  if (authReady && isActiveUser) {
    return <Navigate to="/admin" replace />;
  }

  const mapAuthError = (err: unknown): string => {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes('auth/invalid-credential') || msg.includes('auth/wrong-password') || msg.includes('auth/user-not-found')) {
      return lang === 'ar'
        ? 'البريد الإلكتروني أو كلمة المرور غير صحيحة.'
        : 'Invalid email or password.';
    }
    if (msg.includes('auth/operation-not-allowed')) {
      return lang === 'ar'
        ? 'مزوّد البريد الإلكتروني وكلمة المرور غير مفعّل في Firebase Console بعد. استخدم تسجيل الدخول بحساب Google أو فعّله من لوحة Firebase.'
        : 'Email/Password sign-in is not yet enabled in Firebase Console. Use Google Sign-In or enable it in Firebase Authentication settings.';
    }
    if (msg.includes('auth/popup-closed-by-user')) {
      return lang === 'ar' ? 'تم إغلاق نافذة تسجيل الدخول.' : 'Sign-in popup was closed.';
    }
    if (msg.includes('auth/too-many-requests')) {
      return lang === 'ar'
        ? 'عدد كبير من المحاولات، يرجى الانتظار قليلاً.'
        : 'Too many attempts. Please try again later.';
    }
    return lang === 'ar'
      ? 'تعذر إتمام تسجيل الدخول. تأكد من صحة البيانات واتصال Firebase.'
      : 'Unable to sign in. Check your credentials and Firebase setup.';
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setSubmitting(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setError(mapAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await signInWithEmail(email, password);
        navigate('/admin');
      } else {
        await sendResetLink(email);
        showToast(
          lang === 'ar'
            ? 'تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني.'
            : 'Password reset link sent to your email.'
        );
        setMode('login');
      }
    } catch (err) {
      setError(mapAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const deniedText =
    deniedReason === 'email_unverified'
      ? lang === 'ar'
        ? 'يجب التحقق من ملكية البريد الإلكتروني قبل الدخول إلى لوحة التحكم.'
        : 'Your email address must be verified before accessing the dashboard.'
      : deniedReason === 'account_disabled'
      ? lang === 'ar'
        ? 'تم تعطيل حسابك الإداري من قِبل المدير الرئيسي.'
        : 'Your admin account has been disabled by the Super Admin.'
      : deniedReason === 'not_authorized'
      ? lang === 'ar'
        ? 'هذا الحساب غير مصرح له بالدخول. التسجيل العام مغلق؛ يجب أن تتم إضافتك ودعوتك بواسطة المدير الرئيسي.'
        : 'This account is not authorized. Public signup is disabled; contact the Super Admin for an invitation.'
      : null;

  return (
    <div className="min-h-screen flex flex-col justify-center bg-[#F3F4F6] px-4 py-12">
      <SEOHead title={t('admin.loginTitle')} noIndex />

      <div className="mx-auto w-full max-w-md space-y-6">
        <div className="flex items-center justify-between">
          <Link
            to={`/${lang}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#064E3B]"
          >
            <BackIcon className="h-3.5 w-3.5" />
            <span>{t('admin.viewSite')}</span>
          </Link>
          <button
            type="button"
            onClick={() => setLanguage(lang === 'ar' ? 'en' : 'ar')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0F172A]"
          >
            <Globe className="h-3.5 w-3.5" />
            <span>{t('nav.switchLang')}</span>
          </button>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-7 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col items-center text-center">
            <BrandLogo />
            <div className="mt-5 flex h-10 w-10 items-center justify-center rounded-full bg-[#064E3B]/10 text-[#064E3B]">
              <Lock className="h-4 w-4" />
            </div>
            <h1 className="mt-3 text-xl font-bold text-[#0F172A]">
              {mode === 'reset'
                ? lang === 'ar' ? 'استعادة كلمة المرور' : 'Reset Password'
                : t('admin.loginTitle')}
            </h1>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
              {lang === 'ar'
                ? 'الدخول مخصص للمدير الرئيسي والمستخدمين المعتمدين فقط. التسجيل العام مغلق.'
                : 'Restricted to the Super Admin and invited staff only. Public signup is disabled.'}
            </p>
          </div>

          {deniedText && firebaseUser && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-800 space-y-2">
              <div className="flex items-start gap-2">
                <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-red-600" />
                <div>
                  <div className="font-bold">{firebaseUser.email}</div>
                  <p className="mt-1 leading-relaxed">{deniedText}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => logout()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>{t('admin.logout')}</span>
              </button>
            </div>
          )}

          {mode === 'login' && (
            <button
              type="button"
              disabled={submitting}
              onClick={handleGoogleSignIn}
              className="flex w-full items-center justify-center gap-2.5 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-[#0F172A] hover:border-[#064E3B] hover:bg-slate-50 transition-colors disabled:opacity-50"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              <span>
                {lang === 'ar' ? 'تسجيل الدخول بحساب Google' : 'Sign in with Google'}
              </span>
            </button>
          )}

          {mode === 'login' && (
            <div className="relative flex items-center justify-center">
              <div className="border-t border-slate-200 w-full" />
              <span className="bg-white px-3 text-[11px] font-medium text-slate-400 whitespace-nowrap">
                {lang === 'ar' ? 'أو بالبريد الإلكتروني' : 'or with email'}
              </span>
              <div className="border-t border-slate-200 w-full" />
            </div>
          )}

          <form onSubmit={handleEmailSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                {t('contact.email')}
              </label>
              <input
                type="email"
                required
                dir="ltr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>

            {mode === 'login' && (
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  {t('admin.password')}
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    dir="ltr"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 pe-10 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute top-1/2 -translate-y-1/2 end-3 text-slate-400 hover:text-slate-700"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            )}

            {(error || authError) && (
              <p className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700 break-words">
                {error || (lang === 'ar' ? 'خطأ في التحقق من صلاحيات Firestore.' : 'Permission check error.')}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-[#064E3B] px-4 py-3 text-sm font-bold text-white hover:bg-[#053E2F] transition-colors disabled:opacity-50"
            >
              {mode === 'login'
                ? t('admin.signIn')
                : lang === 'ar' ? 'إرسال رابط الاستعادة' : 'Send Reset Link'}
            </button>
          </form>

          <div className="text-center">
            {mode === 'login' ? (
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setMode('reset');
                }}
                className="text-xs font-medium text-[#064E3B] hover:underline"
              >
                {t('admin.forgotPassword')}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setMode('login');
                }}
                className="text-xs font-medium text-[#064E3B] hover:underline"
              >
                {t('admin.backToLogin')}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
