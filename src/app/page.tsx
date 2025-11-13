import HeaderDynamic from '@/components/layout/header-dynamic';
import Footer from '@/components/layout/footer';
import HeroChatSection from '@/components/sections/hero-chat';

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <HeaderDynamic />
      <main className="flex-1">
        <HeroChatSection />
      </main>
      <Footer />
    </div>
  );
}
