import { eq, sql } from "drizzle-orm";
import { db } from "./index.ts";
import { monitoredAssets, users } from "./schema.ts";

export interface AssetTargetConfig {
  ceilingTarget?: number;
  floorStop?: number;
}

export interface UserProfilePayload {
  uid: string;
  email: string;
  investorName: string;
  whatsappNumber: string;
  swingThresholdPct: number;
  dailyClosingTime: string;
  hourlyDispatch: boolean;
  onboarded: boolean;
  monitoredTickers: string[];
  assetTargets: Record<string, AssetTargetConfig>;
}

const OWNER_DEFAULT_UID = "wilton-radarb3-default";
const OWNER_DEFAULT_EMAIL = "camera3.tuca@gmail.com";
const OWNER_DEFAULT_PHONE_SUFFIX = "62942632021";

export function normalizePhoneDigits(phone?: string | null): string {
  const digits = (phone ?? "").replace(/\D/g, "");
  if (digits.startsWith("55") && digits.length >= 12) {
    return digits.slice(2);
  }
  return digits;
}

export function normalizeEmail(email?: string | null): string {
  return (email ?? "").trim().toLowerCase();
}

export function buildDeterministicUid(args: {
  uid?: string | null;
  email?: string | null;
  whatsappNumber?: string | null;
  isFirebaseVerified?: boolean;
}): string {
  const rawUid = (args.uid ?? "").trim();
  const cleanEmail = normalizeEmail(args.email);
  const phoneDigits = normalizePhoneDigits(args.whatsappNumber);

  // If authenticated via Firebase Auth, use the verified Firebase UID
  if (args.isFirebaseVerified && rawUid) {
    return rawUid;
  }

  // Check if this identity belongs to the default owner profile
  const isOwnerEmail = cleanEmail === OWNER_DEFAULT_EMAIL;
  const isOwnerPhone =
    phoneDigits.length >= 10 &&
    phoneDigits.endsWith(OWNER_DEFAULT_PHONE_SUFFIX);

  if (isOwnerEmail && (!phoneDigits || isOwnerPhone)) {
    return OWNER_DEFAULT_UID;
  }

  // If a custom non-default UID is already assigned and matches the current user, keep it
  if (rawUid && rawUid !== OWNER_DEFAULT_UID) {
    // Only keep rawUid if user didn't switch to a completely different phone/email
    if (rawUid.startsWith("wa-") && phoneDigits.length >= 10) {
      return `wa-${phoneDigits}`;
    }
    if (rawUid.startsWith("email-") && cleanEmail && !isOwnerEmail) {
      return `email-${cleanEmail.replace(/[^a-z0-9._-]/g, "_")}`;
    }
    return rawUid;
  }

  // For any new user registering with their own WhatsApp or E-mail, generate a distinct UID
  if (phoneDigits.length >= 10 && !isOwnerPhone) {
    return `wa-${phoneDigits}`;
  }
  if (cleanEmail && !isOwnerEmail) {
    return `email-${cleanEmail.replace(/[^a-z0-9._-]/g, "_")}`;
  }

  return rawUid || OWNER_DEFAULT_UID;
}

async function buildPayloadFromUserRow(
  userRow: typeof users.$inferSelect,
): Promise<UserProfilePayload> {
  const assetRows = await db
    .select()
    .from(monitoredAssets)
    .where(eq(monitoredAssets.userId, userRow.id));

  const assetTargets: Record<string, AssetTargetConfig> = {};
  for (const row of assetRows) {
    const ceiling = row.ceilingTarget ? Number(row.ceilingTarget) : undefined;
    const floor = row.floorStop ? Number(row.floorStop) : undefined;
    if (
      (ceiling !== undefined && !Number.isNaN(ceiling)) ||
      (floor !== undefined && !Number.isNaN(floor))
    ) {
      assetTargets[row.ticker] = {
        ...(ceiling !== undefined && !Number.isNaN(ceiling)
          ? { ceilingTarget: ceiling }
          : {}),
        ...(floor !== undefined && !Number.isNaN(floor)
          ? { floorStop: floor }
          : {}),
      };
    }
  }

  return {
    uid: userRow.uid,
    email: userRow.email,
    investorName: userRow.investorName,
    whatsappNumber: userRow.whatsappNumber,
    swingThresholdPct: Number(userRow.swingThresholdPct) || 2,
    dailyClosingTime: userRow.dailyClosingTime,
    hourlyDispatch: userRow.hourlyDispatch,
    onboarded: userRow.onboarded,
    monitoredTickers: assetRows.map((row) => row.ticker),
    assetTargets,
  };
}

export async function findExistingUserByIdentity(args: {
  uid?: string | null;
  email?: string | null;
  whatsappNumber?: string | null;
}): Promise<typeof users.$inferSelect | null> {
  const rawUid = (args.uid ?? "").trim();
  const cleanEmail = normalizeEmail(args.email);
  const phoneDigits = normalizePhoneDigits(args.whatsappNumber);

  // 1. Exact UID lookup if non-empty
  if (rawUid) {
    const byUid = await db
      .select()
      .from(users)
      .where(eq(users.uid, rawUid))
      .limit(1);
    if (byUid[0]) {
      return byUid[0];
    }
  }

  // 2. Lookup by WhatsApp digits (last 10-11 digits)
  if (phoneDigits.length >= 10) {
    const suffix = phoneDigits.slice(-10);
    const byPhone = await db
      .select()
      .from(users)
      .where(
        sql`regexp_replace(${users.whatsappNumber}, '\\D', '', 'g') LIKE ${"%" + suffix}`,
      )
      .limit(1);
    if (byPhone[0]) {
      return byPhone[0];
    }
  }

  // 3. Lookup by case-insensitive email
  if (cleanEmail) {
    const byEmail = await db
      .select()
      .from(users)
      .where(sql`lower(${users.email}) = ${cleanEmail}`)
      .limit(1);
    if (byEmail[0]) {
      return byEmail[0];
    }
  }

  return null;
}

export async function identifyUserPortfolio(args: {
  uid?: string | null;
  email?: string | null;
  whatsappNumber?: string | null;
}): Promise<UserProfilePayload | null> {
  try {
    const existing = await findExistingUserByIdentity(args);
    if (!existing) {
      return null;
    }
    return await buildPayloadFromUserRow(existing);
  } catch (error) {
    console.error("Database query failed in identifyUserPortfolio:", error);
    throw new Error("Database query failed. Please try again later.", {
      cause: error,
    });
  }
}

export async function getOrCreateUser(uid: string, email: string) {
  try {
    const existing = await findExistingUserByIdentity({ uid, email });
    if (existing) {
      return existing;
    }

    const result = await db
      .insert(users)
      .values({
        uid,
        email,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email,
          updatedAt: new Date(),
        },
      })
      .returning();

    return result[0]!;
  } catch (error) {
    console.error("Database query failed in getOrCreateUser:", error);
    throw new Error("Database query failed. Please try again later.", {
      cause: error,
    });
  }
}

export async function getUserPortfolioByUid(
  uid: string,
  email = OWNER_DEFAULT_EMAIL,
  whatsappNumber?: string | null,
): Promise<UserProfilePayload> {
  try {
    const existing = await findExistingUserByIdentity({
      uid,
      email,
      whatsappNumber,
    });
    const userRow = existing ?? (await getOrCreateUser(uid, email));
    return await buildPayloadFromUserRow(userRow);
  } catch (error) {
    console.error("Database query failed in getUserPortfolioByUid:", error);
    throw new Error("Database query failed. Please try again later.", {
      cause: error,
    });
  }
}

export async function saveUserPortfolioByUid(args: {
  uid: string;
  email: string;
  investorName: string;
  whatsappNumber: string;
  swingThresholdPct: number;
  dailyClosingTime: string;
  hourlyDispatch: boolean;
  onboarded: boolean;
  monitoredTickers: string[];
  assetTargets?: Record<string, AssetTargetConfig>;
  isFirebaseVerified?: boolean;
}): Promise<UserProfilePayload> {
  try {
    const resolvedUid = buildDeterministicUid({
      uid: args.uid,
      email: args.email,
      whatsappNumber: args.whatsappNumber,
      isFirebaseVerified: args.isFirebaseVerified,
    });

    // If user is not the default owner and left the placeholder owner email, store a clean user email
    const cleanEmailInput = normalizeEmail(args.email);
    const phoneDigits = normalizePhoneDigits(args.whatsappNumber);
    const effectiveEmail =
      resolvedUid !== OWNER_DEFAULT_UID &&
      cleanEmailInput === OWNER_DEFAULT_EMAIL
        ? `${phoneDigits || resolvedUid}@radarb3.user`
        : args.email.trim() || `${phoneDigits || resolvedUid}@radarb3.user`;

    // Check if this user already exists by UID, phone, or custom email
    let targetUid = resolvedUid;
    if (resolvedUid !== OWNER_DEFAULT_UID) {
      const existing = await findExistingUserByIdentity({
        uid: resolvedUid,
        email:
          cleanEmailInput !== OWNER_DEFAULT_EMAIL ? cleanEmailInput : null,
        whatsappNumber: args.whatsappNumber,
      });
      if (existing && existing.uid !== OWNER_DEFAULT_UID) {
        targetUid = existing.uid;
      }
    }

    const upserted = await db
      .insert(users)
      .values({
        uid: targetUid,
        email: effectiveEmail,
        investorName: args.investorName,
        whatsappNumber: args.whatsappNumber,
        swingThresholdPct: String(args.swingThresholdPct),
        dailyClosingTime: args.dailyClosingTime,
        hourlyDispatch: args.hourlyDispatch,
        onboarded: args.onboarded,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email: effectiveEmail,
          investorName: args.investorName,
          whatsappNumber: args.whatsappNumber,
          swingThresholdPct: String(args.swingThresholdPct),
          dailyClosingTime: args.dailyClosingTime,
          hourlyDispatch: args.hourlyDispatch,
          onboarded: args.onboarded,
          updatedAt: new Date(),
        },
      })
      .returning();

    const userRow = upserted[0]!;

    await db
      .delete(monitoredAssets)
      .where(eq(monitoredAssets.userId, userRow.id));

    const uniqueTickers = Array.from(
      new Set(
        args.monitoredTickers
          .map((t) => t.trim().toUpperCase())
          .filter(Boolean),
      ),
    );

    if (uniqueTickers.length > 0) {
      await db.insert(monitoredAssets).values(
        uniqueTickers.map((ticker) => {
          const targetCfg = args.assetTargets?.[ticker];
          return {
            userId: userRow.id,
            userUid: userRow.uid,
            ticker,
            ceilingTarget:
              targetCfg?.ceilingTarget !== undefined
                ? String(targetCfg.ceilingTarget)
                : null,
            floorStop:
              targetCfg?.floorStop !== undefined
                ? String(targetCfg.floorStop)
                : null,
          };
        }),
      );
    }

    return await buildPayloadFromUserRow(userRow);
  } catch (error) {
    console.error("Database query failed in saveUserPortfolioByUid:", error);
    throw new Error("Database query failed. Please try again later.", {
      cause: error,
    });
  }
}
