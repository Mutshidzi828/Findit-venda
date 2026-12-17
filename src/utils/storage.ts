import type { FindItItem, SessionUser, UserAccount } from '../types';

const KEYS = {
  USERS: 'findit_venda_users_v1',
  SESSION: 'findit_venda_session_v1',
  ITEMS: 'findit_venda_items_v1',
} as const;

export type SaveResult =
  | { ok: true }
  | { ok: false; reason: 'quota_exceeded' | 'error'; message: string };

const DEFAULT_SEED_USERS: UserAccount[] = [
  {
    id: 'demo-user-1',
    fullName: 'Mulalo Netshidzivhani',
    email: 'demo@finditvenda.co.za',
    password: 'demo',
    createdAt: '2026-12-01T08:00:00.000Z',
  },
];

const DEFAULT_SEED_ITEMS: FindItItem[] = [
  {
    id: 'seed-lost-1',
    type: 'lost',
    status: 'active',
    itemName: 'Smartphone in Dark Green Case',
    category: 'Phone',
    photoDataUrl: '/src/assets/images/lost_phone_case_1797273297587.jpg',
    location: 'Thohoyandou Mall Taxi Rank',
    date: '2026-12-13',
    description:
      'Dropped near the main taxi loading bay around 14:30. Dark green silicone cover; lock screen wallpaper is kept private to verify.',
    whatsappNumber: '0724567890',
    reporterId: 'demo-user-1',
    reporterName: 'Mulalo Netshidzivhani',
    createdAt: '2026-12-13T15:10:00.000Z',
  },
  {
    id: 'seed-lost-2',
    type: 'lost',
    status: 'active',
    itemName: 'UNIVEN Student Access Card',
    category: 'School Card',
    location: 'UNIVEN Main Gate & Bus Stop',
    date: '2026-12-12',
    description:
      'Lost between the library walkway and main gate. Surname starts with R. Please reach out if picked up.',
    whatsappNumber: '0835551234',
    reporterId: 'community-1',
    reporterName: 'Rofhiwa M.',
    createdAt: '2026-12-12T17:20:00.000Z',
  },
  {
    id: 'seed-lost-3',
    type: 'lost',
    status: 'active',
    itemName: 'Brown Leather Wallet',
    category: 'Wallet',
    location: 'Sibasa Spar Parking Area',
    date: '2026-12-11',
    description:
      'Small bifold wallet lost near the fruit stalls. Contains student card and bank cards (already stopped).',
    whatsappNumber: '0763219876',
    reporterId: 'community-2',
    reporterName: 'Vhuhwavho T.',
    createdAt: '2026-12-11T12:00:00.000Z',
  },
  {
    id: 'seed-found-1',
    type: 'found',
    status: 'active',
    itemName: 'House Keys on Yellow Woven Strap',
    category: 'Keys',
    photoDataUrl: '/src/assets/images/found_keys_lanyard_1797273297332.jpg',
    location: 'Shayandima Shopping Complex',
    date: '2026-12-13',
    description:
      'Picked up outside the pharmacy bench. Owner must tell me how many keys are on the ring and describe the small clip.',
    whatsappNumber: '0719876543',
    reporterId: 'community-3',
    reporterName: 'Tendani N.',
    createdAt: '2026-12-13T11:30:00.000Z',
  },
  {
    id: 'seed-found-2',
    type: 'found',
    status: 'active',
    itemName: 'Green & Tan Canvas Backpack',
    category: 'Bag',
    photoDataUrl: '/src/assets/images/found_backpack_bag_1797273297910.jpg',
    location: 'UNIVEN Campus Bench',
    date: '2026-12-12',
    description:
      'Left on a walkway bench late afternoon. Claimants must name the textbooks or items inside to prove ownership.',
    whatsappNumber: '0826543210',
    reporterId: 'demo-user-1',
    reporterName: 'Mulalo Netshidzivhani',
    createdAt: '2026-12-12T18:05:00.000Z',
  },
  {
    id: 'seed-found-3',
    type: 'found',
    status: 'active',
    itemName: 'Smart ID Card (Protected)',
    category: 'ID',
    location: 'Malamulele Crossing Center',
    date: '2026-12-10',
    description:
      'Found near the ATM lobby. Kept safe with center security. Owner must verify full first name, surname, and birth month.',
    whatsappNumber: '0794448822',
    reporterId: 'community-4',
    reporterName: 'Phumudzo K.',
    createdAt: '2026-12-10T09:45:00.000Z',
  },
  {
    id: 'seed-returned-1',
    type: 'lost',
    status: 'returned',
    itemName: 'Friendly Brown Dog with Red Collar',
    category: 'Dog',
    photoDataUrl: '/src/assets/images/returned_brown_dog_1797273298646.jpg',
    location: 'Elim Hospital Road Area',
    date: '2026-12-07',
    description:
      'Ran off during afternoon thunder. Responds to "Tau" and wears a red nylon collar.',
    whatsappNumber: '0741122334',
    reporterId: 'community-5',
    reporterName: 'Ndivhuwo S.',
    createdAt: '2026-12-07T16:00:00.000Z',
    returnedAt: '2026-12-08',
    returnNote:
      'A kind neighbour near Elim spotted Tau and messaged on WhatsApp the next morning. Safely back home!',
  },
  {
    id: 'seed-returned-2',
    type: 'found',
    status: 'returned',
    itemName: 'Matric Exam Permit & School Card',
    category: 'School Card',
    location: 'Thohoyandou Post Office',
    date: '2026-12-04',
    description:
      'Found in a clear plastic sleeve outside the entrance. Owner verified school name and student details.',
    whatsappNumber: '0739988776',
    reporterId: 'demo-user-1',
    reporterName: 'Mulalo Netshidzivhani',
    createdAt: '2026-12-04T10:15:00.000Z',
    returnedAt: '2026-12-05',
    returnNote: 'Collected by the student in person at Thohoyandou Mall.',
  },
];

function isQuotaError(err: unknown): boolean {
  if (!(err instanceof DOMException)) return false;
  return (
    err.name === 'QuotaExceededError' ||
    err.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
    err.code === 22 ||
    err.code === 1014
  );
}

function safeSetItem(key: string, value: string): SaveResult {
  try {
    localStorage.setItem(key, value);
    return { ok: true };
  } catch (err) {
    if (isQuotaError(err)) {
      return {
        ok: false,
        reason: 'quota_exceeded',
        message:
          'Browser storage is full. Please remove old items or upload without a photo.',
      };
    }
    return {
      ok: false,
      reason: 'error',
      message: 'Unable to save to browser storage right now.',
    };
  }
}

export function loadUsers(): UserAccount[] {
  try {
    const raw = localStorage.getItem(KEYS.USERS);
    if (!raw) {
      safeSetItem(KEYS.USERS, JSON.stringify(DEFAULT_SEED_USERS));
      return DEFAULT_SEED_USERS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : DEFAULT_SEED_USERS;
  } catch {
    return DEFAULT_SEED_USERS;
  }
}

export function saveUsers(users: UserAccount[]): SaveResult {
  return safeSetItem(KEYS.USERS, JSON.stringify(users));
}

export function loadSession(): SessionUser | null {
  try {
    const raw = localStorage.getItem(KEYS.SESSION);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.id === 'string' && typeof parsed.fullName === 'string') {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveSession(user: SessionUser | null): SaveResult {
  if (!user) {
    try {
      localStorage.removeItem(KEYS.SESSION);
      return { ok: true };
    } catch {
      return { ok: false, reason: 'error', message: 'Failed to clear session.' };
    }
  }
  return safeSetItem(KEYS.SESSION, JSON.stringify(user));
}

export function loadItems(): FindItItem[] {
  try {
    const raw = localStorage.getItem(KEYS.ITEMS);
    if (!raw) {
      safeSetItem(KEYS.ITEMS, JSON.stringify(DEFAULT_SEED_ITEMS));
      return DEFAULT_SEED_ITEMS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : DEFAULT_SEED_ITEMS;
  } catch {
    return DEFAULT_SEED_ITEMS;
  }
}

export function saveItems(items: FindItItem[]): SaveResult {
  return safeSetItem(KEYS.ITEMS, JSON.stringify(items));
}

export function getApproxStorageUsagePercent(): number {
  try {
    let totalBytes = 0;
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k) {
        const v = localStorage.getItem(k) || '';
        totalBytes += (k.length + v.length) * 2;
      }
    }
    // Typical browser localStorage cap is ~5MB (5 * 1024 * 1024 bytes)
    const pct = Math.round((totalBytes / (5 * 1024 * 1024)) * 100);
    return Math.min(100, Math.max(0, pct));
  } catch {
    return 0;
  }
}
