import assert from "node:assert/strict";
import test from "node:test";

import {
  type CollectorEvent,
  createCollectorSender,
  displayMode,
  randomUuid,
  GAME_EVENTS,
  trackGameEvent,
  trackGameEventAsync,
  trackPageView,
} from "../lib/analytics.ts";

test("sends a named game event and its non-identifying properties", () => {
  const events: CollectorEvent[] = [];
  const target = {
    collector: (event: CollectorEvent) => {
      events.push(event);
      return Promise.resolve(true);
    },
  };

  assert.equal(
    trackGameEvent(
      GAME_EVENTS.rankReached,
      { puzzle: "2026-08-23", rank: "Great" },
      target,
    ),
    true,
  );
  assert.deepEqual(events, [
    { name: "rank-reached", props: { puzzle: "2026-08-23", rank: "Great" } },
  ]);
});

test("silently skips analytics when the collector is unavailable or fails", () => {
  const data = { puzzle: "2026-08-23" };
  assert.equal(trackGameEvent(GAME_EVENTS.puzzleEngaged, data), false);
  assert.equal(trackGameEvent(GAME_EVENTS.puzzleEngaged, data, {}), false);
  assert.equal(trackGameEvent(GAME_EVENTS.puzzleEngaged, data, { collector: () => false }), false);
  assert.equal(
    trackGameEvent(GAME_EVENTS.puzzleEngaged, data, {
      collector: () => {
        throw new Error("broken");
      },
    }),
    false,
  );
});

test("exposes the score sharing event name", () => {
  assert.equal(GAME_EVENTS.scoreShared, "score-shared");
});

test("exposes the friend invitation sharing event name", () => {
  assert.equal(GAME_EVENTS.friendInviteShared, "friend-invite-shared");
});

const collectorEnvironment = (respond: () => Promise<{ ok: boolean }>) => {
  const requests: Array<{ url: string; init: RequestInit }> = [];
  return {
    requests,
    environment: {
      fetch: ((url: string, init: RequestInit) => {
        requests.push({ url, init });
        return respond();
      }) as unknown as typeof fetch,
      randomUUID: () => "0f8fad5b-d9cb-469f-a165-70867728950e",
      location: () => "/seven/daily/2026-11-17",
    },
  };
};

test("the collector sender posts a text/plain, cookie-free, keepalive event", async () => {
  const { requests, environment } = collectorEnvironment(async () => ({ ok: true }));
  const send = createCollectorSender("https://collect.example/e", environment);

  const delivered = send({ name: GAME_EVENTS.rankReached, props: { puzzle: "2026-11-17", rank: "Great" } });
  assert.notEqual(delivered, false);
  assert.equal(await delivered, true);
  assert.equal(requests.length, 1);
  const [{ url, init }] = requests;
  assert.equal(url, "https://collect.example/e");
  assert.equal(init.method, "POST");
  assert.equal(init.keepalive, true);
  assert.equal(init.credentials, "omit");
  assert.equal(init.headers, undefined);
  assert.equal(typeof init.body, "string");
  assert.deepEqual(JSON.parse(init.body as string), {
    v: 1,
    id: "0f8fad5b-d9cb-469f-a165-70867728950e",
    name: "rank-reached",
    path: "/seven/daily/2026-11-17",
    props: { puzzle: "2026-11-17", rank: "Great" },
  });
});

test("collector page views omit the name and empty properties", () => {
  const { requests, environment } = collectorEnvironment(async () => ({ ok: true }));
  const send = createCollectorSender("https://collect.example/e", environment);
  send({ name: null, referrer: "https://news.example/" });
  send({ name: null, referrer: "" });
  assert.deepEqual(requests.map(({ init }) => JSON.parse(init.body as string)), [
    { v: 1, id: "0f8fad5b-d9cb-469f-a165-70867728950e", path: "/seven/daily/2026-11-17", referrer: "https://news.example/" },
    { v: 1, id: "0f8fad5b-d9cb-469f-a165-70867728950e", path: "/seven/daily/2026-11-17" },
  ]);
});

test("the collector sender reports rejected and failed requests as undelivered", async () => {
  const rejected = createCollectorSender("https://collect.example/e", collectorEnvironment(async () => ({ ok: false })).environment);
  assert.equal(await rejected({ name: null }), false);
  const offline = createCollectorSender(
    "https://collect.example/e",
    collectorEnvironment(() => Promise.reject(new TypeError("offline"))).environment,
  );
  assert.equal(await offline({ name: null }), false);
  const broken = createCollectorSender("https://collect.example/e", {
    ...collectorEnvironment(async () => ({ ok: true })).environment,
    randomUUID: () => {
      throw new Error("no crypto");
    },
  });
  assert.equal(broken({ name: null }), false);
});

test("async delivery succeeds only when the collector confirms it", async () => {
  const data = { puzzle: "2026-11-16", score: 10 };
  const deliver = (collector?: () => false | Promise<boolean>) =>
    trackGameEventAsync(GAME_EVENTS.puzzleScoreSnapshot, data, { collector });
  assert.equal(await deliver(() => Promise.resolve(true)), true);
  assert.equal(await deliver(() => Promise.resolve(false)), false);
  assert.equal(await deliver(() => false), false);
  assert.equal(await deliver(), false);
});

test("page views carry the referrer and no name", () => {
  const events: CollectorEvent[] = [];
  const target = {
    collector: (event: CollectorEvent) => {
      events.push(event);
      return Promise.resolve(true);
    },
  };
  assert.equal(trackPageView("https://news.example/", target), true);
  assert.equal(trackPageView(undefined, {}), false);
  assert.deepEqual(events, [{ name: null, referrer: "https://news.example/" }]);
});

test("the collector sender includes the query string and device context", () => {
  const { requests, environment } = collectorEnvironment(async () => ({ ok: true }));
  const send = createCollectorSender("https://collect.example/e", {
    ...environment,
    location: () => "/seven/?date=2026-11-11",
    context: () => ({ language: "en-GB", screen: "390x844", viewport: "390x664", touch: true, display: "standalone" }),
  });
  send({ name: null });
  assert.deepEqual(JSON.parse(requests[0].init.body as string), {
    v: 1,
    id: "0f8fad5b-d9cb-469f-a165-70867728950e",
    path: "/seven/?date=2026-11-11",
    language: "en-GB",
    screen: "390x844",
    viewport: "390x664",
    touch: true,
    display: "standalone",
  });
});

test("a failing device context does not stop the event", () => {
  const { requests, environment } = collectorEnvironment(async () => ({ ok: true }));
  const send = createCollectorSender("https://collect.example/e", {
    ...environment,
    context: () => {
      throw new Error("no screen");
    },
  });
  assert.notEqual(send({ name: null }), false);
  assert.equal(requests.length, 1);
});

test("randomUuid falls back to a version 4 UUID without crypto.randomUUID", () => {
  assert.equal(randomUuid({ randomUUID: () => "native", getRandomValues: (a: Uint8Array) => a } as unknown as Crypto), "native");
  const fallback = randomUuid({
    getRandomValues: <T extends ArrayBufferView | null>(array: T) => {
      (array as unknown as Uint8Array).fill(0xff);
      return array;
    },
  });
  assert.equal(fallback, "ffffffff-ffff-4fff-bfff-ffffffffffff");
  assert.match(randomUuid(globalThis.crypto), /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
});

test("displayMode tells the Home Screen app from a browser tab", () => {
  const only = (mode: string) => (query: string) => query === `(display-mode: ${mode})`;
  assert.equal(displayMode(only("standalone")), "standalone");
  assert.equal(displayMode(only("fullscreen")), "fullscreen");
  assert.equal(displayMode(only("minimal-ui")), "minimal-ui");
  assert.equal(displayMode(only("browser")), "browser");
  assert.equal(displayMode(() => false), "browser");
  // Older iOS Home Screen apps set navigator.standalone without matching the query.
  assert.equal(displayMode(() => false, true), "standalone");
});
