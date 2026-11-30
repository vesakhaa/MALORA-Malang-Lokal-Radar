import { ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Footer } from "../components/Footer";
import { Navbar } from "../components/Navbar";
import { useTripModal } from "../context/TripModalContext";
import { apiFetch, type JournalArticle } from "../lib/api";

export function JournalDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { openTripModal } = useTripModal();
  const [article, setArticle] = useState<JournalArticle | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
    apiFetch<{ article: JournalArticle }>(`/api/journal/${slug}`)
      .then((res) => setArticle(res.article))
      .catch(() => setArticle(null))
      .finally(() => setLoading(false));
  }, [slug]);

  return (
    <div className="min-h-screen bg-white text-[#111315]">
      <Navbar variant="light" />

      <main className="mx-auto max-w-[880px] px-6 py-10">
        <Link
          to="/journal"
          className="inline-flex h-9 items-center gap-2 rounded-full border border-[#E5E7EB] bg-[#F6F7F9] px-4 text-[13px] font-medium text-[#111315] hover:bg-[#ECEFF3]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Kembali ke Malora Journal</span>
        </Link>

        {loading ? (
          <div className="mt-8 h-[420px] animate-pulse rounded-[20px] bg-[#F6F7F9]" />
        ) : !article ? (
          <div className="mt-10 text-center">
            <h1 className="text-[28px] font-semibold">Artikel tidak ditemukan</h1>
          </div>
        ) : (
          <article className="mt-6">
            <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#0F766E]">
              {article.category} • {article.readMinutes} MENIT BACA
            </p>
            <h1 className="mt-2 text-[32px] font-semibold leading-[1.2] tracking-[-0.02em] text-[#111315] md:text-[42px]">
              {article.title}
            </h1>
            <p className="mt-3 text-[14px] text-[#868C98]">
              Ditulis oleh{" "}
              <strong className="text-[#111315]">{article.authorName}</strong>
            </p>

            <div className="mt-6 h-[340px] w-full overflow-hidden rounded-[20px] sm:h-[440px]">
              <img
                src={article.coverImageUrl}
                alt={article.title}
                className="h-full w-full object-cover"
              />
            </div>

            <p className="mt-7 text-[17px] font-medium leading-[27px] text-[#111315]">
              {article.excerpt}
            </p>

            <div className="mt-6 space-y-4 text-[15px] leading-[26px] text-[#525866]">
              {article.contentMd.split("\n\n").map((block, i) => {
                if (block.startsWith("### ")) {
                  return (
                    <h2
                      key={i}
                      className="pt-3 text-[22px] font-semibold text-[#111315]"
                    >
                      {block.replace("### ", "")}
                    </h2>
                  );
                }
                return (
                  <p key={i} className="whitespace-pre-line">
                    {block.replace(/\*\*/g, "")}
                  </p>
                );
              })}
            </div>

            <div className="mt-12 rounded-[20px] border border-[#E5E7EB] bg-[#F6F7F9] p-7">
              <h3 className="text-[20px] font-semibold text-[#111315]">
                Ingin langsung mencoba rute ini di Malang Raya?
              </h3>
              <p className="mt-1.5 text-[14px] text-[#525866]">
                Buka perencana trip Malora untuk menyusun jadwal harian &amp;
                estimasi tiket rombonganmu.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => openTripModal()}
                  className="h-11 cursor-pointer rounded-full bg-[#111315] px-6 text-[14px] font-semibold text-white hover:bg-[#272B30]"
                >
                  Rencanakan Trip Sekarang →
                </button>
                <Link
                  to="/destinations"
                  className="inline-flex h-11 items-center rounded-full border border-[#E5E7EB] bg-white px-6 text-[14px] font-medium text-[#111315]"
                >
                  Lihat Katalog Destinasi
                </Link>
              </div>
            </div>
          </article>
        )}
      </main>

      <Footer />
    </div>
  );
}
