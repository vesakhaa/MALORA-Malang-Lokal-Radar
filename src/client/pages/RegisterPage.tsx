import { ArrowLeft, Check } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function RegisterPage() {
  const { register, consumePendingAction } = useAuth();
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

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [originCity, setOriginCity] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreed, setAgreed] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!agreed) {
      setError("Silakan setujui Syarat & Ketentuan terlebih dahulu.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Konfirmasi password tidak cocok.");
      return;
    }

    setLoading(true);
    try {
      await register({
        fullName,
        email,
        originCity,
        password,
        confirmPassword,
      });
      const pendingRedirect = await consumePendingAction();
      navigate(pendingRedirect || redirectTo);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Pendaftaran gagal. Periksa input Anda."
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
          <div className="relative flex h-full min-h-[760px] flex-col justify-between overflow-hidden rounded-[24px] p-8">
            <img
              src="/images/gunung-bromo.jpg"
              alt="Gunung Bromo via Tumpang Malang"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(10,17,24,0.18) 0%, rgba(10,17,24,0.88) 100%)",
              }}
            />

            <div className="relative z-10 inline-flex w-fit items-center gap-2 rounded-full border border-white/30 bg-white/15 px-3.5 py-1.5 backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-[#34D399]" />
              <span className="text-[12px] font-medium text-white">
                Gratis untuk Semua Wisatawan
              </span>
            </div>

            <div className="relative z-10 max-w-[540px]">
              <h2 className="text-[36px] font-semibold leading-[1.2] tracking-[-0.02em] text-white">
                Rancang liburan Malang
                <br />
                lebih terarah &amp; hemat waktu.
              </h2>

              <ul className="mt-5 space-y-2.5 text-[14px] font-medium text-white/90">
                <li>✓ Rekomendasi rute otomatis per zona wilayah Malang Raya</li>
                <li>✓ Kalkulator estimasi tiket &amp; parkir secara transparan</li>
                <li>✓ Simpan daftar pantai, waterpark, &amp; taman edukasi favorit</li>
              </ul>

              <p className="mt-8 text-[12px] font-medium text-white/65">
                Gunung Bromo via Tumpang • Kab. Malang, Jawa Timur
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

          <div className="mx-auto my-8 w-full max-w-[440px]">
            <h1 className="text-[32px] font-semibold tracking-[-0.02em] text-[#111315]">
              Buat akun Malora baru
            </h1>
            <p className="mt-2 text-[14px] text-[#525866]">
              Mulai susun rute terbaik dari Pantai Balekambang hingga Jatim Park.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="block text-[13px] font-medium text-[#111315]">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Raka Mahendra"
                  className="mt-1.5 h-[46px] w-full rounded-[12px] border border-[#E5E7EB] bg-[#F6F7F9] px-4 text-[14px] text-[#111315] outline-none focus:border-[#111315]"
                />
              </div>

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
                  className="mt-1.5 h-[46px] w-full rounded-[12px] border border-[#E5E7EB] bg-[#F6F7F9] px-4 text-[14px] text-[#111315] outline-none focus:border-[#111315]"
                />
              </div>

              <div>
                <label className="block text-[13px] font-medium text-[#111315]">
                  Kota Asal (Opsional)
                </label>
                <input
                  type="text"
                  value={originCity}
                  onChange={(e) => setOriginCity(e.target.value)}
                  placeholder="Surabaya, Jawa Timur"
                  className="mt-1.5 h-[46px] w-full rounded-[12px] border border-[#E5E7EB] bg-[#F6F7F9] px-4 text-[14px] text-[#111315] outline-none focus:border-[#111315]"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-[13px] font-medium text-[#111315]">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min. 8 karakter"
                    className="mt-1.5 h-[46px] w-full rounded-[12px] border border-[#E5E7EB] bg-[#F6F7F9] px-4 text-[13px] text-[#111315] outline-none focus:border-[#111315]"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-[#111315]">
                    Konfirmasi Password
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Ulangi password"
                    className="mt-1.5 h-[46px] w-full rounded-[12px] border border-[#E5E7EB] bg-[#F6F7F9] px-4 text-[13px] text-[#111315] outline-none focus:border-[#111315]"
                  />
                </div>
              </div>
              <p className="text-[12px] text-[#868C98]">
                Minimal 8 karakter dengan kombinasi huruf dan angka.
              </p>

              <label className="flex cursor-pointer items-start gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setAgreed((v) => !v)}
                  className={`mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[5px] border transition ${
                    agreed
                      ? "border-[#111315] bg-[#111315] text-white"
                      : "border-[#E5E7EB] bg-white"
                  }`}
                >
                  {agreed && <Check className="h-3 w-3" />}
                </button>
                <span className="text-[12px] leading-[18px] text-[#525866]">
                  Saya menyetujui Syarat &amp; Ketentuan serta Kebijakan Privasi
                  Malora.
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
                className="h-[50px] w-full cursor-pointer rounded-full bg-[#111315] text-[14px] font-semibold text-white transition hover:bg-[#272B30] disabled:opacity-60"
              >
                {loading
                  ? "Mendaftarkan Akun..."
                  : "Daftar & Mulai Rencanakan  →"}
              </button>
            </form>

            <p className="mt-6 text-center text-[14px] text-[#525866]">
              Sudah punya akun Malora?{" "}
              <Link
                to={`/login?redirectTo=${encodeURIComponent(redirectTo)}`}
                className="font-semibold text-[#111315] hover:underline"
              >
                Masuk di sini →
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
