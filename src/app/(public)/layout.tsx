import { Footer } from '@/src/components/Footer';
import { Navbar } from '@/src/components/Navbar';
import { PublicErrorBanner } from '@/src/components/PublicErrorBanner';

export const dynamic = 'force-dynamic';

export default function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen flex flex-col bg-[#F7F6F0] text-[#252B28]">
      <Navbar />
      <PublicErrorBanner />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
