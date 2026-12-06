import { createServerFn } from "@tanstack/react-start";
import {
  type AssetTargetConfig,
  getUserPortfolioByUid,
  identifyUserPortfolio,
  saveUserPortfolioByUid,
  type UserProfilePayload,
} from "../db/users.ts";
import { adminAuth } from "./firebase-admin.ts";

const DEFAULT_FALLBACK_UID = "wilton-radarb3-default";
const DEFAULT_FALLBACK_EMAIL = "camera3.tuca@gmail.com";

async function resolveAuthenticatedIdentity(input?: {
  idToken?: string | null;
  uid?: string | null;
  email?: string | null;
  whatsappNumber?: string | null;
}): Promise<{
  uid: string;
  email: string;
  whatsappNumber: string | null;
  isFirebaseVerified: boolean;
}> {
  const token = (input?.idToken ?? "").trim();
  if (token) {
    try {
      const decoded = await adminAuth.verifyIdToken(token);
      return {
        uid: decoded.uid,
        email: decoded.email ?? input?.email ?? DEFAULT_FALLBACK_EMAIL,
        whatsappNumber: (input?.whatsappNumber ?? "").trim() || null,
        isFirebaseVerified: true,
      };
    } catch (error) {
      console.error("Failed to verify Firebase ID token:", error);
    }
  }
  return {
    uid: (input?.uid ?? "").trim() || DEFAULT_FALLBACK_UID,
    email: (input?.email ?? "").trim() || DEFAULT_FALLBACK_EMAIL,
    whatsappNumber: (input?.whatsappNumber ?? "").trim() || null,
    isFirebaseVerified: false,
  };
}

export const fetchPortfolioFromDb = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const data = (input ?? {}) as {
      idToken?: string | null;
      uid?: string | null;
      email?: string | null;
      whatsappNumber?: string | null;
    };
    return {
      idToken: data.idToken ?? null,
      uid: data.uid ?? null,
      email: data.email ?? null,
      whatsappNumber: data.whatsappNumber ?? null,
    };
  })
  .handler(
    async ({
      data,
    }): Promise<{
      ok: boolean;
      profile?: UserProfilePayload;
      error?: string;
    }> => {
      try {
        const identity = await resolveAuthenticatedIdentity(data);
        const profile = await getUserPortfolioByUid(
          identity.uid,
          identity.email,
          identity.whatsappNumber,
        );
        return { ok: true, profile };
      } catch (error) {
        console.error("Failed to load user portfolio from Cloud SQL:", error);
        return {
          ok: false,
          error:
            error instanceof Error
              ? error.message
              : "Não foi possível carregar os dados no momento.",
        };
      }
    },
  );

export const identifyUserInDb = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const data = (input ?? {}) as {
      idToken?: string | null;
      uid?: string | null;
      email?: string | null;
      whatsappNumber?: string | null;
    };
    return {
      idToken: data.idToken ?? null,
      uid: data.uid ?? null,
      email: data.email ?? null,
      whatsappNumber: data.whatsappNumber ?? null,
    };
  })
  .handler(
    async ({
      data,
    }): Promise<{
      ok: boolean;
      found: boolean;
      profile?: UserProfilePayload;
      error?: string;
    }> => {
      try {
        let verifiedUid = (data.uid ?? "").trim() || null;
        let verifiedEmail = (data.email ?? "").trim() || null;
        const token = (data.idToken ?? "").trim();

        if (token) {
          try {
            const decoded = await adminAuth.verifyIdToken(token);
            verifiedUid = decoded.uid;
            verifiedEmail = decoded.email ?? verifiedEmail;
          } catch (error) {
            console.error("Failed to verify Firebase ID token:", error);
          }
        }

        const profile = await identifyUserPortfolio({
          uid: verifiedUid,
          email: verifiedEmail,
          whatsappNumber: (data.whatsappNumber ?? "").trim() || null,
        });

        if (!profile) {
          return {
            ok: true,
            found: false,
            error:
              "Nenhum cadastro encontrado para este WhatsApp ou E-mail. Preencha seu cadastro para salvar seus ativos!",
          };
        }

        return { ok: true, found: true, profile };
      } catch (error) {
        console.error("Failed to identify user in Cloud SQL:", error);
        return {
          ok: false,
          found: false,
          error:
            error instanceof Error
              ? error.message
              : "Não foi possível consultar o banco de dados no momento.",
        };
      }
    },
  );

export const savePortfolioToDb = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const data = (input ?? {}) as {
      idToken?: string | null;
      uid?: string | null;
      email?: string | null;
      investorName?: string;
      whatsappNumber?: string;
      swingThresholdPct?: number;
      dailyClosingTime?: string;
      hourlyDispatch?: boolean;
      onboarded?: boolean;
      monitoredTickers?: string[];
      assetTargets?: Record<string, AssetTargetConfig>;
    };
    return {
      idToken: data.idToken ?? null,
      uid: data.uid ?? null,
      email: data.email ?? null,
      investorName:
        String(data.investorName ?? "Wilton de P. Soares Jr").trim() ||
        "Investidor",
      whatsappNumber:
        String(data.whatsappNumber ?? "+55 62 94263-2021").trim() ||
        "+55 62 94263-2021",
      swingThresholdPct: Number(data.swingThresholdPct) || 2,
      dailyClosingTime: String(data.dailyClosingTime ?? "18:15"),
      hourlyDispatch: Boolean(data.hourlyDispatch ?? true),
      onboarded: Boolean(data.onboarded ?? true),
      monitoredTickers: Array.isArray(data.monitoredTickers)
        ? data.monitoredTickers
            .map((t) => String(t).trim().toUpperCase())
            .filter(Boolean)
        : [],
      assetTargets:
        data.assetTargets && typeof data.assetTargets === "object"
          ? data.assetTargets
          : {},
    };
  })
  .handler(
    async ({
      data,
    }): Promise<{
      ok: boolean;
      profile?: UserProfilePayload;
      error?: string;
    }> => {
      try {
        const identity = await resolveAuthenticatedIdentity({
          idToken: data.idToken,
          uid: data.uid,
          email: data.email,
          whatsappNumber: data.whatsappNumber,
        });
        const profile = await saveUserPortfolioByUid({
          uid: identity.uid,
          email: (data.email ?? "").trim() || identity.email,
          investorName: data.investorName,
          whatsappNumber: data.whatsappNumber,
          swingThresholdPct: data.swingThresholdPct,
          dailyClosingTime: data.dailyClosingTime,
          hourlyDispatch: data.hourlyDispatch,
          onboarded: data.onboarded,
          monitoredTickers: data.monitoredTickers,
          assetTargets: data.assetTargets,
          isFirebaseVerified: identity.isFirebaseVerified,
        });
        return { ok: true, profile };
      } catch (error) {
        console.error("Failed to save user portfolio to Cloud SQL:", error);
        return {
          ok: false,
          error:
            error instanceof Error
              ? error.message
              : "Não foi possível salvar os dados no momento.",
        };
      }
    },
  );
