/** Brand splash, always on black. Replace the wordmark with the Canva logo when it is ready. */
export function SplashScreen() {
  return (
    <div
      role="status"
      aria-label="Yzelle Active is loading"
      className="flex min-h-screen flex-col items-center justify-center bg-brand-black text-brand-offwhite"
    >
      <p className="font-display text-3xl font-medium uppercase tracking-brand">
        Yzelle <span className="text-brand-gold">Active</span>
      </p>
      <span aria-hidden className="mt-5 block h-px w-16 bg-brand-gold" />
      <p className="mt-5 text-xs font-medium uppercase tracking-[0.32em] text-brand-stone">Move. Train. Become.</p>
    </div>
  );
}
