
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

let limiter: Ratelimit | undefined;

function getLimiter() {
  if (limiter) return limiter;

  if (
    !process.env.UPSTASH_REDIS_REST_URL ||
    !process.env.UPSTASH_REDIS_REST_TOKEN
  ) {
    throw new Error("Rate limiting is not configured.");
  }

  limiter = new Ratelimit({
    redis: Redis.fromEnv(),
    limiter: Ratelimit.slidingWindow(5, "10 m"),
    prefix: "briefready:analysis",
    analytics: false,
  });

  return limiter;
}

export async function checkAnalysisRateLimit(identifier: string) {
  const result = await getLimiter().limit(identifier);

  // Upstash can allow a request after a Redis timeout.
  // BriefReady treats that condition as unavailable instead.
  if (result.reason === "timeout") {
    throw new Error("Rate-limit service timed out.");
  }

  return result;
}

