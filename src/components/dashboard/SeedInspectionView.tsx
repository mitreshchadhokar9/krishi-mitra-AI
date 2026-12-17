import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Edit3,
  PackageCheck,
  Plus,
  QrCode,
  ScanLine,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { LanguageCode, SeedInspectionRecord } from '../../types/krishi';
import { MODULE_TRANSLATIONS } from '../../data/moduleTranslations';

interface SeedInspectionViewProps {
  inspections: SeedInspectionRecord[];
  language?: LanguageCode;
  onCreateInspection: (
    record: Omit<SeedInspectionRecord, 'id' | 'farmerId'>,
    imageFile?: File
  ) => Promise<void>;
  onUpdateInspection?: (
    inspectionId: string,
    updates: Partial<Omit<SeedInspectionRecord, 'id' | 'farmerId'>>,
    imageFile?: File
  ) => Promise<void>;
}

const SEED_EXTRA_LABELS: Record<
  LanguageCode,
  {
    editBtn: string;
    editFormHeading: string;
    updateBtn: string;
    updatingBtn: string;
    updatedToast: string;
    seedRateLabel: string;
    seedRatePlaceholder: string;
    treatmentLabel: string;
    treatmentPlaceholder: string;
    supplierLabel: string;
    supplierPlaceholder: string;
    storageLabel: string;
    storagePlaceholder: string;
    expiredBadge: string;
    lastUpdatedLabel: string;
    actionsCol: string;
  }
> = {
  en: {
    editBtn: 'Edit Record',
    editFormHeading: 'Update Seed Inspection Details',
    updateBtn: 'Save Seed Updates',
    updatingBtn: 'Updating...',
    updatedToast: 'Seed record updated successfully.',
    seedRateLabel: 'Seed Rate (kg/acre)',
    seedRatePlaceholder: 'e.g., 25 kg/acre',
    treatmentLabel: 'Seed Treatment',
    treatmentPlaceholder: 'e.g., Thiram / Rhizobium treated',
    supplierLabel: 'Dealer / Source',
    supplierPlaceholder: 'e.g., Krishi Seva Kendra / Co-op',
    storageLabel: 'Storage & Bag Notes',
    storagePlaceholder: 'e.g., Dry cool godown, sealed 30 kg bag',
    expiredBadge: 'Expired Lot',
    lastUpdatedLabel: 'Last updated',
    actionsCol: 'Edit',
  },
  hi: {
    editBtn: 'संपादित करें',
    editFormHeading: 'बीज जांच विवरण अपडेट करें',
    updateBtn: 'बीज अपडेट सहेजें',
    updatingBtn: 'अपडेट हो रहा है...',
    updatedToast: 'बीज रिकॉर्ड सफलतापूर्वक अपडेट किया गया।',
    seedRateLabel: 'बीज दर (किग्रा/एकड़)',
    seedRatePlaceholder: 'जैसे 25 किग्रा/एकड़',
    treatmentLabel: 'बीज उपचार स्थिति',
    treatmentPlaceholder: 'जैसे थायरम / राइज़ोबियम उपचारित',
    supplierLabel: 'विक्रेता / स्रोत',
    supplierPlaceholder: 'जैसे कृषि सेवा केंद्र / सहकारी समिति',
    storageLabel: 'भंडारण व बोरी नोट्स',
    storagePlaceholder: 'जैसे सूखा ठंडा गोदाम, सील बंद 30 किग्रा बैग',
    expiredBadge: 'अवधि समाप्त',
    lastUpdatedLabel: 'अंतिम अपडेट',
    actionsCol: 'संपादन',
  },
  mr: {
    editBtn: 'संपादित करा',
    editFormHeading: 'बियाणे तपासणी तपशील अद्ययावत करा',
    updateBtn: 'बियाणे बदल जतन करा',
    updatingBtn: 'अद्ययावत होत आहे...',
    updatedToast: 'बियाणे नोंद यशस्वीरित्या अद्ययावत झाली.',
    seedRateLabel: 'बियाणे दर (किलो/एकर)',
    seedRatePlaceholder: 'उदा. २५ किलो/एकर',
    treatmentLabel: 'बीजप्रक्रिया स्थिती',
    treatmentPlaceholder: 'उदा. थायरम / रायझोबियम प्रक्रिया केलेले',
    supplierLabel: 'विक्रेता / स्रोत',
    supplierPlaceholder: 'उदा. कृषी सेवा केंद्र / सहकारी संस्था',
    storageLabel: 'साठवणूक व पोते नोंदी',
    storagePlaceholder: 'उदा. कोरडे थंड गोदाम, सीलबंद ३० किलो पिशवी',
    expiredBadge: 'मुदत संपलेली',
    lastUpdatedLabel: 'शेवटचा बदल',
    actionsCol: 'बदल',
  },
};

export const SeedInspectionView: React.FC<SeedInspectionViewProps> = ({
  inspections,
  language = 'en',
  onCreateInspection,
  onUpdateInspection,
}) => {
  const sCopy = MODULE_TRANSLATIONS[language].seed;
  const ex = SEED_EXTRA_LABELS[language];
  const toasts = MODULE_TRANSLATIONS[language].toasts;
  const cancelLabel = MODULE_TRANSLATIONS[language].farms.cancelBtn;
  const todayIso = new Date().toISOString().slice(0, 10);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedId, setSelectedId] = useState<string>(inspections[0]?.id ?? '');
  const [formMode, setFormMode] = useState<'none' | 'create' | 'edit'>(
    inspections.length === 0 ? 'create' : 'none'
  );
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const [crop, setCrop] = useState('');
  const [variety, setVariety] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [batchNumber, setBatchNumber] = useState('');
  const [qrData, setQrData] = useState('');
  const [germinationRate, setGerminationRate] = useState('90%');
  const [moistureContent, setMoistureContent] = useState('9.0%');
  const [expiryDate, setExpiryDate] = useState('2027-12-31');
  const [inspectionDate, setInspectionDate] = useState(todayIso);
  const [seedRateKgPerAcre, setSeedRateKgPerAcre] = useState('');
  const [treatmentStatus, setTreatmentStatus] = useState('');
  const [supplierName, setSupplierName] = useState('');
  const [storageNotes, setStorageNotes] = useState('');
  const [resultsSummary, setResultsSummary] = useState('');
  const [qualityStatus, setQualityStatus] =
    useState<SeedInspectionRecord['qualityStatus']>('Certified Authentic');
  const [imageFile, setImageFile] = useState<File | undefined>(undefined);
  const [previewUrl, setPreviewUrl] = useState<string>('');

  const selectedRecord = inspections.find((r) => r.id === selectedId) ?? inspections[0] ?? null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const clearSelectedPhoto = () => {
    setImageFile(undefined);
    setPreviewUrl('');
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';
  };

  const resetFormFields = () => {
    setCrop('');
    setVariety('');
    setCompanyName('');
    setBatchNumber('');
    setQrData('');
    setGerminationRate('90%');
    setMoistureContent('9.0%');
    setExpiryDate('2027-12-31');
    setInspectionDate(todayIso);
    setSeedRateKgPerAcre('');
    setTreatmentStatus('');
    setSupplierName('');
    setStorageNotes('');
    setResultsSummary('');
    setQualityStatus('Certified Authentic');
    clearSelectedPhoto();
  };

  const openCreateForm = () => {
    resetFormFields();
    setEditingId(null);
    setFormMode('create');
    setErrorMsg(null);
    setStatusMsg(null);
  };

  const openEditForm = (rec: SeedInspectionRecord) => {
    setEditingId(rec.id);
    setSelectedId(rec.id);
    setCrop(rec.crop);
    setVariety(rec.variety);
    setCompanyName(rec.companyName);
    setBatchNumber(rec.batchNumber);
    setQrData(rec.qrData ?? '');
    setGerminationRate(rec.germinationRate || '90%');
    setMoistureContent(rec.moistureContent || '9.0%');
    setExpiryDate(rec.expiryDate || '');
    setInspectionDate(rec.inspectionDate || todayIso);
    setSeedRateKgPerAcre(rec.seedRateKgPerAcre ?? '');
    setTreatmentStatus(rec.treatmentStatus ?? '');
    setSupplierName(rec.supplierName ?? '');
    setStorageNotes(rec.storageNotes ?? '');
    setResultsSummary(rec.resultsSummary ?? '');
    setQualityStatus(rec.qualityStatus);
    setImageFile(undefined);
    setPreviewUrl(rec.imageUrl ?? '');
    setFormMode('edit');
    setErrorMsg(null);
    setStatusMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!crop.trim() || !variety.trim() || !companyName.trim() || !batchNumber.trim()) {
      setErrorMsg(`${sCopy.cropLabel} / ${sCopy.varietyLabel} / ${sCopy.companyLabel}`);
      return;
    }

    setSaving(true);
    setErrorMsg(null);
    setStatusMsg(null);

    try {
      const payload: Omit<SeedInspectionRecord, 'id' | 'farmerId'> = {
        crop: crop.trim(),
        variety: variety.trim(),
        companyName: companyName.trim(),
        batchNumber: batchNumber.trim(),
        ...(qrData.trim() ? { qrData: qrData.trim() } : { qrData: '' }),
        germinationRate: germinationRate.trim() || 'N/A',
        moistureContent: moistureContent.trim() || 'N/A',
        expiryDate: expiryDate.trim(),
        inspectionDate,
        ...(seedRateKgPerAcre.trim()
          ? { seedRateKgPerAcre: seedRateKgPerAcre.trim() }
          : { seedRateKgPerAcre: '' }),
        ...(treatmentStatus.trim()
          ? { treatmentStatus: treatmentStatus.trim() }
          : { treatmentStatus: '' }),
        ...(supplierName.trim() ? { supplierName: supplierName.trim() } : { supplierName: '' }),
        ...(storageNotes.trim() ? { storageNotes: storageNotes.trim() } : { storageNotes: '' }),
        resultsSummary: resultsSummary.trim() || sCopy.summaryVerified,
        qualityStatus,
        ...(formMode === 'edit' && !imageFile ? { imageUrl: previewUrl } : {}),
      };

      if (formMode === 'edit' && editingId && onUpdateInspection) {
        await onUpdateInspection(editingId, payload, imageFile);
        setFormMode('none');
        setEditingId(null);
        setStatusMsg(ex.updatedToast);
      } else {
        await onCreateInspection(payload, imageFile);
        resetFormFields();
        setFormMode('none');
        setStatusMsg(toasts.seedVerified);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : toasts.actionFailed);
    } finally {
      setSaving(false);
    }
  };

  const isExpired = (rec: SeedInspectionRecord) =>
    Boolean(rec.expiryDate && /^\d{4}-\d{2}-\d{2}$/.test(rec.expiryDate) && rec.expiryDate < todayIso);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif-heading font-bold text-2xl text-[#14291B] tracking-tight">
            {sCopy.title}
          </h1>
          <p className="text-sm text-[#4A6151] mt-0.5">{sCopy.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => (formMode === 'none' ? openCreateForm() : setFormMode('none'))}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#19733D] hover:bg-[#145A30] rounded-xl cursor-pointer self-start"
        >
          <Plus className="w-4 h-4" />
          <span>{formMode !== 'none' ? sCopy.historyHeading : sCopy.formHeading}</span>
        </button>
      </div>

      {statusMsg && (
        <div className="p-3.5 rounded-xl bg-[#E7EDE0] border border-[#CFD9C4] text-xs font-medium text-[#14291B]">
          {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#991B1B]">
          {errorMsg}
        </div>
      )}

      {formMode !== 'none' && (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-[#DDE3D5] rounded-2xl p-5 sm:p-6 space-y-5 shadow-xs"
        >
          <h2 className="font-serif-heading font-semibold text-lg text-[#14291B]">
            {formMode === 'edit' ? ex.editFormHeading : sCopy.formHeading}
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 space-y-3">
              {previewUrl ? (
                <div className="relative h-56 rounded-xl overflow-hidden border border-[#DDE3D5] bg-[#FFFDF0]">
                  <img
                    src={previewUrl}
                    alt={sCopy.uploadedPhotoBadge}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={clearSelectedPhoto}
                    className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#14291B]/80 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{sCopy.removePhotoBtn}</span>
                  </button>
                </div>
              ) : (
                <div className="h-56 rounded-xl border border-dashed border-[#CFD9C4] bg-[#FFFDF0] flex flex-col items-center justify-center p-5 text-center space-y-2">
                  <div className="w-12 h-12 rounded-2xl bg-[#E7EDE0] text-[#19733D] flex items-center justify-center">
                    <PackageCheck className="w-6 h-6" />
                  </div>
                  <p className="text-xs font-semibold text-[#14291B]">{sCopy.uploadLabel}</p>
                  <p className="text-xs text-[#4A6151] leading-relaxed">{sCopy.noPhotoHint}</p>
                </div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleFileChange}
                className="hidden"
              />

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold text-[#19733D] bg-[#E7EDE0] hover:bg-[#D8E2CE] rounded-xl cursor-pointer"
                >
                  <UploadCloud className="w-4 h-4" />
                  <span className="truncate">{imageFile ? imageFile.name : sCopy.choosePhotoBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold text-[#14291B] bg-[#FFFDF0] border border-[#CFD9C4] hover:border-[#19733D] rounded-xl cursor-pointer"
                >
                  <Camera className="w-4 h-4 text-[#19733D]" />
                  <span>{sCopy.cameraCaptureBtn}</span>
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#14291B] mb-1">
                  {sCopy.qrLabel}
                </label>
                <div className="relative">
                  <QrCode className="w-4 h-4 text-[#4A6151] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={qrData}
                    onChange={(e) => setQrData(e.target.value)}
                    placeholder={sCopy.qrPlaceholder}
                    className="w-full pl-9 pr-3 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl focus:outline-none focus:border-[#19733D]"
                  />
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#14291B] mb-1">
                    {sCopy.cropLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={crop}
                    onChange={(e) => setCrop(e.target.value)}
                    placeholder={sCopy.cropPlaceholder}
                    className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#14291B] mb-1">
                    {sCopy.varietyLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={variety}
                    onChange={(e) => setVariety(e.target.value)}
                    placeholder={sCopy.varietyPlaceholder}
                    className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#14291B] mb-1">
                    {sCopy.companyLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder={sCopy.companyPlaceholder}
                    className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#14291B] mb-1">
                    {sCopy.batchLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={batchNumber}
                    onChange={(e) => setBatchNumber(e.target.value)}
                    placeholder={sCopy.batchPlaceholder}
                    className="w-full px-3.5 py-2 text-sm tabular-nums bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#14291B] mb-1">
                    {sCopy.germinationLabel}
                  </label>
                  <input
                    type="text"
                    value={germinationRate}
                    onChange={(e) => setGerminationRate(e.target.value)}
                    className="w-full px-3 py-2 text-sm tabular-nums bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#14291B] mb-1">
                    {sCopy.moistureLabel}
                  </label>
                  <input
                    type="text"
                    value={moistureContent}
                    onChange={(e) => setMoistureContent(e.target.value)}
                    className="w-full px-3 py-2 text-sm tabular-nums bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#14291B] mb-1">
                    {sCopy.checkedOn}
                  </label>
                  <input
                    type="date"
                    required
                    value={inspectionDate}
                    onChange={(e) => setInspectionDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm tabular-nums bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#14291B] mb-1">
                    {sCopy.expiryLabel}
                  </label>
                  <input
                    type="date"
                    value={expiryDate}
                    onChange={(e) => setExpiryDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm tabular-nums bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#14291B] mb-1">
                    {ex.seedRateLabel}
                  </label>
                  <input
                    type="text"
                    value={seedRateKgPerAcre}
                    onChange={(e) => setSeedRateKgPerAcre(e.target.value)}
                    placeholder={ex.seedRatePlaceholder}
                    className="w-full px-3 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#14291B] mb-1">
                    {ex.treatmentLabel}
                  </label>
                  <input
                    type="text"
                    value={treatmentStatus}
                    onChange={(e) => setTreatmentStatus(e.target.value)}
                    placeholder={ex.treatmentPlaceholder}
                    className="w-full px-3 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#14291B] mb-1">
                    {ex.supplierLabel}
                  </label>
                  <input
                    type="text"
                    value={supplierName}
                    onChange={(e) => setSupplierName(e.target.value)}
                    placeholder={ex.supplierPlaceholder}
                    className="w-full px-3 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#14291B] mb-1">
                    {sCopy.statusLabels[qualityStatus]}
                  </label>
                  <select
                    value={qualityStatus}
                    onChange={(e) =>
                      setQualityStatus(e.target.value as SeedInspectionRecord['qualityStatus'])
                    }
                    className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                  >
                    <option value="Certified Authentic">
                      {sCopy.statusLabels['Certified Authentic']}
                    </option>
                    <option value="Check Moisture">{sCopy.statusLabels['Check Moisture']}</option>
                    <option value="Flagged">{sCopy.statusLabels.Flagged}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#14291B] mb-1">
                    {ex.storageLabel}
                  </label>
                  <input
                    type="text"
                    value={storageNotes}
                    onChange={(e) => setStorageNotes(e.target.value)}
                    placeholder={ex.storagePlaceholder}
                    className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#14291B] mb-1">
                  {sCopy.summaryVerified.split('.')[0]}
                </label>
                <input
                  type="text"
                  value={resultsSummary}
                  onChange={(e) => setResultsSummary(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                {inspections.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setFormMode('none');
                      setEditingId(null);
                    }}
                    className="px-4 py-2 text-sm text-[#4A6151] cursor-pointer"
                  >
                    {cancelLabel}
                  </button>
                )}
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 text-sm font-semibold text-white bg-[#19733D] hover:bg-[#145A30] disabled:opacity-60 rounded-xl cursor-pointer"
                >
                  {saving
                    ? formMode === 'edit'
                      ? ex.updatingBtn
                      : sCopy.verifyingBtn
                    : formMode === 'edit'
                    ? ex.updateBtn
                    : sCopy.verifyBtn}
                </button>
              </div>
            </div>
          </div>
        </form>
      )}

      {!selectedRecord ? (
        formMode === 'none' && (
          <div className="bg-white border border-[#DDE3D5] rounded-2xl p-8 text-center shadow-xs space-y-3">
            <ScanLine className="w-8 h-8 text-[#19733D] mx-auto" />
            <h2 className="font-serif-heading font-semibold text-lg text-[#14291B]">
              {sCopy.noRecordsEmpty}
            </h2>
          </div>
        )
      ) : (
        <>
          <div className="bg-white border border-[#DDE3D5] rounded-2xl p-5 sm:p-6 shadow-xs grid grid-cols-1 lg:grid-cols-12 gap-6">
            {selectedRecord.imageUrl ? (
              <div className="lg:col-span-4 h-52 rounded-xl overflow-hidden border border-[#DDE3D5] bg-[#FFFDF0]">
                <img
                  src={selectedRecord.imageUrl}
                  alt={sCopy.uploadedPhotoBadge}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div className="lg:col-span-4 h-52 rounded-xl border border-[#DDE3D5] bg-[#FFFDF0] flex flex-col items-center justify-center p-4 text-center space-y-2">
                <div className="w-12 h-12 rounded-2xl bg-[#E7EDE0] text-[#19733D] flex items-center justify-center">
                  <ScanLine className="w-6 h-6" />
                </div>
                <p className="text-sm font-semibold text-[#14291B]">
                  {selectedRecord.crop} · {selectedRecord.variety}
                </p>
                <p className="text-xs text-[#4A6151] tabular-nums">
                  {sCopy.batchField}: {selectedRecord.batchNumber}
                </p>
              </div>
            )}

            <div className="lg:col-span-8 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#EAEEE3]">
                <div>
                  <p className="text-xs font-medium text-[#4A6151]">{selectedRecord.companyName}</p>
                  <h2 className="font-serif-heading font-bold text-xl text-[#14291B]">
                    {selectedRecord.crop} · {selectedRecord.variety}
                  </h2>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {isExpired(selectedRecord) && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#FEF2F2] text-[#991B1B] border border-[#FECACA]">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>{ex.expiredBadge}</span>
                    </span>
                  )}
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold ${
                      selectedRecord.qualityStatus === 'Certified Authentic'
                        ? 'bg-[#E7EDE0] text-[#14291B]'
                        : 'bg-[#FFFBEB] text-[#92400E]'
                    }`}
                  >
                    {selectedRecord.qualityStatus === 'Certified Authentic' ? (
                      <CheckCircle2 className="w-4 h-4 text-[#19733D]" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-[#D97706]" />
                    )}
                    <span>
                      {sCopy.statusLabels[selectedRecord.qualityStatus] ??
                        selectedRecord.qualityStatus}
                    </span>
                  </span>
                  {onUpdateInspection && (
                    <button
                      type="button"
                      onClick={() => openEditForm(selectedRecord)}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold text-[#19733D] bg-[#E7EDE0] hover:bg-[#D8E2CE] cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>{ex.editBtn}</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                <div className="p-3 rounded-xl bg-[#FFFDF0] border border-[#DDE3D5]">
                  <p className="text-xs text-[#4A6151]">{sCopy.batchField}</p>
                  <p className="tabular-nums font-semibold text-[#14291B] mt-1">
                    {selectedRecord.batchNumber}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-[#FFFDF0] border border-[#DDE3D5]">
                  <p className="text-xs text-[#4A6151]">{sCopy.germinationField}</p>
                  <p className="tabular-nums font-bold text-[#19733D] mt-1">
                    {selectedRecord.germinationRate}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-[#FFFDF0] border border-[#DDE3D5]">
                  <p className="text-xs text-[#4A6151]">{sCopy.moistureField}</p>
                  <p className="tabular-nums font-semibold text-[#14291B] mt-1">
                    {selectedRecord.moistureContent}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-[#FFFDF0] border border-[#DDE3D5]">
                  <p className="text-xs text-[#4A6151]">{sCopy.expiryField}</p>
                  <p className="tabular-nums font-semibold text-[#14291B] mt-1">
                    {selectedRecord.expiryDate || 'N/A'}
                  </p>
                </div>
              </div>

              {(selectedRecord.seedRateKgPerAcre ||
                selectedRecord.treatmentStatus ||
                selectedRecord.supplierName ||
                selectedRecord.storageNotes) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  {selectedRecord.seedRateKgPerAcre && (
                    <p className="text-[#385040]">
                      <strong className="text-[#14291B]">{ex.seedRateLabel}:</strong>{' '}
                      {selectedRecord.seedRateKgPerAcre}
                    </p>
                  )}
                  {selectedRecord.treatmentStatus && (
                    <p className="text-[#385040]">
                      <strong className="text-[#14291B]">{ex.treatmentLabel}:</strong>{' '}
                      {selectedRecord.treatmentStatus}
                    </p>
                  )}
                  {selectedRecord.supplierName && (
                    <p className="text-[#385040]">
                      <strong className="text-[#14291B]">{ex.supplierLabel}:</strong>{' '}
                      {selectedRecord.supplierName}
                    </p>
                  )}
                  {selectedRecord.storageNotes && (
                    <p className="text-[#385040]">
                      <strong className="text-[#14291B]">{ex.storageLabel}:</strong>{' '}
                      {selectedRecord.storageNotes}
                    </p>
                  )}
                </div>
              )}

              <div className="text-xs text-[#385040] space-y-1">
                <p>{selectedRecord.resultsSummary}</p>
                {selectedRecord.qrData && (
                  <p className="tabular-nums">
                    <strong className="text-[#14291B]">{sCopy.qrField}:</strong>{' '}
                    {selectedRecord.qrData}
                  </p>
                )}
                {selectedRecord.updatedAtIso && (
                  <p className="text-[11px] text-[#4A6151] tabular-nums">
                    {ex.lastUpdatedLabel}:{' '}
                    {new Date(selectedRecord.updatedAtIso).toLocaleDateString()}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Inspection History Table */}
          <div className="bg-white border border-[#DDE3D5] rounded-2xl overflow-hidden shadow-xs">
            <div className="px-5 py-4 border-b border-[#EAEEE3]">
              <h2 className="font-serif-heading font-semibold text-base text-[#14291B]">
                {sCopy.historyHeading} ({inspections.length})
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#FFFDF0] border-b border-[#EAEEE3] text-xs font-semibold text-[#4A6151]">
                    <th className="py-2.5 px-5">
                      {sCopy.cropLabel} · {sCopy.varietyLabel}
                    </th>
                    <th className="py-2.5 px-4">{sCopy.companyField}</th>
                    <th className="py-2.5 px-4">{sCopy.batchField}</th>
                    <th className="py-2.5 px-4 text-right">{sCopy.checkedOn}</th>
                    <th className="py-2.5 px-4 text-right">
                      {sCopy.statusLabels['Certified Authentic'].split(' ')[0]}
                    </th>
                    {onUpdateInspection && (
                      <th className="py-2.5 px-4 text-right">{ex.actionsCol}</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAEEE3] text-sm">
                  {inspections.map((item) => (
                    <tr
                      key={item.id}
                      onClick={() => setSelectedId(item.id)}
                      className={`cursor-pointer transition-colors ${
                        selectedRecord.id === item.id ? 'bg-[#E7EDE0]/60' : 'hover:bg-[#FFFDF0]'
                      }`}
                    >
                      <td className="py-3 px-5 font-medium text-[#14291B]">
                        {item.crop} · {item.variety}
                      </td>
                      <td className="py-3 px-4 text-xs text-[#4A6151]">{item.companyName}</td>
                      <td className="py-3 px-4 tabular-nums text-xs text-[#385040]">
                        {item.batchNumber}
                      </td>
                      <td className="py-3 px-4 text-right tabular-nums text-xs text-[#4A6151]">
                        {item.inspectionDate}
                      </td>
                      <td className="py-3 px-4 text-right text-xs font-semibold text-[#19733D]">
                        {sCopy.statusLabels[item.qualityStatus] ?? item.qualityStatus}
                      </td>
                      {onUpdateInspection && (
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            aria-label={ex.editBtn}
                            onClick={(e) => {
                              e.stopPropagation();
                              openEditForm(item);
                            }}
                            className="p-1.5 rounded-lg text-[#19733D] hover:bg-[#E7EDE0] cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
