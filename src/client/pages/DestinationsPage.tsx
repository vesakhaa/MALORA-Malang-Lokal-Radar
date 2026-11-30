import { Search } from "lucide-react";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { DestinationCard } from "../components/DestinationCard";
import { Footer } from "../components/Footer";
import { Navbar } from "../components/Navbar";
import { useTripModal } from "../context/TripModalContext";
import { apiFetch, type Destination } from "../lib/api";

const CATEGORIES = [
  "Semua",
  "Pantai Selatan",
  "Waterpark & Keluarga",
  "Taman Edukasi",
  "Alam & Gunung",
  "Kota & Budaya",
];

const REGIONS = [
  {
    key: "kota_malang",
    kicker: "WILAYAH 01",
    title: "Kota Malang",
    desc: "Pusat wisata kota, kuliner legendaris, Kampung Warna-Warni Jodipan, dan Hawai Waterpark.",
  },
  {
    key: "kab_malang",
    kicker: "WILAYAH 02",
    title: "Kabupaten Malang",
    desc: "Deretan pantai selatan eksotis seperti Pantai Balekambang, Tiga Warna, dan gerbang Bromo Tumpang.",
  },
  {
    key: "kota_batu",
    kicker: "WILAYAH 03",
    title: "Kota Batu",
    desc: "Dataran tinggi sejuk dengan kompleks Jatim Park 1, 2 & 3, Air Terjun Coban Rondo, dan agrowisata.",
  },
];

export function DestinationsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { openTripModal } = useTripModal();

  const initialQ = searchParams.get("q") || "";
  const initialCategory = searchParams.get("category") || "Semua";
  const initialRegion = searchParams.get("region") || "";

  const [query, setQuery] = useState(initialQ);
  const [category, setCategory] = useState(initialCategory);
  const [region, setRegion] = useState(initialRegion);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setCategory(searchParams.get("category") || "Semua");
    setRegion(searchParams.get("region") || "");
    setQuery(searchParams.get("q") || "");
  }, [searchParams]);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (category && category !== "Semua") params.set("category", category);
    if (region) params.set("region", region);

    apiFetch<{ destinations: Destination[] }>(
      `/api/destinations?${params.toString()}`
    )
      .then((res) => setDestinations(res.destinations))
      .catch(() => setDestinations([]))
      .finally(() => setLoading(false));
  }, [query, category, region]);

  const selectCategory = (cat: string) => {
    setCategory(cat);
    const next = new URLSearchParams(searchParams);
    if (cat === "Semua") next.delete("category");
    else next.set("category", cat);
    setSearchParams(next);
  };

  const toggleRegion = (regKey: string) => {
    const nextReg = region === regKey ? "" : regKey;
    setRegion(nextReg);
    const next = new URLSearchParams(searchParams);
    if (!nextReg) next.delete("region");
    else next.set("region", nextReg);
    setSearchParams(next);
  };

  return (
    <div className="min-h-screen bg-white text-[#111315]">
      <Navbar variant="light" />

      <main className="mx-auto max-w-[1440px] px-6 py-10 md:px-[72px]">
        {/* Header */}
        <div className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-[#F6F7F9] px-3 py-1">
          <span className="h-1.5 w-1.5 rounded-full bg-[#0F766E]" />
          <span className="text-[11px] font-semibold tracking-[0.08em] text-[#111315]">
            KATALOG DESTINASI
          </span>
        </div>

        <h1 className="mt-4 text-[34px] font-semibold leading-[1.18] tracking-[-0.02em] text-[#111315] md:text-[44px]">
          Jelajahi Destinasi Malang Raya
        </h1>
        <p className="mt-2 max-w-[680px] text-[15px] text-[#525866]">
          Pilihan pantai selatan, waterpark keluarga, taman edukasi Batu, hingga
          petualangan gunung terkurasi untuk liburan tanpa bingung rute.
        </p>

        {/* Filter Chips & Search */}
        <div className="mt-8 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex flex-wrap gap-2.5">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => selectCategory(cat)}
                  className={`h-[38px] cursor-pointer rounded-full border px-4 text-[13px] transition ${
                    active
                      ? "border-[#111315] bg-[#111315] font-semibold text-white"
                      : "border-[#E5E7EB] bg-[#F6F7F9] font-medium text-[#525866] hover:bg-[#ECEFF3]"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-[290px]">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#868C98]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari destinasi Malang..."
              className="h-10 w-full rounded-full border border-[#E5E7EB] bg-[#F6F7F9] pl-10 pr-4 text-[13px] text-[#111315] placeholder:text-[#868C98] focus:border-[#111315] focus:outline-none"
            />
          </div>
        </div>

        {region && (
          <div className="mt-4 flex items-center gap-2 text-[13px] text-[#525866]">
            <span>Menampilkan wilayah:</span>
            <span className="rounded-full bg-[#111315] px-3 py-0.5 text-[12px] font-semibold text-white">
              {REGIONS.find((r) => r.key === region)?.title || region}
            </span>
            <button
              type="button"
              onClick={() => toggleRegion(region)}
              className="cursor-pointer text-[12px] font-semibold text-[#0F766E] hover:underline"
            >
              Reset wilayah
            </button>
          </div>
        )}

        {/* Grid */}
        {loading ? (
          <div className="mt-8 grid grid-cols-1 gap-[30px] md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-[410px] animate-pulse rounded-[18px] border border-[#E5E7EB] bg-[#F6F7F9]"
              />
            ))}
          </div>
        ) : destinations.length === 0 ? (
          <div className="mt-8 rounded-[18px] border border-[#E5E7EB] bg-[#F6F7F9] p-10 text-center">
            <p className="text-[16px] font-semibold text-[#111315]">
              Tidak ada destinasi yang cocok dengan filter tersebut.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setCategory("Semua");
                setRegion("");
                setSearchParams({});
              }}
              className="mt-4 cursor-pointer rounded-full bg-[#111315] px-5 py-2 text-[13px] font-semibold text-white"
            >
              Tampilkan Semua Destinasi
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-[30px] md:grid-cols-2 lg:grid-cols-3">
            {destinations.map((dest) => (
              <DestinationCard key={dest.id} destination={dest} />
            ))}
          </div>
        )}

        {/* Regional Quick-Guide */}
        <section className="mt-16">
          <h2 className="text-[26px] font-semibold tracking-[-0.01em] text-[#111315] md:text-[28px]">
            Panduan Cepat 3 Wilayah Malang Raya
          </h2>
          <p className="mt-1 text-[14px] text-[#525866]">
            Klik salah satu wilayah untuk menyaring destinasi yang berdekatan.
          </p>
          <div className="mt-6 grid grid-cols-1 gap-[30px] md:grid-cols-3">
            {REGIONS.map((reg) => {
              const active = region === reg.key;
              return (
                <button
                  key={reg.key}
                  type="button"
                  onClick={() => toggleRegion(reg.key)}
                  className={`cursor-pointer rounded-[18px] border p-6 text-left transition ${
                    active
                      ? "border-[#111315] bg-[#111315] text-white shadow-lg"
                      : "border-[#E5E7EB] bg-[#F6F7F9] text-[#111315] hover:border-[#111315]/40"
                  }`}
                >
                  <p
                    className={`text-[11px] font-semibold tracking-[0.08em] ${
                      active ? "text-[#34D399]" : "text-[#0F766E]"
                    }`}
                  >
                    {reg.kicker}
                  </p>
                  <h3 className="mt-2 text-[20px] font-semibold">{reg.title}</h3>
                  <p
                    className={`mt-2 text-[13px] leading-[20px] ${
                      active ? "text-white/80" : "text-[#525866]"
                    }`}
                  >
                    {reg.desc}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* CTA Banner */}
        <section className="mt-14">
          <div className="relative flex min-h-[300px] flex-col justify-end overflow-hidden rounded-[24px] p-8 md:flex-row md:items-end md:justify-between md:p-12">
            <img
              src="/images/pantai-tiga-warna.jpg"
              alt="Pantai Tiga Warna"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(4,30,36,0.2) 0%, rgba(4,30,36,0.78) 100%)",
              }}
            />
            <h2 className="relative z-10 max-w-[580px] text-[28px] font-semibold leading-[1.2] text-white md:text-[38px]">
              Butuh itinerary khusus keluarga atau rombongan di Malang Raya?
            </h2>
            <button
              type="button"
              onClick={() => openTripModal()}
              className="relative z-10 mt-6 inline-flex h-12 shrink-0 cursor-pointer items-center rounded-full bg-white px-6 text-[14px] font-semibold text-[#111315] hover:bg-white/90 md:mt-0"
            >
              Mulai Rencanakan &nbsp;→
            </button>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
