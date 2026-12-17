import type { FindItItem } from '../types';

export interface SafetyCheckResult {
  hasIdNumber: boolean;
  hasAddressCue: boolean;
  warnings: string[];
}

/**
 * Detects full 13-digit South African ID numbers (with optional spaces/dashes)
 * or street-level home address cues so users never accidentally expose private data.
 */
export function checkSensitiveContent(text: string): SafetyCheckResult {
  const warnings: string[] = [];
  const normalized = text.trim();

  // Match 13 consecutive digits or 6-4-3 / 6-4-2-1 spaced digits typical of SA ID numbers
  const thirteenDigitPattern = /(?<!\d)(?:\d[\s-]?){13}(?!\d)/;
  const hasIdNumber = thirteenDigitPattern.test(normalized);

  if (hasIdNumber) {
    warnings.push(
      'Remove any full 13-digit ID or card numbers before posting. Use initials or partial clues only.'
    );
  }

  // Match specific street / house / stand numbers (e.g. "124 Kruger Street", "Stand 452")
  const addressPattern =
    /\b(?:\d{1,5}\s+[A-Za-z]+\s+(?:street|st|road|rd|avenue|ave|drive|dr|lane|ln|close|crescent)\b|(?:stand|erf|house|plot)\s*(?:no\.?|number|#)?\s*\d+)/i;
  const hasAddressCue = addressPattern.test(normalized);

  if (hasAddressCue) {
    warnings.push(
      'Avoid exact home street or stand numbers. Use a public landmark like Thohoyandou Mall or Sibasa Taxi Rank.'
    );
  }

  return { hasIdNumber, hasAddressCue, warnings };
}

/**
 * Extra safeguard when rendering text: masks any 13-digit sequences if somehow present.
 */
export function sanitizeDisplayText(text: string): string {
  return text.replace(/(?<!\d)(?:\d[\s-]?){13}(?!\d)/g, '[ID hidden for safety]');
}

/**
 * Formats South African / international phone numbers for WhatsApp wa.me links.
 * Converts local 0xx numbers to 27xx.
 */
export function cleanWhatsAppDigits(rawPhone: string): string {
  const digitsOnly = rawPhone.replace(/[^\d]/g, '');
  if (!digitsOnly) return '';
  if (digitsOnly.startsWith('0') && digitsOnly.length === 10) {
    return `27${digitsOnly.slice(1)}`;
  }
  if (digitsOnly.startsWith('27')) {
    return digitsOnly;
  }
  return digitsOnly;
}

export function isValidWhatsAppNumber(rawPhone: string): boolean {
  const digits = cleanWhatsAppDigits(rawPhone);
  return digits.length >= 10 && digits.length <= 15;
}

export function buildWhatsAppUrl(
  item: FindItItem,
  proofMessage: string
): string {
  const digits = cleanWhatsAppDigits(item.whatsappNumber);
  const trimmedProof = proofMessage.trim();

  const text =
    item.type === 'found'
      ? `Hello, I saw your Found report on FindIt Venda for "${item.itemName}" (${item.category}) near ${item.location} on ${item.date}. To prove it is mine: ${trimmedProof}`
      : `Hello, I saw your Lost report on FindIt Venda for "${item.itemName}" (${item.category}) near ${item.location} on ${item.date}. Details: ${trimmedProof}`;

  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}
