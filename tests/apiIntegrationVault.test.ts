import { describe, expect, it } from "vitest";
import {
  clearApiConnections,
  getApiConnections,
  hasEdamamKeys,
  hasGoogleClientId,
  saveApiConnections
} from "../src/storage/apiIntegrationVault";

describe("api integration vault", () => {
  it("guarda conexiones locales", () => {
    clearApiConnections();
    saveApiConnections({
      ...getApiConnections(),
      edamamAppId: "id",
      edamamAppKey: "key",
      googleClientId: "client"
    });

    expect(hasEdamamKeys()).toBe(true);
    expect(hasGoogleClientId()).toBe(true);
  });
});
