import { describe, expect, it } from "vitest";
import { productIdentity, productModules } from "./product";

describe("Founder OS product foundation", () => {
  it("identifies Founder OS as a standalone company operating system", () => {
    expect(productIdentity.name).toBe("Founder OS");
    expect(productIdentity.description).toContain("on its own");
  });

  it("defines the approved native capability areas", () => {
    const names = productModules.map((module) => module.name);
    expect(names).toContain("Strategy & objectives");
    expect(names).toContain("Decisions & approvals");
    expect(names).toContain("Risks & issues");
    expect(names).toContain("Company scorecard");
    expect(names).toContain("Audit history");
  });

  it("marks only the initial overview as foundation and later modules as planned", () => {
    expect(productModules.filter((module) => module.status === "foundation")).toHaveLength(1);
    expect(productModules.every((module) => module.status === "foundation" || module.status === "planned")).toBe(true);
  });
});
