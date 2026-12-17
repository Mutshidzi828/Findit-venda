import React, { useState } from 'react';
import {
  Camera,
  ShieldAlert,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
} from 'lucide-react';
import {
  ITEM_CATEGORIES,
  type FindItItem,
  type ItemCategory,
  type PageRoute,
  type ReportType,
  type SessionUser,
} from '../types';
import { compressImageFile } from '../utils/imageCompression';
import { checkSensitiveContent, isValidWhatsAppNumber } from '../utils/safety';
import { getApproxStorageUsagePercent, type SaveResult } from '../utils/storage';

interface ReportFormPageProps {
  initialType: ReportType;
  user: SessionUser;
  onSaveItem: (item: FindItItem) => SaveResult;
  onNavigate: (page: PageRoute) => void;
}

const VENDA_LOCATIONS = [
  'Thohoyandou Mall',
  'Sibasa Taxi Rank',
  'UNIVEN Main Gate',
  'Shayandima Shopping Complex',
  'Malamulele Crossing',
  'Elim Hospital Bus Stop',
  'Makhado Crossing',
  'Tshilidzini Hospital Area',
  'Vuwani Center',
  'Mutale Shopping Area',
];

export const ReportFormPage: React.FC<ReportFormPageProps> = ({
  initialType,
  user,
  onSaveItem,
  onNavigate,
}) => {
  const today = new Date().toISOString().split('T')[0];

  const [reportType, setReportType] = useState<ReportType>(initialType);
  const [itemName, setItemName] = useState('');
  const [category, setCategory] = useState<ItemCategory>('Phone');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState(today);
  const [description, setDescription] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>(undefined);
  const [photoSizeKb, setPhotoSizeKb] = useState<number | null>(null);
  const [compressing, setCompressing] = useState(false);
  const [error, setError] = useState('');
  const [quotaError, setQuotaError] = useState(false);

  const isFound = reportType === 'found';
  const combinedSafety = checkSensitiveContent(
    `${itemName} ${location} ${description}`
  );
  const storagePercent = getApproxStorageUsagePercent();

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError('');
    setQuotaError(false);
    setCompressing(true);

    try {
      const compressed = await compressImageFile(file);
      setPhotoDataUrl(compressed.dataUrl);
      setPhotoSizeKb(compressed.sizeKb);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not compress the selected photo.'
      );
    } finally {
      setCompressing(false);
    }
  };

  const buildItemPayload = (includePhoto: boolean): FindItItem => ({
    id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    type: reportType,
    status: 'active',
    itemName: itemName.trim(),
    category,
    photoDataUrl: includePhoto ? photoDataUrl : undefined,
    location: location.trim(),
    date,
    description: description.trim(),
    whatsappNumber: whatsappNumber.trim(),
    reporterId: user.id,
    reporterName: user.fullName,
    createdAt: new Date().toISOString(),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setQuotaError(false);

    if (itemName.trim().length < 2) {
      setError('Please enter the item name.');
      return;
    }
    if (location.trim().length < 2) {
      setError('Please enter the general area or landmark where it was lost or found.');
      return;
    }
    if (!date) {
      setError('Please select the date.');
      return;
    }
    if (description.trim().length < 8) {
      setError('Please add a brief description (at least 8 characters).');
      return;
    }
    if (!isValidWhatsAppNumber(whatsappNumber)) {
      setError('Please enter a valid 10-digit SA WhatsApp number (e.g. 072 123 4567).');
      return;
    }
    if (combinedSafety.hasIdNumber) {
      setError(
        'Safety block: Please remove any full 13-digit ID or card numbers from your post before saving.'
      );
      return;
    }

    const result = onSaveItem(buildItemPayload(true));
    if (!result.ok) {
      if (result.reason === 'quota_exceeded') {
        setQuotaError(true);
      }
      setError(result.message);
      return;
    }

    onNavigate(reportType === 'lost' ? 'lost-items' : 'found-items');
  };

  const handleSaveWithoutPhoto = () => {
    setError('');
    setQuotaError(false);
    const result = onSaveItem(buildItemPayload(false));
    if (!result.ok) {
      setError(result.message);
      return;
    }
    onNavigate(reportType === 'lost' ? 'lost-items' : 'found-items');
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#166534] hover:underline min-h-[40px]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Home</span>
        </button>

        <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#0F2E1D]">
          {isFound ? 'Report a Found Item' : 'Report a Lost Item'}
        </h1>
        <p className="mt-1 text-sm text-[#435F4E]">
          Saved reports appear immediately on the {isFound ? 'Found Items' : 'Lost Items'} list.
        </p>
      </div>

      {/* Report Type Switcher */}
      <div
        role="tablist"
        aria-label="Report type"
        className="grid grid-cols-2 gap-2 rounded-2xl border border-[#D8E7DD] bg-white p-1.5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={reportType === 'lost'}
          onClick={() => setReportType('lost')}
          className={`min-h-[48px] rounded-xl text-sm sm:text-base font-bold transition-colors ${
            reportType === 'lost'
              ? 'bg-[#166534] text-white'
              : 'text-[#2E543E] hover:bg-[#EFF6F1]'
          }`}
        >
          Report Lost
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={reportType === 'found'}
          onClick={() => setReportType('found')}
          className={`min-h-[48px] rounded-xl text-sm sm:text-base font-bold transition-colors ${
            reportType === 'found'
              ? 'bg-[#FACC15] text-[#0E2E1D]'
              : 'text-[#2E543E] hover:bg-[#EFF6F1]'
          }`}
        >
          Report Found
        </button>
      </div>

      {/* Safety Banner */}
      <div className="rounded-2xl border border-[#EAB308]/50 bg-[#FEFCE8] p-4 text-sm text-[#543F04] flex items-start gap-3">
        <ShieldAlert className="h-5 w-5 shrink-0 text-[#A16207] mt-0.5" aria-hidden="true" />
        <div className="space-y-1 leading-relaxed">
          <p className="font-bold">Protect your privacy before posting:</p>
          <p>
            {isFound
              ? 'Cover any ID numbers and faces on documents before uploading. Do not post private identifying details—make the claimant describe them to prove ownership.'
              : 'Never include full ID numbers or your exact home street address. Cover ID numbers and faces on any document photos before uploading.'}
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-[#D8E7DD] bg-white p-5 sm:p-7 space-y-5 shadow-sm"
      >
        {/* Item Name */}
        <div>
          <label
            htmlFor="report-item-name"
            className="block text-sm font-semibold text-[#0F2E1D] mb-1.5"
          >
            Item Name
          </label>
          <input
            id="report-item-name"
            type="text"
            required
            value={itemName}
            onChange={(e) => setItemName(e.target.value)}
            placeholder="e.g. Samsung Galaxy Phone, Student Card, Bunch of Keys"
            className="w-full min-h-[48px] rounded-xl border border-[#C6DDD0] bg-white px-3.5 text-base text-[#102A1C] placeholder:text-[#6E8A79] focus:border-[#166534] focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
          />
        </div>

        {/* Category & Date */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="report-category"
              className="block text-sm font-semibold text-[#0F2E1D] mb-1.5"
            >
              Category
            </label>
            <select
              id="report-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as ItemCategory)}
              className="w-full min-h-[48px] rounded-xl border border-[#C6DDD0] bg-white px-3.5 text-base text-[#102A1C] focus:border-[#166534] focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
            >
              {ITEM_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="report-date"
              className="block text-sm font-semibold text-[#0F2E1D] mb-1.5"
            >
              {isFound ? 'Date Found' : 'Date Lost'}
            </label>
            <input
              id="report-date"
              type="date"
              required
              max={today}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full min-h-[48px] rounded-xl border border-[#C6DDD0] bg-white px-3.5 text-base text-[#102A1C] focus:border-[#166534] focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
            />
          </div>
        </div>

        {/* Location */}
        <div>
          <label
            htmlFor="report-location"
            className="block text-sm font-semibold text-[#0F2E1D] mb-1.5"
          >
            Location (General Area or Landmark Only)
          </label>
          <input
            id="report-location"
            type="text"
            list="venda-landmarks"
            required
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g. Thohoyandou Mall, UNIVEN Gate, Sibasa Taxi Rank"
            className="w-full min-h-[48px] rounded-xl border border-[#C6DDD0] bg-white px-3.5 text-base text-[#102A1C] placeholder:text-[#6E8A79] focus:border-[#166534] focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
          />
          <datalist id="venda-landmarks">
            {VENDA_LOCATIONS.map((place) => (
              <option key={place} value={place} />
            ))}
          </datalist>
          <p className="mt-1 text-xs text-[#4B6B58]">
            Never enter your home street or stand number.
          </p>
        </div>

        {/* Photo Upload with Automatic Shrinking */}
        <div>
          <label
            htmlFor="report-photo"
            className="block text-sm font-semibold text-[#0F2E1D] mb-1.5"
          >
            Photo (Optional — automatically shrunk for storage)
          </label>

          <div className="mb-2.5 rounded-xl bg-[#F3FAF5] border border-[#CFE5D6] px-3.5 py-2.5 text-xs text-[#1E4730]">
            Reminder: Cover all ID numbers, card digits, and faces on IDs or school cards before uploading.
          </div>

          {!photoDataUrl ? (
            <label
              htmlFor="report-photo"
              className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#B7D4C2] bg-[#F8FCF9] hover:bg-[#EFF7F2] px-4 py-6 text-center cursor-pointer transition-colors min-h-[120px]"
            >
              <Camera className="h-7 w-7 text-[#166534] mb-2" aria-hidden="true" />
              <span className="text-sm font-semibold text-[#166534]">
                {compressing ? 'Shrinking photo...' : 'Tap to choose a photo'}
              </span>
              <span className="mt-1 text-xs text-[#547260]">
                JPG, PNG, or WebP · Automatically resized before saving
              </span>
              <input
                id="report-photo"
                type="file"
                accept="image/*"
                onChange={handlePhotoSelect}
                className="sr-only"
              />
            </label>
          ) : (
            <div className="rounded-2xl border border-[#D8E7DD] bg-[#F8FCF9] p-3">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <img
                  src={photoDataUrl}
                  alt="Compressed upload preview"
                  className="h-28 w-36 rounded-xl object-cover border border-[#D8E7DD]"
                />
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-1.5 text-sm font-semibold text-[#166534]">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    <span>
                      Photo ready{photoSizeKb ? ` (${photoSizeKb} KB compressed)` : ''}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setPhotoDataUrl(undefined);
                      setPhotoSizeKb(null);
                    }}
                    className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Remove photo</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {storagePercent >= 75 ? (
            <p className="mt-2 text-xs font-medium text-[#A16207]">
              Browser storage is {storagePercent}% full. Keep photos small or remove old posts if needed.
            </p>
          ) : null}
        </div>

        {/* Description */}
        <div>
          <label
            htmlFor="report-description"
            className="block text-sm font-semibold text-[#0F2E1D] mb-1.5"
          >
            Description
          </label>
          <textarea
            id="report-description"
            rows={4}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={
              isFound
                ? 'Share general details like where you picked it up, without listing private ID numbers or hidden identifying marks.'
                : 'Describe colour, brand, or helpful clues without posting full ID numbers or your home address.'
            }
            className="w-full rounded-xl border border-[#C6DDD0] bg-white px-3.5 py-3 text-base text-[#102A1C] placeholder:text-[#6E8A79] focus:border-[#166534] focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
          />
        </div>

        {/* Real-time Privacy Warnings */}
        {combinedSafety.warnings.length > 0 ? (
          <div
            role="alert"
            className="rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-xs sm:text-sm text-amber-900 space-y-1"
          >
            <div className="flex items-center gap-2 font-bold">
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Privacy Check</span>
            </div>
            {combinedSafety.warnings.map((w, idx) => (
              <p key={idx}>{w}</p>
            ))}
          </div>
        ) : null}

        {/* WhatsApp Number */}
        <div>
          <label
            htmlFor="report-whatsapp"
            className="block text-sm font-semibold text-[#0F2E1D] mb-1.5"
          >
            WhatsApp Number
          </label>
          <input
            id="report-whatsapp"
            type="tel"
            required
            value={whatsappNumber}
            onChange={(e) => setWhatsappNumber(e.target.value)}
            placeholder="e.g. 072 123 4567"
            className="w-full min-h-[48px] rounded-xl border border-[#C6DDD0] bg-white px-3.5 text-base text-[#102A1C] placeholder:text-[#6E8A79] focus:border-[#166534] focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
          />
          <p className="mt-1 text-xs text-[#4B6B58]">
            Hidden from public text—only used when someone taps the WhatsApp button.
          </p>
        </div>

        {error ? (
          <div
            role="alert"
            className="rounded-2xl border border-red-300 bg-red-50 p-4 text-sm text-red-800 space-y-3"
          >
            <p className="font-medium">{error}</p>
            {quotaError && photoDataUrl ? (
              <button
                type="button"
                onClick={handleSaveWithoutPhoto}
                className="min-h-[44px] rounded-xl bg-red-700 hover:bg-red-800 text-white font-semibold px-4 py-2 text-sm"
              >
                Save Report Without Photo
              </button>
            ) : null}
          </div>
        ) : null}

        <button
          type="submit"
          disabled={compressing}
          className="w-full min-h-[54px] rounded-2xl bg-[#166534] hover:bg-[#14532D] disabled:opacity-60 text-white font-bold text-base sm:text-lg px-6 py-3.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]"
        >
          {isFound ? 'Post Found Item' : 'Post Lost Item'}
        </button>
      </form>
    </div>
  );
};
