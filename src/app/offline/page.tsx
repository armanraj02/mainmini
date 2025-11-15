export const metadata = {
  title: 'Offline - FarmChat AI',
};

export default function OfflinePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6 text-center text-white">
      <div className="rounded-3xl border border-white/10 bg-white/10 p-10 backdrop-blur-md">
        <h1 className="text-3xl font-semibold">You&apos;re offline</h1>
        <p className="mt-4 max-w-md text-base opacity-80">
          Don&apos;t worry—your dashboard will be right here when you reconnect. Re-open
          the app once you&apos;re back online to continue exploring ocean insights with
          AI assistance.
        </p>
      </div>
      <p className="text-sm opacity-60">Tip: add FarmChat AI to your home screen to access it like an app.</p>
    </main>
  );
}

