import Link from 'next/link';
import { Footer } from '@/src/components/Footer';
import { Navbar } from '@/src/components/Navbar';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F7F6F0] text-[#252B28]">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full bg-white border border-[#252B28]/10 rounded-xl p-8 text-center">
          <p className="text-xs font-mono text-[#376B4D]">404</p>
          <h1 className="text-2xl font-bold text-[#234B38] mt-2">Halaman Tidak Ditemukan</h1>
          <p className="text-sm text-[#777D78] mt-2">
            Halaman yang Anda cari tidak tersedia di portal Kalurahan Monggol.
          </p>
          <Link
            href="/"
            className="inline-flex items-center justify-center mt-6 px-5 py-2.5 min-h-[44px] rounded-lg bg-[#234B38] hover:bg-[#376B4D] text-white text-sm font-medium transition-colors"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
