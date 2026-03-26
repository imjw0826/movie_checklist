import { movieCount } from "@/data/directors";

export function SetupPanel() {
  return (
    <main className="shell shell--centered">
      <section className="setup-card">
        <p className="eyebrow">Firebase Setup Required</p>
        <h1>연결만 완료하면 바로 체크리스트를 쓸 수 있습니다.</h1>
        <p className="setup-copy">
          현재 앱은 카탈로그 {movieCount}편을 포함하고 있지만, Firebase 환경 변수가 없어서 로그인과 동기화가 비활성화된 상태입니다.
        </p>
        <ol className="setup-steps">
          <li>`.env.example`을 기준으로 `.env.local`을 만듭니다.</li>
          <li>Firebase Authentication에서 이메일 로그인과 Firestore를 활성화합니다.</li>
          <li>`npm run dev`를 다시 실행합니다.</li>
        </ol>
      </section>
    </main>
  );
}
