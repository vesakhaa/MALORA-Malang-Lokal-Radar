export interface DestinationRecord {
  id: string;
  slug: string;
  name: string;
  category: string;
  region: string;
  regionLabel: string;
  shortDesc: string;
  ticketPriceMin: number;
  ticketPriceMax: number;
  parkingFee: number;
  rating: string;
  galleryUrls: string[];
  openHours: string;
  travelTimeFromCenter: string;
}

export interface PlannedItemRecommendation {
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
  items: PlannedItemRecommendation[];
}

function getZoneMeta(dest: DestinationRecord): {
  zoneKey: string;
  zoneLabel: string;
  zoneOrder: number;
  tip: string;
} {
  if (dest.slug.includes("bromo")) {
    return {
      zoneKey: "bromo_tumpang",
      zoneLabel: "Zona Bromo (via Tumpang)",
      zoneOrder: 2,
      tip: "Berangkat dini hari ±01.00 WIB dari Malang/Tumpang dengan Jeep 4x4 untuk mengejar sunrise.",
    };
  }
  if (dest.slug.includes("coban-sewu")) {
    return {
      zoneKey: "malang_tenggara",
      zoneLabel: "Zona Malang Tenggara (Ampelgading)",
      zoneOrder: 3,
      tip: "Berangkat ±06.00 WIB via Dampit–Ampelgading agar punya cukup waktu turun ke dasar air terjun.",
    };
  }
  if (dest.region === "kota_malang") {
    return {
      zoneKey: "kota_malang",
      zoneLabel: "Zona Kota Malang",
      zoneOrder: 1,
      tip: "Dekat pusat kota & Stasiun Malang; efisien dikunjungi pagi hingga sore tanpa macet antar-kota.",
    };
  }
  if (dest.region === "kab_malang") {
    return {
      zoneKey: "malang_selatan",
      zoneLabel: "Zona Malang Selatan",
      zoneOrder: 3,
      tip: "Disarankan berangkat ±07.00 WIB dari kota agar punya waktu santai hingga matahari terbenam.",
    };
  }
  return {
    zoneKey: "kota_batu",
    zoneLabel: "Zona Kota Batu",
    zoneOrder: 4,
    tip: "Nikmati udara sejuk dataran tinggi Batu mulai pagi hari agar wahana belum terlalu antre.",
  };
}

/**
 * Mengelompokkan destinasi yang dipilih turis per zona geografis Malang Raya
 * agar rute harian tidak bolak-balik antar wilayah yang berjauhan.
 */
export function buildRegionalTripRecommendation(
  selectedDestinations: DestinationRecord[],
  durationDays: number,
  adultCount: number,
  childCount: number
): TripRecommendation {
  const safeDays = Math.max(1, Math.min(7, durationDays));
  const totalVisitors = Math.max(1, adultCount + childCount);

  // Kelompokkan berdasarkan zona geografis dan urutkan dari kota -> gunung/pantai -> Batu
  const byZone = new Map<
    string,
    { zoneOrder: number; zoneLabel: string; dests: DestinationRecord[] }
  >();

  for (const dest of selectedDestinations) {
    const meta = getZoneMeta(dest);
    const group = byZone.get(meta.zoneKey) ?? {
      zoneOrder: meta.zoneOrder,
      zoneLabel: meta.zoneLabel,
      dests: [],
    };
    group.dests.push(dest);
    byZone.set(meta.zoneKey, group);
  }

  const orderedZones = Array.from(byZone.values()).sort(
    (a, b) => a.zoneOrder - b.zoneOrder
  );

  const items: PlannedItemRecommendation[] = [];
  const dayCounters = new Map<number, number>();

  orderedZones.forEach((zoneGroup, zoneIndex) => {
    const assignedDay = (zoneIndex % safeDays) + 1;
    for (const dest of zoneGroup.dests) {
      const meta = getZoneMeta(dest);
      const nextSort = (dayCounters.get(assignedDay) ?? 0) + 1;
      dayCounters.set(assignedDay, nextSort);

      items.push({
        destinationId: dest.id,
        slug: dest.slug,
        name: dest.name,
        category: dest.category,
        region: dest.region,
        regionLabel: dest.regionLabel,
        imageUrl: dest.galleryUrls[0] || "/images/pantai-balekambang.jpg",
        dayNumber: assignedDay,
        sortOrder: nextSort,
        zoneLabel: meta.zoneLabel,
        notes: `${meta.zoneLabel} — ${meta.tip}`,
        ticketMin: dest.ticketPriceMin,
        parkingFee: dest.parkingFee,
      });
    }
  });

  items.sort((a, b) =>
    a.dayNumber !== b.dayNumber ? a.dayNumber - b.dayNumber : a.sortOrder - b.sortOrder
  );

  const estimatedTicketTotalIdr = items.reduce(
    (sum, item) => sum + item.ticketMin * totalVisitors,
    0
  );
  const estimatedParkingTotalIdr = items.reduce(
    (sum, item) => sum + item.parkingFee,
    0
  );
  const estimatedTotalIdr = estimatedTicketTotalIdr + estimatedParkingTotalIdr;

  const uniqueZones = Array.from(new Set(items.map((i) => i.zoneLabel)));
  const routeSummary =
    uniqueZones.length > 0
      ? `Rute ${safeDays} hari disusun efisien mencakup ${uniqueZones.join(" → ")} tanpa bolak-balik lintas wilayah.`
      : "Pilih minimal 1 destinasi untuk menyusun rekomendasi rute.";

  return {
    durationDays: safeDays,
    totalVisitors,
    estimatedTicketTotalIdr,
    estimatedParkingTotalIdr,
    estimatedTotalIdr,
    routeSummary,
    items,
  };
}
