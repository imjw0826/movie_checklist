"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { useAuth } from "@/components/providers/auth-provider";
import { useToast } from "@/components/providers/toast-provider";
import { signInWithEmail, signUpWithEmail, getAuthErrorMessage } from "@/lib/firebase/auth";

export function LoginPanel() {
  const { isConfigured, isLoading, user } = useAuth();
  const { pushToast } = useToast();
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && user) {
      router.replace("/");
    }
  }, [isLoading, router, user]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setStatusMessage(null);

    try {
      if (mode === "signup") {
        if (password !== confirmPassword) {
          throw new Error("비밀번호 확인이 일치하지 않습니다.");
        }

        await signUpWithEmail(email, password);
        setStatusMessage("회원가입이 완료되었습니다.");
        pushToast("회원가입이 완료되었습니다.", "success");
      } else {
        await signInWithEmail(email, password);
        setStatusMessage("로그인되었습니다.");
        pushToast("로그인되었습니다.", "success");
      }

      router.replace("/");
    } catch (error) {
      const message = getAuthErrorMessage(error);
      setStatusMessage(message);
      pushToast(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="shell shell--centered">
      <section className="login-card">
        <p className="eyebrow">Director Index</p>
        <h1>감독 체크리스트에 로그인</h1>
        <p className="login-copy">
          이메일과 비밀번호로 회원가입하거나 로그인해서 감상 기록을 동기화합니다.
        </p>

        <div className="auth-mode-switch" role="tablist" aria-label="인증 방식">
          <button
            type="button"
            className={mode === "signin" ? "auth-mode auth-mode--active" : "auth-mode"}
            onClick={() => setMode("signin")}
          >
            로그인
          </button>
          <button
            type="button"
            className={mode === "signup" ? "auth-mode auth-mode--active" : "auth-mode"}
            onClick={() => setMode("signup")}
          >
            회원가입
          </button>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <label className="field-label" htmlFor="email">
            이메일
          </label>
          <input
            id="email"
            type="email"
            className="text-input"
            placeholder="name@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            autoComplete="email"
            disabled={!isConfigured || isSubmitting}
          />

          <label className="field-label" htmlFor="password">
            비밀번호
          </label>
          <input
            id="password"
            type="password"
            className="text-input"
            placeholder="8자 이상"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            minLength={8}
            autoComplete={mode === "signup" ? "new-password" : "current-password"}
            disabled={!isConfigured || isSubmitting}
          />

          {mode === "signup" ? (
            <>
              <label className="field-label" htmlFor="confirm-password">
                비밀번호 확인
              </label>
              <input
                id="confirm-password"
                type="password"
                className="text-input"
                placeholder="비밀번호를 다시 입력"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                required
                minLength={8}
                autoComplete="new-password"
                disabled={!isConfigured || isSubmitting}
              />
            </>
          ) : null}

          <button className="primary-button" type="submit" disabled={!isConfigured || isSubmitting}>
            {isSubmitting ? "처리 중..." : mode === "signup" ? "회원가입" : "로그인"}
          </button>
        </form>

        {statusMessage ? <p className="status-message">{statusMessage}</p> : null}
        {!isConfigured ? <p className="status-message">Firebase 환경 변수가 비어 있어 로그인을 시작할 수 없습니다.</p> : null}

        <div className="login-footer">
          <Link href="/" className="ghost-link">
            홈으로
          </Link>
        </div>
      </section>
    </main>
  );
}
