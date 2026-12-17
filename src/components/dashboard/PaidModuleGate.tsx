import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  FileText,
  GraduationCap,
  Lock,
  Microscope,
  Settings,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  BillingCycle,
  FarmerProfile,
  LanguageCode,
  LegalConsentRecord,
  ModuleSubscription,
  PaidModuleId,
  SubscriptionPlanConfig,
} from '../../types/krishi';
import { MODULE_TRANSLATIONS } from '../../data/moduleTranslations';
import {
  cancelModuleSubscription,
  createSubscriptionOrder,
  loadRazorpayCheckoutScript,
  saveLegalConsent,
  SubscriptionStatusBundle,
  updatePlanPricingAdmin,
  verifySubscriptionPayment,
} from '../../services/subscriptionBackend';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

interface PaidModuleGateProps {
  moduleId: PaidModuleId;
  language: LanguageCode;
  userProfile: FarmerProfile;
  isAdmin: boolean;
  bundle: SubscriptionStatusBundle | null;
  loadingBundle?: boolean;
  onConsentSaved: (consent: LegalConsentRecord) => void;
  onSubscriptionActivated: (sub: ModuleSubscription) => void;
  onSubscriptionCancelled: (sub: ModuleSubscription) => void;
  onPlanUpdated: (plan: SubscriptionPlanConfig, plans: SubscriptionPlanConfig[]) => void;
  onShowToast: (type: 'success' | 'error' | 'warning' | 'info', message: string) => void;
  children: React.ReactNode;
}

export const PaidModuleGate: React.FC<PaidModuleGateProps> = ({
  moduleId,
  language,
  userProfile,
  isAdmin,
  bundle,
  loadingBundle = false,
  onConsentSaved,
  onSubscriptionActivated,
  onSubscriptionCancelled,
  onPlanUpdated,
  onShowToast,
  children,
}) => {
  const s = MODULE_TRANSLATIONS[language].subscriptions;
  const toasts = MODULE_TRANSLATIONS[language].toasts;
  const locale = language === 'hi' ? 'hi-IN' : language === 'mr' ? 'mr-IN' : 'en-IN';

  const plan = bundle?.plans.find((p) => p.moduleId === moduleId) ?? {
    moduleId,
    monthlyPriceInr: moduleId === 'students' ? 199 : 499,
    yearlyPriceInr: moduleId === 'students' ? 1999 : 4999,
    currency: 'INR' as const,
    description: moduleId === 'students' ? s.studentsDesc : s.labsDesc,
  };

  const subscription = bundle?.subscriptions.find((sub) => sub.moduleId === moduleId) ?? null;
  const existingConsent = bundle?.consents.find(
    (c) => c.moduleId === moduleId && c.age18Confirmed && c.termsAccepted && c.privacyAccepted
  );

  const isSubscriptionActive = Boolean(
    subscription &&
      subscription.status === 'active' &&
      new Date(subscription.renewalDateIso).getTime() >= Date.now()
  );

  const [selectedCycle, setSelectedCycle] = useState<BillingCycle>('monthly');
  const [age18Confirmed, setAge18Confirmed] = useState(Boolean(existingConsent?.age18Confirmed));
  const [termsAccepted, setTermsAccepted] = useState(Boolean(existingConsent?.termsAccepted));
  const [privacyAccepted, setPrivacyAccepted] = useState(Boolean(existingConsent?.privacyAccepted));
  const [legalModal, setLegalModal] = useState<'terms' | 'privacy' | null>(null);

  const [processingPay, setProcessingPay] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Admin pricing editor state
  const [showAdminPricing, setShowAdminPricing] = useState(false);
  const [adminMonthly, setAdminMonthly] = useState(String(plan.monthlyPriceInr));
  const [adminYearly, setAdminYearly] = useState(String(plan.yearlyPriceInr));
  const [savingPrices, setSavingPrices] = useState(false);

  useEffect(() => {
    setAdminMonthly(String(plan.monthlyPriceInr));
    setAdminYearly(String(plan.yearlyPriceInr));
  }, [plan.monthlyPriceInr, plan.yearlyPriceInr]);

  useEffect(() => {
    if (existingConsent) {
      setAge18Confirmed(true);
      setTermsAccepted(true);
      setPrivacyAccepted(true);
    }
  }, [existingConsent]);

  const gatewayConfigured = Boolean(bundle?.gateway.configured);
  const yearlyFullMonthly = plan.monthlyPriceInr * 12;
  const yearlySavings = Math.max(0, yearlyFullMonthly - plan.yearlyPriceInr);

  const formatIstDate = (iso?: string) => {
    if (!iso) return '—';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return `${d.toLocaleDateString(locale, {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })} IST`;
  };

  const handleSaveAdminPrices = async (e: React.FormEvent) => {
    e.preventDefault();
    const monthlyNum = Math.round(Number(adminMonthly));
    const yearlyNum = Math.round(Number(adminYearly));
    if (!Number.isFinite(monthlyNum) || monthlyNum <= 0 || !Number.isFinite(yearlyNum) || yearlyNum <= 0) {
      setErrorMsg(toasts.actionFailed);
      return;
    }
    setSavingPrices(true);
    setErrorMsg(null);
    try {
      const updated = await updatePlanPricingAdmin({
        moduleId,
        monthlyPriceInr: monthlyNum,
        yearlyPriceInr: yearlyNum,
      });
      onPlanUpdated(updated.plan, updated.plans);
      onShowToast('success', s.pricesSavedMsg);
      setShowAdminPricing(false);
    } catch (err) {
      const msg = err instanceof Error ? err.message : toasts.actionFailed;
      setErrorMsg(msg);
      onShowToast('error', msg);
    } finally {
      setSavingPrices(false);
    }
  };

  const handleCheckout = async () => {
    if (!age18Confirmed || !termsAccepted || !privacyAccepted) {
      setErrorMsg(s.legalHeading);
      return;
    }
    if (!gatewayConfigured) {
      setErrorMsg(s.gatewayUnconfiguredTitle);
      return;
    }

    setProcessingPay(true);
    setErrorMsg(null);
    try {
      const consent = await saveLegalConsent(userProfile.uid, {
        moduleId,
        age18Confirmed: true,
        termsAccepted: true,
        privacyAccepted: true,
      });
      onConsentSaved(consent);

      const order = await createSubscriptionOrder(moduleId, selectedCycle);
      const loaded = await loadRazorpayCheckoutScript();
      if (!loaded || !window.Razorpay) {
        throw new Error(toasts.actionFailed);
      }

      const rzp = new window.Razorpay({
        key: order.keyId,
        amount: order.amountPaise,
        currency: order.currency,
        name: 'Krishi Mitra AI',
        description: `${moduleId === 'students' ? s.studentsTitle : s.labsTitle} (${
          selectedCycle === 'monthly' ? s.monthlyLabel : s.yearlyLabel
        })`,
        order_id: order.orderId,
        prefill: {
          name: userProfile.fullName || '',
          email: userProfile.email || '',
          contact: userProfile.mobileNumber || '',
        },
        theme: { color: '#19733D' },
        handler: async (resp: {
          razorpay_order_id?: string;
          razorpay_payment_id?: string;
          razorpay_signature?: string;
        }) => {
          try {
            const activated = await verifySubscriptionPayment({
              moduleId,
              orderId: resp.razorpay_order_id || order.orderId,
              paymentId: resp.razorpay_payment_id || '',
              signature: resp.razorpay_signature || '',
            });
            onSubscriptionActivated(activated);
            onShowToast('success', toasts.subActivated);
          } catch (verifyErr) {
            const msg = verifyErr instanceof Error ? verifyErr.message : toasts.actionFailed;
            setErrorMsg(msg);
            onShowToast('error', msg);
          } finally {
            setProcessingPay(false);
          }
        },
        modal: {
          ondismiss: () => {
            setProcessingPay(false);
          },
        },
      });
      rzp.open();
    } catch (err) {
      const msg = err instanceof Error ? err.message : toasts.actionFailed;
      setErrorMsg(msg);
      onShowToast('error', msg);
      setProcessingPay(false);
    }
  };

  const handleCancelSubscription = async () => {
    if (!window.confirm(s.cancelSubBtn + '?')) return;
    setCancelling(true);
    setErrorMsg(null);
    try {
      const updated = await cancelModuleSubscription(moduleId);
      onSubscriptionCancelled(updated);
      onShowToast('info', toasts.subCancelled);
    } catch (err) {
      const msg = err instanceof Error ? err.message : toasts.actionFailed;
      setErrorMsg(msg);
      onShowToast('error', msg);
    } finally {
      setCancelling(false);
    }
  };

  const ModuleIcon = moduleId === 'students' ? GraduationCap : Microscope;

  return (
    <div className="space-y-4">
      {/* Free Farmer Policy Reassurance */}
      <div className="bg-[#E7EDE0] border border-[#CFD9C4] rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#14291B]">
        <span className="font-medium">{s.onlyTwoPaidBanner}</span>
        {isAdmin && (
          <button
            type="button"
            onClick={() => setShowAdminPricing((prev) => !prev)}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold bg-white border border-[#CFD9C4] text-[#19733D] rounded-lg cursor-pointer"
          >
            <Settings className="w-3.5 h-3.5" />
            <span>{s.adminPricingTitle}</span>
          </button>
        )}
      </div>

      {/* Admin Plan Pricing Editor */}
      {isAdmin && showAdminPricing && (
        <form
          onSubmit={handleSaveAdminPrices}
          className="bg-white border border-[#DDE3D5] rounded-2xl p-4 space-y-3 shadow-xs"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-serif-heading font-semibold text-sm text-[#14291B]">
              {s.adminPricingTitle} — {moduleId === 'students' ? s.studentsTitle : s.labsTitle}
            </h2>
            <button
              type="button"
              onClick={() => setShowAdminPricing(false)}
              className="text-xs text-[#4A6151] hover:underline cursor-pointer"
            >
              {s.closeBtn}
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
            <div>
              <label className="block text-xs font-semibold text-[#14291B] mb-1">
                {s.monthlyPriceInput}
              </label>
              <input
                type="number"
                min="1"
                required
                value={adminMonthly}
                onChange={(e) => setAdminMonthly(e.target.value)}
                className="w-full px-3 py-2 text-sm tabular-nums bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14291B] mb-1">
                {s.yearlyPriceInput}
              </label>
              <input
                type="number"
                min="1"
                required
                value={adminYearly}
                onChange={(e) => setAdminYearly(e.target.value)}
                className="w-full px-3 py-2 text-sm tabular-nums bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
              />
            </div>
            <button
              type="submit"
              disabled={savingPrices}
              className="px-4 py-2 text-sm font-semibold text-white bg-[#19733D] hover:bg-[#145A30] disabled:opacity-60 rounded-xl cursor-pointer"
            >
              {s.savePricesBtn}
            </button>
          </div>
        </form>
      )}

      {/* Admin Unlocked View */}
      {isAdmin ? (
        <>
          <div className="bg-white border border-[#B8DEC6] rounded-2xl px-4 py-2.5 flex items-center gap-2 text-xs text-[#19733D] font-semibold">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>{s.adminBypassBanner}</span>
          </div>
          {children}
        </>
      ) : isSubscriptionActive && subscription ? (
        <>
          {/* Active Subscriber Banner */}
          <div className="bg-white border border-[#B8DEC6] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-[#19733D] shrink-0 mt-0.5" />
              <div className="space-y-0.5 text-xs">
                <p className="font-semibold text-[#14291B]">
                  {s.activeBadge} ·{' '}
                  {subscription.planCycle === 'yearly' ? s.yearlyLabel : s.monthlyLabel} (₹
                  {subscription.amountInr.toLocaleString(locale)})
                </p>
                <p className="text-[#4A6151] tabular-nums">
                  {s.validUntilLabel}: {formatIstDate(subscription.renewalDateIso)}
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={cancelling}
              onClick={() => void handleCancelSubscription()}
              className="px-3.5 py-1.5 text-xs font-semibold text-[#991B1B] bg-[#FEF2F2] hover:bg-[#FEE2E2] border border-[#FECACA] rounded-xl cursor-pointer self-start sm:self-center"
            >
              {cancelling ? s.cancellingBtn : s.cancelSubBtn}
            </button>
          </div>
          {children}
        </>
      ) : (
        /* Subscription Paywall Card */
        <div className="bg-white border border-[#DDE3D5] rounded-2xl p-6 space-y-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[#EAEEE3] pb-4">
            <div className="flex items-start gap-3">
              <span className="w-11 h-11 rounded-2xl bg-[#E7EDE0] text-[#19733D] flex items-center justify-center shrink-0">
                <ModuleIcon className="w-5 h-5" />
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-serif-heading font-bold text-xl text-[#14291B]">
                    {moduleId === 'students' ? s.studentsTitle : s.labsTitle}
                  </h1>
                  {subscription && (
                    <span className="px-2 py-0.5 text-[11px] font-semibold rounded-lg bg-[#FEF2F2] text-[#991B1B] border border-[#FECACA]">
                      {subscription.status === 'cancelled' ? s.cancelledBadge : s.expiredBadge}
                    </span>
                  )}
                </div>
                <p className="text-sm text-[#4A6151] mt-1">
                  {moduleId === 'students' ? s.studentsDesc : s.labsDesc}
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#19733D] bg-[#E7EDE0] px-3 py-1 rounded-xl shrink-0">
              <Lock className="w-3.5 h-3.5" />
              <span>{s.manageSubBtn}</span>
            </span>
          </div>

          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#991B1B] flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-[#DC2626] shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Step 1: Monthly / Yearly Pricing Plans */}
          <div className="space-y-3">
            <h2 className="font-serif-heading font-semibold text-base text-[#14291B]">
              {s.selectPlanHeading}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setSelectedCycle('monthly')}
                className={`text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                  selectedCycle === 'monthly'
                    ? 'bg-[#E7EDE0] border-[#19733D]'
                    : 'bg-[#FFFDF0] border-[#DDE3D5] hover:border-[#19733D]/60'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-[#14291B]">{s.monthlyLabel}</span>
                  <span
                    className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                      selectedCycle === 'monthly' ? 'border-[#19733D]' : 'border-[#9CA3AF]'
                    }`}
                  >
                    {selectedCycle === 'monthly' && (
                      <span className="w-2 h-2 rounded-full bg-[#19733D]" />
                    )}
                  </span>
                </div>
                <p className="mt-2 tabular-nums font-bold text-2xl text-[#14291B]">
                  ₹{plan.monthlyPriceInr.toLocaleString(locale)}
                  <span className="text-xs font-normal text-[#4A6151]"> {s.perMonth}</span>
                </p>
              </button>

              <button
                type="button"
                onClick={() => setSelectedCycle('yearly')}
                className={`text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                  selectedCycle === 'yearly'
                    ? 'bg-[#E7EDE0] border-[#19733D]'
                    : 'bg-[#FFFDF0] border-[#DDE3D5] hover:border-[#19733D]/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-[#14291B]">{s.yearlyLabel}</span>
                    {yearlySavings > 0 && (
                      <span className="px-2 py-0.5 text-[10px] font-semibold bg-[#19733D] text-white rounded-md">
                        {s.saveYearlyBadge} · ₹{yearlySavings.toLocaleString(locale)}
                      </span>
                    )}
                  </div>
                  <span
                    className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                      selectedCycle === 'yearly' ? 'border-[#19733D]' : 'border-[#9CA3AF]'
                    }`}
                  >
                    {selectedCycle === 'yearly' && (
                      <span className="w-2 h-2 rounded-full bg-[#19733D]" />
                    )}
                  </span>
                </div>
                <p className="mt-2 tabular-nums font-bold text-2xl text-[#14291B]">
                  ₹{plan.yearlyPriceInr.toLocaleString(locale)}
                  <span className="text-xs font-normal text-[#4A6151]"> {s.perYear}</span>
                </p>
              </button>
            </div>
          </div>

          {/* Step 2: 3 Separate Legal & 18+ Consents */}
          <div className="space-y-3 p-4 rounded-2xl bg-[#FFFDF0] border border-[#DDE3D5]">
            <h2 className="font-serif-heading font-semibold text-base text-[#14291B]">
              {s.legalHeading}
            </h2>

            <label className="flex items-start gap-2.5 text-xs text-[#14291B] cursor-pointer">
              <input
                type="checkbox"
                checked={age18Confirmed}
                onChange={(e) => setAge18Confirmed(e.target.checked)}
                className="w-4 h-4 mt-0.5 accent-[#19733D] shrink-0"
              />
              <span className="font-medium">{s.age18Label}</span>
            </label>

            <label className="flex items-start gap-2.5 text-xs text-[#14291B] cursor-pointer">
              <input
                type="checkbox"
                checked={termsAccepted}
                onChange={(e) => setTermsAccepted(e.target.checked)}
                className="w-4 h-4 mt-0.5 accent-[#19733D] shrink-0"
              />
              <span>
                {s.termsLabelPrefix}
                <button
                  type="button"
                  onClick={(ev) => {
                    ev.preventDefault();
                    setLegalModal('terms');
                  }}
                  className="font-semibold text-[#19733D] underline cursor-pointer"
                >
                  {s.termsLinkText}
                </button>
              </span>
            </label>

            <label className="flex items-start gap-2.5 text-xs text-[#14291B] cursor-pointer">
              <input
                type="checkbox"
                checked={privacyAccepted}
                onChange={(e) => setPrivacyAccepted(e.target.checked)}
                className="w-4 h-4 mt-0.5 accent-[#19733D] shrink-0"
              />
              <span>
                {s.privacyLabelPrefix}
                <button
                  type="button"
                  onClick={(ev) => {
                    ev.preventDefault();
                    setLegalModal('privacy');
                  }}
                  className="font-semibold text-[#19733D] underline cursor-pointer"
                >
                  {s.privacyLinkText}
                </button>
              </span>
            </label>

            <p className="text-[11px] text-[#4A6151] pt-1">{s.consentNote}</p>
          </div>

          {/* Payment Gateway Configuration Status */}
          {!loadingBundle && !gatewayConfigured && (
            <div className="p-4 rounded-xl bg-[#FEF3C7] border border-[#FDE68A] text-xs text-[#92400E] space-y-1">
              <p className="font-semibold">{s.gatewayUnconfiguredTitle}</p>
              <p className="leading-relaxed">{s.gatewayUnconfiguredDesc}</p>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className="text-xs text-[#4A6151]">{s.freeForeverNote}</span>
            <button
              type="button"
              disabled={
                loadingBundle ||
                processingPay ||
                !gatewayConfigured ||
                !age18Confirmed ||
                !termsAccepted ||
                !privacyAccepted
              }
              onClick={() => void handleCheckout()}
              className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-[#19733D] hover:bg-[#145A30] disabled:opacity-50 rounded-xl transition-colors cursor-pointer"
            >
              <CreditCard className="w-4 h-4" />
              <span>
                {processingPay ? s.processingPayBtn : s.payNowBtn} (₹
                {(selectedCycle === 'monthly'
                  ? plan.monthlyPriceInr
                  : plan.yearlyPriceInr
                ).toLocaleString(locale)}
                )
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Terms / Privacy Inline Legal Modal */}
      {legalModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#14291B]/40 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-[#FFFDF0] border border-[#DDE3D5] rounded-2xl max-w-lg w-full p-5 space-y-4 shadow-xl max-h-[85vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#19733D] shrink-0" />
                <h3 className="font-serif-heading font-bold text-base text-[#14291B]">
                  {legalModal === 'terms' ? s.termsModalTitle : s.privacyModalTitle}
                </h3>
              </div>
              <button
                type="button"
                aria-label={s.closeBtn}
                onClick={() => setLegalModal(null)}
                className="p-1.5 rounded-lg text-[#4A6151] hover:bg-[#E7EDE0] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2.5 text-xs text-[#385040] leading-relaxed">
              {(legalModal === 'terms' ? s.termsContent : s.privacyContent).map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#19733D] rounded-xl cursor-pointer"
              >
                {s.closeBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
