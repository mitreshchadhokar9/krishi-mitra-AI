import React from 'react';
import {
  Calendar,
  CheckSquare,
  CloudSun,
  FlaskConical,
  GraduationCap,
  Landmark,
  Lightbulb,
  MapPin,
  Mic,
  Microscope,
  Navigation,
  Phone,
  PhoneCall,
  Plus,
  ScanLine,
  Square,
  TrendingUp,
} from 'lucide-react';
import {
  AiAdvisoryRecord,
  DashboardModule,
  FarmerProfile,
  FarmPlot,
  FarmTask,
  LanguageCode,
  WeatherAlert,
  WeatherDay,
} from '../../types/krishi';
import { MOBILE_TRANSLATIONS } from '../../data/translations';
import { MODULE_TRANSLATIONS } from '../../data/moduleTranslations';

interface MobileDashboardHomeProps {
  language: LanguageCode;
  farmerProfile: FarmerProfile;
  farms: FarmPlot[];
  tasks: FarmTask[];
  advisories: AiAdvisoryRecord[];
  weatherToday: WeatherDay | null;
  weatherAlerts: WeatherAlert[];
  weatherLoading: boolean;
  onToggleTask: (taskId: string, nextCompleted: boolean) => void;
  onAddFarm: () => void;
  onOpenModule: (mod: DashboardModule) => void;
  onOpenVoiceModal: () => void;
  onOpenHelplineModal: () => void;
}

export const MobileDashboardHome: React.FC<MobileDashboardHomeProps> = ({
  language,
  farmerProfile,
  farms,
  tasks,
  advisories,
  weatherToday,
  weatherAlerts,
  weatherLoading,
  onToggleTask,
  onAddFarm,
  onOpenModule,
  onOpenVoiceModal,
  onOpenHelplineModal,
}) => {
  const t = MOBILE_TRANSLATIONS[language];
  const ext = t.dashboardExtras;
  const weatherCopy = MODULE_TRANSLATIONS[language].weather;
  const openTasks = tasks.filter((task) => !task.completed);
  const activeCropsCount = farms.reduce(
    (sum, f) => sum + (f.crops?.length ? f.crops.length : f.crop ? 1 : 0),
    0
  );

  const quickServices: {
    id: string;
    label: string;
    description?: string;
    icon: React.ComponentType<{ className?: string }>;
    circleBg: string;
    iconColor: string;
    action: () => void;
  }[] = [
    {
      id: 'voice',
      label: t.services.askVoice,
      icon: Mic,
      circleBg: 'bg-[#E3F1E8]',
      iconColor: 'text-[#19733D]',
      action: onOpenVoiceModal,
    },
    {
      id: 'helpline',
      label: t.services.helpline,
      icon: PhoneCall,
      circleBg: 'bg-[#FBF1DC]',
      iconColor: 'text-[#9A6700]',
      action: onOpenHelplineModal,
    },
    {
      id: 'weather',
      label: t.services.weather,
      icon: CloudSun,
      circleBg: 'bg-[#E4F0FA]',
      iconColor: 'text-[#1D5E96]',
      action: () => onOpenModule('weather'),
    },
    {
      id: 'schedule',
      label: t.services.schedule,
      icon: Calendar,
      circleBg: 'bg-[#ECE9FA]',
      iconColor: 'text-[#55449E]',
      action: () => onOpenModule('schedule'),
    },
    {
      id: 'schemes',
      label: t.services.schemes,
      icon: Landmark,
      circleBg: 'bg-[#FCECE3]',
      iconColor: 'text-[#9E4A24]',
      action: () => onOpenModule('schemes'),
    },
    {
      id: 'soil',
      label: t.services.soilSeed,
      icon: FlaskConical,
      circleBg: 'bg-[#E7EDE0]',
      iconColor: 'text-[#19733D]',
      action: () => onOpenModule('soil'),
    },
    {
      id: 'mandi',
      label: t.services.mandiPrices,
      icon: TrendingUp,
      circleBg: 'bg-[#E1F4EA]',
      iconColor: 'text-[#19733D]',
      action: () => onOpenModule('market'),
    },
    {
      id: 'seed',
      label: t.services.seedInspection,
      icon: ScanLine,
      circleBg: 'bg-[#E2F3F1]',
      iconColor: 'text-[#136960]',
      action: () => onOpenModule('seed'),
    },
    {
      id: 'sample-farms',
      label: t.services.sampleFarms,
      icon: MapPin,
      circleBg: 'bg-[#EEF1E1]',
      iconColor: 'text-[#3F5922]',
      action: () => onOpenModule('farms'),
    },
    {
      id: 'students',
      label: t.services.agricultureStudents,
      description: t.services.agricultureStudentsDesc,
      icon: GraduationCap,
      circleBg: 'bg-[#E7EDE0]',
      iconColor: 'text-[#19733D]',
      action: () => onOpenModule('students'),
    },
    {
      id: 'labs',
      label: t.services.labExperts,
      description: t.services.labExpertsDesc,
      icon: Microscope,
      circleBg: 'bg-[#E4F0FA]',
      iconColor: 'text-[#1D5E96]',
      action: () => onOpenModule('labs'),
    },
  ];

  const translatedCondition = weatherToday
    ? weatherCopy.conditions[weatherToday.condition] ?? weatherToday.condition
    : '';
  const primaryRiskMessage = weatherLoading
    ? ext.loadingWeather
    : weatherAlerts[0]?.detail ??
      (weatherToday
        ? `${translatedCondition}, ${weatherToday.rainProb}%, ${weatherToday.windKmh} km/h`
        : ext.addFarmWeatherHint);

  return (
    <div className="space-y-6">
      {/* 1. Greeting & Add Farm Button */}
      <section className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="font-serif-heading font-bold text-2xl sm:text-3xl text-[#14291B] leading-snug">
              {t.greetingPrefix}, {farmerProfile.fullName || ext.farmerFallback} 🙏
            </h1>
            <p className="text-sm text-[#43594A] mt-1 leading-relaxed">
              {t.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={onAddFarm}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#19733D] hover:bg-[#145A30] rounded-xl shadow-xs transition-colors whitespace-nowrap shrink-0 self-start cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{t.addFarm}</span>
          </button>
        </div>
      </section>

      {/* 2. Statistics: 4 Simple White Cards in a 2-Column Grid */}
      <section className="grid grid-cols-2 gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() => onOpenModule('farms')}
          className="text-left bg-white border border-[#DDE3D5] rounded-2xl p-4 shadow-xs hover:border-[#19733D]/50 transition-colors cursor-pointer"
        >
          <p className="text-xs font-medium text-[#4A6151]">{t.stats.farms}</p>
          <p className="mt-1.5 font-serif-heading font-bold text-2xl text-[#14291B] tabular-nums">
            {farms.length}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onOpenModule('farms')}
          className="text-left bg-white border border-[#DDE3D5] rounded-2xl p-4 shadow-xs hover:border-[#19733D]/50 transition-colors cursor-pointer"
        >
          <p className="text-xs font-medium text-[#4A6151]">{t.stats.activeCrops}</p>
          <p className="mt-1.5 font-serif-heading font-bold text-2xl text-[#14291B] tabular-nums">
            {activeCropsCount}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onOpenModule('advice')}
          className="text-left bg-white border border-[#DDE3D5] rounded-2xl p-4 shadow-xs hover:border-[#19733D]/50 transition-colors cursor-pointer"
        >
          <p className="text-xs font-medium text-[#4A6151]">{t.stats.advisories}</p>
          <p className="mt-1.5 font-serif-heading font-bold text-2xl text-[#14291B] tabular-nums">
            {advisories.length}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onOpenModule('schedule')}
          className="text-left bg-white border border-[#DDE3D5] rounded-2xl p-4 shadow-xs hover:border-[#19733D]/50 transition-colors cursor-pointer"
        >
          <p className="text-xs font-medium text-[#4A6151]">{t.stats.openTasks}</p>
          <p className="mt-1.5 font-serif-heading font-bold text-2xl text-[#14291B] tabular-nums">
            {openTasks.length}
          </p>
        </button>
      </section>

      {/* 3. Today's Actions */}
      <section className="bg-white border border-[#DDE3D5] rounded-2xl overflow-hidden shadow-xs">
        <div className="bg-[#E7EDE0] px-4 py-3 flex items-center justify-between border-b border-[#CFD9C4]">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#19733D]" />
            <h2 className="font-serif-heading font-semibold text-base text-[#14291B]">
              {t.todaysActions}
            </h2>
          </div>
          <span className="text-xs font-semibold text-[#19733D] tabular-nums">
            {openTasks.length} {openTasks.length === 1 ? ext.taskSingular : ext.taskPlural}
          </span>
        </div>

        <div className="p-4">
          {openTasks.length === 0 ? (
            <div className="py-4 text-center space-y-2">
              <p className="text-sm text-[#4A6151]">{t.noTasksEmpty}</p>
              <button
                type="button"
                onClick={() => onOpenModule('schedule')}
                className="text-xs font-semibold text-[#19733D] hover:underline cursor-pointer"
              >
                {ext.openSchedule}
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#EAEEE3]">
              {openTasks.slice(0, 4).map((task) => (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => onToggleTask(task.id, !task.completed)}
                  className="w-full py-2.5 flex items-start gap-3 text-left hover:bg-[#FFFDF0] rounded-lg px-1 transition-colors cursor-pointer"
                >
                  {task.completed ? (
                    <CheckSquare className="w-4 h-4 text-[#19733D] shrink-0 mt-0.5" />
                  ) : (
                    <Square className="w-4 h-4 text-[#55695C] shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-[#14291B]">{task.title}</p>
                    <p className="text-xs text-[#4A6151] mt-0.5">
                      {task.farmName} · {task.dueDate} · {task.dueTime}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. Quick Services: Exact 3-Column Grid */}
      <section className="space-y-3">
        <h2 className="font-serif-heading font-semibold text-lg text-[#14291B]">
          {t.quickServices}
        </h2>
        <div className="grid grid-cols-6 gap-2.5 sm:gap-3.5">
          {quickServices.map((service) => {
            const Icon = service.icon;
            if (service.description) {
              return (
                <button
                  key={service.id}
                  type="button"
                  onClick={service.action}
                  className="col-span-6 sm:col-span-3 bg-white border border-[#DDE3D5] hover:border-[#19733D]/60 rounded-2xl p-3.5 sm:p-4 shadow-xs flex items-start text-left gap-3 transition-colors cursor-pointer"
                >
                  <span
                    className={`w-10 h-10 rounded-full ${service.circleBg} flex items-center justify-center shrink-0 mt-0.5`}
                  >
                    <Icon className={`w-5 h-5 ${service.iconColor}`} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-[#14291B] leading-tight">
                      {service.label}
                    </p>
                    <p className="text-xs text-[#4A6151] mt-1 leading-relaxed">
                      {service.description}
                    </p>
                  </div>
                </button>
              );
            }
            return (
              <button
                key={service.id}
                type="button"
                onClick={service.action}
                className="col-span-2 bg-white border border-[#DDE3D5] hover:border-[#19733D]/60 rounded-2xl p-3 sm:p-4 shadow-xs flex flex-col items-center justify-center text-center gap-2 min-h-[96px] transition-colors cursor-pointer"
              >
                <span
                  className={`w-10 h-10 rounded-full ${service.circleBg} flex items-center justify-center shrink-0`}
                >
                  <Icon className={`w-5 h-5 ${service.iconColor}`} />
                </span>
                <span className="text-xs font-medium text-[#14291B] leading-tight">
                  {service.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 5. Weather Alerts Card */}
      <section>
        <div className="bg-white border border-[#DDE3D5] rounded-2xl p-5 shadow-xs space-y-3">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="w-11 h-11 rounded-full bg-[#E4F0FA] flex items-center justify-center shrink-0">
                <CloudSun className="w-6 h-6 text-[#1D5E96]" />
              </span>
              <div>
                <h2 className="font-serif-heading font-semibold text-lg text-[#14291B]">
                  {t.weatherAlerts}
                </h2>
                <p className="text-xs text-[#4A6151]">
                  {farmerProfile.fullName || ext.farmerFallback}
                  {farmerProfile.village ? ` · ${farmerProfile.village}` : ''}
                </p>
              </div>
            </div>

            <div className="text-right shrink-0">
              <p className="font-serif-heading font-bold text-2xl text-[#14291B] tabular-nums">
                {weatherToday ? `${weatherToday.tempMax}°C` : '--'}
              </p>
              <p className="text-xs text-[#4A6151]">
                {weatherToday ? translatedCondition : ext.gpsPending}
              </p>
            </div>
          </div>

          <div className="pt-2 border-t border-[#EAEEE3] flex items-center justify-between gap-3">
            <p className="text-sm text-[#2E4636] leading-relaxed">{primaryRiskMessage}</p>
            <button
              type="button"
              onClick={() => onOpenModule('weather')}
              className="text-xs font-semibold text-[#19733D] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              {ext.sevenDay}
            </button>
          </div>
        </div>
      </section>

      {/* 6. Kisan Call Centre Card */}
      <section>
        <div className="bg-[#E7EDE0] border border-[#CFD9C4] rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-4 shadow-xs">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-10 h-10 rounded-full bg-white flex items-center justify-center shrink-0 border border-[#CFD9C4]">
              <Phone className="w-5 h-5 text-[#19733D]" />
            </span>
            <div className="min-w-0">
              <h2 className="font-serif-heading font-semibold text-base text-[#14291B]">
                {t.kisanCallCentre}
              </h2>
              <p className="text-sm font-semibold text-[#19733D] tabular-nums">
                1800-180-1551
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenHelplineModal}
            className="px-4 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#19733D] hover:bg-[#145A30] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.callNow}
          </button>
        </div>
      </section>

      {/* 7. My Farms Section */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-serif-heading font-semibold text-lg text-[#14291B]">
            {t.myFarms}
          </h2>
          <button
            type="button"
            onClick={() => onOpenModule('farms')}
            className="text-xs font-semibold text-[#19733D] hover:underline cursor-pointer"
          >
            {ext.manageAll} ({farms.length})
          </button>
        </div>

        {farms.length === 0 ? (
          <div className="bg-white border border-[#DDE3D5] rounded-2xl p-6 text-center shadow-xs space-y-2.5">
            <MapPin className="w-6 h-6 text-[#19733D] mx-auto" />
            <p className="text-sm text-[#4A6151]">{ext.noFarmsEmpty}</p>
            <button
              type="button"
              onClick={onAddFarm}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#19733D] rounded-xl hover:bg-[#145A30] cursor-pointer"
            >
              {t.addFarm}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {farms.slice(0, 2).map((farm) => (
              <div
                key={farm.id}
                onClick={() => onOpenModule('farms')}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') onOpenModule('farms');
                }}
                className="bg-white border border-[#DDE3D5] hover:border-[#19733D]/60 rounded-2xl p-4 sm:p-5 shadow-xs space-y-3 transition-colors cursor-pointer"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-serif-heading font-semibold text-base text-[#14291B]">
                      {farm.name}
                    </h3>
                    <p className="text-xs text-[#4A6151] mt-0.5">{farm.location}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#19733D] bg-[#E7EDE0] px-2.5 py-1 rounded-full shrink-0">
                    <Navigation className="w-3 h-3" />
                    <span>GPS</span>
                  </span>
                </div>

                <div className="pt-2.5 border-t border-[#EAEEE3] grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-[#4A6151]">{ext.landArea}: </span>
                    <span className="font-semibold text-[#14291B] tabular-nums">
                      {farm.areaAcres} {farm.areaUnit}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#4A6151]">{ext.soilLabel}: </span>
                    <span className="font-semibold text-[#14291B]">{farm.soilType}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 8. Latest Personalized Advice */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-serif-heading font-semibold text-lg text-[#14291B]">
            {t.latestAdvice}
          </h2>
          {advisories.length > 0 && (
            <button
              type="button"
              onClick={() => onOpenModule('advice')}
              className="text-xs font-semibold text-[#19733D] hover:underline cursor-pointer"
            >
              {ext.viewAll} ({advisories.length})
            </button>
          )}
        </div>

        {advisories.length === 0 ? (
          <div className="bg-white border border-[#DDE3D5] rounded-2xl p-6 text-center shadow-xs space-y-2.5">
            <Lightbulb className="w-6 h-6 text-[#19733D] mx-auto" />
            <p className="text-sm text-[#4A6151]">{t.noAdviceEmpty}</p>
            <button
              type="button"
              onClick={() => onOpenModule('assistant')}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#19733D] rounded-xl hover:bg-[#145A30] cursor-pointer"
            >
              {ext.askAiBtn}
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {advisories.slice(0, 2).map((item) => (
              <div
                key={item.id}
                className="bg-white border border-[#DDE3D5] rounded-2xl p-4 sm:p-5 shadow-xs space-y-1.5"
              >
                <p className="text-xs font-semibold text-[#19733D]">
                  {t.aiAssistant.categories[item.category] ?? item.category}
                  {item.farmName ? ` · ${item.farmName}` : ''}
                  {` · ${
                    item.createdAtText === 'Just now'
                      ? t.aiAssistant.justNow
                      : item.createdAtIso
                      ? new Date(item.createdAtIso).toLocaleDateString(
                          language === 'hi' ? 'hi-IN' : language === 'mr' ? 'mr-IN' : 'en-IN',
                          { day: '2-digit', month: 'short', year: 'numeric' }
                        )
                      : item.createdAtText
                  }`}
                </p>
                <h3 className="font-serif-heading font-semibold text-sm text-[#14291B]">
                  {item.query}
                </h3>
                <p className="text-sm text-[#385040] leading-relaxed">{item.aiResponse}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
