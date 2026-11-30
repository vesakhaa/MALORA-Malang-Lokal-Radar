import { Check, MapPin, Sparkles, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTripModal } from "../context/TripModalContext";
import {
  apiFetch,
  formatRupiah,
  type Destination,
  type TripRecommendation,
} from "../lib/api";

const BUDGET_OPTIONS = [
  "Rp 350.000 – Rp 750.000",
  "Rp 750.000 – Rp 1.500.000",
  "Rp 1.500.000 – Rp 3.000.000",
];

export function PlanTripModal() {
  const { isOpen, initial, closeTripModal } = useTripModal();
  const { user, setPendingAction } = useAuth();
  const navigate = useNavigate();

  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>([
    "pantai-balekambang",
    "hawai-waterpark",
    "jatim-park-2",
  ]);
  const [durationDays, setDurationDays] = useState(3);
  const [adultCount, setAdultCount] = useState(2);
  const [childCount, setChildCount] = useState(1);
  const [startDate, setStartDate] = useState("2026-12-12");
  const [budgetTier, setBudgetTier] = useState(BUDGET_OPTIONS[1]);

  const [recommendation, setRecommendation] =
    useState<TripRecommendation | null>(null);
  const [loadingRec, setLoadingRec] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    apiFetch<{ destinations: Destination[] }>("/api/destinations")
      .then((res) => setDestinations(res.destinations))
      .catch(() => {});

    if (initial.destinationSlugs && initial.destinationSlugs.length > 0) {
      setSelectedSlugs(initial.destinationSlugs);
    }
    if (initial.durationDays) setDurationDays(initial.durationDays);
    if (initial.adultCount) setAdultCount(initial.adultCount);
    if (typeof initial.childCount === "number") setChildCount(initial.childCount);
    if (initial.startDate) setStartDate(initial.startDate);
    setRecommendation(null);
    setError(null);
  }, [isOpen, initial]);

  if (!isOpen) return null;

  const toggleSlug = (slug: string) => {
    setError(null);
    setRecommendation(null);
    setSelectedSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  const handleRecommend = async () => {
    if (selectedSlugs.length === 0) {
      setError("Pilih minimal 1 destinasi Malang Raya terlebih dahulu.");
      return;
    }
    setLoadingRec(true);
    setError(null);
    try {
      const res = await apiFetch<{ recommendation: TripRecommendation }>(
        "/api/trips/recommend",
        {
          method: "POST",
          body: JSON.stringify({
            destinationSlugs: selectedSlugs,
            durationDays,
            adultCount,
            childCount,
          }),
        }
      );
      setRecommendation(res.recommendation);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal menyusun rekomendasi rute."
      );
    } finally {
      setLoadingRec(false);
    }
  };

  const handleSaveTrip = async () => {
    if (selectedSlugs.length === 0) {
      setError("Pilih minimal 1 destinasi terlebih dahulu.");
      return;
    }

    const payload = {
      title: `Trip Malang Raya ${durationDays}H${Math.max(0, durationDays - 1)}M`,
      startDate,
      durationDays,
      adultCount,
      childCount,
      budgetTier,
      destinationSlugs: selectedSlugs,
    };

    if (!user) {
      setPendingAction({ type: "save_trip", payload });
      closeTripModal();
      navigate("/login?redirectTo=/my-trips");
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await apiFetch("/api/trips", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      closeTripModal();
      navigate("/my-trips");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal menyimpan rencana trip."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      onClick={closeTripModal}
    >
      <div
        className="max-h-[90vh] w-full max-w-[600px] overflow-y-auto rounded-[24px] border border-[#E5E7EB] bg-white p-6 shadow-2xl md:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#E5E7EB] pb-5">
          <div>
            <h2 className="text-[22px] font-semibold text-[#111315]">
              Rencanakan Trip Malang Raya
            </h2>
            <p className="mt-1 text-[14px] text-[#525866]">
              Susun rute efisien per zona wilayah agar tidak bolak-balik di jalan.
            </p>
          </div>
          <button
            type="button"
            onClick={closeTripModal}
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E5E7EB] bg-[#F6F7F9] text-[#111315] hover:bg-[#ECEFF3]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form */}
        <div className="mt-5 space-y-4">
          <div>
            <label className="text-[13px] font-medium text-[#111315]">
              Pilih Destinasi Utama ({selectedSlugs.length} dipilih)
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              {destinations.map((dest) => {
                const active = selectedSlugs.includes(dest.slug);
                return (
                  <button
                    key={dest.id}
                    type="button"
                    onClick={() => toggleSlug(dest.slug)}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[12px] font-medium transition ${
                      active
                        ? "border-[#111315] bg-[#111315] text-white"
                        : "border-[#E5E7EB] bg-[#F6F7F9] text-[#111315] hover:bg-[#ECEFF3]"
                    }`}
                  >
                    {active && <Check className="h-3.5 w-3.5" />}
                    <span>{dest.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="text-[13px] font-medium text-[#111315]">
                Durasi Perjalanan
              </label>
              <select
                value={durationDays}
                onChange={(e) => {
                  setDurationDays(Number(e.target.value));
                  setRecommendation(null);
                }}
                className="mt-1.5 h-11 w-full rounded-[12px] border border-[#E5E7EB] bg-[#F6F7F9] px-3.5 text-[14px] text-[#111315] outline-none focus:border-[#111315]"
              >
                <option value={1}>1 Hari (One Day Trip)</option>
                <option value={2}>2 Hari 1 Malam</option>
                <option value={3}>3 Hari 2 Malam</option>
                <option value={4}>4 Hari 3 Malam</option>
              </select>
            </div>

            <div>
              <label className="text-[13px] font-medium text-[#111315]">
                Tanggal Berangkat
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-[12px] border border-[#E5E7EB] bg-[#F6F7F9] px-3.5 text-[14px] text-[#111315] outline-none focus:border-[#111315]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[13px] font-medium text-[#111315]">
                Dewasa
              </label>
              <input
                type="number"
                min={1}
                max={20}
                value={adultCount}
                onChange={(e) => {
                  setAdultCount(Math.max(1, Number(e.target.value) || 1));
                  setRecommendation(null);
                }}
                className="mt-1.5 h-11 w-full rounded-[12px] border border-[#E5E7EB] bg-[#F6F7F9] px-3.5 text-[14px] text-[#111315] outline-none focus:border-[#111315]"
              />
            </div>
            <div>
              <label className="text-[13px] font-medium text-[#111315]">
                Anak-anak
              </label>
              <input
                type="number"
                min={0}
                max={20}
                value={childCount}
                onChange={(e) => {
                  setChildCount(Math.max(0, Number(e.target.value) || 0));
                  setRecommendation(null);
                }}
                className="mt-1.5 h-11 w-full rounded-[12px] border border-[#E5E7EB] bg-[#F6F7F9] px-3.5 text-[14px] text-[#111315] outline-none focus:border-[#111315]"
              />
            </div>
          </div>

          <div>
            <label className="text-[13px] font-medium text-[#111315]">
              Estimasi Budget per Orang
            </label>
            <select
              value={budgetTier}
              onChange={(e) => setBudgetTier(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-[12px] border border-[#E5E7EB] bg-[#F6F7F9] px-3.5 text-[14px] text-[#111315] outline-none focus:border-[#111315]"
            >
              {BUDGET_OPTIONS.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-[12px] border border-red-200 bg-red-50 px-4 py-2.5 text-[13px] text-red-700">
            {error}
          </div>
        )}

        {/* Recommendation Preview */}
        {recommendation && (
          <div className="mt-5 rounded-[16px] border border-[#E5E7EB] bg-[#F6F7F9] p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.06em] text-[#0F766E]">
                <Sparkles className="h-3.5 w-3.5" />
                Rute Terkelompok per Wilayah
              </span>
              <span className="text-[14px] font-bold text-[#111315]">
                Est. {formatRupiah(recommendation.estimatedTotalIdr)}
              </span>
            </div>
            <p className="mt-1.5 text-[12px] text-[#525866]">
              {recommendation.routeSummary}
            </p>
            <div className="mt-3 space-y-2">
              {recommendation.items.map((item) => (
                <div
                  key={item.destinationId}
                  className="flex items-start gap-3 rounded-[12px] border border-[#E5E7EB] bg-white p-3"
                >
                  <span className="shrink-0 rounded-full bg-[#111315] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                    Hari {item.dayNumber}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-[14px] font-semibold text-[#111315]">
                        {item.name}
                      </p>
                      <span className="shrink-0 text-[12px] font-medium text-[#525866]">
                        {formatRupiah(item.ticketMin)}/org
                      </span>
                    </div>
                    <p className="mt-0.5 flex items-center gap-1 text-[11px] text-[#525866]">
                      <MapPin className="h-3 w-3 shrink-0 text-[#0F766E]" />
                      <span>{item.notes}</span>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer Buttons */}
        <div className="mt-6 flex flex-col gap-3 border-t border-[#E5E7EB] pt-5 sm:flex-row">
          <button
            type="button"
            onClick={closeTripModal}
            className="h-12 cursor-pointer rounded-full border border-[#E5E7EB] bg-white px-6 text-[14px] font-medium text-[#111315] hover:bg-[#F6F7F9]"
          >
            Tutup
          </button>
          {!recommendation ? (
            <button
              type="button"
              onClick={handleRecommend}
              disabled={loadingRec}
              className="h-12 flex-1 cursor-pointer rounded-full bg-[#111315] px-6 text-[14px] font-semibold text-white transition hover:bg-[#272B30] disabled:opacity-60"
            >
              {loadingRec ? "Menyusun Rute..." : "Lihat Rekomendasi Rute  →"}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSaveTrip}
              disabled={saving}
              className="h-12 flex-1 cursor-pointer rounded-full bg-[#111315] px-6 text-[14px] font-semibold text-white transition hover:bg-[#272B30] disabled:opacity-60"
            >
              {saving
                ? "Menyimpan..."
                : user
                ? "Simpan ke My Trips  →"
                : "Masuk & Simpan Rencana Trip  →"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
