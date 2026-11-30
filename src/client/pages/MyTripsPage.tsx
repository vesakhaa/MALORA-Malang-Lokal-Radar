import { Calendar, MapPin, Plus, Trash2, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { DestinationCard } from "../components/DestinationCard";
import { Footer } from "../components/Footer";
import { Navbar } from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import { useTripModal } from "../context/TripModalContext";
import {
  apiFetch,
  formatRupiah,
  type Destination,
  type SavedTrip,
} from "../lib/api";

export function MyTripsPage() {
  const { user, loading: authLoading } = useAuth();
  const { openTripModal } = useTripModal();
  const navigate = useNavigate();

  const [trips, setTrips] = useState<SavedTrip[]>([]);
  const [bookmarks, setBookmarks] = useState<Destination[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      navigate("/login?redirectTo=/my-trips");
      return;
    }

    setLoadingData(true);
    Promise.all([
      apiFetch<{ trips: SavedTrip[] }>("/api/trips"),
      apiFetch<{ bookmarks: Destination[] }>("/api/bookmarks"),
    ])
      .then(([tRes, bRes]) => {
        setTrips(tRes.trips);
        setBookmarks(bRes.bookmarks);
      })
      .catch(() => {})
      .finally(() => setLoadingData(false));
  }, [user, authLoading, navigate]);

  const handleDeleteTrip = async (tripId: string) => {
    try {
      await apiFetch(`/api/trips/${tripId}`, { method: "DELETE" });
      setTrips((prev) => prev.filter((t) => t.id !== tripId));
    } catch {
      // ignore
    }
  };

  if (authLoading || !user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-white text-[#111315]">
      <Navbar variant="light" />

      <main className="mx-auto max-w-[1440px] px-6 py-10 md:px-[72px]">
        <div className="flex flex-col justify-between gap-4 border-b border-[#E5E7EB] pb-7 sm:flex-row sm:items-end">
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#0F766E]">
              AKUN WISATAWAN • {user.originCity || "MALANG RAYA EXPLORER"}
            </p>
            <h1 className="mt-2 text-[34px] font-semibold tracking-[-0.02em] text-[#111315]">
              Perjalanan &amp; Favorit {user.fullName.split(" ")[0]}
            </h1>
            <p className="mt-1 text-[14px] text-[#525866]">
              Seluruh rencana rute per wilayah Malang Raya dan destinasi favoritmu
              tersimpan aman di sini.
            </p>
          </div>

          <button
            type="button"
            onClick={() => openTripModal()}
            className="inline-flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full bg-[#111315] px-5 text-[13px] font-semibold text-white hover:bg-[#272B30]"
          >
            <Plus className="h-4 w-4" />
            <span>Buat Rencana Baru</span>
          </button>
        </div>

        {/* Saved Trips */}
        <section className="mt-10">
          <h2 className="text-[24px] font-semibold text-[#111315]">
            Rencana Perjalanan Tersimpan ({trips.length})
          </h2>

          {loadingData ? (
            <div className="mt-5 h-[220px] animate-pulse rounded-[20px] bg-[#F6F7F9]" />
          ) : trips.length === 0 ? (
            <div className="mt-5 rounded-[20px] border border-[#E5E7EB] bg-[#F6F7F9] p-8 text-center">
              <p className="text-[16px] font-semibold text-[#111315]">
                Belum ada rencana trip yang disimpan.
              </p>
              <p className="mt-1 text-[14px] text-[#525866]">
                Klik tombol &ldquo;Buat Rencana Baru&rdquo; untuk menyusun rute
                otomatis Pantai Balekambang, Hawai Waterpark, atau Jatim Park.
              </p>
            </div>
          ) : (
            <div className="mt-5 space-y-6">
              {trips.map((trip) => (
                <div
                  key={trip.id}
                  className="rounded-[20px] border border-[#E5E7EB] bg-[#F6F7F9] p-6"
                >
                  <div className="flex flex-col justify-between gap-4 border-b border-[#E5E7EB] pb-4 sm:flex-row sm:items-center">
                    <div>
                      <h3 className="text-[20px] font-semibold text-[#111315]">
                        {trip.title}
                      </h3>
                      <div className="mt-1.5 flex flex-wrap items-center gap-4 text-[13px] text-[#525866]">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-[#0F766E]" />
                          {trip.startDate || "Fleksibel"} ({trip.durationDays} Hari)
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Users className="h-3.5 w-3.5 text-[#0F766E]" />
                          {trip.adultCount} Dewasa, {trip.childCount} Anak
                        </span>
                        <span className="font-semibold text-[#111315]">
                          Est. {formatRupiah(trip.estimatedTotalIdr)}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDeleteTrip(trip.id)}
                      className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-red-200 bg-white px-4 text-[12px] font-semibold text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Hapus</span>
                    </button>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
                    {trip.items.map((item) => (
                      <Link
                        key={item.id}
                        to={`/destinations/${item.slug}`}
                        className="flex flex-col justify-between rounded-[14px] border border-[#E5E7EB] bg-white p-4 transition hover:shadow-md"
                      >
                        <div>
                          <span className="inline-block rounded-full bg-[#111315] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                            Hari {item.dayNumber}
                          </span>
                          <h4 className="mt-2.5 text-[16px] font-semibold text-[#111315]">
                            {item.name}
                          </h4>
                          <p className="mt-1 flex items-start gap-1.5 text-[12px] text-[#525866]">
                            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F766E]" />
                            <span>{item.notes || item.regionLabel}</span>
                          </p>
                        </div>
                        <p className="mt-3 text-[12px] font-semibold text-[#111315]">
                          Tiket mulai {formatRupiah(item.ticketPriceMin)} / org →
                        </p>
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Bookmarked Destinations */}
        <section className="mt-14 pb-10">
          <h2 className="text-[24px] font-semibold text-[#111315]">
            Destinasi Favorit ({bookmarks.length})
          </h2>

          {bookmarks.length === 0 ? (
            <div className="mt-5 rounded-[18px] border border-[#E5E7EB] bg-[#F6F7F9] p-8 text-center">
              <p className="text-[14px] text-[#525866]">
                Belum ada destinasi yang ditandai favorit. Jelajahi{" "}
                <Link
                  to="/destinations"
                  className="font-semibold text-[#111315] underline"
                >
                  Katalog Destinasi
                </Link>{" "}
                dan klik ikon bookmark untuk menyimpannya.
              </p>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-[30px] md:grid-cols-2 lg:grid-cols-3">
              {bookmarks.map((dest) => (
                <DestinationCard key={dest.id} destination={dest} />
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
