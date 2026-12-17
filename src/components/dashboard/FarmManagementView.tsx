import React, { useState } from 'react';
import {
  CheckCircle2,
  Compass,
  Edit3,
  MapPin,
  Navigation,
  Plus,
  Sprout,
  Trash2,
  X,
} from 'lucide-react';
import { FarmPlot, LanguageCode } from '../../types/krishi';
import { MODULE_TRANSLATIONS } from '../../data/moduleTranslations';

interface FarmManagementViewProps {
  farms: FarmPlot[];
  language?: LanguageCode;
  defaultLat: number;
  defaultLng: number;
  initialShowAddForm?: boolean;
  onCreateFarm: (farm: Omit<FarmPlot, 'id' | 'farmerId' | 'createdAt'>) => Promise<void>;
  onUpdateFarm: (
    farmId: string,
    updates: Partial<Omit<FarmPlot, 'id' | 'farmerId' | 'createdAt'>>
  ) => Promise<void>;
  onDeleteFarm: (farmId: string) => Promise<void>;
}

const CROP_SUGGESTIONS = [
  'Onion (Bhima Shakti)',
  'Wheat (HD-2967)',
  'Soybean (JS-335)',
  'Chickpea (Vijay)',
  'Sugarcane (Co 86032)',
  'Cotton (Bt Hybrid)',
  'Tomato (Abhinav)',
  'Rice (Indrayani)',
];

export const FarmManagementView: React.FC<FarmManagementViewProps> = ({
  farms,
  language = 'en',
  defaultLat,
  defaultLng,
  initialShowAddForm = false,
  onCreateFarm,
  onUpdateFarm,
  onDeleteFarm,
}) => {
  const fCopy = MODULE_TRANSLATIONS[language].farms;
  const tToasts = MODULE_TRANSLATIONS[language].toasts;

  const [selectedFarmId, setSelectedFarmId] = useState<string>(farms[0]?.id ?? '');
  const [formMode, setFormMode] = useState<'none' | 'create' | 'edit'>(
    initialShowAddForm ? 'create' : 'none'
  );
  const [editingFarmId, setEditingFarmId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [detecting, setDetecting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [farmName, setFarmName] = useState('');
  const [farmLocation, setFarmLocation] = useState('');
  const [areaAcres, setAreaAcres] = useState('2.5');
  const [areaUnit, setAreaUnit] = useState<'Acres' | 'Hectares'>('Acres');
  const [soilType, setSoilType] = useState(fCopy.soilTypes[0]);
  const [irrigationMethod, setIrrigationMethod] = useState(fCopy.irrigationMethods[0]);
  const [cropStage, setCropStage] = useState(fCopy.cropStages[2]);
  const [sowingDate, setSowingDate] = useState(new Date().toISOString().slice(0, 10));
  const [crops, setCrops] = useState<string[]>([CROP_SUGGESTIONS[0]]);
  const [cropInput, setCropInput] = useState('');
  const [lat, setLat] = useState(defaultLat || 20.0984);
  const [lng, setLng] = useState(defaultLng || 73.9271);
  const [pinPos, setPinPos] = useState({ x: 50, y: 50 });

  const selectedFarm = farms.find((f) => f.id === selectedFarmId) ?? farms[0] ?? null;

  const openCreateForm = () => {
    setFormMode('create');
    setEditingFarmId(null);
    setFarmName('');
    setFarmLocation('');
    setAreaAcres('2.5');
    setAreaUnit('Acres');
    setSoilType(fCopy.soilTypes[0]);
    setIrrigationMethod(fCopy.irrigationMethods[0]);
    setCropStage(fCopy.cropStages[2]);
    setSowingDate(new Date().toISOString().slice(0, 10));
    setCrops([CROP_SUGGESTIONS[0]]);
    setCropInput('');
    setLat(defaultLat || 20.0984);
    setLng(defaultLng || 73.9271);
    setPinPos({ x: 50, y: 50 });
    setErrorMsg(null);
  };

  const openEditForm = (farm: FarmPlot) => {
    setFormMode('edit');
    setEditingFarmId(farm.id);
    setFarmName(farm.name);
    setFarmLocation(farm.location);
    setAreaAcres(String(farm.areaAcres));
    setAreaUnit(farm.areaUnit);
    setSoilType(farm.soilType || fCopy.soilTypes[0]);
    setIrrigationMethod(farm.irrigationMethod || fCopy.irrigationMethods[0]);
    setCropStage(farm.cropStage || fCopy.cropStages[2]);
    setSowingDate(farm.sowingDate || new Date().toISOString().slice(0, 10));
    setCrops(farm.crops?.length ? farm.crops : [farm.crop].filter(Boolean));
    setCropInput('');
    setLat(farm.lat);
    setLng(farm.lng);
    setPinPos({ x: 50, y: 50 });
    setErrorMsg(null);
  };

  const handleGpsMapClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = Math.max(5, Math.min(95, ((e.clientX - rect.left) / rect.width) * 100));
    const relY = Math.max(5, Math.min(95, ((e.clientY - rect.top) / rect.height) * 100));
    const baseLat = defaultLat || 20.0984;
    const baseLng = defaultLng || 73.9271;
    const newLat = Number((baseLat - 0.1 + (1 - relY / 100) * 0.2).toFixed(4));
    const newLng = Number((baseLng - 0.1 + (relX / 100) * 0.2).toFixed(4));
    setLat(newLat);
    setLng(newLng);
    setPinPos({ x: relX, y: relY });
  };

  const handleDetectGps = () => {
    if (!navigator.geolocation) {
      setErrorMsg(fCopy.geoUnsupported);
      return;
    }
    setDetecting(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(Number(pos.coords.latitude.toFixed(4)));
        setLng(Number(pos.coords.longitude.toFixed(4)));
        setPinPos({ x: 50, y: 50 });
        setErrorMsg(null);
        setDetecting(false);
      },
      () => {
        setErrorMsg(fCopy.geoDenied);
        setDetecting(false);
      }
    );
  };

  const addCropChip = (name: string) => {
    const clean = name.trim();
    if (!clean) return;
    if (crops.includes(clean) || crops.length >= 10) return;
    setCrops((prev) => [...prev, clean]);
    setCropInput('');
  };

  const removeCropChip = (name: string) => {
    if (crops.length <= 1) return;
    setCrops((prev) => prev.filter((c) => c !== name));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!farmName.trim() || !farmLocation.trim()) {
      setErrorMsg(`${fCopy.farmNameLabel} / ${fCopy.locationLabel}`);
      return;
    }
    const activeCrops = crops.length > 0 ? crops : [CROP_SUGGESTIONS[0]];
    const parsedArea = Math.max(0.1, Number(areaAcres) || 1);

    setSaving(true);
    setErrorMsg(null);
    setStatusMsg(null);

    try {
      const payload = {
        name: farmName.trim(),
        location: farmLocation.trim(),
        lat: Number(lat) || 20.0984,
        lng: Number(lng) || 73.9271,
        areaAcres: parsedArea,
        areaUnit,
        soilType,
        crop: activeCrops[0],
        crops: activeCrops,
        cropStage: cropStage.trim() || fCopy.cropStages[2],
        sowingDate,
        irrigationMethod,
      };

      if (formMode === 'edit' && editingFarmId) {
        await onUpdateFarm(editingFarmId, payload);
        setSelectedFarmId(editingFarmId);
        setStatusMsg(tToasts.farmUpdated);
      } else {
        await onCreateFarm(payload);
        setStatusMsg(tToasts.farmCreated);
      }
      setFormMode('none');
      setEditingFarmId(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : tToasts.actionFailed);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteConfirm = async (farmId: string) => {
    setSaving(true);
    setErrorMsg(null);
    try {
      await onDeleteFarm(farmId);
      setConfirmDeleteId(null);
      if (selectedFarmId === farmId) {
        const next = farms.find((f) => f.id !== farmId);
        setSelectedFarmId(next?.id ?? '');
      }
      setStatusMsg(tToasts.farmDeleted);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : tToasts.actionFailed);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif-heading font-bold text-2xl text-[#14291B] tracking-tight">
            {fCopy.title}
          </h1>
          <p className="text-sm text-[#4A6151] mt-0.5">{fCopy.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => (formMode === 'none' ? openCreateForm() : setFormMode('none'))}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#19733D] hover:bg-[#145A30] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start"
        >
          <Plus className="w-4 h-4" />
          <span>{formMode !== 'none' ? fCopy.cancelAddBtn : fCopy.addNewPlotBtn}</span>
        </button>
      </div>

      {statusMsg && (
        <div className="p-3.5 rounded-xl bg-[#E7EDE0] border border-[#CFD9C4] flex items-center gap-2 text-xs font-medium text-[#14291B]">
          <CheckCircle2 className="w-4 h-4 text-[#19733D] shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#991B1B]">
          {errorMsg}
        </div>
      )}

      {formMode !== 'none' ? (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-[#DDE3D5] rounded-2xl p-5 sm:p-6 space-y-5 shadow-xs"
        >
          <div className="border-b border-[#EAEEE3] pb-3.5">
            <h2 className="font-serif-heading font-semibold text-lg text-[#14291B]">
              {formMode === 'edit' ? fCopy.formTitleEdit : fCopy.formTitleNew}
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Fields */}
            <div className="lg:col-span-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#14291B] mb-1">
                  {fCopy.farmNameLabel}
                </label>
                <input
                  type="text"
                  required
                  placeholder={fCopy.farmNamePlaceholder}
                  value={farmName}
                  onChange={(e) => setFarmName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl focus:outline-none focus:border-[#19733D]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#14291B] mb-1">
                  {fCopy.locationLabel}
                </label>
                <input
                  type="text"
                  required
                  placeholder={fCopy.locationPlaceholder}
                  value={farmLocation}
                  onChange={(e) => setFarmLocation(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl focus:outline-none focus:border-[#19733D]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#14291B] mb-1">
                    {fCopy.areaLabel}
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    required
                    value={areaAcres}
                    onChange={(e) => setAreaAcres(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm tabular-nums bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl focus:outline-none focus:border-[#19733D]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#14291B] mb-1">
                    {fCopy.unitLabel}
                  </label>
                  <select
                    value={areaUnit}
                    onChange={(e) => setAreaUnit(e.target.value as 'Acres' | 'Hectares')}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl focus:outline-none focus:border-[#19733D]"
                  >
                    <option value="Acres">{fCopy.unitAcres}</option>
                    <option value="Hectares">{fCopy.unitHectares}</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#14291B] mb-1">
                    {fCopy.soilSelectLabel}
                  </label>
                  <select
                    value={soilType}
                    onChange={(e) => setSoilType(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl focus:outline-none focus:border-[#19733D]"
                  >
                    {fCopy.soilTypes.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#14291B] mb-1">
                    {fCopy.irrigationSelectLabel}
                  </label>
                  <select
                    value={irrigationMethod}
                    onChange={(e) => setIrrigationMethod(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl focus:outline-none focus:border-[#19733D]"
                  >
                    {fCopy.irrigationMethods.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Multiple Crops Association */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-[#14291B]">
                  {fCopy.primaryCropInputLabel} ({crops.length}/10)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {crops.map((c) => (
                    <span
                      key={c}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#E7EDE0] text-[#14291B] text-xs font-medium"
                    >
                      <Sprout className="w-3 h-3 text-[#19733D]" />
                      <span>{c}</span>
                      {crops.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeCropChip(c)}
                          aria-label={c}
                          className="text-[#4A6151] hover:text-[#DC2626] cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={cropInput}
                    onChange={(e) => setCropInput(e.target.value)}
                    placeholder={fCopy.multiCropsPlaceholder}
                    list="krishi-crop-suggestions"
                    className="flex-1 px-3 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl focus:outline-none focus:border-[#19733D]"
                  />
                  <datalist id="krishi-crop-suggestions">
                    {CROP_SUGGESTIONS.map((item) => (
                      <option key={item} value={item} />
                    ))}
                  </datalist>
                  <button
                    type="button"
                    onClick={() => addCropChip(cropInput)}
                    className="px-3.5 py-2 text-xs font-semibold text-[#19733D] bg-[#E7EDE0] hover:bg-[#D8E2CE] rounded-xl cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#14291B] mb-1">
                    {fCopy.cropStageLabel}
                  </label>
                  <select
                    value={cropStage}
                    onChange={(e) => setCropStage(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl focus:outline-none focus:border-[#19733D]"
                  >
                    {fCopy.cropStages.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#14291B] mb-1">
                    {fCopy.sowingDateLabel}
                  </label>
                  <input
                    type="date"
                    value={sowingDate}
                    onChange={(e) => setSowingDate(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm tabular-nums bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl focus:outline-none focus:border-[#19733D]"
                  />
                </div>
              </div>
            </div>

            {/* Right Clean GPS Coordinate Grid (no stock photo) */}
            <div className="lg:col-span-6 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-semibold text-[#14291B]">{fCopy.gpsPickerLabel}</label>
                <button
                  type="button"
                  disabled={detecting}
                  onClick={handleDetectGps}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#19733D] bg-[#E7EDE0] px-2.5 py-1 rounded-lg hover:bg-[#D8E2CE] cursor-pointer"
                >
                  <Navigation className="w-3 h-3" />
                  <span>{detecting ? fCopy.detectingGps : fCopy.detectGpsBtn}</span>
                </button>
              </div>

              <div
                onClick={handleGpsMapClick}
                role="button"
                tabIndex={0}
                aria-label={fCopy.gpsPickerLabel}
                className="relative h-64 rounded-xl overflow-hidden border border-[#CFD9C4] bg-gradient-to-br from-[#E7EDE0] via-[#F2F6EB] to-[#DDE7D2] cursor-crosshair select-none"
              >
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    backgroundImage:
                      'linear-gradient(to right, rgba(25,115,61,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(25,115,61,0.12) 1px, transparent 1px)',
                    backgroundSize: '36px 36px',
                  }}
                />
                <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/90 border border-[#CFD9C4] text-[11px] font-medium text-[#385040]">
                  <Compass className="w-3.5 h-3.5 text-[#19733D]" />
                  <span>{fCopy.gpsGridHint}</span>
                </div>
                <div
                  className="absolute -translate-x-1/2 -translate-y-full pointer-events-none transition-all duration-150"
                  style={{ left: `${pinPos.x}%`, top: `${pinPos.y}%` }}
                >
                  <div className="bg-[#14291B] text-white px-2.5 py-1 rounded-lg text-[11px] tabular-nums shadow-md whitespace-nowrap mb-1">
                    {lat}° N, {lng}° E
                  </div>
                  <div className="w-6 h-6 mx-auto rounded-full bg-[#19733D] text-white border-2 border-white shadow-md flex items-center justify-center">
                    <MapPin className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#14291B] mb-1">
                    {fCopy.latLabel}
                  </label>
                  <input
                    type="number"
                    step="0.0001"
                    required
                    value={lat}
                    onChange={(e) => setLat(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm tabular-nums bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl focus:outline-none focus:border-[#19733D]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#14291B] mb-1">
                    {fCopy.lngLabel}
                  </label>
                  <input
                    type="number"
                    step="0.0001"
                    required
                    value={lng}
                    onChange={(e) => setLng(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm tabular-nums bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl focus:outline-none focus:border-[#19733D]"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#EAEEE3]">
            <button
              type="button"
              onClick={() => {
                setFormMode('none');
                setEditingFarmId(null);
              }}
              className="px-4 py-2 text-sm font-medium text-[#4A6151] hover:text-[#14291B] cursor-pointer"
            >
              {fCopy.cancelBtn}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 text-sm font-semibold text-white bg-[#19733D] hover:bg-[#145A30] disabled:opacity-60 rounded-xl transition-colors cursor-pointer"
            >
              {saving ? fCopy.savingBtn : formMode === 'edit' ? fCopy.updatePlotBtn : fCopy.savePlotBtn}
            </button>
          </div>
        </form>
      ) : farms.length === 0 ? (
        <div className="bg-white border border-[#DDE3D5] rounded-2xl p-8 text-center shadow-xs space-y-3">
          <MapPin className="w-8 h-8 text-[#19733D] mx-auto" />
          <h2 className="font-serif-heading font-semibold text-lg text-[#14291B]">
            {fCopy.noPlotsTitle}
          </h2>
          <p className="text-sm text-[#4A6151] max-w-md mx-auto">{fCopy.noPlotsDesc}</p>
          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#19733D] hover:bg-[#145A30] rounded-xl cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{fCopy.addFirstBtn}</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Farm List */}
          <div className="lg:col-span-5 space-y-3">
            {farms.map((farm) => {
              const active = farm.id === selectedFarm?.id;
              return (
                <button
                  key={farm.id}
                  type="button"
                  onClick={() => {
                    setSelectedFarmId(farm.id);
                    setConfirmDeleteId(null);
                  }}
                  className={`w-full text-left p-5 rounded-2xl border transition-all cursor-pointer ${
                    active
                      ? 'bg-white border-[#19733D] shadow-xs'
                      : 'bg-white/80 border-[#DDE3D5] hover:border-[#19733D]/50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-serif-heading font-semibold text-base text-[#14291B]">
                        {farm.name}
                      </h3>
                      <p className="text-xs text-[#4A6151] mt-0.5">{farm.location}</p>
                    </div>
                    <span className="tabular-nums text-xs font-semibold text-[#19733D] shrink-0">
                      {farm.areaAcres}{' '}
                      {farm.areaUnit === 'Hectares' ? fCopy.unitHectares : fCopy.unitAcres}
                    </span>
                  </div>
                  <div className="mt-3 pt-3 border-t border-[#EAEEE3] flex flex-wrap items-center justify-between gap-2 text-xs text-[#385040]">
                    <span>{(farm.crops?.length ? farm.crops : [farm.crop]).join(', ')}</span>
                    <span>{farm.soilType}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Farm Detail */}
          {selectedFarm && (
            <div className="lg:col-span-7 bg-white border border-[#DDE3D5] rounded-2xl p-5 sm:p-6 space-y-5 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#EAEEE3]">
                <div>
                  <p className="text-xs font-semibold text-[#19733D]">{selectedFarm.location}</p>
                  <h2 className="font-serif-heading font-bold text-xl text-[#14291B] mt-0.5">
                    {selectedFarm.name}
                  </h2>
                  <p className="text-xs text-[#4A6151] mt-1 tabular-nums">
                    GPS: {selectedFarm.lat}° N, {selectedFarm.lng}° E
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEditForm(selectedFarm)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#19733D] bg-[#E7EDE0] hover:bg-[#D8E2CE] rounded-xl cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>{fCopy.editBtn}</span>
                  </button>

                  {confirmDeleteId === selectedFarm.id ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => void handleDeleteConfirm(selectedFarm.id)}
                        className="px-3 py-2 text-xs font-semibold text-white bg-[#DC2626] rounded-xl cursor-pointer"
                      >
                        {fCopy.deleteBtn}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2.5 py-2 text-xs text-[#4A6151] hover:text-[#14291B] cursor-pointer"
                      >
                        {fCopy.cancelBtn}
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(selectedFarm.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#DC2626] bg-[#FEF2F2] hover:bg-[#FEE2E2] rounded-xl cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{fCopy.deleteBtn}</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-xl bg-[#FFFDF0] border border-[#DDE3D5]">
                  <p className="text-xs text-[#4A6151]">{fCopy.areaLabel}</p>
                  <p className="tabular-nums text-base font-bold text-[#14291B] mt-1">
                    {selectedFarm.areaAcres}{' '}
                    {selectedFarm.areaUnit === 'Hectares' ? fCopy.unitHectares : fCopy.unitAcres}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-[#FFFDF0] border border-[#DDE3D5]">
                  <p className="text-xs text-[#4A6151]">{fCopy.soilTypeLabel}</p>
                  <p className="text-sm font-semibold text-[#14291B] mt-1">
                    {selectedFarm.soilType}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-[#FFFDF0] border border-[#DDE3D5]">
                  <p className="text-xs text-[#4A6151]">{fCopy.cropStageLabel}</p>
                  <p className="text-sm font-semibold text-[#14291B] mt-1">
                    {selectedFarm.cropStage}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-[#FFFDF0] border border-[#DDE3D5]">
                  <p className="text-xs text-[#4A6151]">{fCopy.irrigationLabel}</p>
                  <p className="text-sm font-semibold text-[#14291B] mt-1">
                    {selectedFarm.irrigationMethod}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#4A6151]">{fCopy.primaryCropLabel}</p>
                <div className="flex flex-wrap gap-2">
                  {(selectedFarm.crops?.length ? selectedFarm.crops : [selectedFarm.crop]).map((c) => (
                    <span
                      key={c}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#E7EDE0] text-[#14291B] text-xs font-semibold"
                    >
                      <Sprout className="w-3.5 h-3.5 text-[#19733D]" />
                      <span>{c}</span>
                    </span>
                  ))}
                </div>
                {selectedFarm.sowingDate && (
                  <p className="text-xs text-[#4A6151] pt-1">
                    {fCopy.sowingDateLabel}:{' '}
                    <span className="font-medium text-[#14291B]">{selectedFarm.sowingDate}</span>
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
