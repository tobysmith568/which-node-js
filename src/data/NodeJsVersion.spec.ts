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
      const notYetCurrentResult = version.notYetCurrent();
      expect(notYetCurrentResult).toBe(true);
      const hasStartedBeingCurrentResult = version.hasStartedBeingCurrent();
      expect(hasStartedBeingCurrentResult).toBe(false);
      const notYetOutOfSupportResult = version.notYetOutOfSupport();
      expect(notYetOutOfSupportResult).toBe(true);
      const isOutOfSupportResult = version.isOutOfSupport();
      expect(isOutOfSupportResult).toBe(false);
    });

    it("should not be recommended for anything", () => {
      const shouldBeUsedForLibrariesResult = version.shouldBeUsedForLibraries();
      expect(shouldBeUsedForLibrariesResult).toBe(false);
      const shouldBeUsedForLibraryTestsResult = version.shouldBeUsedForLibraryTests();
      expect(shouldBeUsedForLibraryTestsResult).toBe(false);
      const shouldBeUsedForWebsitesResult = version.shouldBeUsedForWebsites();
      expect(shouldBeUsedForWebsitesResult).toBe(false);
      const canBeUsedForWebsitesResult = version.canBeUsedForWebsites();
      expect(canBeUsedForWebsitesResult).toBe(false);
    });
  });

  describe("a current version which will become LTS", () => {
    const version = createVersion({ start: past, lts: future, maintenance: future, end: future });

    it("should be used for libraries only", () => {
      const shouldBeUsedForLibrariesResult = version.shouldBeUsedForLibraries();
      expect(shouldBeUsedForLibrariesResult).toBe(true);
      const shouldBeUsedForLibraryTestsResult = version.shouldBeUsedForLibraryTests();
      expect(shouldBeUsedForLibraryTestsResult).toBe(false);
      const shouldBeUsedForWebsitesResult = version.shouldBeUsedForWebsites();
      expect(shouldBeUsedForWebsitesResult).toBe(false);
      const canBeUsedForWebsitesResult = version.canBeUsedForWebsites();
      expect(canBeUsedForWebsitesResult).toBe(false);
    });
  });

  describe("a current version which will never be LTS", () => {
    const version = createVersion({ start: past, end: future });

    it("should not yet be LTS or maintenance", () => {
      const notYetLtsResult = version.notYetLts();
      expect(notYetLtsResult).toBe(true);
      const notYetMaintenanceResult = version.notYetMaintenance();
      expect(notYetMaintenanceResult).toBe(true);
    });

    it("should be used for libraries only", () => {
      const shouldBeUsedForLibrariesResult = version.shouldBeUsedForLibraries();
      expect(shouldBeUsedForLibrariesResult).toBe(true);
      const shouldBeUsedForLibraryTestsResult = version.shouldBeUsedForLibraryTests();
      expect(shouldBeUsedForLibraryTestsResult).toBe(false);
      const shouldBeUsedForWebsitesResult = version.shouldBeUsedForWebsites();
      expect(shouldBeUsedForWebsitesResult).toBe(false);
      const canBeUsedForWebsitesResult = version.canBeUsedForWebsites();
      expect(canBeUsedForWebsitesResult).toBe(false);
    });
  });

  describe("an active LTS version", () => {
    const version = createVersion({ start: past, lts: past, maintenance: future, end: future });

    it("should have started being LTS", () => {
      const hasStartedBeingLtsResult = version.hasStartedBeingLts();
      expect(hasStartedBeingLtsResult).toBe(true);
      const notYetLtsResult = version.notYetLts();
      expect(notYetLtsResult).toBe(false);
    });

    it("should be used for websites and library tests, but not libraries", () => {
      const shouldBeUsedForLibrariesResult = version.shouldBeUsedForLibraries();
      expect(shouldBeUsedForLibrariesResult).toBe(false);
      const shouldBeUsedForLibraryTestsResult = version.shouldBeUsedForLibraryTests();
      expect(shouldBeUsedForLibraryTestsResult).toBe(true);
      const shouldBeUsedForWebsitesResult = version.shouldBeUsedForWebsites();
      expect(shouldBeUsedForWebsitesResult).toBe(true);
    });

    it("should not be merely 'ok' for websites until it enters maintenance", () => {
      const canBeUsedForWebsitesResult = version.canBeUsedForWebsites();
      expect(canBeUsedForWebsitesResult).toBe(false);
    });
  });

  describe("a version in maintenance", () => {
    const version = createVersion({ start: past, lts: past, maintenance: past, end: future });

    it("should have started being maintenance", () => {
      const hasStartedBeingMaintenanceResult = version.hasStartedBeingMaintenance();
      expect(hasStartedBeingMaintenanceResult).toBe(true);
      const notYetMaintenanceResult = version.notYetMaintenance();
      expect(notYetMaintenanceResult).toBe(false);
    });

    it("should be ok for websites and used for library tests", () => {
      const canBeUsedForWebsitesResult = version.canBeUsedForWebsites();
      expect(canBeUsedForWebsitesResult).toBe(true);
      const shouldBeUsedForLibraryTestsResult = version.shouldBeUsedForLibraryTests();
      expect(shouldBeUsedForLibraryTestsResult).toBe(true);
      const shouldBeUsedForLibrariesResult = version.shouldBeUsedForLibraries();
      expect(shouldBeUsedForLibrariesResult).toBe(false);
    });
  });

  describe("a version which is out of support", () => {
    const version = createVersion({ start: past, lts: past, maintenance: past, end: past });

    it("should be out of support", () => {
      const isOutOfSupportResult = version.isOutOfSupport();
      expect(isOutOfSupportResult).toBe(true);
      const notYetOutOfSupportResult = version.notYetOutOfSupport();
      expect(notYetOutOfSupportResult).toBe(false);
    });

    it("should not be recommended for anything", () => {
      const shouldBeUsedForLibrariesResult = version.shouldBeUsedForLibraries();
      expect(shouldBeUsedForLibrariesResult).toBe(false);
      const shouldBeUsedForLibraryTestsResult = version.shouldBeUsedForLibraryTests();
      expect(shouldBeUsedForLibraryTestsResult).toBe(false);
      const shouldBeUsedForWebsitesResult = version.shouldBeUsedForWebsites();
      expect(shouldBeUsedForWebsitesResult).toBe(false);
      const canBeUsedForWebsitesResult = version.canBeUsedForWebsites();
      expect(canBeUsedForWebsitesResult).toBe(false);
    });
  });

  describe("a version with no end date", () => {
    const version = createVersion({ start: past });

    it("should be neither out of support nor not yet out of support", () => {
      const isOutOfSupportResult = version.isOutOfSupport();
      expect(isOutOfSupportResult).toBe(false);
      const notYetOutOfSupportResult = version.notYetOutOfSupport();
      expect(notYetOutOfSupportResult).toBe(false);
    });
  });
});
