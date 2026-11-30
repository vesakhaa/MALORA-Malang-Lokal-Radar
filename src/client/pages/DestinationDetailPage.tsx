import { ArrowLeft, Bookmark, CheckCircle2, Clock, MapPin } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { DestinationCard } from "../components/DestinationCard";
import { Footer } from "../components/Footer";
import { Navbar } from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import { useTripModal } from "../context/TripModalContext";
import { apiFetch, formatRupiah, type Destination } from "../lib/api";

export function DestinationDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { bookmarkedIds, toggleBookmark } = useAuth();
  const { openTripModal } = useTripModal();

  const [destination, setDestination] = useState<Destination | null>(null);
  const [related, setRelated] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);

  // Live Trip Cost Estimator state
  const [visitDate, setVisitDate] = useState("2026-12-12");
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(1);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    window.scrollTo({ top: 0, behavior: "smooth" });

    apiFetch<{ destination: Destination; related: Destination[] }>(
      `/api/destinations/${slug}`
    )
      .then((res) => {
        setDestination(res.destination);
        setRelated(res.related);
      })
      .catch(() => setDestination(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-white">
        <Navbar variant="light" />
        <div className="mx-auto max-w-[1440px] px-6 py-16 md:px-[72px]">
          <div className="h-[440px] animate-pulse rounded-[20px] bg-[#F6F7F9]" />
        </div>
      </div>
    );
  }

  if (!destination) {
    return (
      <div className="min-h-screen bg-white">
        <Navbar variant="light" />
        <div className="mx-auto max-w-[1440px] px-6 py-20 text-center md:px-[72px]">
          <h1 className="text-[28px] font-semibold">Destinasi tidak ditemukan</h1>
          <Link
            to="/destinations"
            className="mt-5 inline-flex h-11 items-center rounded-full bg-[#111315] px-6 text-[14px] font-semibold text-white"
          >
            ← Kembali ke Katalog Destinasi
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const totalVisitors = Math.max(1, adults + children);
  const ticketSubtotal = destination.ticketPriceMin * totalVisitors;
  const totalEstimate = ticketSubtotal + destination.parkingFee;
  const isSaved = bookmarkedIds.has(destination.id);

  const handleBookmark = async () => {
    const res = await toggleBookmark(destination.id);
    if (res.requiresAuth) {
      navigate(`/login?redirectTo=/destinations/${destination.slug}`);
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#111315]">
      <Navbar variant="light" />

      <main className="mx-auto max-w-[1440px] px-6 py-8 md:px-[72px]">
        {/* Top Breadcrumb + Category */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/destinations"
            className="inline-flex h-9 items-center gap-2 rounded-full border border-[#E5E7EB] bg-[#F6F7F9] px-4 text-[13px] font-medium text-[#111315] hover:bg-[#ECEFF3]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Kembali ke Destinasi</span>
          </Link>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleBookmark}
              className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-4 text-[12px] font-semibold transition ${
                isSaved
                  ? "border-[#111315] bg-[#111315] text-white"
                  : "border-[#E5E7EB] bg-[#F6F7F9] text-[#111315] hover:bg-[#ECEFF3]"
              }`}
            >
              <Bookmark className={`h-3.5 w-3.5 ${isSaved ? "fill-current" : ""}`} />
              <span>{isSaved ? "Tersimpan" : "Simpan Favorit"}</span>
            </button>
            <span className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-[#F6F7F9] px-3.5 text-[12px] font-semibold text-[#111315]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#0F766E]" />
              {destination.category}
            </span>
          </div>
        </div>

        {/* Title & Meta */}
        <h1 className="mt-5 text-[34px] font-semibold tracking-[-0.02em] text-[#111315] md:text-[42px]">
          {destination.name}
        </h1>
        <p className="mt-1.5 text-[14px] text-[#525866]">
          {destination.regionLabel} &nbsp;•&nbsp; ★ {destination.rating} (
          {destination.reviewCount.toLocaleString("id-ID")} ulasan) &nbsp;•&nbsp;{" "}
          {destination.openHours}
        </p>

        {/* Bento Media Gallery */}
        <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="h-[320px] overflow-hidden rounded-[20px] sm:h-[436px] lg:col-span-8">
            <img
              src={destination.galleryUrls[0] || "/images/pantai-balekambang.jpg"}
              alt={destination.name}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="grid grid-cols-2 gap-5 lg:col-span-4 lg:grid-cols-1">
            <div className="h-[160px] overflow-hidden rounded-[18px] lg:h-[208px]">
              <img
                src={destination.galleryUrls[1] || "/images/pantai-tiga-warna.jpg"}
                alt={`${destination.name} galeri 2`}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="relative h-[160px] overflow-hidden rounded-[18px] lg:h-[208px]">
              <img
                src={destination.galleryUrls[2] || "/images/coastal-lifestyle.jpg"}
                alt={`${destination.name} galeri 3`}
                className="h-full w-full object-cover"
              />
              <span className="absolute bottom-3 right-3 rounded-full bg-white/95 px-3.5 py-1 text-[12px] font-semibold text-[#111315] shadow">
                Galeri Terkurasi
              </span>
            </div>
          </div>
        </div>

        {/* 2-Column Content + Sticky Trip Cost Estimator */}
        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left Details */}
          <div className="lg:col-span-8">
            <h2 className="text-[24px] font-semibold text-[#111315]">
              Tentang Destinasi
            </h2>
            <p className="mt-3 text-[15px] leading-[25px] text-[#525866]">
              {destination.fullDesc}
            </p>

            <h3 className="mt-9 text-[20px] font-semibold text-[#111315]">
              Sorotan Pengalaman
            </h3>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {destination.highlights.map((hl) => (
                <div
                  key={hl.title}
                  className="rounded-[14px] border border-[#E5E7EB] bg-[#F6F7F9] p-5"
                >
                  <h4 className="text-[15px] font-semibold text-[#111315]">
                    {hl.title}
                  </h4>
                  <p className="mt-1.5 text-[13px] leading-[19px] text-[#525866]">
                    {hl.description}
                  </p>
                </div>
              ))}
            </div>

            <h3 className="mt-9 text-[20px] font-semibold text-[#111315]">
              Info Praktis &amp; Akses
            </h3>
            <div className="mt-3 space-y-2.5 text-[14px] text-[#525866]">
              <p className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" />
                <span>
                  <strong className="text-[#111315]">Waktu Tempuh:</strong>{" "}
                  {destination.travelTimeFromCenter}
                </span>
              </p>
              <p className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" />
                <span>
                  <strong className="text-[#111315]">Jam Terbaik:</strong>{" "}
                  {destination.bestTimeNote}
                </span>
              </p>
              <p className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" />
                <span>
                  <strong className="text-[#111315]">Fasilitas:</strong>{" "}
                  {destination.facilities.join(", ")}.
                </span>
              </p>
            </div>
          </div>

          {/* Right Sticky Estimator Card */}
          <div className="lg:col-span-4">
            <div className="sticky top-28 rounded-[20px] border border-[#E5E7EB] bg-white p-7 shadow-xl">
              <div className="flex items-center justify-between gap-2 border-b border-[#E5E7EB] pb-4">
                <div>
                  <span className="text-[28px] font-bold text-[#111315]">
                    {formatRupiah(destination.ticketPriceMin)}
                  </span>
                  <span className="ml-1 text-[14px] text-[#868C98]">
                    / orang
                  </span>
                </div>
                <span className="rounded-full bg-[#F6F7F9] px-3 py-1 text-[11px] font-semibold text-[#0F766E]">
                  Tiket Mulai
                </span>
              </div>

              <div className="mt-5 space-y-4">
                <div>
                  <label className="text-[12px] font-medium text-[#111315]">
                    Tanggal Kunjungan
                  </label>
                  <input
                    type="date"
                    value={visitDate}
                    onChange={(e) => setVisitDate(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-[12px] border border-[#E5E7EB] bg-[#F6F7F9] px-3.5 text-[14px] font-medium text-[#111315] outline-none focus:border-[#111315]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[12px] font-medium text-[#111315]">
                      Dewasa
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={30}
                      value={adults}
                      onChange={(e) =>
                        setAdults(Math.max(1, Number(e.target.value) || 1))
                      }
                      className="mt-1.5 h-11 w-full rounded-[12px] border border-[#E5E7EB] bg-[#F6F7F9] px-3.5 text-[14px] font-medium text-[#111315] outline-none focus:border-[#111315]"
                    />
                  </div>
                  <div>
                    <label className="text-[12px] font-medium text-[#111315]">
                      Anak-anak
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={30}
                      value={children}
                      onChange={(e) =>
                        setChildren(Math.max(0, Number(e.target.value) || 0))
                      }
                      className="mt-1.5 h-11 w-full rounded-[12px] border border-[#E5E7EB] bg-[#F6F7F9] px-3.5 text-[14px] font-medium text-[#111315] outline-none focus:border-[#111315]"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-5 space-y-2.5 text-[13px]">
                <div className="flex justify-between text-[#525866]">
                  <span>
                    Tiket Masuk ({totalVisitors}×{" "}
                    {formatRupiah(destination.ticketPriceMin)})
                  </span>
                  <span className="font-medium text-[#111315]">
                    {formatRupiah(ticketSubtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-[#525866]">
                  <span>Parkir Mobil &amp; Kebersihan</span>
                  <span className="font-medium text-[#111315]">
                    {formatRupiah(destination.parkingFee)}
                  </span>
                </div>
                <div className="flex justify-between text-[#525866]">
                  <span>Biaya Panduan Malora</span>
                  <span className="font-semibold text-[#0F766E]">Gratis</span>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[#E5E7EB] pt-4">
                <span className="text-[16px] font-semibold text-[#111315]">
                  Total Estimasi
                </span>
                <span className="text-[18px] font-bold text-[#111315]">
                  {formatRupiah(totalEstimate)}
                </span>
              </div>

              <button
                type="button"
                onClick={() =>
                  openTripModal({
                    destinationSlugs: [destination.slug],
                    adultCount: adults,
                    childCount: children,
                    startDate: visitDate,
                  })
                }
                className="mt-5 h-12 w-full cursor-pointer rounded-full bg-[#111315] text-[14px] font-semibold text-white transition hover:bg-[#272B30]"
              >
                Tambahkan ke Rencana Trip &nbsp;→
              </button>
              <p className="mt-2.5 text-center text-[11px] text-[#868C98]">
                Harga tiket batas atas hingga{" "}
                {formatRupiah(destination.ticketPriceMax)} (tergantung paket/hari
                libur).
              </p>
            </div>
          </div>
        </div>

        {/* Related Destinations */}
        <section className="mt-16 pb-10">
          <h2 className="text-[28px] font-semibold text-[#111315]">
            Destinasi Lainnya di Malang Raya
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-[30px] md:grid-cols-3">
            {related.map((item) => (
              <DestinationCard key={item.id} destination={item} />
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
