'use client';

import React, { useState } from 'react';
import { ArrowLeft, Info, KeyRound, Lock, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { VillageEmblem } from '../components/VillageEmblem';
import { useVillageData } from '../context/VillageDataContext';

export const AdminAuthGate: React.FC = () => {
  const { authStatus, bootstrapAdmin, loginAdmin } = useVillageData();
  const [mode, setMode] = useState<'login' | 'bootstrap'>('login');
  const [name, setName] = useState('Admin Kalurahan Monggol');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [bootstrapToken, setBootstrapToken] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successNote, setSuccessNote] = useState<string | null>(null);

  const isLocalBootstrap = !authStatus.supabaseConfigured && authStatus.needsBootstrap;
  const isSupabaseBootstrapEligible =
    authStatus.supabaseConfigured &&
    authStatus.supabaseSchemaReady !== false &&
    authStatus.supabaseAdminBootstrapped === false;
  const showBootstrapForm = isLocalBootstrap || (isSupabaseBootstrapEligible && mode === 'bootstrap');

  const handleBootstrap = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessNote(null);

    if (!name.trim() || !email.trim()) {
      setError('Nama lengkap dan email admin wajib diisi.');
      return;
    }
    if (password.length < 12) {
      setError('Kata sandi minimal 12 karakter agar aman.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Konfirmasi kata sandi tidak cocok.');
      return;
    }
    if (authStatus.supabaseConfigured && !bootstrapToken.trim()) {
      setError('Token bootstrap server (ADMIN_BOOTSTRAP_TOKEN) wajib diisi.');
      return;
    }

    setSubmitting(true);
    try {
      await bootstrapAdmin({
        name: name.trim(),
        email: email.trim(),
        password,
        bootstrapToken: bootstrapToken.trim() || undefined,
      });
      setSuccessNote('Akun admin pertama berhasil diaktivasi. Silakan masuk.');
      setMode('login');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengaktifkan akun admin.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessNote(null);

    if (!authStatus.hasEnvPasscode && !email.trim()) {
      setError('Email admin wajib diisi.');
      return;
    }
    if (!password) {
      setError('Kata sandi admin wajib diisi.');
      return;
    }

    setSubmitting(true);
    try {
      await loginAdmin({ email: email.trim(), password });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal masuk ke dashboard.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F6F0] flex flex-col justify-center py-12 px-4 sm:px-6">
      <div className="max-w-md w-full mx-auto">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#376B4D] hover:text-[#234B38] mb-6"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Kembali ke Portal Publik</span>
        </Link>

        <div className="bg-white border border-[#252B28]/12 rounded-xl p-7 sm:p-8 shadow-sm">
          <div className="flex items-center gap-3 pb-6 border-b border-[#252B28]/10">
            <VillageEmblem className="w-9 h-9 shrink-0" />
            <div>
              <h1 className="text-lg font-bold text-[#234B38]">
                CMS Kalurahan Monggol
              </h1>
              <p className="text-xs text-[#777D78]">
                Sistem Pengelolaan Konten Pemerintah Kalurahan
              </p>
            </div>
          </div>

          {authStatus.supabaseConfigured && authStatus.supabaseSchemaReady === false && (
            <div className="mt-5 p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-950 flex items-start gap-2.5">
              <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" aria-hidden="true" />
              <div className="space-y-1.5">
                <p className="font-semibold">Belum Dapat Login — Database Belum Dimigrasi</p>
                <p className="text-amber-900/90 leading-relaxed">
                  Tabel <code className="font-mono font-semibold">admin_users</code> dan{' '}
                  <code className="font-mono font-semibold">public_*</code> views belum ada di Supabase.
                </p>
                <ol className="list-decimal list-inside space-y-1 text-amber-900/90 leading-relaxed">
                  <li>
                    Buka <strong>Supabase SQL Editor</strong> lalu jalankan{' '}
                    <code className="font-mono font-semibold">supabase/schema.sql</code> dan{' '}
                    <code className="font-mono font-semibold">supabase/seed.sql</code>.
                  </li>
                  <li>
                    Setelah migrasi selesai, aktifkan akun admin pertama melalui tab{' '}
                    <strong>Aktivasi Admin</strong> (dengan{' '}
                    <code className="font-mono">ADMIN_BOOTSTRAP_TOKEN</code>) atau daftarkan user Auth di{' '}
                    <strong>Supabase Dashboard</strong>.
                  </li>
                </ol>
              </div>
            </div>
          )}

          {isSupabaseBootstrapEligible && (
            <div className="mt-5 space-y-3">
              <div className="p-3.5 rounded-lg bg-[#EAECE2] text-xs text-[#234B38] flex items-start gap-2.5">
                <Info className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1">
                  <p className="font-semibold">Akun Admin Pertama Belum Diaktivasi</p>
                  <p className="text-[#252B28]/80 leading-relaxed">
                    Database sudah siap, tetapi belum ada akun admin terdaftar. Aktivasi satu kali dapat dilakukan melalui tab <strong>Aktivasi Admin</strong> (memerlukan <code className="font-mono">ADMIN_BOOTSTRAP_TOKEN</code>) atau via SQL Editor Supabase.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-[#F7F6F0] border border-[#252B28]/10">
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setMode('login');
                  }}
                  className={`py-2 px-3 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                    mode === 'login'
                      ? 'bg-[#234B38] text-white'
                      : 'text-[#252B28]/80 hover:text-[#234B38]'
                  }`}
                >
                  Masuk Admin
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setMode('bootstrap');
                  }}
                  className={`py-2 px-3 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                    mode === 'bootstrap'
                      ? 'bg-[#234B38] text-white'
                      : 'text-[#252B28]/80 hover:text-[#234B38]'
                  }`}
                >
                  Aktivasi Admin
                </button>
              </div>
            </div>
          )}

          {successNote && (
            <p className="mt-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-900">
              {successNote}
            </p>
          )}

          {showBootstrapForm ? (
            <form onSubmit={handleBootstrap} className="mt-6 space-y-4">
              <div className="p-3.5 rounded-lg bg-[#EAECE2] text-xs text-[#234B38] flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <span className="font-semibold">
                    {authStatus.supabaseConfigured
                      ? 'Aktivasi Admin Pertama (Supabase):'
                      : 'Aktivasi Pertama Kali (Mode Lokal):'}
                  </span>{' '}
                  Buat akun pengelola pertama untuk mengakses dashboard CMS Kalurahan Monggol.
                </div>
              </div>

              <div>
                <label htmlFor="boot-name" className="block text-sm font-medium text-[#252B28] mb-1">
                  Nama Pengelola
                </label>
                <input
                  id="boot-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-[#252B28]/15 rounded-lg text-sm focus:border-[#376B4D] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="boot-email" className="block text-sm font-medium text-[#252B28] mb-1">
                  Email Admin
                </label>
                <input
                  id="boot-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@monggol.id"
                  className="w-full px-3.5 py-2.5 bg-white border border-[#252B28]/15 rounded-lg text-sm focus:border-[#376B4D] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="boot-pass" className="block text-sm font-medium text-[#252B28] mb-1">
                  Kata Sandi Baru (min. 12 karakter)
                </label>
                <input
                  id="boot-pass"
                  type="password"
                  required
                  minLength={12}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-[#252B28]/15 rounded-lg text-sm focus:border-[#376B4D] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="boot-confirm" className="block text-sm font-medium text-[#252B28] mb-1">
                  Ulangi Kata Sandi
                </label>
                <input
                  id="boot-confirm"
                  type="password"
                  required
                  minLength={12}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-[#252B28]/15 rounded-lg text-sm focus:border-[#376B4D] focus:outline-none"
                />
              </div>

              {authStatus.supabaseConfigured && (
                <div>
                  <label
                    htmlFor="boot-token"
                    className="flex items-center gap-1.5 text-sm font-medium text-[#252B28] mb-1"
                  >
                    <KeyRound className="w-3.5 h-3.5 text-[#376B4D]" aria-hidden="true" />
                    <span>Token Bootstrap Server</span>
                  </label>
                  <input
                    id="boot-token"
                    type="password"
                    required
                    value={bootstrapToken}
                    onChange={(e) => setBootstrapToken(e.target.value)}
                    placeholder="Nilai ADMIN_BOOTSTRAP_TOKEN"
                    className="w-full px-3.5 py-2.5 bg-white border border-[#252B28]/15 rounded-lg text-sm focus:border-[#376B4D] focus:outline-none"
                  />
                </div>
              )}

              {error && (
                <p className="text-xs font-medium text-[#DC2626]" role="alert">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 px-4 min-h-[44px] rounded-lg bg-[#234B38] hover:bg-[#376B4D] text-white text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer"
              >
                {submitting ? 'Mengaktifkan Akun...' : 'Aktifkan & Masuk Dashboard'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div className="flex items-center gap-2 text-xs font-medium text-[#376B4D]">
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Masuk dengan akun pengelola terverifikasi</span>
              </div>

              {!authStatus.hasEnvPasscode && (
                <div>
                  <label htmlFor="login-email" className="block text-sm font-medium text-[#252B28] mb-1">
                    Email Admin
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@monggol.id"
                    className="w-full px-3.5 py-2.5 bg-white border border-[#252B28]/15 rounded-lg text-sm focus:border-[#376B4D] focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label htmlFor="login-password" className="block text-sm font-medium text-[#252B28] mb-1">
                  Kata Sandi
                </label>
                <input
                  id="login-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-[#252B28]/15 rounded-lg text-sm focus:border-[#376B4D] focus:outline-none"
                />
              </div>

              {error && (
                <p className="text-xs font-medium text-[#DC2626]" role="alert">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 px-4 min-h-[44px] rounded-lg bg-[#234B38] hover:bg-[#376B4D] text-white text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer"
              >
                {submitting ? 'Memverifikasi...' : 'Masuk Dashboard Admin'}
              </button>
            </form>
          )}

          <div className="mt-6 pt-5 border-t border-[#252B28]/10 text-[11px] text-[#777D78] space-y-1">
            <div>
              Basis Data:{' '}
              <span className="font-medium text-[#252B28]">
                {authStatus.supabaseConfigured
                  ? authStatus.supabaseSchemaReady === false
                    ? 'Supabase Terhubung (Menunggu Migrasi SQL)'
                    : 'Supabase PostgreSQL Aktif'
                  : 'Penyimpanan Lokal'}
              </span>
            </div>
            <div>
              Penyimpanan Media:{' '}
              <span className="font-medium text-[#252B28]">
                {authStatus.cloudinaryConfigured ? 'Cloudinary Server Terhubung' : 'Penyimpanan Lokal Aman'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
