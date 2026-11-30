import { Link } from "react-router-dom";

export function Footer() {
  return (
    <footer className="bg-white text-[#111315]">
      <div className="border-t border-[#E5E7EB]">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-10 px-6 py-14 md:grid-cols-12 md:px-[72px]">
          <div className="md:col-span-5">
            <Link to="/" className="flex items-center gap-2.5">
              <span className="h-[22px] w-[22px] rounded-full bg-[#111315]" />
              <span className="text-[18px] font-bold tracking-[0.1em]">
                MALORA
              </span>
            </Link>
            <p className="mt-5 text-[15px] font-semibold text-[#111315]">
              Rencanakan. Rasakan. Kenang.
            </p>
            <p className="mt-2 max-w-[330px] text-[13px] leading-relaxed text-[#525866]">
              Platform kurasi wisata dan itinerary Malang Raya untuk liburan
              keluarga &amp; petualang tanpa ribet.
            </p>
          </div>

          <div className="md:col-span-2">
            <p className="text-[12px] font-semibold tracking-[0.08em] text-[#868C98]">
              TENTANG MALORA
            </p>
            <ul className="mt-4 space-y-2.5 text-[14px] font-medium text-[#111315]">
              <li>
                <Link to="/about" className="hover:text-[#0F766E]">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/destinations" className="hover:text-[#0F766E]">
                  Destinations
                </Link>
              </li>
              <li>
                <Link to="/journal" className="hover:text-[#0F766E]">
                  Journal
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <p className="text-[12px] font-semibold tracking-[0.08em] text-[#868C98]">
              DESTINASI POPULER
            </p>
            <ul className="mt-4 space-y-2.5 text-[14px] text-[#525866]">
              <li>
                <Link
                  to="/destinations/pantai-balekambang"
                  className="font-medium text-[#111315] hover:text-[#0F766E]"
                >
                  Pantai Balekambang
                </Link>
              </li>
              <li>
                <Link
                  to="/destinations/hawai-waterpark"
                  className="hover:text-[#111315]"
                >
                  Hawai Waterpark
                </Link>
              </li>
              <li>
                <Link
                  to="/destinations/jatim-park-2"
                  className="hover:text-[#111315]"
                >
                  Jatim Park 2 (Secret Zoo)
                </Link>
              </li>
              <li>
                <Link
                  to="/destinations/gunung-bromo-tumpang"
                  className="hover:text-[#111315]"
                >
                  Gunung Bromo (Tumpang)
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <p className="text-[12px] font-semibold tracking-[0.08em] text-[#868C98]">
              AKUN &amp; DUKUNGAN
            </p>
            <ul className="mt-4 space-y-2.5 text-[14px] text-[#525866]">
              <li>
                <Link to="/login" className="hover:text-[#111315]">
                  Masuk Akun
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-[#111315]">
                  Daftar Traveler
                </Link>
              </li>
              <li>
                <Link to="/my-trips" className="hover:text-[#111315]">
                  My Trips
                </Link>
              </li>
              <li>
                <Link to="/journal" className="hover:text-[#111315]">
                  Panduan Rute
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Horizon Banner with Giant Wordmark */}
      <div className="relative h-[280px] w-full overflow-hidden md:h-[360px]">
        <img
          src="/images/coastal-sunset.jpg"
          alt="Pesisir Selatan Malang Raya"
          className="h-full w-full object-cover object-center"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0) 30%, rgba(6,26,36,0.45) 100%)",
          }}
        />
        <div className="relative z-10 mx-auto flex h-full max-w-[1440px] flex-col justify-end px-6 pb-2 md:px-[72px]">
          <div className="mb-2 flex flex-col justify-between gap-2 text-[11px] font-medium tracking-[0.06em] text-white/85 sm:flex-row">
            <span>© 2026 MALORA MALANG RAYA. ALL RIGHTS RESERVED.</span>
            <span>PRIVACY POLICY • TERMS &amp; CONDITIONS • COOKIE POLICY</span>
          </div>
          <div className="select-none text-center text-[68px] font-semibold leading-none tracking-[0.12em] text-white/85 sm:text-[120px] lg:text-[188px]">
            MALORA
          </div>
        </div>
      </div>
    </footer>
  );
}
