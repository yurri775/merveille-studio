import { describe, expect, it } from "vitest";
import { bookingRequestSchema } from "./booking";

const valid = { serviceId: "retwist", startsAt: "2026-12-15T10:00:00+01:00", name: "Samira", email: "samira@example.com", phone: "06 12 34 56 78", consent: true, smsConsent: true };

describe("booking request validation", () => {
  it("accepts a complete request and supplies optional defaults", () => {
    expect(bookingRequestSchema.parse(valid)).toMatchObject({ phone: "+33612345678", note: "" });
  });
  it("rejects malformed email and absent consent", () => {
    expect(bookingRequestSchema.safeParse({ ...valid, email: "bad" }).success).toBe(false);
    expect(bookingRequestSchema.safeParse({ ...valid, consent: false }).success).toBe(false);
    expect(bookingRequestSchema.safeParse({ ...valid, smsConsent: false }).success).toBe(false);
  });
  it("rejects unbounded user input", () => {
    expect(bookingRequestSchema.safeParse({ ...valid, note: "x".repeat(1001) }).success).toBe(false);
  });
});
