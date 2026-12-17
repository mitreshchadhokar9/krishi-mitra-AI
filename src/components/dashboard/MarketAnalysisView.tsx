import React, { useEffect, useState } from 'react';
import { BellPlus, RefreshCw, Search, TrendingUp } from 'lucide-react';
import { LanguageCode, MarketCropPrice } from '../../types/krishi';
import {
  fetchLiveMarketPrices,
  saveFetchedMarketPrices,
} from '../../services/krishiBackend';
import { MODULE_TRANSLATIONS } from '../../data/moduleTranslations';

interface MarketAnalysisViewProps {
  language?: LanguageCode;
  farmerId?: string;
  defaultState?: string;
  onAddPriceThreshold?: (
    commodity: string,
    targetPrice: number,
    condition: 'above' | 'below'
  ) => Promise<void>;
  onRecordsFetched?: (records: MarketCropPrice[]) => void;
}

const INDIAN_STATES = [
  'All States',
  'Maharashtra',
  'Madhya Pradesh',
  'Gujarat',
  'Karnataka',
  'Punjab',
  'Rajasthan',
  'Uttar Pradesh',
  'Andhra Pradesh',
  'Telangana',
  'Tamil Nadu',
  'Haryana',
];

export const MarketAnalysisView: React.FC<MarketAnalysisViewProps> = ({
  language = 'en',
  farmerId,
  defaultState = 'Maharashtra',
  onAddPriceThreshold,
  onRecordsFetched,
}) => {
  const m = MODULE_TRANSLATIONS[language].market;
  const locale = language === 'hi' ? 'hi-IN' : language === 'mr' ? 'mr-IN' : 'en-IN';

  const [stateFilter, setStateFilter] = useState(defaultState || 'Maharashtra');
  const [districtFilter, setDistrictFilter] = useState('');
  const [marketFilter, setMarketFilter] = useState('');
  const [commodityFilter, setCommodityFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [configured, setConfigured] = useState(true);
  const [records, setRecords] = useState<MarketCropPrice[]>([]);
  const [sourceLabel, setSourceLabel] = useState(
    'AgriPlus AGMARKNET Live Feed (Free Public Source)'
  );
  const [sourceUrls, setSourceUrls] = useState<Array<{ url: string; title?: string }>>([]);
  const [lastUpdated, setLastUpdated] = useState<string>('');
  const [savedCount, setSavedCount] = useState<number>(0);
  const [savingSnapshot, setSavingSnapshot] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string>('');

  // Target Price Alert mini-form
  const [showAlertForm, setShowAlertForm] = useState(false);
  const [alertCommodity, setAlertCommodity] = useState('');
  const [alertTargetPrice, setAlertTargetPrice] = useState('');
  const [alertCondition, setAlertCondition] = useState<'above' | 'below'>('above');
  const [savingAlert, setSavingAlert] = useState(false);

  const loadPrices = async (filters: {
    state: string;
    district: string;
    market: string;
    commodity: string;
  }) => {
    setLoading(true);
    setErrorMsg(null);
    setSavedCount(0);
    setRecords([]);
    try {
      const res = await fetchLiveMarketPrices(filters);
      setConfigured(res.configured);
      setSourceLabel(res.source);
      setSourceUrls(res.sourceUrls ?? []);
      setLastUpdated(res.lastUpdated || '');
      setRecords(res.records);
      setMessage(res.message ?? null);
      if (res.records.length > 0) {
        setSelectedId(res.records[0].id);
        setAlertCommodity((prev) => prev || res.records[0].crop);
        setAlertTargetPrice((prev) => prev || String(res.records[0].modalPrice));
        onRecordsFetched?.(res.records);
        if (farmerId && res.configured) {
          saveFetchedMarketPrices(farmerId, res.records, {
            source: res.source,
            lastUpdated: res.lastUpdated,
          })
            .then((count) => setSavedCount(count))
            .catch(() => {
              // non-blocking persistence sync
            });
        }
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : MODULE_TRANSLATIONS[language].toasts.actionFailed);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadPrices({
      state: stateFilter,
      district: '',
      market: '',
      commodity: '',
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selected = records.find((r) => r.id === selectedId) ?? records[0] ?? null;

  const avgModal =
    records.length > 0
      ? Math.round(records.reduce((sum, r) => sum + r.modalPrice, 0) / records.length)
      : 0;
  const highestMax =
    records.length > 0 ? Math.max(...records.map((r) => r.maxPrice)) : 0;
  const lowestMin =
    records.length > 0 ? Math.min(...records.map((r) => r.minPrice)) : 0;

  const handleSaveSnapshot = async () => {
    if (!farmerId || records.length === 0) return;
    setSavingSnapshot(true);
    try {
      const count = await saveFetchedMarketPrices(farmerId, records, {
        source: sourceLabel,
        lastUpdated,
      });
      setSavedCount(count);
    } finally {
      setSavingSnapshot(false);
    }
  };

  const handleSubmitPriceAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onAddPriceThreshold || !alertCommodity.trim()) return;
    const priceNum = Number(alertTargetPrice);
    if (!Number.isFinite(priceNum) || priceNum <= 0) return;
    setSavingAlert(true);
    try {
      await onAddPriceThreshold(alertCommodity.trim(), priceNum, alertCondition);
      setShowAlertForm(false);
    } finally {
      setSavingAlert(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif-heading font-bold text-2xl text-[#14291B] tracking-tight">
            {m.title}
          </h1>
          <p className="text-sm text-[#4A6151] mt-0.5">{m.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start">
          {onAddPriceThreshold && (
            <button
              type="button"
              onClick={() => setShowAlertForm((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#14291B] bg-white border border-[#DDE3D5] hover:border-[#19733D] rounded-xl cursor-pointer"
            >
              <BellPlus className="w-3.5 h-3.5 text-[#19733D]" />
              <span>{m.priceAlertBtn}</span>
            </button>
          )}
          <button
            type="button"
            disabled={loading}
            onClick={() =>
              void loadPrices({
                state: stateFilter,
                district: districtFilter,
                market: marketFilter,
                commodity: commodityFilter,
              })
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#19733D] bg-[#E7EDE0] hover:bg-[#D8E2CE] disabled:opacity-60 rounded-xl cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{loading ? m.refreshingBtn : m.refreshBtn}</span>
          </button>
        </div>
      </div>

      {showAlertForm && onAddPriceThreshold && (
        <form
          onSubmit={handleSubmitPriceAlert}
          className="bg-white border border-[#DDE3D5] rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end shadow-xs"
        >
          <div>
            <label className="block text-xs font-semibold text-[#14291B] mb-1">
              {m.commodityLabel}
            </label>
            <input
              type="text"
              required
              value={alertCommodity}
              onChange={(e) => setAlertCommodity(e.target.value)}
              placeholder={m.commodityPlaceholder}
              className="w-full px-3 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#14291B] mb-1">
              {language === 'hi' ? 'शर्त' : language === 'mr' ? 'अट' : 'Condition'}
            </label>
            <select
              value={alertCondition}
              onChange={(e) => setAlertCondition(e.target.value as 'above' | 'below')}
              className="w-full px-3 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
            >
              <option value="above">
                {language === 'hi' ? 'इससे ऊपर (≥)' : language === 'mr' ? 'यापेक्षा जास्त (≥)' : 'At or above (≥)'}
              </option>
              <option value="below">
                {language === 'hi' ? 'इससे नीचे (≤)' : language === 'mr' ? 'यापेक्षा कमी (≤)' : 'At or below (≤)'}
              </option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#14291B] mb-1">
              ₹ {m.perQuintal}
            </label>
            <input
              type="number"
              min="1"
              required
              value={alertTargetPrice}
              onChange={(e) => setAlertTargetPrice(e.target.value)}
              className="w-full px-3 py-2 text-sm tabular-nums bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
            />
          </div>
          <button
            type="submit"
            disabled={savingAlert}
            className="px-4 py-2 text-sm font-semibold text-white bg-[#19733D] hover:bg-[#145A30] disabled:opacity-60 rounded-xl cursor-pointer"
          >
            {savingAlert ? m.savingDbBtn : m.priceAlertBtn}
          </button>
        </form>
      )}

      {/* Filters */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void loadPrices({
            state: stateFilter,
            district: districtFilter,
            market: marketFilter,
            commodity: commodityFilter,
          });
        }}
        className="bg-white border border-[#DDE3D5] rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end shadow-xs"
      >
        <div>
          <label className="block text-xs font-semibold text-[#14291B] mb-1">
            {m.stateLabel}
          </label>
          <select
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value)}
            className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl focus:outline-none focus:border-[#19733D]"
          >
            {INDIAN_STATES.map((s) => (
              <option key={s} value={s}>
                {s === 'All States' ? m.allStates : s}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#14291B] mb-1">
            {m.districtLabel}
          </label>
          <input
            type="text"
            value={districtFilter}
            onChange={(e) => setDistrictFilter(e.target.value)}
            placeholder={m.districtPlaceholder}
            className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl focus:outline-none focus:border-[#19733D]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#14291B] mb-1">
            {m.marketLabel}
          </label>
          <input
            type="text"
            value={marketFilter}
            onChange={(e) => setMarketFilter(e.target.value)}
            placeholder={m.marketPlaceholder}
            className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl focus:outline-none focus:border-[#19733D]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#14291B] mb-1">
            {m.commodityLabel}
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-[#4A6151] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={commodityFilter}
              onChange={(e) => setCommodityFilter(e.target.value)}
              placeholder={m.commodityPlaceholder}
              className="w-full pl-9 pr-3 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl focus:outline-none focus:border-[#19733D]"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="px-5 py-2 text-sm font-semibold text-white bg-[#19733D] hover:bg-[#145A30] disabled:opacity-60 rounded-xl cursor-pointer"
        >
          {m.applyFilterBtn}
        </button>
      </form>

      {errorMsg && (
        <div className="p-4 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#991B1B]">
          {errorMsg}
        </div>
      )}

      {loading ? (
        <div className="bg-white border border-[#DDE3D5] rounded-2xl p-8 text-center text-sm text-[#4A6151]">
          {m.loadingText}
        </div>
      ) : !configured ? (
        <div className="bg-white border border-[#DDE3D5] rounded-2xl p-8 text-center shadow-xs space-y-3">
          <TrendingUp className="w-8 h-8 text-[#19733D] mx-auto" />
          <p className="text-sm text-[#4A6151] max-w-lg mx-auto leading-relaxed">
            {message || m.emptyText}
          </p>
          <p className="text-xs text-[#4A6151]">
            {m.sourceLabel}: {sourceLabel}
          </p>
        </div>
      ) : !errorMsg && records.length === 0 ? (
        <div className="bg-white border border-[#DDE3D5] rounded-2xl p-8 text-center shadow-xs space-y-2">
          <TrendingUp className="w-8 h-8 text-[#19733D] mx-auto" />
          <p className="text-sm text-[#4A6151]">{m.emptyText}</p>
          <p className="text-xs text-[#4A6151]">
            {m.sourceLabel}: {sourceLabel}
            {lastUpdated ? ` · ${m.lastUpdatedLabel}: ${lastUpdated}` : ''}
          </p>
        </div>
      ) : selected ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white border border-[#DDE3D5] rounded-2xl p-5 shadow-xs">
              <p className="text-xs text-[#4A6151]">
                {m.avgModalLabel} ({selected.mandi})
              </p>
              <p className="mt-2 tabular-nums font-bold text-3xl text-[#14291B]">
                ₹{avgModal.toLocaleString(locale)}
                <span className="text-sm font-normal text-[#4A6151]"> {m.perQuintal}</span>
              </p>
              <p className="mt-1 text-xs text-[#4A6151]">
                {selected.crop} · {selected.variety}
              </p>
            </div>

            <div className="bg-white border border-[#DDE3D5] rounded-2xl p-5 shadow-xs">
              <p className="text-xs text-[#4A6151]">
                {m.lowestMinLabel} – {m.highestMaxLabel}
              </p>
              <p className="mt-2 tabular-nums font-bold text-2xl text-[#14291B]">
                ₹{lowestMin.toLocaleString(locale)} – ₹{highestMax.toLocaleString(locale)}
              </p>
              <p className="mt-1 text-xs text-[#4A6151]">
                {selected.district}
                {selected.state ? `, ${selected.state}` : ''}
              </p>
            </div>

            <div className="bg-white border border-[#DDE3D5] rounded-2xl p-5 shadow-xs">
              <p className="text-xs text-[#4A6151]">{m.colDate}</p>
              <p className="mt-2 tabular-nums font-bold text-2xl text-[#19733D]">
                {selected.arrivalDate || lastUpdated}
              </p>
              <p className="mt-1 text-xs text-[#4A6151] truncate" title={sourceLabel}>
                {sourceLabel}
              </p>
            </div>
          </div>

          <div className="bg-white border border-[#DDE3D5] rounded-2xl overflow-hidden shadow-xs">
            <div className="px-5 py-4 border-b border-[#EAEEE3] flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-serif-heading font-semibold text-base text-[#14291B]">
                {m.recordsShownLabel} ({records.length})
              </h2>
              <div className="flex flex-wrap items-center gap-3 text-xs text-[#4A6151]">
                <span>
                  {m.sourceLabel}: {sourceLabel}
                  {lastUpdated ? ` · ${m.lastUpdatedLabel}: ${lastUpdated}` : ''}
                  {savedCount > 0 ? ` · ${m.savedNoticePrefix} ${savedCount}` : ''}
                  {sourceUrls.length > 0 && (
                    <>
                      {' · '}
                      <a
                        href={sourceUrls[0].url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#19733D] underline hover:text-[#145A30]"
                      >
                        {sourceUrls[0].title || m.sourceLabel}
                      </a>
                    </>
                  )}
                </span>
                {farmerId && (
                  <button
                    type="button"
                    disabled={savingSnapshot}
                    onClick={() => void handleSaveSnapshot()}
                    className="px-2.5 py-1 text-xs font-semibold text-[#19733D] bg-[#E7EDE0] rounded-lg cursor-pointer"
                  >
                    {savingSnapshot ? m.savingDbBtn : m.saveToDbBtn}
                  </button>
                )}
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#FFFDF0] border-b border-[#EAEEE3] text-xs font-semibold text-[#4A6151]">
                    <th className="py-2.5 px-5">{m.colCommodity}</th>
                    <th className="py-2.5 px-4">{m.colMandi}</th>
                    <th className="py-2.5 px-4">{m.colDate}</th>
                    <th className="py-2.5 px-4 text-right">{m.colMin}</th>
                    <th className="py-2.5 px-4 text-right">{m.colMax}</th>
                    <th className="py-2.5 px-5 text-right">{m.colModal}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAEEE3] text-sm">
                  {records.map((row) => (
                    <tr
                      key={row.id}
                      onClick={() => setSelectedId(row.id)}
                      className={`cursor-pointer transition-colors ${
                        row.id === selected.id ? 'bg-[#E7EDE0]/60' : 'hover:bg-[#FFFDF0]'
                      }`}
                    >
                      <td className="py-3 px-5">
                        <p className="font-medium text-[#14291B]">{row.crop}</p>
                        <p className="text-xs text-[#4A6151]">{row.variety}</p>
                      </td>
                      <td className="py-3 px-4 text-xs text-[#385040]">
                        {row.mandi}, {row.district}
                        {row.state ? `, ${row.state}` : ''}
                      </td>
                      <td className="py-3 px-4 text-xs text-[#4A6151] tabular-nums">
                        {row.arrivalDate}
                      </td>
                      <td className="py-3 px-4 text-right tabular-nums text-xs text-[#4A6151]">
                        ₹{row.minPrice.toLocaleString(locale)}
                      </td>
                      <td className="py-3 px-4 text-right tabular-nums text-xs text-[#4A6151]">
                        ₹{row.maxPrice.toLocaleString(locale)}
                      </td>
                      <td className="py-3 px-5 text-right tabular-nums font-semibold text-[#19733D]">
                        ₹{row.modalPrice.toLocaleString(locale)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
};
