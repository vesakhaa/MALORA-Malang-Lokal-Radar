import { LogOut, MapPin, Menu, X } from "lucide-react";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTripModal } from "../context/TripModalContext";

interface NavbarProps {
  variant?: "hero" | "light";
}

export function Navbar({ variant = "light" }: NavbarProps) {
  const { user, logout } = useAuth();
  const { openTripModal } = useTripModal();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isHero = variant === "hero";

  const navLinks = [
    { label: "Destinations", to: "/destinations" },
    { label: "Experiences", to: "/destinations?category=Alam+%26+Gunung" },
    { label: "Journal", to: "/journal" },
    { label: "About Us", to: "/about" },
  ];

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    navigate("/");
  };

  return (
    <header
      className={
        isHero
          ? "relative z-20 w-full"
          : "sticky top-0 z-30 w-full border-b border-[#E5E7EB] bg-white/95 backdrop-blur"
      }
    >
      <div className="mx-auto flex h-[84px] max-w-[1440px] items-center justify-between px-6 md:px-[72px]">
        {/* Brand */}
        <Link
          to="/"
          className="flex items-center gap-2.5"
          onClick={() => setMobileOpen(false)}
        >
          <span
            className={`h-[22px] w-[22px] rounded-full ${
              isHero
                ? "border-2 border-white/40 bg-white"
                : "bg-[#111315]"
            }`}
          />
          <span
            className={`text-[18px] font-bold tracking-[0.1em] ${
              isHero ? "text-white" : "text-[#111315]"
            }`}
          >
            MALORA
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-9 md:flex">
          {navLinks.map((item) => {
            const active =
              item.to === "/destinations"
                ? location.pathname.startsWith("/destinations") &&
                  !location.search.includes("Alam")
                : location.pathname.startsWith(item.to.split("?")[0]) &&
                  item.label !== "Experiences";

            return (
              <Link
                key={item.label}
                to={item.to}
                className={`text-[14px] transition-colors ${
                  isHero
                    ? active
                      ? "font-semibold text-white"
                      : "font-medium text-white/85 hover:text-white"
                    : active
                    ? "font-semibold text-[#111315]"
                    : "font-medium text-[#525866] hover:text-[#111315]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          {user && (
            <Link
              to="/my-trips"
              className={`text-[14px] transition-colors ${
                isHero
                  ? "font-medium text-white/85 hover:text-white"
                  : location.pathname === "/my-trips"
                  ? "font-semibold text-[#111315]"
                  : "font-medium text-[#525866] hover:text-[#111315]"
              }`}
            >
              My Trips
            </Link>
          )}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <Link
                to="/my-trips"
                className={`flex h-10 items-center gap-2 rounded-full px-4 text-[13px] font-medium transition ${
                  isHero
                    ? "border border-white/35 bg-white/15 text-white hover:bg-white/25"
                    : "border border-[#E5E7EB] bg-[#F6F7F9] text-[#111315] hover:bg-[#ECEFF3]"
                }`}
              >
                <MapPin className="h-3.5 w-3.5" />
                <span>{user.fullName.split(" ")[0]}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                title="Keluar"
                className={`flex h-10 w-10 items-center justify-center rounded-full transition cursor-pointer ${
                  isHero
                    ? "border border-white/35 bg-white/15 text-white hover:bg-white/25"
                    : "border border-[#E5E7EB] bg-[#F6F7F9] text-[#525866] hover:text-[#111315]"
                }`}
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className={`flex h-10 items-center rounded-full px-[18px] text-[13px] font-medium transition ${
                isHero
                  ? "border border-white/35 bg-white/15 text-white hover:bg-white/25"
                  : "border border-[#E5E7EB] bg-[#F6F7F9] text-[#111315] hover:bg-[#ECEFF3]"
              }`}
            >
              Masuk
            </Link>
          )}

          <button
            type="button"
            onClick={() => openTripModal()}
            className={`flex h-10 cursor-pointer items-center rounded-full px-5 text-[13px] font-semibold transition ${
              isHero
                ? "bg-white text-[#111315] hover:bg-white/90"
                : "bg-[#111315] text-white hover:bg-[#272B30]"
            }`}
          >
            Rencanakan Trip
          </button>
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className={`flex h-10 w-10 items-center justify-center rounded-full md:hidden ${
            isHero
              ? "border border-white/35 bg-white/15 text-white"
              : "border border-[#E5E7EB] bg-[#F6F7F9] text-[#111315]"
          }`}
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#E5E7EB] bg-white px-6 py-5 text-[#111315] shadow-lg md:hidden">
          <div className="flex flex-col gap-3">
            {navLinks.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="py-1.5 text-[15px] font-medium text-[#111315]"
              >
                {item.label}
              </Link>
            ))}
            {user && (
              <Link
                to="/my-trips"
                onClick={() => setMobileOpen(false)}
                className="py-1.5 text-[15px] font-semibold text-[#0F766E]"
              >
                My Trips ({user.fullName.split(" ")[0]})
              </Link>
            )}
            <div className="mt-2 flex flex-col gap-2.5 border-t border-[#E5E7EB] pt-4">
              {user ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex h-11 items-center justify-center rounded-full border border-[#E5E7EB] bg-[#F6F7F9] text-[14px] font-medium"
                >
                  Keluar ({user.email})
                </button>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex h-11 items-center justify-center rounded-full border border-[#E5E7EB] bg-[#F6F7F9] text-[14px] font-medium"
                  >
                    Masuk
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="flex h-11 items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[14px] font-medium"
                  >
                    Daftar
                  </Link>
                </div>
              )}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  openTripModal();
                }}
                className="flex h-11 items-center justify-center rounded-full bg-[#111315] text-[14px] font-semibold text-white"
              >
                Rencanakan Trip
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
