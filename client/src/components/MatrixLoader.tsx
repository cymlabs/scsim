export function MatrixLoader() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-12">
      <div className="flex gap-1">
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            className="w-2 h-16 bg-primary/20 animate-pulse"
            style={{ animationDelay: `${i * 0.1}s` }}
          />
        ))}
      </div>
      <p className="text-primary animate-pulse text-xs tracking-[0.2em] uppercase">
        Establishing Link...
      </p>
    </div>
  );
}
