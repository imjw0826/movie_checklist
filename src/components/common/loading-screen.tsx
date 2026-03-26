export function LoadingScreen({ label = "불러오는 중..." }: { label?: string }) {
  return (
    <main className="shell shell--centered">
      <div className="loading-card">
        <div className="spinner" aria-hidden="true" />
        <p>{label}</p>
      </div>
    </main>
  );
}
