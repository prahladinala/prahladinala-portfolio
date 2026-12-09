export function FloatingBlobs() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 overflow-hidden pointer-events-none -z-10"
    >
      <div className="animate-blob absolute top-1/4 -left-10 w-72 h-72 bg-primary/30 rounded-full mix-blend-multiply filter blur-3xl opacity-30 dark:opacity-20 will-change-transform" />
      <div className="animate-blob-delayed absolute top-1/3 right-10 w-96 h-96 bg-purple-500/20 rounded-full mix-blend-multiply filter blur-3xl opacity-30 dark:opacity-20 will-change-transform" />
    </div>
  );
}
