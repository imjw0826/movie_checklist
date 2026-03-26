"use client";

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { firebaseAuth } from "@/lib/firebase/client";

const AUTH_ERROR_MESSAGES: Record<string, string> = {
  "auth/invalid-credential": "이메일 또는 비밀번호가 올바르지 않습니다.",
  "auth/user-not-found": "이메일 또는 비밀번호가 올바르지 않습니다.",
  "auth/wrong-password": "이메일 또는 비밀번호가 올바르지 않습니다.",
  "auth/email-already-in-use": "이미 사용 중인 이메일입니다.",
  "auth/weak-password": "비밀번호가 너무 짧습니다. 8자 이상을 사용해 주세요.",
  "auth/invalid-email": "유효하지 않은 이메일 형식입니다.",
  "auth/user-disabled": "비활성화된 계정입니다. 관리자에게 문의해 주세요.",
  "auth/too-many-requests": "로그인 시도가 너무 많습니다. 잠시 후 다시 시도해 주세요.",
  "auth/network-request-failed": "네트워크 오류가 발생했습니다. 연결을 확인해 주세요.",
};

export function getAuthErrorMessage(error: unknown): string {
  if (!(error instanceof Error)) {
    return "요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.";
  }
  const match = error.message.match(/\(([^)]+)\)/);
  const code = match?.[1];
  return (code && AUTH_ERROR_MESSAGES[code]) ?? "요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.";
}

export async function signUpWithEmail(email: string, password: string) {
  if (!firebaseAuth) {
    throw new Error("Firebase is not configured.");
  }

  const credential = await createUserWithEmailAndPassword(firebaseAuth, email, password);
  return credential.user;
}

export async function signInWithEmail(email: string, password: string) {
  if (!firebaseAuth) {
    throw new Error("Firebase is not configured.");
  }

  const credential = await signInWithEmailAndPassword(firebaseAuth, email, password);
  return credential.user;
}

export async function logout() {
  if (!firebaseAuth) {
    return;
  }

  await signOut(firebaseAuth);
}
