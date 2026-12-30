import { unstable_cache } from "next/cache";
import {
  generateVAPIDKeys,
  sendNotification,
  setVapidDetails,
} from "web-push";
import { ensureDbSchema, getSql, isDatabaseConfigured } from "./db";

export interface StoredSubscription {
  endpoint: string;
  p256dh: string;
  auth: string;
}

export async function getOrCreateVapidKeys(): Promise<{
  publicKey: string;
  privateKey: string;
} | null> {
  const envPublic = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim();
  const envPrivate = process.env.VAPID_PRIVATE_KEY?.trim();
  if (envPublic && envPrivate) {
    return { publicKey: envPublic, privateKey: envPrivate };
  }

  if (!isDatabaseConfigured()) return null;
  const sql = getSql();

  try {
    const rows = await sql`
      SELECT public_key, private_key
      FROM pwa_vapid_keys
      WHERE id = 'default'
      LIMIT 1
    `;
    const existing = rows[0] as
      | { public_key: string; private_key: string }
      | undefined;
    if (existing) {
      return {
        publicKey: existing.public_key,
        privateKey: existing.private_key,
      };
    }
  } catch {
    await ensureDbSchema();
  }

  await ensureDbSchema();
  const generated = generateVAPIDKeys();
  await sql`
    INSERT INTO pwa_vapid_keys (id, public_key, private_key)
    VALUES ('default', ${generated.publicKey}, ${generated.privateKey})
    ON CONFLICT (id) DO NOTHING
  `;

  const confirmRows = await sql`
    SELECT public_key, private_key
    FROM pwa_vapid_keys
    WHERE id = 'default'
    LIMIT 1
  `;
  const row = confirmRows[0] as
    | { public_key: string; private_key: string }
    | undefined;
  return row
    ? { publicKey: row.public_key, privateKey: row.private_key }
    : generated;
}

export const getCachedVapidPublicKey = unstable_cache(
  async (): Promise<string | null> => {
    const envPublic = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim();
    if (envPublic) return envPublic;
    const keys = await getOrCreateVapidKeys();
    return keys?.publicKey ?? null;
  },
  ["pwa-vapid-public-key-v1"],
  {
    revalidate: 86400,
    tags: ["vapid"],
  }
);

export async function savePushSubscription(input: {
  endpoint: string;
  keys: { p256dh: string; auth: string };
}): Promise<void> {
  if (!isDatabaseConfigured()) {
    throw new Error("قاعدة البيانات غير مربوطة");
  }
  await ensureDbSchema();
  const sql = getSql();
  await sql`
    INSERT INTO push_subscriptions (endpoint, p256dh, auth)
    VALUES (${input.endpoint}, ${input.keys.p256dh}, ${input.keys.auth})
    ON CONFLICT (endpoint)
    DO UPDATE SET p256dh = EXCLUDED.p256dh, auth = EXCLUDED.auth
  `;
}

export async function removePushSubscription(endpoint: string): Promise<void> {
  if (!isDatabaseConfigured()) return;
  await ensureDbSchema();
  const sql = getSql();
  await sql`DELETE FROM push_subscriptions WHERE endpoint = ${endpoint}`;
}

export async function getPushSubscriberCount(): Promise<number> {
  if (!isDatabaseConfigured()) return 0;
  try {
    await ensureDbSchema();
    const sql = getSql();
    const rows = await sql`SELECT COUNT(*)::int AS count FROM push_subscriptions`;
    return Number((rows[0] as { count: number })?.count ?? 0);
  } catch {
    return 0;
  }
}

export async function sendPushToAllSubscribers(payload: {
  title: string;
  body: string;
  url?: string;
}): Promise<{ sent: number; failed: number; removed: number }> {
  const keys = await getOrCreateVapidKeys();
  if (!keys || !isDatabaseConfigured()) {
    return { sent: 0, failed: 0, removed: 0 };
  }

  setVapidDetails(
    "mailto:editorial@masritonews.com",
    keys.publicKey,
    keys.privateKey
  );

  await ensureDbSchema();
  const sql = getSql();
  const rows = (await sql`
    SELECT endpoint, p256dh, auth FROM push_subscriptions
  `) as StoredSubscription[];

  const message = JSON.stringify({
    title: payload.title,
    body: payload.body,
    url: payload.url || "/",
    icon: "/icons/icon-192.png",
  });

  let sent = 0;
  let failed = 0;
  let removed = 0;

  await Promise.all(
    rows.map(async (sub) => {
      try {
        await sendNotification(
          {
            endpoint: sub.endpoint,
            keys: { p256dh: sub.p256dh, auth: sub.auth },
          },
          message
        );
        sent++;
      } catch (err) {
        const statusCode =
          typeof err === "object" && err !== null && "statusCode" in err
            ? Number((err as { statusCode?: number }).statusCode)
            : 0;
        if (statusCode === 404 || statusCode === 410) {
          await removePushSubscription(sub.endpoint);
          removed++;
        } else {
          failed++;
        }
      }
    })
  );

  return { sent, failed, removed };
}
