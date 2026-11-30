import { Bookmark } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { formatRupiah, type Destination } from "../lib/api";

interface DestinationCardProps {
  destination: Destination;
}

export function DestinationCard({ destination }: DestinationCardProps) {
  const { bookmarkedIds, toggleBookmark } = useAuth();
  const navigate = useNavigate();
  const isSaved = bookmarkedIds.has(destination.id);

  const handleBookmark = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const res = await toggleBookmark(destination.id);
    if (res.requiresAuth) {
      navigate("/login?redirectTo=/my-trips");
    }
  };

  return (
    <div className="group flex flex-col overflow-hidden rounded-[18px] border border-[#E5E7EB] bg-white transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className="relative h-[242px] w-full overflow-hidden">
        <img
          src={destination.galleryUrls[0] || "/images/pantai-balekambang.jpg"}
          alt={destination.name}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-[11px] font-semibold text-[#111315] shadow-sm">
          {destination.category}
        </div>
        <button
          type="button"
          onClick={handleBookmark}
          title={isSaved ? "Hapus dari favorit" : "Simpan destinasi favorit"}
          className={`absolute right-4 top-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full shadow-sm transition ${
            isSaved
              ? "bg-[#111315] text-white"
              : "bg-white/95 text-[#111315] hover:bg-white"
          }`}
        >
          <Bookmark className={`h-4 w-4 ${isSaved ? "fill-current" : ""}`} />
        </button>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#868C98]">
            {destination.regionLabel.split(",")[0]} • ★ {destination.rating}
          </p>
          <h3 className="mt-1.5 text-[20px] font-semibold text-[#111315]">
            {destination.name}
          </h3>
          <p className="mt-1.5 line-clamp-2 text-[13px] leading-[19px] text-[#525866]">
            {destination.shortDesc}
          </p>
        </div>

        <div className="mt-5 flex items-center justify-between gap-2 pt-2">
          <span className="text-[14px] font-semibold text-[#111315]">
            {formatRupiah(destination.ticketPriceMin)} -{" "}
            {formatRupiah(destination.ticketPriceMax)}
          </span>
          <Link
            to={`/destinations/${destination.slug}`}
            className="inline-flex h-9 shrink-0 items-center rounded-full bg-[#111315] px-4 text-[12px] font-semibold text-white transition hover:bg-[#272B30]"
          >
            Lihat Detail →
          </Link>
        </div>
      </div>
    </div>
  );
}
