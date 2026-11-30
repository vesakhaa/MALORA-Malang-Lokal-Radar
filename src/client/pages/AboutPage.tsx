import { Check, Sparkles, Star } from "lucide-react";
import { Link } from "react-router-dom";
import { Footer } from "../components/Footer";
import { Navbar } from "../components/Navbar";
import { useTripModal } from "../context/TripModalContext";

const METRICS = [
  { val: "25+", lbl: "Destinasi Terkurasi" },
  { val: "3 Wilayah", lbl: "Kota Malang, Kab. Malang & Batu" },
  { val: "50.000+", lbl: "Traveler Terbantu per Tahun" },
  { val: "4.9 / 5", lbl: "Rating Kepuasan Wisatawan" },
];

const REGIONS = [
  {
    name: "Kota Malang",
    img: "/images/kampung-jodipan.jpg",
    desc: "Kampung Warna-Warni Jodipan, Kayutangan Heritage, & Hawai Waterpark.",
    query: "/destinations?region=kota_malang",
  },
  {
    name: "Kabupaten Malang",
    img: "/images/pantai-balekambang.jpg",
    desc: "Pantai Balekambang, Pantai Tiga Warna, & akses Bromo via Tumpang.",
    query: "/destinations?region=kab_malang",
  },
  {
    name: "Kota Batu",
    img: "/images/jatim-park.jpg",
    desc: "Jatim Park 1, 2 & 3, Museum Angkut, & Air Terjun Coban Rondo.",
    query: "/destinations?region=kota_batu",
  },
];

const CURATORS = [
  {
    init: "RM",
    name: "Raka Mahendra",
    role: "Head of Destination Curation",
    bio: "Penjelajah pesisir Malang Selatan & jalur pendakian Tumpang.",
  },
  {
    init: "NP",
    name: "Nadia Putri",
    role: "Lead Editorial & Journal",
    bio: "Penulis panduan wisata keluarga, taman edukasi, & kuliner heritage.",
  },
  {
    init: "DP",
    name: "Dimas Pratama",
    role: "Local Route Architect",
    bio: "Perancang itinerary multi-hari efisien lintas Kota Malang & Batu.",
  },
];

export function AboutPage() {
  const { openTripModal } = useTripModal();

  return (
    <div className="min-h-screen bg-white text-[#111315]">
      <Navbar variant="light" />

      <main className="mx-auto max-w-[1440px] px-6 py-10 md:px-[72px]">
        {/* Hero */}
        <div className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-[#F6F7F9] px-3 py-1">
          <span className="h-1.5 w-1.5 rounded-full bg-[#0F766E]" />
          <span className="text-[11px] font-semibold tracking-[0.08em] text-[#111315]">
            TENTANG MALORA
          </span>
        </div>

        <h1 className="mt-4 max-w-[840px] text-[36px] font-semibold leading-[1.15] tracking-[-0.02em] text-[#111315] md:text-[48px]">
          Menghubungkan traveler dengan
          <br />
          keindahan autentik Malang Raya.
        </h1>
        <p className="mt-3 max-w-[780px] text-[15px] leading-[23px] text-[#525866]">
          Lahir dari kecintaan kami pada pesisir selatan, dataran tinggi sejuk
          Kota Batu, dan keramahan warga Malang.
        </p>

        <div className="mt-8 h-[300px] w-full overflow-hidden rounded-[24px] sm:h-[412px]">
          <img
            src="/images/highland-trail.jpg"
            alt="Tim penjelajah Malora di dataran tinggi Malang"
            className="h-full w-full object-cover"
          />
        </div>

        {/* Impact Metrics */}
        <div className="mt-8 grid grid-cols-2 gap-6 rounded-[20px] border border-[#E5E7EB] bg-[#F6F7F9] p-7 md:grid-cols-4 md:p-9">
          {METRICS.map((m) => (
            <div key={m.lbl}>
              <p className="text-[28px] font-bold text-[#111315] md:text-[38px]">
                {m.val}
              </p>
              <p className="mt-1 text-[13px] font-medium text-[#525866] md:text-[14px]">
                {m.lbl}
              </p>
            </div>
          ))}
        </div>

        {/* Story & Core Values */}
        <section className="mt-16 grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="h-[360px] overflow-hidden rounded-[24px] sm:h-[436px] lg:col-span-6">
            <img
              src="/images/batu-couple.jpg"
              alt="Traveler menikmati panorama Batu Malang"
              className="h-full w-full object-cover"
            />
          </div>

          <div className="lg:col-span-6">
            <h2 className="text-[30px] font-semibold leading-[1.22] tracking-[-0.015em] text-[#111315] md:text-[36px]">
              Mengapa kami membangun Malora untuk Malang Raya.
            </h2>
            <p className="mt-4 text-[14px] leading-[22px] text-[#525866]">
              Banyak pelancong menghabiskan waktu di jalan tanpa tahu rute
              terbaik antar wilayah. Malora hadir merapikan informasi tiket, jam
              kunjung, dan cerita lokal menjadi satu pengalaman digital.
            </p>

            <div className="mt-7 space-y-5">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#111315] text-white">
                  <Star className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-[16px] font-semibold text-[#111315]">
                    Autentisitas Lokal
                  </h3>
                  <p className="mt-0.5 text-[13px] text-[#525866]">
                    Kurasi langsung oleh tim lapangan yang tinggal di Malang &amp;
                    Kota Batu.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#111315] text-white">
                  <Check className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-[16px] font-semibold text-[#111315]">
                    Transparansi &amp; Kemudahan
                  </h3>
                  <p className="mt-0.5 text-[13px] text-[#525866]">
                    Estimasi biaya tiket dan waktu tempuh yang akurat dan mudah
                    dipahami.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#111315] text-white">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-[16px] font-semibold text-[#111315]">
                    Pariwisata Berkelanjutan
                  </h3>
                  <p className="mt-0.5 text-[13px] text-[#525866]">
                    Mendukung pengelola desa wisata, pemandu lokal, &amp;
                    kelestarian alam.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Tiga Wajah Malang Raya */}
        <section className="mt-16">
          <h2 className="text-[28px] font-semibold text-[#111315]">
            Tiga Wajah Malang Raya
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-[30px] md:grid-cols-3">
            {REGIONS.map((reg) => (
              <Link
                key={reg.name}
                to={reg.query}
                className="group overflow-hidden rounded-[18px] border border-[#E5E7EB] bg-white transition hover:shadow-lg"
              >
                <div className="h-[196px] w-full overflow-hidden">
                  <img
                    src={reg.img}
                    alt={reg.name}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-5">
                  <h3 className="text-[19px] font-semibold text-[#111315]">
                    {reg.name}
                  </h3>
                  <p className="mt-1.5 text-[13px] leading-[19px] text-[#525866]">
                    {reg.desc}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Tim Kurator Lokal */}
        <section className="mt-16">
          <h2 className="text-[26px] font-semibold text-[#111315]">
            Tim Kurator Lokal
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-[30px] md:grid-cols-3">
            {CURATORS.map((c) => (
              <div
                key={c.name}
                className="rounded-[16px] border border-[#E5E7EB] bg-[#F6F7F9] p-5"
              >
                <div className="flex items-center gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#111315] text-[13px] font-bold text-white">
                    {c.init}
                  </div>
                  <div>
                    <h3 className="text-[16px] font-semibold text-[#111315]">
                      {c.name}
                    </h3>
                    <p className="text-[12px] font-medium text-[#0F766E]">
                      {c.role}
                    </p>
                  </div>
                </div>
                <p className="mt-3.5 text-[13px] leading-[19px] text-[#525866]">
                  {c.bio}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA Banner */}
        <section className="mt-14 pb-6">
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
            <h2 className="relative z-10 max-w-[560px] text-[28px] font-semibold leading-[1.2] text-white md:text-[38px]">
              Siap menjelajahi Malang Raya bersama tim kurator kami?
            </h2>
            <div className="relative z-10 mt-6 flex flex-wrap gap-3 md:mt-0">
              <Link
                to="/destinations"
                className="inline-flex h-12 items-center rounded-full bg-white px-6 text-[14px] font-semibold text-[#111315] hover:bg-white/90"
              >
                Jelajahi Destinasi &nbsp;→
              </Link>
              <button
                type="button"
                onClick={() => openTripModal()}
                className="inline-flex h-12 cursor-pointer items-center rounded-full border border-white/50 bg-white/15 px-6 text-[14px] font-medium text-white backdrop-blur hover:bg-white/25"
              >
                Rencanakan Trip
              </button>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
