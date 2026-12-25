import { describe, expect, it } from "vitest";
import {
  calculateAge,
  isAdultBirthDate,
} from "@/modules/authentication/age-verification";

describe("Age verification (18+)", () => {
  const ref = new Date("2026-12-23T00:00:00.000Z");

  it("allows user who turns 18 on the reference date", () => {
    const birth = new Date("2008-12-23T00:00:00.000Z");
    expect(calculateAge(birth, ref)).toBe(18);
    expect(isAdultBirthDate(birth, ref)).toBe(true);
  });

  it("rejects user who is 17 years and 364 days old", () => {
    const birth = new Date("2008-12-24T00:00:00.000Z");
    expect(calculateAge(birth, ref)).toBe(17);
    expect(isAdultBirthDate(birth, ref)).toBe(false);
  });

  it("rejects invalid dates", () => {
    expect(isAdultBirthDate(new Date("invalid"), ref)).toBe(false);
  });
});
