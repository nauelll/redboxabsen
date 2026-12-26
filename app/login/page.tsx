"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Eye,
  EyeOff,
  Loader2,
  LockKeyhole,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import LaunchSplash from "@/components/LaunchSplash";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [existingUser, setExistingUser] = useState<{
    email: string;
    isAdmin: boolean;
  } | null>(null);
  const router = useRouter();

  useEffect(() => {
    let active = true;
    const supabase = createClient();

    async function checkCurrentSession() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!active || !user) return;

      const { data: adminRow } = await supabase
        .from("admin_users")
        .select("user_id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (active) {
        setExistingUser({
          email: user.email || "Akun aktif",
          isAdmin: !!adminRow,
        });
      }
    }

    checkCurrentSession();
    return () => {
      active = false;
    };
  }, []);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");

    try {
      const supabase = createClient();
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authError || !data.user) {
        setBusy(false);
        setError("Email atau password tidak cocok. Periksa kembali kredensial Anda.");
        return;
      }

      const { data: adminRow, error: adminErr } = await supabase
        .from("admin_users")
        .select("user_id")
        .eq("user_id", data.user.id)
        .maybeSingle();

      if (adminErr) {
        setBusy(false);
        setError(`Gagal memeriksa hak admin: ${adminErr.message}`);
        return;
      }

      if (!adminRow) {
        await supabase.auth.signOut();
        setBusy(false);
        setError("Akun berhasil diautentikasi, tetapi tidak memiliki hak administrator. Sesi telah ditutup.");
        return;
      }

      router.refresh();
      router.push("/dashboard");
    } catch (err) {
      setBusy(false);
      setError(
        err instanceof Error && err.message.includes("Konfigurasi Supabase")
          ? "Layanan login belum dikonfigurasi dengan benar. Hubungi administrator sistem."
          : "Tidak dapat memverifikasi login saat ini. Silakan coba lagi."
      );
    }
  }

  async function handleSignOutExisting() {
    const supabase = createClient();
    await supabase.auth.signOut();
    setExistingUser(null);
    setError("");
  }

  return (
    <main className="entry-shell">
      <LaunchSplash subtitle="Menyiapkan Menu Masuk Utama" durationMs={600} />

      <div className="entry-grid">
        {/* Minimal dark panel: keep only the public dashboard shortcut */}
        <motion.section
          className="entry-showcase"
          initial={{ opacity: 0, x: -18 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          aria-label="Akses dashboard publik"
        >
          <div className="entry-showcase-bg" />
          <div className="entry-showcase-inner entry-showcase-minimal">
            <div className="entry-brand">
              <img className="entry-logo" src="/redbox-logo.png" alt="REDBOX" />
              <div>
                <strong>REDBOX OFFICIAL</strong>
                <span>LIVE ATTENDANCE SYSTEM</span>
              </div>
            </div>
            <div className="entry-hero">
              <p className="entry-kicker">STUDIO OPERATIONS · 2026</p>
              <h1>Disiplin dalam jadwal.<br /><em>Terukur dalam performa.</em></h1>
              <p className="entry-lead">Satu tempat untuk memantau kehadiran host, melihat riwayat, dan menjaga operasional studio tetap tertata.</p>
            </div>
            <div className="entry-showcase-foot entry-showcase-minimal-foot">
              <button
                type="button"
                className="entry-public-link"
                onClick={() => router.push("/dashboard")}
              >
                <span>Lihat Dashboard Publik</span>
                <ArrowUpRight size={16} />
              </button>
              <span className="entry-foot-meta">Powered by Nauell Tech</span>
            </div>
          </div>
        </motion.section>

        {/* Right Authentication Form Panel */}
        <motion.section
          className="entry-auth-pane"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="entry-auth-card">
            <div className="entry-auth-header">
              <span className="entry-kicker-dark">
                <ShieldCheck size={14} /> Portal Administrator
              </span>
              <h2>Selamat datang kembali</h2>
              <p className="muted">
                Masuk untuk mengelola catatan absensi, menyetujui foto profil host,
                dan mengunduh rekap resmi.
              </p>
            </div>

            {existingUser && (
              <div className="session-banner">
                <div>
                  <strong>
                    {existingUser.isAdmin
                      ? "Sesi Admin Aktif"
                      : "Akun Masuk Tanpa Hak Admin"}
                  </strong>
                  <small>{existingUser.email}</small>
                </div>
                <div className="session-banner-actions">
                  {existingUser.isAdmin && (
                    <button
                      type="button"
                      className="session-go-btn"
                      onClick={() => router.push("/dashboard")}
                    >
                      Dashboard
                    </button>
                  )}
                  <button
                    type="button"
                    className="session-out-btn"
                    onClick={handleSignOutExisting}
                  >
                    <LogOut size={13} />
                    <span>Ganti Akun</span>
                  </button>
                </div>
              </div>
            )}

            <form onSubmit={login} className="entry-form">
              <label className="entry-field">
                <span>Email admin</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@redbox.id"
                  autoComplete="email"
                  required
                />
              </label>

              <label className="entry-field">
                <span>Password</span>
                <div className="password-wrap">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan password admin"
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? "Sembunyikan password" : "Lihat password"
                    }
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </label>

              <AnimatePresence mode="wait">
                {error && (
                  <motion.p
                    key="login-error"
                    className="entry-error"
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.18 }}
                  >
                    {error}
                  </motion.p>
                )}
              </AnimatePresence>

              <motion.button
                type="submit"
                className="primary-btn entry-submit"
                disabled={busy}
                whileHover={busy ? undefined : { y: -1 }}
                whileTap={busy ? undefined : { scale: 0.99 }}
              >
                {busy ? (
                  <>
                    <Loader2 size={17} className="spin-icon" />
                    <span>Memverifikasi akses...</span>
                  </>
                ) : (
                  <>
                    <span>Masuk ke Dashboard</span>
                    <ArrowRight size={17} />
                  </>
                )}
              </motion.button>
            </form>

            <div className="entry-secondary-actions">
              <button
                type="button"
                className="ghost-nav-btn"
                onClick={() => router.push("/dashboard")}
              >
                <span>Masuk tanpa login (Mode Lihat &amp; Ajukan Foto)</span>
                <ArrowUpRight size={15} />
              </button>
            </div>

            <div className="entry-auth-foot">
              <div className="entry-lock-note">
                <LockKeyhole size={14} />
                <span>Area khusus administrator REDBOX Live Attendance</span>
              </div>
              <div className="nauell-copyright">
                © {new Date().getFullYear()} <strong>Nauell Tech.</strong> All rights
                reserved.
              </div>
            </div>
          </div>
        </motion.section>
      </div>
    </main>
  );
}