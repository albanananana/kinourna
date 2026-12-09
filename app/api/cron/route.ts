import { handle, json } from "@/lib/server/http";
import { getStore } from "@/lib/server/store";

/**
 * Daily Vercel Cron: removes rooms idle for 3+ days, then makes a small real
 * write so a free Supabase project isn't paused for inactivity.
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.get("authorization") !== `Bearer ${secret}`) {
    return json({ error: "unauthorized" }, 401);
  }
  return handle(async () => {
    const store = getStore();
    const removed = await store.deleteRoomsOlderThan(new Date(Date.now() - 3 * 24 * 60 * 60 * 1000));
    await store.heartbeat();
    return { ok: true, removed };
  });
}
