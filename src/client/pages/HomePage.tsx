import { ArrowLeft, ArrowRight, Check, Sparkles, Star } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { DestinationCard } from "../components/DestinationCard";
import { Footer } from "../components/Footer";
import { Navbar } from "../components/Navbar";
import { useTripModal } from "../context/TripModalContext";
import { apiFetch, type Destination, type JournalArticle } from "../lib/api";

const EXPERIENCES = [
  {
    code: "01 / 04 • PETUALANGAN",
    title: "Kejar Matahari Terbit Bromo",
    desc: "Berangkat dari jalur Tumpang & Batu dengan jeep 4x4 menuju lautan pasir & Penanjakan.",
    image: "/images/gunung-bromo.jpg",
    thumbLeft: "/images/coban-rondo.jpg",
    thumbRight: "/images/kampung-jodipan.jpg",
    slug: "gunung-bromo-tumpang",
  },
  {
    code: "02 / 04 • PESISIR SELATAN",
    title: "Senja di Pantai Balekambang",
    desc: "Menyeberangi jembatan 70 meter menuju Pura Amerta Jati di Pulau Ismoyo saat matahari terbenam.",
    image: "/images/pantai-balekambang.jpg",
    thumbLeft: "/images/gunung-bromo.jpg",
    thumbRight: "/images/hawai-waterpark.jpg",
    slug: "pantai-balekambang",
  },
  {
    code: "03 / 04 • ALAM PUJON",
    title: "Pagi Segar di Coban Rondo",
    desc: "Menikmati air terjun setinggi 84 meter dan taman labirin di tengah hutan pinus Pujon.",
    image: "/images/coban-rondo.jpg",
    thumbLeft: "/images/pantai-balekambang.jpg",
    thumbRight: "/images/jatim-park.jpg",
    slug: "air-terjun-coban-rondo",
  },
  {
    code: "04 / 04 • WISATA KOTA",
    title: "Warna-Warni Kampung Jodipan",
    desc: "Menyusuri Jembatan Kaca Sungai Brantas dan mural kreatif hanya 5 menit dari Stasiun Malang.",
    image: "/images/kampung-jodipan.jpg",
    thumbLeft: "/images/coban-rondo.jpg",
    thumbRight: "/images/gunung-bromo.jpg",
    slug: "kampung-warna-warni-jodipan",
  },
];

export function HomePage() {
  const navigate = useNavigate();
  const { openTripModal } = useTripModal();

  const [featuredDestinations, setFeaturedDestinations] = useState<Destination[]>([]);
  const [articles, setArticles] = useState<JournalArticle[]>([]);
  const [expIndex, setExpIndex] = useState(0);

  // Floating Search Bar state
  const [searchQuery, setSearchQuery] = useState("");
  const [visitDate, setVisitDate] = useState("12 Des – 14 Des 2026");
  const [visitors, setVisitors] = useState("2 Dewasa, 1 Anak");

  useEffect(() => {
    apiFetch<{ destinations: Destination[] }>("/api/destinations?featured=true")
      .then((res) => setFeaturedDestinations(res.destinations.slice(0, 3)))
      .catch(() => {});

    apiFetch<{ articles: JournalArticle[] }>("/api/journal")
      .then((res) => setArticles(res.articles))
      .catch(() => {});
  }, []);

  const currentExp = EXPERIENCES[expIndex];
  const editorPick =
    articles.find((a) => a.isEditorPick) || articles[0] || null;
  const secondaryStories = articles
    .filter((a) => a.slug !== editorPick?.slug)
    .slice(0, 2);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set("q", searchQuery.trim());
    if (visitDate.trim()) params.set("date", visitDate.trim());
    if (visitors.trim()) params.set("guests", visitors.trim());
    navigate(`/destinations?${params.toString()}`);
  };

  return (
    <div className="min-h-screen bg-white text-[#111315]">
      {/* SECTION 1: HERO */}
      <section className="relative min-h-[760px] w-full overflow-hidden">
        <img
          src="/images/pantai-balekambang.jpg"
          alt="Pantai Balekambang Malang Selatan"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(125deg, rgba(7,19,27,0.74) 0%, rgba(7,19,27,0.28) 50%, rgba(7,19,27,0.78) 100%)",
          }}
        />

        <Navbar variant="hero" />

        <div className="relative z-10 mx-auto max-w-[1440px] px-6 pb-16 pt-12 md:px-[72px] md:pt-16">
          <div className="grid grid-cols-1 items-end gap-10 lg:grid-cols-12">
            {/* Hero Left */}
            <div className="lg:col-span-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/15 px-3.5 py-1.5 backdrop-blur-md">
                <span className="h-1.5 w-1.5 rounded-full bg-[#34D399]" />
                <span className="text-[12px] font-medium text-white">
                  Jelajahi Pesona Malang Raya
                </span>
              </div>

              <h1 className="mt-5 text-[40px] font-semibold leading-[1.12] tracking-[-0.02em] text-white sm:text-[56px]">
                Temukan pesona Malang.
                <br />
                Jadikan tak terlupakan.
              </h1>

              <p className="mt-5 max-w-[520px] text-[15px] leading-[23px] text-white/90">
                Dari eksotisnya Pantai Balekambang hingga serunya Jatim Park &amp;
                Hawai Waterpark—rancang liburan Malang Raya yang mudah dan
                berkesan.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/destinations"
                  className="inline-flex h-[46px] items-center rounded-full bg-white px-6 text-[14px] font-semibold text-[#111315] transition hover:bg-white/90"
                >
                  Jelajahi Destinasi &nbsp;→
                </Link>
                <button
                  type="button"
                  onClick={() => openTripModal()}
                  className="inline-flex h-[46px] cursor-pointer items-center rounded-full border border-white/40 bg-white/10 px-6 text-[14px] font-medium text-white backdrop-blur transition hover:bg-white/20"
                >
                  Lihat Paket Wisata
                </button>
              </div>
            </div>

            {/* Hero Right Floating Preview Card */}
            <div className="hidden justify-end lg:col-span-4 lg:flex">
              <Link
                to="/destinations/pantai-balekambang"
                className="group w-[284px] rounded-[16px] bg-white p-3 shadow-2xl transition hover:-translate-y-1"
              >
                <div className="h-[162px] w-full overflow-hidden rounded-[12px]">
                  <img
                    src="/images/pantai-balekambang.jpg"
                    alt="Pantai Balekambang"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="mt-3 flex items-center justify-between gap-2 px-1">
                  <div>
                    <p className="text-[15px] font-semibold text-[#111315]">
                      Pantai Balekambang
                    </p>
                    <p className="text-[12px] text-[#868C98]">
                      Kab. Malang, Jawa Timur
                    </p>
                  </div>
                  <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#111315] text-[15px] font-semibold text-white">
                    →
                  </span>
                </div>
              </Link>
            </div>
          </div>

          {/* Floating Search Bar */}
          <form
            onSubmit={handleSearch}
            className="mt-14 grid grid-cols-1 items-center gap-4 rounded-[16px] bg-white p-4 shadow-2xl md:grid-cols-12 md:px-7 md:py-4"
          >
            <div className="md:col-span-4 md:border-r md:border-[#E5E7EB] md:pr-4">
              <label className="block text-[12px] font-medium text-[#868C98]">
                Destinasi
              </label>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Pantai Balekambang, Jatim Park..."
                className="mt-1 w-full bg-transparent text-[14px] font-semibold text-[#111315] placeholder:text-[#111315]/70 focus:outline-none"
              />
            </div>

            <div className="md:col-span-3 md:border-r md:border-[#E5E7EB] md:px-2">
              <label className="block text-[12px] font-medium text-[#868C98]">
                Tanggal Kunjungan
              </label>
              <input
                type="text"
                value={visitDate}
                onChange={(e) => setVisitDate(e.target.value)}
                className="mt-1 w-full bg-transparent text-[14px] font-semibold text-[#111315] focus:outline-none"
              />
            </div>

            <div className="md:col-span-3 md:px-2">
              <label className="block text-[12px] font-medium text-[#868C98]">
                Pengunjung
              </label>
              <input
                type="text"
                value={visitors}
                onChange={(e) => setVisitors(e.target.value)}
                className="mt-1 w-full bg-transparent text-[14px] font-semibold text-[#111315] focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <button
                type="submit"
                className="h-12 w-full cursor-pointer rounded-[12px] bg-[#111315] text-[14px] font-semibold text-white transition hover:bg-[#272B30]"
              >
                Cari Destinasi
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* SECTION 2: DESTINASI POPULER */}
      <section className="mx-auto max-w-[1440px] px-6 py-16 md:px-[72px]">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <h2 className="text-[32px] font-semibold leading-[1.2] tracking-[-0.02em] text-[#111315] md:text-[40px]">
            Destinasi yang membuatmu
            <br />
            jatuh cinta pada Malang.
          </h2>
          <Link
            to="/destinations"
            className="text-[14px] font-medium text-[#111315] hover:text-[#0F766E]"
          >
            Lihat Semua Destinasi &nbsp;→
          </Link>
        </div>

        <div className="mt-9 grid grid-cols-1 gap-[30px] md:grid-cols-3">
          {featuredDestinations.map((dest) => (
            <DestinationCard key={dest.id} destination={dest} />
          ))}
        </div>
      </section>

      {/* SECTION 3: EXPERIENCE SHOWCASE */}
      <section className="mx-auto max-w-[1440px] px-6 py-12 md:px-[72px]">
        <div className="flex flex-wrap items-center justify-center gap-3 text-center text-[28px] font-semibold tracking-[-0.02em] text-[#111315] md:text-[40px]">
          <span>Setiap perjalanan</span>
          <img
            src="/images/gunung-bromo.jpg"
            alt="Bromo Sunrise"
            className="inline-block h-[42px] w-[84px] rounded-full object-cover shadow-sm"
          />
          <span>punya keajaibannya sendiri.</span>
        </div>

        <div className="relative mt-9 overflow-hidden rounded-[24px]">
          <img
            src="/images/highland-trail.jpg"
            alt="Eksplorasi Alam Malang Raya"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-[#0A1216]/60" />

          <div className="relative z-10 flex min-h-[490px] flex-col items-center justify-center px-6 py-11">
            <div className="flex w-full items-center justify-between gap-4">
              <button
                type="button"
                onClick={() =>
                  setExpIndex(
                    (i) => (i - 1 + EXPERIENCES.length) % EXPERIENCES.length
                  )
                }
                className="hidden h-[38px] cursor-pointer items-center gap-1.5 rounded-full bg-white px-4 text-[13px] font-semibold text-[#111315] shadow md:inline-flex"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Prev
              </button>

              <Link
                to={`/destinations/${currentExp.slug}`}
                className="mx-auto w-full max-w-[560px] rounded-[20px] bg-white p-3 shadow-2xl transition hover:-translate-y-0.5"
              >
                <div className="h-[260px] w-full overflow-hidden rounded-[14px] sm:h-[286px]">
                  <img
                    src={currentExp.image}
                    alt={currentExp.title}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="grid grid-cols-1 gap-3 p-3 sm:grid-cols-12 sm:items-center">
                  <div className="sm:col-span-6">
                    <p className="text-[11px] font-medium tracking-[0.06em] text-[#868C98]">
                      {currentExp.code}
                    </p>
                    <h3 className="mt-1 text-[20px] font-semibold text-[#111315]">
                      {currentExp.title}
                    </h3>
                  </div>
                  <p className="text-[12px] leading-[18px] text-[#525866] sm:col-span-6">
                    {currentExp.desc}
                  </p>
                </div>
              </Link>

              <button
                type="button"
                onClick={() =>
                  setExpIndex((i) => (i + 1) % EXPERIENCES.length)
                }
                className="hidden h-[38px] cursor-pointer items-center gap-1.5 rounded-full bg-white px-4 text-[13px] font-semibold text-[#111315] shadow md:inline-flex"
              >
                Next
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Bottom Thumbnails + Mobile Controls */}
            <div className="mt-4 flex w-full items-center justify-between px-2">
              <img
                src={currentExp.thumbLeft}
                alt="Preview kiri"
                className="hidden h-[82px] w-[112px] rounded-[12px] border-2 border-white/80 object-cover md:block"
              />
              <div className="mx-auto flex gap-3 md:hidden">
                <button
                  type="button"
                  onClick={() =>
                    setExpIndex(
                      (i) => (i - 1 + EXPERIENCES.length) % EXPERIENCES.length
                    )
                  }
                  className="rounded-full bg-white px-4 py-1.5 text-[12px] font-semibold"
                >
                  ← Prev
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setExpIndex((i) => (i + 1) % EXPERIENCES.length)
                  }
                  className="rounded-full bg-white px-4 py-1.5 text-[12px] font-semibold"
                >
                  Next →
                </button>
              </div>
              <img
                src={currentExp.thumbRight}
                alt="Preview kanan"
                className="hidden h-[82px] w-[112px] rounded-[12px] border-2 border-white/80 object-cover md:block"
              />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: JOURNAL PREVIEW */}
      <section className="mt-8 bg-[#F8F9FB] py-16">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-10 px-6 md:px-[72px] lg:grid-cols-12">
          {/* Left Column */}
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <h2 className="text-[32px] font-semibold leading-[1.2] tracking-[-0.02em] text-[#111315] md:text-[40px]">
                Bukan sekadar tempat.
                <br />
                Cerita yang layak dikenang.
              </h2>
              <p className="mt-4 max-w-[430px] text-[14px] leading-[21px] text-[#525866]">
                Dari pantai tersembunyi di Malang Selatan hingga rute wisata
                keluarga di Batu—temukan inspirasi perjalanan sesungguhnya.
              </p>

              <div className="mt-6 flex items-center gap-3">
                <Link
                  to="/journal"
                  className="inline-flex h-[38px] items-center rounded-full border border-[#E5E7EB] bg-white px-5 text-[13px] font-semibold text-[#111315] transition hover:bg-[#ECEFF3]"
                >
                  Semua Journal &nbsp;→
                </Link>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
              {secondaryStories.map((story) => (
                <Link
                  key={story.id}
                  to={`/journal/${story.slug}`}
                  className="group overflow-hidden rounded-[16px] border border-[#E5E7EB] bg-white transition hover:shadow-md"
                >
                  <div className="h-[176px] w-full overflow-hidden">
                    <img
                      src={story.coverImageUrl}
                      alt={story.title}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-4">
                    <p className="text-[11px] font-medium uppercase tracking-[0.05em] text-[#868C98]">
                      {story.readMinutes} MENIT • {story.category}
                    </p>
                    <h3 className="mt-1.5 text-[15px] font-semibold leading-[21px] text-[#111315]">
                      {story.title}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Right Featured Story */}
          {editorPick && (
            <div className="lg:col-span-6">
              <Link
                to={`/journal/${editorPick.slug}`}
                className="group block"
              >
                <div className="relative h-[340px] w-full overflow-hidden rounded-[18px] sm:h-[372px]">
                  <img
                    src={editorPick.coverImageUrl}
                    alt={editorPick.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-[11px] font-semibold text-[#111315]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#0F766E]" />
                    Pilihan Editor
                  </div>
                </div>
                <p className="mt-4 text-[11px] font-medium uppercase tracking-[0.06em] text-[#868C98]">
                  {editorPick.readMinutes} MENIT BACA • {editorPick.category}
                </p>
                <h3 className="mt-1.5 text-[22px] font-semibold leading-[30px] text-[#111315] group-hover:text-[#0F766E]">
                  {editorPick.title}
                </h3>
                <p className="mt-2 text-[14px] leading-[21px] text-[#525866]">
                  {editorPick.excerpt}
                </p>
                <span className="mt-4 inline-flex items-center text-[14px] font-semibold text-[#111315]">
                  Baca Artikel &nbsp;→
                </span>
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* SECTION 5: VALUE PROPOSITION */}
      <section className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-12 px-6 py-16 md:px-[72px] lg:grid-cols-12">
        <div className="relative h-[420px] overflow-hidden rounded-[24px] lg:col-span-6">
          <img
            src="/images/batu-couple.jpg"
            alt="Traveler di Kota Batu Malang"
            className="h-full w-full object-cover"
          />
          <div className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full bg-white/95 px-3.5 py-1.5 text-[12px] font-semibold text-[#111315]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#111315]" />
            Kurasi Terbaik Malang Raya
          </div>
          <div className="absolute bottom-5 left-5 right-5 max-w-[480px] rounded-[16px] bg-white/95 p-5 shadow-lg">
            <p className="text-[14px] font-medium leading-[20px] text-[#111315]">
              “Setiap rute di Malang Raya kami rancang dari pengalaman nyata,
              memastikan waktumu di jalan tidak terbuang sia-sia.”
            </p>
          </div>
        </div>

        <div className="lg:col-span-6">
          <h2 className="text-[32px] font-semibold leading-[1.2] tracking-[-0.02em] text-[#111315] md:text-[40px]">
            Liburan lebih nyaman
            <br />
            saat setiap detail terjaga.
          </h2>

          <div className="mt-9 space-y-7">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#111315] text-white">
                <Star className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-[17px] font-semibold text-[#111315]">
                  Kurasi Lokal Terbaik
                </h3>
                <p className="mt-1 text-[14px] text-[#525866]">
                  Rekomendasi destinasi otentik di Kota Malang, Batu, hingga
                  Pesisir Selatan.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#111315] text-white">
                <Check className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-[17px] font-semibold text-[#111315]">
                  Rencana Tanpa Ribet
                </h3>
                <p className="mt-1 text-[14px] text-[#525866]">
                  Estimasi tiket, jam buka, dan rute harian per zona tersusun
                  rapi dalam satu tempat.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#111315] text-white">
                <Sparkles className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-[17px] font-semibold text-[#111315]">
                  Liburan Lebih Tenang
                </h3>
                <p className="mt-1 text-[14px] text-[#525866]">
                  Panduan terpercaya untuk keluarga, solo traveler, maupun
                  rombongan luar kota.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 6: CTA BANNER */}
      <section className="mx-auto max-w-[1440px] px-6 pb-14 md:px-[72px]">
        <div className="relative flex min-h-[360px] flex-col justify-end overflow-hidden rounded-[24px] p-8 md:p-12">
          <img
            src="/images/pantai-tiga-warna.jpg"
            alt="Pantai Tiga Warna Malang Selatan"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(4,30,36,0.16) 0%, rgba(4,30,36,0.75) 100%)",
            }}
          />
          <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <h2 className="text-[32px] font-semibold leading-[1.18] tracking-[-0.02em] text-white md:text-[44px]">
              Malang Raya menanti.
              <br />
              Ke mana tujuanmu?
            </h2>
            <div className="max-w-[420px]">
              <p className="text-[14px] leading-[21px] text-white/90">
                Mulai susun rute wisata Malang Raya pertamamu dengan panduan
                terkurasi dan simpan ke akun pribadimu.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => openTripModal()}
                  className="inline-flex h-[46px] cursor-pointer items-center rounded-full bg-white px-6 text-[14px] font-semibold text-[#111315] hover:bg-white/90"
                >
                  Mulai Rencanakan &nbsp;→
                </button>
                <Link
                  to="/about"
                  className="px-2 py-2 text-[14px] font-medium text-white hover:underline"
                >
                  Tentang Kami
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
