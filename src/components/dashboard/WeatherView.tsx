import React, { useState } from 'react';
import {
  AlertTriangle,
  Cloud,
  CloudRain,
  CloudSun,
  Droplets,
  RefreshCw,
  Sun,
  Thermometer,
  Wind,
} from 'lucide-react';
import { FarmPlot, LanguageCode, WeatherAlert, WeatherDay } from '../../types/krishi';
import { MODULE_TRANSLATIONS } from '../../data/moduleTranslations';

interface WeatherViewProps {
  language?: LanguageCode;
  farms: FarmPlot[];
  selectedFarmId: string;
  onSelectFarm: (farmId: string) => void;
  forecast: WeatherDay[];
  alerts: WeatherAlert[];
  provider: string;
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
  activeCoords: { lat: number; lng: number };
}

export const WeatherView: React.FC<WeatherViewProps> = ({
  language = 'en',
  farms,
  selectedFarmId,
  onSelectFarm,
  forecast,
  alerts,
  provider,
  loading,
  error,
  onRefresh,
  activeCoords,
}) => {
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);
  const w = MODULE_TRANSLATIONS[language].weather;
  const current = forecast[selectedDayIndex] ?? forecast[0] ?? null;
  const activeFarm = farms.find((f) => f.id === selectedFarmId);

  const locale = language === 'hi' ? 'hi-IN' : language === 'mr' ? 'mr-IN' : 'en-IN';
  const formatDayLabel = (rawDay: string, rawDate: string) => {
    if (!rawDate) return rawDay;
    const parsed = new Date(`${rawDate}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) return rawDay;
    return parsed.toLocaleDateString(locale, { weekday: 'short' });
  };

  const renderConditionIcon = (condition: WeatherDay['condition'], className = 'w-5 h-5') => {
    switch (condition) {
      case 'Sunny':
        return <Sun className={`${className} text-[#D97706]`} />;
      case 'Light Rain':
        return <CloudRain className={`${className} text-[#19733D]`} />;
      case 'Cloudy':
        return <Cloud className={`${className} text-[#4A6151]`} />;
      default:
        return <CloudSun className={`${className} text-[#19733D]`} />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif-heading font-bold text-2xl text-[#14291B] tracking-tight">
            {w.title}
          </h1>
          <p className="text-sm text-[#4A6151] mt-0.5 tabular-nums">
            {activeFarm ? `${activeFarm.name} (${activeFarm.location})` : w.profileFallback} ·{' '}
            {activeCoords.lat.toFixed(4)}° N, {activeCoords.lng.toFixed(4)}° E · {w.sourceLabel}:{' '}
            {provider}
          </p>
          <p className="text-xs text-[#4A6151] mt-0.5">{w.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {farms.length > 0 && (
            <select
              aria-label={w.activeFarmLabel}
              value={selectedFarmId}
              onChange={(e) => {
                setSelectedDayIndex(0);
                onSelectFarm(e.target.value);
              }}
              className="px-3.5 py-2 text-xs font-medium bg-white border border-[#DDE3D5] rounded-xl text-[#14291B] focus:outline-none focus:border-[#19733D] cursor-pointer"
            >
              {farms.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name} ({f.lat.toFixed(2)}, {f.lng.toFixed(2)})
                </option>
              ))}
            </select>
          )}

          <button
            type="button"
            disabled={loading}
            onClick={onRefresh}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#19733D] bg-[#E7EDE0] hover:bg-[#D8E2CE] disabled:opacity-60 rounded-xl cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{loading ? w.loadingForecast : w.refreshBtn}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#991B1B]">
          {error}
        </div>
      )}

      {!current ? (
        <div className="bg-white border border-[#DDE3D5] rounded-2xl p-8 text-center shadow-xs space-y-2">
          <CloudSun className="w-8 h-8 text-[#19733D] mx-auto" />
          <p className="text-sm text-[#4A6151]">{loading ? w.loadingForecast : w.noForecastYet}</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-[#DDE3D5] rounded-2xl p-5 shadow-xs">
              <div className="flex items-center justify-between text-xs font-medium text-[#4A6151]">
                <span>{formatDayLabel(current.day, current.date)}</span>
                <Thermometer className="w-4 h-4 text-[#19733D]" />
              </div>
              <p className="mt-2 tabular-nums font-bold text-3xl text-[#14291B]">
                {current.tempMax}°C
              </p>
              <p className="mt-1 text-xs tabular-nums text-[#4A6151]">
                {current.tempMin}°C · {w.conditions[current.condition] ?? current.condition}
              </p>
            </div>

            <div className="bg-white border border-[#DDE3D5] rounded-2xl p-5 shadow-xs">
              <div className="flex items-center justify-between text-xs font-medium text-[#4A6151]">
                <span>{w.humidityLabel}</span>
                <Droplets className="w-4 h-4 text-[#19733D]" />
              </div>
              <p className="mt-2 tabular-nums font-bold text-3xl text-[#14291B]">
                {current.humidity}%
              </p>
              <p className="mt-1 text-xs text-[#4A6151]">
                {current.humidity > 70
                  ? language === 'hi'
                    ? 'अधिक नमी'
                    : language === 'mr'
                    ? 'जास्त आर्द्रता'
                    : 'Elevated canopy moisture'
                  : language === 'hi'
                  ? 'संतुलित नमी'
                  : language === 'mr'
                  ? 'संतुलित आर्द्रता'
                  : 'Balanced drying'}
              </p>
            </div>

            <div className="bg-white border border-[#DDE3D5] rounded-2xl p-5 shadow-xs">
              <div className="flex items-center justify-between text-xs font-medium text-[#4A6151]">
                <span>{w.rainProbLabel}</span>
                <CloudRain className="w-4 h-4 text-[#19733D]" />
              </div>
              <p className="mt-2 tabular-nums font-bold text-3xl text-[#14291B]">
                {current.rainProb}%
              </p>
              <p className="mt-1 text-xs tabular-nums text-[#4A6151]">
                {w.rainExpectedLabel}: {current.rainMm} mm
              </p>
            </div>

            <div className="bg-white border border-[#DDE3D5] rounded-2xl p-5 shadow-xs">
              <div className="flex items-center justify-between text-xs font-medium text-[#4A6151]">
                <span>{w.windLabel}</span>
                <Wind className="w-4 h-4 text-[#19733D]" />
              </div>
              <p className="mt-2 tabular-nums font-bold text-3xl text-[#14291B]">
                {current.windKmh} <span className="text-base font-normal text-[#4A6151]">km/h</span>
              </p>
              <p className="mt-1 text-xs text-[#19733D] font-semibold">
                {w.sprayWindowLabel}: {w.sprayLabels[current.sprayWindow] ?? current.sprayWindow}
              </p>
            </div>
          </div>

          <div className="bg-white border border-[#DDE3D5] rounded-2xl p-5 sm:p-6 space-y-4 shadow-xs">
            <h2 className="font-serif-heading font-semibold text-base text-[#14291B]">
              {w.sevenDayHeading}
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
              {forecast.map((day, idx) => {
                const active = idx === selectedDayIndex;
                return (
                  <button
                    key={`${day.day}-${day.date}`}
                    type="button"
                    onClick={() => setSelectedDayIndex(idx)}
                    className={`text-left p-4 rounded-xl border transition-all cursor-pointer ${
                      active
                        ? 'bg-[#E7EDE0] border-[#19733D]'
                        : 'bg-[#FFFDF0] border-[#DDE3D5] hover:border-[#19733D]/60'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#14291B]">
                        {formatDayLabel(day.day, day.date)}
                      </span>
                      {renderConditionIcon(day.condition, 'w-4 h-4')}
                    </div>
                    <p className="text-[11px] text-[#4A6151] mt-0.5 tabular-nums">{day.date}</p>
                    <p className="my-2 tabular-nums font-bold text-lg text-[#14291B]">
                      {day.tempMax}°
                      <span className="text-xs font-normal text-[#4A6151]">/{day.tempMin}°</span>
                    </p>
                    <div className="space-y-0.5 text-[11px] text-[#4A6151]">
                      <p className="tabular-nums">
                        {w.rainExpectedLabel} {day.rainProb}%
                      </p>
                      <p
                        className={`font-semibold ${
                          day.sprayWindow === 'Ideal'
                            ? 'text-[#19733D]'
                            : day.sprayWindow === 'Moderate'
                            ? 'text-[#D97706]'
                            : 'text-[#DC2626]'
                        }`}
                      >
                        {w.sprayLabels[day.sprayWindow] ?? day.sprayWindow}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-white border border-[#DDE3D5] rounded-2xl p-5 sm:p-6 space-y-4 shadow-xs">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[#D97706]" />
              <h2 className="font-serif-heading font-semibold text-base text-[#14291B]">
                {w.advisoryHeading}
              </h2>
            </div>

            {alerts.length === 0 ? (
              <p className="text-sm text-[#4A6151]">
                {language === 'hi'
                  ? 'अगले 7 दिनों के लिए इस खेत हेतु कोई गंभीर मौसम चेतावनी नहीं है।'
                  : language === 'mr'
                  ? 'पुढील ७ दिवसांसाठी या शेतासाठी कोणताही गंभीर हवामान इशारा नाही.'
                  : 'No adverse weather alerts for this farm over the next 7 days.'}
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {alerts.map((alert) => {
                  const severityStyle =
                    alert.severity === 'Action Needed'
                      ? 'text-[#DC2626]'
                      : alert.severity === 'Watch'
                      ? 'text-[#D97706]'
                      : 'text-[#19733D]';

                  return (
                    <div
                      key={alert.id}
                      className="p-4 rounded-xl bg-[#FFFDF0] border border-[#DDE3D5] space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className={`font-semibold ${severityStyle}`}>
                          {w.severities[alert.severity] ?? alert.severity}
                        </span>
                        <span className="text-[#4A6151]">{alert.timeframe}</span>
                      </div>
                      <h3 className="font-serif-heading font-semibold text-sm text-[#14291B]">
                        {alert.title}
                      </h3>
                      <p className="text-xs text-[#385040] leading-relaxed">{alert.detail}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};
