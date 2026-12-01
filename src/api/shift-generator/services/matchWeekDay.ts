export function matchesWeekDay(date: Date, weekDayMask: number): boolean {
  const day = date.getUTCDay();
  // monday is 0b1000000
  // tuesday is 0b0100000 and so on
  const bit = day === 0 ? 1 : 1 << (7 - day);

  return (weekDayMask & bit) !== 0;
}
