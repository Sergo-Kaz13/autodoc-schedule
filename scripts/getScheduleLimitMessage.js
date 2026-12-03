"use strict";

import calculateUrlop from "./calculateUrlop.js";

function getScheduleLimitMessage(schedule, candidateSchedule, year, statusDay) {
  const currentUsage = calculateUrlop(schedule, false, year);
  const updatedUsage = calculateUrlop(candidateSchedule, false, year);
  const {
    birthday: birthdayLimit,
    higherPowerTime: higherPowerLimit,
    leaveOnRequestDays,
    workHolidayDays,
  } = schedule[year];

  if (
    updatedUsage.leaveOnRequestUsed > currentUsage.leaveOnRequestUsed &&
    updatedUsage.leaveOnRequestUsed > leaveOnRequestDays
  ) {
    return "Відпустка на вимогу використана.";
  }

  if (
    updatedUsage.birthdayUsed > currentUsage.birthdayUsed &&
    updatedUsage.birthdayUsed > birthdayLimit
  ) {
    return "Вихідний до ДН використаний.";
  }

  if (
    updatedUsage.workHolidayUsed > currentUsage.workHolidayUsed &&
    updatedUsage.workHolidayUsed > workHolidayDays
  ) {
    return statusDay === "leaveOnRequest"
      ? "Відпустка на вимогу не може бути використана, так як не залишилося основної відпустки."
      : "Основна відпустка використана.";
  }

  if (
    updatedUsage.higherPowerUsed > currentUsage.higherPowerUsed &&
    updatedUsage.higherPowerUsed > higherPowerLimit
  ) {
    return `Вища сила, залишилося ${
      higherPowerLimit - currentUsage.higherPowerUsed
    } год.`;
  }

  return null;
}

export default getScheduleLimitMessage;
