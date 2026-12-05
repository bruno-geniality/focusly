export type GreetingKey = "morning" | "afternoon" | "evening";

/** Greeting for the current hour in the user's own time zone. */
export function greetingKey(now: Date, timeZone: string): GreetingKey {
  let hour: number;
  try {
    hour = Number(
      new Intl.DateTimeFormat("en-US", { hour: "numeric", hourCycle: "h23", timeZone }).format(now),
    );
  } catch {
    hour = now.getUTCHours(); // Unknown time zone: fall back to UTC.
  }
  if (hour >= 5 && hour < 12) return "morning";
  if (hour >= 12 && hour < 18) return "afternoon";
  return "evening";
}
