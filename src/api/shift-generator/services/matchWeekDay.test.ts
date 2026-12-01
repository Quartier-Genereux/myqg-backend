import { describe, expect, it } from "vitest";
import { matchesWeekDay } from "./matchWeekDay";

const monday = new Date(Date.UTC(2026, 10, 23));
const tuesday = new Date(Date.UTC(2026, 10, 24));
const wednesday = new Date(Date.UTC(2026, 10, 25));
const thursday = new Date(Date.UTC(2026, 10, 26));
const friday = new Date(Date.UTC(2026, 10, 27));
const saturday = new Date(Date.UTC(2026, 10, 28));
const sunday = new Date(Date.UTC(2026, 10, 29));

describe("matchWeekDay", () => {
  it("should return true when weekday is 1000000 and day is monday and false any other day", () => {
    expect(matchesWeekDay(monday, 0b1000000)).toBeTruthy();
    expect(matchesWeekDay(tuesday, 0b1000000)).toBeFalsy();
    expect(matchesWeekDay(wednesday, 0b1000000)).toBeFalsy();
    expect(matchesWeekDay(thursday, 0b1000000)).toBeFalsy();
    expect(matchesWeekDay(friday, 0b1000000)).toBeFalsy();
    expect(matchesWeekDay(saturday, 0b1000000)).toBeFalsy();
    expect(matchesWeekDay(sunday, 0b1000000)).toBeFalsy();
  });
  it("should return true when weekday is 0100000 and day is tuesday and false any other day", () => {
    expect(matchesWeekDay(monday, 0b0100000)).toBeFalsy();
    expect(matchesWeekDay(tuesday, 0b0100000)).toBeTruthy();
    expect(matchesWeekDay(wednesday, 0b0100000)).toBeFalsy();
    expect(matchesWeekDay(thursday, 0b0100000)).toBeFalsy();
    expect(matchesWeekDay(friday, 0b0100000)).toBeFalsy();
    expect(matchesWeekDay(saturday, 0b0100000)).toBeFalsy();
    expect(matchesWeekDay(sunday, 0b0100000)).toBeFalsy();
  });
  it("should return true when weekday is 0010000 and day is wednesday and false any other day", () => {
    expect(matchesWeekDay(monday, 0b0010000)).toBeFalsy();
    expect(matchesWeekDay(tuesday, 0b0010000)).toBeFalsy();
    expect(matchesWeekDay(wednesday, 0b0010000)).toBeTruthy();
    expect(matchesWeekDay(thursday, 0b0010000)).toBeFalsy();
    expect(matchesWeekDay(friday, 0b0010000)).toBeFalsy();
    expect(matchesWeekDay(saturday, 0b0010000)).toBeFalsy();
    expect(matchesWeekDay(sunday, 0b0010000)).toBeFalsy();
  });
  it("should return true when weekday is 0001000 and day is thursday and false any other day", () => {
    expect(matchesWeekDay(monday, 0b0001000)).toBeFalsy();
    expect(matchesWeekDay(tuesday, 0b0001000)).toBeFalsy();
    expect(matchesWeekDay(wednesday, 0b0001000)).toBeFalsy();
    expect(matchesWeekDay(thursday, 0b0001000)).toBeTruthy();
    expect(matchesWeekDay(friday, 0b0001000)).toBeFalsy();
    expect(matchesWeekDay(saturday, 0b0001000)).toBeFalsy();
    expect(matchesWeekDay(sunday, 0b0001000)).toBeFalsy();
  });
  it("should return true when weekday is 0000100 and day is friday and false any other day", () => {
    expect(matchesWeekDay(monday, 0b0000100)).toBeFalsy();
    expect(matchesWeekDay(tuesday, 0b0000100)).toBeFalsy();
    expect(matchesWeekDay(wednesday, 0b0000100)).toBeFalsy();
    expect(matchesWeekDay(thursday, 0b0000100)).toBeFalsy();
    expect(matchesWeekDay(friday, 0b0000100)).toBeTruthy();
    expect(matchesWeekDay(saturday, 0b0000100)).toBeFalsy();
    expect(matchesWeekDay(sunday, 0b0000100)).toBeFalsy();
  });
  it("should return true when weekday is 0000010 and day is saturday and false any other day", () => {
    expect(matchesWeekDay(monday, 0b0000010)).toBeFalsy();
    expect(matchesWeekDay(tuesday, 0b0000010)).toBeFalsy();
    expect(matchesWeekDay(wednesday, 0b0000010)).toBeFalsy();
    expect(matchesWeekDay(thursday, 0b0000010)).toBeFalsy();
    expect(matchesWeekDay(friday, 0b0000010)).toBeFalsy();
    expect(matchesWeekDay(saturday, 0b0000010)).toBeTruthy();
    expect(matchesWeekDay(sunday, 0b0000010)).toBeFalsy();
  });
  it("should return true when weekday is 0000001 and day is sunday and false any other day", () => {
    expect(matchesWeekDay(monday, 0b0000001)).toBeFalsy();
    expect(matchesWeekDay(tuesday, 0b0000001)).toBeFalsy();
    expect(matchesWeekDay(wednesday, 0b0000001)).toBeFalsy();
    expect(matchesWeekDay(thursday, 0b0000001)).toBeFalsy();
    expect(matchesWeekDay(friday, 0b0000001)).toBeFalsy();
    expect(matchesWeekDay(saturday, 0b0000001)).toBeFalsy();
    expect(matchesWeekDay(sunday, 0b0000001)).toBeTruthy();
  });
  it("should return true when weekday is 1111111 for every day", () => {
    expect(matchesWeekDay(monday, 0b1111111)).toBeTruthy();
    expect(matchesWeekDay(tuesday, 0b1111111)).toBeTruthy();
    expect(matchesWeekDay(wednesday, 0b1111111)).toBeTruthy();
    expect(matchesWeekDay(thursday, 0b1111111)).toBeTruthy();
    expect(matchesWeekDay(friday, 0b1111111)).toBeTruthy();
    expect(matchesWeekDay(saturday, 0b1111111)).toBeTruthy();
    expect(matchesWeekDay(sunday, 0b1111111)).toBeTruthy();
  });
});
