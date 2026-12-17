import React from 'react';
import { BookmarkCheck, ExternalLink, FileText, X } from 'lucide-react';
import { FarmerProfile, GovScheme, LanguageCode } from '../types/krishi';
import { MODULE_TRANSLATIONS } from '../data/moduleTranslations';

export type ModalType = { type: 'scheme'; scheme: GovScheme } | null;

interface InfoModalProps {
  modal: ModalType;
  farmerProfile: FarmerProfile | null;
  language?: LanguageCode;
  isSaved: boolean;
  onSaveScheme: (scheme: GovScheme) => Promise<void>;
  onClose: () => void;
}

export const InfoModal: React.FC<InfoModalProps> = ({
  modal,
  farmerProfile,
  language = 'en',
  isSaved,
  onSaveScheme,
  onClose,
}) => {
  if (!modal) return null;

  const { scheme } = modal;
  const copy = MODULE_TRANSLATIONS[language].infoModal;
  const schemeCats = MODULE_TRANSLATIONS[language].schemes.categories;
  const farmerFallback = MODULE_TRANSLATIONS[language].profile.farmerFallback;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#14291B]/30 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white border border-[#DDE3D5] rounded-2xl max-w-lg w-full p-6 shadow-xl relative max-h-[90vh] overflow-y-auto space-y-5">
        <button
          type="button"
          onClick={onClose}
          aria-label={copy.closeBtn}
          className="absolute top-4 right-4 p-2 rounded-lg text-[#4A6151] hover:bg-[#FFFDF0] hover:text-[#14291B] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div>
          <p className="text-xs font-semibold text-[#19733D]">
            {scheme.ministry} · {schemeCats[scheme.category] ?? scheme.category}
          </p>
          <h2 className="font-serif-heading font-bold text-xl text-[#14291B] mt-1">
            {scheme.name}
          </h2>
          <p className="text-sm text-[#4A6151] mt-2 leading-relaxed">{scheme.description}</p>
        </div>

        <div className="bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl p-4 space-y-2 text-sm">
          <div className="flex justify-between gap-4">
            <span className="text-[#4A6151]">{copy.ministryLabel}</span>
            <span className="font-medium text-[#14291B] text-right">
              {farmerProfile?.fullName || farmerFallback}
            </span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-[#4A6151]">{copy.benefitsLabel}</span>
            <span className="font-medium text-[#14291B] text-right max-w-xs">{scheme.benefits}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-[#4A6151]">{copy.eligibilityLabel}</span>
            <span className="text-right text-[#14291B] max-w-xs">{scheme.eligibility}</span>
          </div>
        </div>

        <div>
          <h3 className="text-xs font-semibold text-[#14291B] mb-2">{copy.docsLabel}</h3>
          <ul className="space-y-2">
            {scheme.documentsRequired.map((docItem) => (
              <li key={docItem} className="flex items-center gap-2 text-sm text-[#14291B]">
                <FileText className="w-4 h-4 text-[#19733D] shrink-0" />
                <span>{docItem}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => void onSaveScheme(scheme)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-[#19733D] bg-[#E7EDE0] hover:bg-[#D8E2CE] rounded-xl cursor-pointer"
          >
            <BookmarkCheck className="w-4 h-4" />
            <span>{isSaved ? copy.savedBtn : copy.saveBtn}</span>
          </button>

          <a
            href={scheme.officialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold text-white bg-[#19733D] hover:bg-[#145A30] rounded-xl"
          >
            <span>{copy.openPortalBtn}</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>
    </div>
  );
};
