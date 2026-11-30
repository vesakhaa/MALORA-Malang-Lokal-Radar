import { ArrowLeft, Check, Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function LoginPage() {
  const { login, consumePendingAction } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const rawRedirect = searchParams.get("redirectTo");
  const redirectTo =
    rawRedirect &&
    rawRedirect.startsWith("/") &&
    !rawRedirect.startsWith("//") &&
    !rawRedirect.startsWith("/\\")
      ? rawRedirect
      : "/my-trips";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(email, password, rememberMe);
      const pendingRedirect = await consumePendingAction();
      navigate(pendingRedirect || redirectTo);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Email atau password salah."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#111315]">
      <div className="mx-auto grid min-h-screen max-w-[1440px] grid-cols-1 lg:grid-cols-12">
        {/* Left Editorial Photo Card */}
        <div className="hidden p-6 lg:col-span-6 lg:block">
          <div className="relative flex h-full min-h-[720px] flex-col justify-between overflow-hidden rounded-[24px] p-8">
            <img
              src="/images/pantai-balekambang.jpg"
              alt="Pantai Balekambang Malang"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(7,19,27,0.18) 0%, rgba(7,19,27,0.85) 100%)",
              }}
            />

            <div className="relative z-10 inline-flex w-fit items-center gap-2 rounded-full border border-white/30 bg-white/15 px-3.5 py-1.5 backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-[#34D399]" />
              <span className="text-[12px] font-medium text-white">
                Jelajahi Malang Raya Tanpa Bingung
              </span>
            </div>

            <div className="relative z-10 max-w-[520px]">
              <h2 className="text-[36px] font-semibold leading-[1.2] tracking-[-0.02em] text-white">
                Selamat datang kembali,
                <br />
                penjelajah Malang Raya.
              </h2>
              <p className="mt-3 text-[14px] leading-[21px] text-white/85">
                Akses itinerary tersimpan dan destinasi favoritmu lintas Kota
                Malang, Kab. Malang, dan Kota Batu.
              </p>
              <p className="mt-6 text-[12px] font-medium text-white/65">
                Pantai Balekambang • Kab. Malang, Jawa Timur
              </p>
            </div>
          </div>
        </div>

        {/* Right Form Area */}
        <div className="flex flex-col justify-between px-6 py-8 sm:px-12 lg:col-span-6 lg:px-16">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2.5">
              <span className="h-[22px] w-[22px] rounded-full bg-[#111315]" />
              <span className="text-[18px] font-bold tracking-[0.1em]">
                MALORA
              </span>
            </Link>

            <Link
              to="/"
              className="inline-flex h-9 items-center gap-2 rounded-full border border-[#E5E7EB] bg-[#F6F7F9] px-4 text-[13px] font-medium text-[#111315] hover:bg-[#ECEFF3]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Kembali ke Beranda</span>
            </Link>
          </div>

          <div className="mx-auto my-12 w-full max-w-[440px]">
            <h1 className="text-[32px] font-semibold tracking-[-0.02em] text-[#111315]">
              Masuk ke akun Malora
            </h1>
            <p className="mt-2 text-[14px] text-[#525866]">
              Simpan rencana trip dan akses destinasi favoritmu kapan saja.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="block text-[13px] font-medium text-[#111315]">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="raka.pratama@email.com"
                  className="mt-1.5 h-12 w-full rounded-[12px] border border-[#E5E7EB] bg-[#F6F7F9] px-4 text-[14px] text-[#111315] outline-none focus:border-[#111315]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="text-[13px] font-medium text-[#111315]">
                    Password
                  </label>
                  <span className="text-[12px] font-medium text-[#0F766E]">
                    Lupa password?
                  </span>
                </div>
                <div className="relative mt-1.5">
                  <input
                    type={showPass ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan password"
                    className="h-12 w-full rounded-[12px] border border-[#E5E7EB] bg-[#F6F7F9] pl-4 pr-12 text-[14px] text-[#111315] outline-none focus:border-[#111315]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 cursor-pointer text-[#868C98] hover:text-[#111315]"
                    aria-label="Toggle password"
                  >
                    {showPass ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setRememberMe((v) => !v)}
                  className={`flex h-[18px] w-[18px] items-center justify-center rounded-[5px] border transition ${
                    rememberMe
                      ? "border-[#111315] bg-[#111315] text-white"
                      : "border-[#E5E7EB] bg-white"
                  }`}
                >
                  {rememberMe && <Check className="h-3 w-3" />}
                </button>
                <span className="text-[13px] text-[#525866]">
                  Ingat saya selama 30 hari
                </span>
              </label>

              {error && (
                <div className="rounded-[12px] border border-red-200 bg-red-50 px-4 py-2.5 text-[13px] text-[#DC2626]">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="mt-2 h-[50px] w-full cursor-pointer rounded-full bg-[#111315] text-[14px] font-semibold text-white transition hover:bg-[#272B30] disabled:opacity-60"
              >
                {loading ? "Memverifikasi..." : "Masuk ke Akun  →"}
              </button>
            </form>

            <p className="mt-7 text-center text-[14px] text-[#525866]">
              Belum punya akun Malora?{" "}
              <Link
                to={`/register?redirectTo=${encodeURIComponent(redirectTo)}`}
                className="font-semibold text-[#111315] hover:underline"
              >
                Daftar sekarang →
              </Link>
            </p>
          </div>

          <div className="text-center text-[12px] text-[#868C98] lg:text-left">
            © 2026 MALORA • Malang Raya Travel Platform
          </div>
        </div>
      </div>
    </div>
  );
}
