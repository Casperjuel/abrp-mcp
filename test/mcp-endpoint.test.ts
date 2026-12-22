import { describe, expect, it } from "vitest";
import { createApp } from "../src/server.js";

const app = createApp();

describe("/mcp", () => {
  it("answers GET with 405, so no stream is held open until the function times out", async () => {
    const res = await app.request("/mcp", { method: "GET", headers: { accept: "text/event-stream" } });
    expect(res.status).toBe(405);
    expect(res.headers.get("allow")).toBe("POST");
  });

  it("answers DELETE with 405: the server keeps no sessions", async () => {
    const res = await app.request("/mcp", { method: "DELETE" });
    expect(res.status).toBe(405);
  });

  it("replies to POST with plain JSON, not an event stream", async () => {
    const res = await app.request("/mcp", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        accept: "application/json, text/event-stream",
        "x-api-key": "test-key",
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "initialize",
        params: {
          protocolVersion: "2025-06-18",
          capabilities: {},
          clientInfo: { name: "test", version: "0" },
        },
      }),
    });
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("application/json");
    const body = (await res.json()) as { result?: { serverInfo?: unknown } };
    expect(body.result?.serverInfo).toBeDefined();
  });
});
