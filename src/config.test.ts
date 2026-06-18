import { describe, it, expect } from "vitest";
import { loadConfig } from "./config.js";

describe("loadConfig", () => {
  it("returns config from env and strips trailing slash", () => {
    const cfg = loadConfig({
      GLADOS_API_URL: "https://glados.sh/",
      GLADOS_API_TOKEN: "gmcp_abc",
    });
    expect(cfg).toEqual({ apiUrl: "https://glados.sh", apiToken: "gmcp_abc" });
  });

  it("throws a setup message when token is missing", () => {
    expect(() => loadConfig({ GLADOS_API_URL: "https://glados.sh" })).toThrow(
      /GLADOS_API_TOKEN/,
    );
  });

  it("throws a setup message when url is missing", () => {
    expect(() => loadConfig({ GLADOS_API_TOKEN: "gmcp_abc" })).toThrow(
      /GLADOS_API_URL/,
    );
  });
});
