import { schema } from "@/lib/booking";
import { Resend } from "resend";
import { createHash } from "node:crypto";
export async function POST(req: Request) {
  const reply = (status: number) =>
    Response.json({ ok: status === 200 }, { status });
  if (Number(req.headers.get("content-length")) > 16000) return reply(413);
  if (!req.headers.get("content-type")?.startsWith("application/json"))
    return reply(415);
  const result = schema.safeParse(await req.json().catch(() => null));
  if (!result.success) return reply(400);
  const {
    RESEND_API_KEY: key,
    BOOKING_FROM_EMAIL: from,
    BOOKING_TO_EMAIL: to,
    UPSTASH_REDIS_REST_URL: url,
    UPSTASH_REDIS_REST_TOKEN: token,
  } = process.env;
  if (!key || !from || !to || !url || !token) return reply(503);
  try {
    const { email, name, city, event, date, message } = result.data;
    const hash = (s: string) => createHash("sha256").update(s).digest("hex");
    const bucket =
      "book:" +
      hash(req.headers.get("x-real-ip") || "shared") +
      ":" +
      Math.floor(Date.now() / 600000);
    const limit = await fetch(url + "/multi-exec", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + token,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([
        ["INCR", bucket],
        ["EXPIRE", bucket, 650],
      ]),
      signal: AbortSignal.timeout(4000),
    });
    if (!limit.ok) return reply(503);
    const [count] = await limit.json();
    if (!Number.isInteger(count.result)) return reply(503);
    if (count.result > 5) return reply(429);
    const text = [name, email, event, city, date || "Flexible", message].join(
      "\n",
    );
    const { error } = await new Resend(key).emails.send(
      { from, to, replyTo: email, subject: "Portfolio booking enquiry", text },
      { idempotencyKey: hash(text) },
    );
    return reply(error ? 502 : 200);
  } catch {
    return reply(503);
  }
}
