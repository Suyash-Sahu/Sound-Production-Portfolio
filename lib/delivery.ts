// Server only. Pass just this boolean to the form, never the credentials.
export function bookingEnabled() {
  return Boolean(
    process.env.RESEND_API_KEY &&
    process.env.BOOKING_FROM_EMAIL &&
    process.env.BOOKING_TO_EMAIL &&
    process.env.UPSTASH_REDIS_REST_URL &&
    process.env.UPSTASH_REDIS_REST_TOKEN,
  );
}
