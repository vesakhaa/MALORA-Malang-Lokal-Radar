import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Footer } from "../components/Footer";
import { Navbar } from "../components/Navbar";
import { apiFetch, type JournalArticle } from "../lib/api";

const JOURNAL_CATEGORIES = [
  "Semua",
  "Itinerary",
  "Pantai Selatan",
  "Wisata Keluarga",
  "Taman Edukasi",
  "Alam & Gunung",
  "Kota & Budaya",
];

export function JournalPage() {
  const [articles, setArticles] = useState<JournalArticle[]>([]);
  const [category, setCategory] = useState("Semua");
  const [email, setEmail] = useState("");
  const [subMessage, setSubMessage] = useState<string | null>(null);
  const [subError, setSubError] = useState<string | null>(null);

  useEffect(() => {
    const q =
      category === "Semua"
        ? ""
        : `?category=${encodeURIComponent(category)}`;
    apiFetch<{ articles: JournalArticle[] }>(`/api/journal${q}`)
      .then((res) => setArticles(res.articles))
      .catch(() => setArticles([]));
  }, [category]);

  const editorPick =
    articles.find((a) => a.isEditorPick) || articles[0] || null;
  const gridArticles = articles.filter((a) => a.slug !== editorPick?.slug);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubMessage(null);
    setSubError(null);
    try {
      const res = await apiFetch<{ message: string }>("/api/newsletter", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      setSubMessage(res.message);
      setEmail("");
    } catch (err) {
      setSubError(
        err instanceof Error ? err.message : "Gagal mendaftar newsletter."
      );
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#111315]">
      <Navbar variant="light" />

      <main className="mx-auto max-w-[1440px] px-6 py-10 md:px-[72px]">
        {/* Header */}
        <div className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-[#F6F7F9] px-3 py-1">
          <span className="h-1.5 w-1.5 rounded-full bg-[#0F766E]" />
          <span className="text-[11px] font-semibold tracking-[0.08em] text-[#111315]">
            MALORA JOURNAL
          </span>
        </div>

        <h1 className="mt-4 text-[36px] font-semibold leading-[1.15] tracking-[-0.02em] text-[#111315] md:text-[48px]">
          Cerita, panduan rute, &amp;
          <br />
          inspirasi wisata Malang Raya.
        </h1>
        <p className="mt-3 max-w-[700px] text-[15px] leading-[23px] text-[#525866]">
          Artikel lapangan, tips jam kunjungan terbaik, dan itinerary terkurasi
          langsung dari penjelajah Malang.
        </p>

        {/* Chips */}
        <div className="mt-7 flex flex-wrap gap-2.5">
          {JOURNAL_CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`h-9 cursor-pointer rounded-full border px-4 text-[13px] transition ${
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

        {/* Featured Editorial Split Card */}
        {editorPick && (
          <div className="mt-9 grid grid-cols-1 overflow-hidden rounded-[24px] border border-[#E5E7EB] bg-[#F6F7F9] lg:grid-cols-12">
            <div className="relative h-[300px] lg:col-span-6 lg:h-[436px]">
              <img
                src={editorPick.coverImageUrl}
                alt={editorPick.title}
                className="h-full w-full object-cover"
              />
              <div className="absolute left-5 top-5 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-[11px] font-semibold text-[#111315]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#0F766E]" />
                Pilihan Editor
              </div>
            </div>

            <div className="flex flex-col justify-between p-7 lg:col-span-6 lg:p-11">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#868C98]">
                  {editorPick.readMinutes} MENIT BACA • {editorPick.category}
                </p>
                <h2 className="mt-2.5 text-[24px] font-semibold leading-[1.28] text-[#111315] md:text-[30px]">
                  {editorPick.title}
                </h2>
                <p className="mt-4 text-[15px] leading-[23px] text-[#525866]">
                  {editorPick.excerpt}
                </p>
              </div>

              <div className="mt-7">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#111315] text-[12px] font-bold text-white">
                    {editorPick.authorName
                      .split(" ")
                      .map((w) => w[0])
                      .join("")}
                  </div>
                  <div>
                    <p className="text-[14px] font-semibold text-[#111315]">
                      {editorPick.authorName}
                    </p>
                    <p className="text-[12px] text-[#868C98]">
                      Editor Perjalanan Malang Raya
                    </p>
                  </div>
                </div>

                <Link
                  to={`/journal/${editorPick.slug}`}
                  className="mt-6 inline-flex h-11 items-center rounded-full bg-[#111315] px-6 text-[13px] font-semibold text-white hover:bg-[#272B30]"
                >
                  Baca Artikel Lengkap &nbsp;→
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Article Grid */}
        <div className="mt-10 grid grid-cols-1 gap-[30px] md:grid-cols-2 lg:grid-cols-3">
          {gridArticles.map((art) => (
            <Link
              key={art.id}
              to={`/journal/${art.slug}`}
              className="group overflow-hidden rounded-[18px] border border-[#E5E7EB] bg-white transition hover:-translate-y-0.5 hover:shadow-lg"
            >
              <div className="h-[224px] w-full overflow-hidden">
                <img
                  src={art.coverImageUrl}
                  alt={art.title}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-5">
                <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#868C98]">
                  {art.readMinutes} MENIT • {art.category}
                </p>
                <h3 className="mt-2 text-[18px] font-semibold leading-[25px] text-[#111315] group-hover:text-[#0F766E]">
                  {art.title}
                </h3>
                <p className="mt-2 line-clamp-2 text-[13px] leading-[19px] text-[#525866]">
                  {art.excerpt}
                </p>
              </div>
            </Link>
          ))}
        </div>

        {/* Dark Newsletter Banner */}
        <section className="mt-14 rounded-[24px] bg-[#111315] p-8 text-white md:p-14">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="text-[11px] font-semibold tracking-[0.09em] text-[#34D399]">
                NEWSLETTER MINGGUAN
              </p>
              <h2 className="mt-2.5 text-[28px] font-semibold leading-[1.2] md:text-[34px]">
                Dapatkan rute &amp; panduan wisata Malang Raya tiap pekan.
              </h2>
              <p className="mt-3 text-[14px] text-white/75">
                Tanpa spam—hanya kurasi destinasi baru, info jam buka, &amp; tips
                perjalanan.
              </p>
            </div>

            <form
              onSubmit={handleSubscribe}
              className="flex flex-col gap-3 sm:flex-row lg:col-span-6 lg:justify-end"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="h-[52px] w-full rounded-full border border-white/25 bg-white/10 px-6 text-[14px] text-white placeholder:text-white/60 focus:border-white focus:outline-none sm:max-w-[340px]"
              />
              <button
                type="submit"
                className="h-[52px] shrink-0 cursor-pointer rounded-full bg-white px-7 text-[14px] font-semibold text-[#111315] hover:bg-white/90"
              >
                Langganan &nbsp;→
              </button>
            </form>
          </div>
          {subMessage && (
            <p className="mt-4 text-[13px] font-medium text-[#34D399]">
              {subMessage}
            </p>
          )}
          {subError && (
            <p className="mt-4 text-[13px] font-medium text-red-400">
              {subError}
            </p>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
