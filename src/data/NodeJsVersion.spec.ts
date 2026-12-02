import { afterAll, beforeAll, describe, expect, it, setSystemTime } from "bun:test";
import { NodeJsVersion } from "./NodeJsVersion";

const fakeNowTimestamp = Date.UTC(2026, 5, 1, 12);

const fakeNow = new Date(fakeNowTimestamp);

const pastTimestamp = Date.UTC(2025, 0, 1);

const past = new Date(pastTimestamp);
const futureTimestamp = Date.UTC(2027, 0, 1);
const future = new Date(futureTimestamp);

interface Phases {
  start?: Date;
  lts?: Date;
  maintenance?: Date;
  end?: Date;
}

const createVersion = ({ start, lts, maintenance, end }: Phases) =>
  new NodeJsVersion("v1", undefined, start, lts, maintenance, end);

describe("NodeJsVersion", () => {
  beforeAll(() => {
    setSystemTime(fakeNow);
  });

  afterAll(() => {
    setSystemTime();
  });

  describe("a version which has not started yet", () => {
    const version = createVersion({ start: future, lts: future, maintenance: future, end: future });

    it("should be not yet current and not yet out of support", () => {
      const notYetCurrent = version.notYetCurrent();
      expect(notYetCurrent).toBe(true);
      const hasStartedBeingCurrent = version.hasStartedBeingCurrent();
      expect(hasStartedBeingCurrent).toBe(false);
      const notYetOutOfSupport = version.notYetOutOfSupport();
      expect(notYetOutOfSupport).toBe(true);
      const isOutOfSupport = version.isOutOfSupport();
      expect(isOutOfSupport).toBe(false);
    });

    it("should not be recommended for anything", () => {
      const shouldBeUsedForLibraries = version.shouldBeUsedForLibraries();
      expect(shouldBeUsedForLibraries).toBe(false);
      const shouldBeUsedForLibraryTests = version.shouldBeUsedForLibraryTests();
      expect(shouldBeUsedForLibraryTests).toBe(false);
      const shouldBeUsedForWebsites = version.shouldBeUsedForWebsites();
      expect(shouldBeUsedForWebsites).toBe(false);
      const canBeUsedForWebsites = version.canBeUsedForWebsites();
      expect(canBeUsedForWebsites).toBe(false);
    });
  });

  describe("a current version which will become LTS", () => {
    const version = createVersion({ start: past, lts: future, maintenance: future, end: future });

    it("should be used for libraries only", () => {
      const shouldBeUsedForLibraries = version.shouldBeUsedForLibraries();
      expect(shouldBeUsedForLibraries).toBe(true);
      const shouldBeUsedForLibraryTests = version.shouldBeUsedForLibraryTests();
      expect(shouldBeUsedForLibraryTests).toBe(false);
      const shouldBeUsedForWebsites = version.shouldBeUsedForWebsites();
      expect(shouldBeUsedForWebsites).toBe(false);
      const canBeUsedForWebsites = version.canBeUsedForWebsites();
      expect(canBeUsedForWebsites).toBe(false);
    });
  });

  describe("a current version which will never be LTS", () => {
    const version = createVersion({ start: past, end: future });

    it("should not yet be LTS or maintenance", () => {
      const notYetLts = version.notYetLts();
      expect(notYetLts).toBe(true);
      const notYetMaintenance = version.notYetMaintenance();
      expect(notYetMaintenance).toBe(true);
    });

    it("should be used for libraries only", () => {
      const shouldBeUsedForLibraries = version.shouldBeUsedForLibraries();
      expect(shouldBeUsedForLibraries).toBe(true);
      const shouldBeUsedForLibraryTests = version.shouldBeUsedForLibraryTests();
      expect(shouldBeUsedForLibraryTests).toBe(false);
      const shouldBeUsedForWebsites = version.shouldBeUsedForWebsites();
      expect(shouldBeUsedForWebsites).toBe(false);
      const canBeUsedForWebsites = version.canBeUsedForWebsites();
      expect(canBeUsedForWebsites).toBe(false);
    });
  });

  describe("an active LTS version", () => {
    const version = createVersion({ start: past, lts: past, maintenance: future, end: future });

    it("should have started being LTS", () => {
      const hasStartedBeingLts = version.hasStartedBeingLts();
      expect(hasStartedBeingLts).toBe(true);
      const notYetLts = version.notYetLts();
      expect(notYetLts).toBe(false);
    });

    it("should be used for websites and library tests, but not libraries", () => {
      const shouldBeUsedForLibraries = version.shouldBeUsedForLibraries();
      expect(shouldBeUsedForLibraries).toBe(false);
      const shouldBeUsedForLibraryTests = version.shouldBeUsedForLibraryTests();
      expect(shouldBeUsedForLibraryTests).toBe(true);
      const shouldBeUsedForWebsites = version.shouldBeUsedForWebsites();
      expect(shouldBeUsedForWebsites).toBe(true);
    });

    it("should not be merely 'ok' for websites until it enters maintenance", () => {
      const canBeUsedForWebsites = version.canBeUsedForWebsites();
      expect(canBeUsedForWebsites).toBe(false);
    });
  });

  describe("a version in maintenance", () => {
    const version = createVersion({ start: past, lts: past, maintenance: past, end: future });

    it("should have started being maintenance", () => {
      const hasStartedBeingMaintenance = version.hasStartedBeingMaintenance();
      expect(hasStartedBeingMaintenance).toBe(true);
      const notYetMaintenance = version.notYetMaintenance();
      expect(notYetMaintenance).toBe(false);
    });

    it("should be ok for websites and used for library tests", () => {
      const canBeUsedForWebsites = version.canBeUsedForWebsites();
      expect(canBeUsedForWebsites).toBe(true);
      const shouldBeUsedForLibraryTests = version.shouldBeUsedForLibraryTests();
      expect(shouldBeUsedForLibraryTests).toBe(true);
      const shouldBeUsedForLibraries = version.shouldBeUsedForLibraries();
      expect(shouldBeUsedForLibraries).toBe(false);
    });
  });

  describe("a version which is out of support", () => {
    const version = createVersion({ start: past, lts: past, maintenance: past, end: past });

    it("should be out of support", () => {
      const isOutOfSupport = version.isOutOfSupport();
      expect(isOutOfSupport).toBe(true);
      const notYetOutOfSupport = version.notYetOutOfSupport();
      expect(notYetOutOfSupport).toBe(false);
    });

    it("should not be recommended for anything", () => {
      const shouldBeUsedForLibraries = version.shouldBeUsedForLibraries();
      expect(shouldBeUsedForLibraries).toBe(false);
      const shouldBeUsedForLibraryTests = version.shouldBeUsedForLibraryTests();
      expect(shouldBeUsedForLibraryTests).toBe(false);
      const shouldBeUsedForWebsites = version.shouldBeUsedForWebsites();
      expect(shouldBeUsedForWebsites).toBe(false);
      const canBeUsedForWebsites = version.canBeUsedForWebsites();
      expect(canBeUsedForWebsites).toBe(false);
    });
  });

  describe("a version with no end date", () => {
    const version = createVersion({ start: past });

    it("should be neither out of support nor not yet out of support", () => {
      const isOutOfSupport = version.isOutOfSupport();
      expect(isOutOfSupport).toBe(false);
      const notYetOutOfSupport = version.notYetOutOfSupport();
      expect(notYetOutOfSupport).toBe(false);
    });
  });
});
