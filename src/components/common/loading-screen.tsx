export function LoadingScreen({ label = "불러오는 중..." }: { label?: string }) {
  return (
    <main className="shell shell--centered">
      <div className="loading-card">
        <div className="loading-dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <p className="loading-label">{label}</p>
      </div>
    </main>
  );
}
