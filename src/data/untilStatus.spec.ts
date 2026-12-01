import { afterAll, beforeAll, describe, expect, it, setSystemTime } from "bun:test";
import { getUntilStatus } from "./untilStatus";

const fakeNowTimestamp = Date.UTC(2022, 7, 26, 1, 2, 3);

const fakeNow = new Date(fakeNowTimestamp);

const oneDayInMs = 1000 * 60 * 60 * 24;

describe("getUntilStatus", () => {
  beforeAll(() => {
    setSystemTime(fakeNow);
  });

  afterAll(() => {
    setSystemTime();
  });

  it("should be 'tbc' if the date is undefined", () => {
    const status = getUntilStatus(undefined);
    expect(status).toBe("tbc");
  });

  it("should be 'upcoming' if the date is in the future", () => {
    const until = new Date(+fakeNow + oneDayInMs);

    const status = getUntilStatus(until);

    expect(status).toBe("upcoming");
  });

  it("should be 'upcoming' if the date is exactly now", () => {
    const status = getUntilStatus(fakeNow);
    expect(status).toBe("upcoming");
  });

  it("should be 'ended' if the date is in the past", () => {
    const until = new Date(+fakeNow - oneDayInMs);

    const status = getUntilStatus(until);

    expect(status).toBe("ended");
  });
});
