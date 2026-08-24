import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import * as WebBrowser from "expo-web-browser";
import * as AuthSession from "expo-auth-session";
import * as Google from "expo-auth-session/providers/google";
// See src/lib/firebase.ts for why this imports from @firebase/auth rather
// than the "firebase/auth" wrapper (no react-native export condition there).
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithCredential,
  signInWithCustomToken,
  signOut as firebaseSignOut,
  type User,
} from "@firebase/auth";
import { auth, isFirebaseConfigured } from "../lib/firebase";

// Required once per app so the OAuth browser tab closes itself and hands
// control back to the app after the provider redirects.
WebBrowser.maybeCompleteAuthSession();

const googleClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;
const kakaoRestApiKey = process.env.EXPO_PUBLIC_KAKAO_REST_API_KEY;
const kakaoExchangeUrl = process.env.EXPO_PUBLIC_KAKAO_TOKEN_EXCHANGE_URL;
const naverClientId = process.env.EXPO_PUBLIC_NAVER_CLIENT_ID;
const naverExchangeUrl = process.env.EXPO_PUBLIC_NAVER_TOKEN_EXCHANGE_URL;

// Kakao and Naver have no built-in Firebase provider, so the flow is:
// app gets an authorization code -> app's own backend exchanges it for a
// provider access token (needs a client secret, so it can't happen on
// device) -> that backend verifies the user and mints a Firebase custom
// token -> app signs in with that custom token. EXCHANGE_URL below points
// at that backend endpoint; until one exists these providers stay disabled.
const KAKAO_DISCOVERY: AuthSession.DiscoveryDocument = {
  authorizationEndpoint: "https://kauth.kakao.com/oauth/authorize",
  tokenEndpoint: "https://kauth.kakao.com/oauth/token",
};

const NAVER_DISCOVERY: AuthSession.DiscoveryDocument = {
  authorizationEndpoint: "https://nid.naver.com/oauth2.0/authorize",
  tokenEndpoint: "https://nid.naver.com/oauth2.0/token",
};

type AuthContextValue = {
  user: User | null;
  initializing: boolean;
  isConfigured: boolean;
  providers: { google: boolean; kakao: boolean; naver: boolean };
  signInWithGoogle: () => Promise<void>;
  signInWithKakao: () => Promise<void>;
  signInWithNaver: () => Promise<void>;
  signOutUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

async function exchangeCodeForFirebaseToken(
  exchangeUrl: string,
  code: string,
  redirectUri: string
): Promise<string> {
  const response = await fetch(exchangeUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code, redirectUri }),
  });
  if (!response.ok) {
    throw new Error("로그인 서버와 통신하는 데 실패했어요. 잠시 후 다시 시도해주세요.");
  }
  const data = (await response.json()) as { firebaseToken?: string };
  if (!data.firebaseToken) {
    throw new Error("로그인 서버 응답에 토큰이 없어요.");
  }
  return data.firebaseToken;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [initializing, setInitializing] = useState(isFirebaseConfigured);

  useEffect(() => {
    if (!auth) return;
    return onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setInitializing(false);
    });
  }, []);

  const redirectUri = AuthSession.makeRedirectUri();

  // expo-auth-session's Google hook throws synchronously at render time if
  // webClientId is missing (rather than just disabling itself), so it
  // always needs a defined value — providers.google below (and the guard
  // in signInWithGoogle) is what actually gates the feature until a real
  // client id is configured.
  const [googleRequest, , promptGoogleAsync] = Google.useIdTokenAuthRequest({
    webClientId: googleClientId ?? "unconfigured",
  });

  const [kakaoRequest, , promptKakaoAsync] = AuthSession.useAuthRequest(
    {
      clientId: kakaoRestApiKey ?? "",
      redirectUri,
      scopes: [],
      responseType: AuthSession.ResponseType.Code,
    },
    kakaoRestApiKey ? KAKAO_DISCOVERY : null
  );

  const [naverRequest, , promptNaverAsync] = AuthSession.useAuthRequest(
    {
      clientId: naverClientId ?? "",
      redirectUri,
      scopes: [],
      responseType: AuthSession.ResponseType.Code,
    },
    naverClientId ? NAVER_DISCOVERY : null
  );

  async function signInWithGoogle() {
    if (!auth || !googleClientId) {
      throw new Error("Google 로그인이 아직 설정되지 않았어요.");
    }
    const result = await promptGoogleAsync();
    if (result.type !== "success") return;
    const credential = GoogleAuthProvider.credential(result.params.id_token);
    await signInWithCredential(auth, credential);
  }

  async function signInWithKakao() {
    if (!auth || !kakaoRestApiKey || !kakaoExchangeUrl) {
      throw new Error("카카오 로그인이 아직 설정되지 않았어요.");
    }
    const result = await promptKakaoAsync();
    if (result.type !== "success") return;
    const firebaseToken = await exchangeCodeForFirebaseToken(
      kakaoExchangeUrl,
      result.params.code,
      redirectUri
    );
    await signInWithCustomToken(auth, firebaseToken);
  }

  async function signInWithNaver() {
    if (!auth || !naverClientId || !naverExchangeUrl) {
      throw new Error("네이버 로그인이 아직 설정되지 않았어요.");
    }
    const result = await promptNaverAsync();
    if (result.type !== "success") return;
    const firebaseToken = await exchangeCodeForFirebaseToken(
      naverExchangeUrl,
      result.params.code,
      redirectUri
    );
    await signInWithCustomToken(auth, firebaseToken);
  }

  async function signOutUser() {
    if (!auth) return;
    await firebaseSignOut(auth);
  }

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      initializing,
      isConfigured: isFirebaseConfigured,
      providers: {
        google: Boolean(googleClientId && googleRequest),
        kakao: Boolean(kakaoRestApiKey && kakaoExchangeUrl && kakaoRequest),
        naver: Boolean(naverClientId && naverExchangeUrl && naverRequest),
      },
      signInWithGoogle,
      signInWithKakao,
      signInWithNaver,
      signOutUser,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [user, initializing, googleRequest, kakaoRequest, naverRequest]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
