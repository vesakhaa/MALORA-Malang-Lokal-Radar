export interface DestinationHighlight {
  title: string;
  description: string;
}

export interface Destination {
  id: string;
  slug: string;
  name: string;
  category: string;
  region: string;
  regionLabel: string;
  shortDesc: string;
  fullDesc: string;
  ticketPriceMin: number;
  ticketPriceMax: number;
  parkingFee: number;
  rating: string;
  reviewCount: number;
  openHours: string;
  bestTimeNote: string;
  travelTimeFromCenter: string;
  facilities: string[];
  highlights: DestinationHighlight[];
  galleryUrls: string[];
  isFeatured: boolean;
}

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  originCity?: string | null;
  role: string;
}

export interface JournalArticle {
  id: string;
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  contentMd: string;
  coverImageUrl: string;
  authorName: string;
  readMinutes: number;
  isEditorPick: boolean;
  publishedAt: string;
}

export interface RecommendedItem {
  destinationId: string;
  slug: string;
  name: string;
  category: string;
  region: string;
  regionLabel: string;
  imageUrl: string;
  dayNumber: number;
  sortOrder: number;
  zoneLabel: string;
  notes: string;
  ticketMin: number;
  parkingFee: number;
}

export interface TripRecommendation {
  durationDays: number;
  totalVisitors: number;
  estimatedTicketTotalIdr: number;
  estimatedParkingTotalIdr: number;
  estimatedTotalIdr: number;
  routeSummary: string;
  items: RecommendedItem[];
}

export interface SavedTripItem {
  id: string;
  dayNumber: number;
  sortOrder: number;
  notes: string | null;
  destinationId: string;
  slug: string;
  name: string;
  category: string;
  region: string;
  regionLabel: string;
  ticketPriceMin: number;
  parkingFee: number;
  galleryUrls: string[];
}

export interface SavedTrip {
  id: string;
  title: string;
  startDate: string | null;
  durationDays: number;
  adultCount: number;
  childCount: number;
  budgetTier: string;
  estimatedTotalIdr: number;
  createdAt: string;
  items: SavedTripItem[];
}

export function formatRupiah(amount: number): string {
  return `Rp ${new Intl.NumberFormat("id-ID").format(amount)}`;
}

export async function apiFetch<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(path, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(options?.headers || {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || "Terjadi kesalahan pada server.");
  }
  return data as T;
}
