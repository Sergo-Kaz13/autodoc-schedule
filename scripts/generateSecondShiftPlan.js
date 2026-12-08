function generateSecondShiftPlan(
  shiftPeriod,
  shiftName = "green",
  numberMonth = false
) {
  const { months } = shiftPeriod;
  if (shiftName === "night") {
    months.forEach((month, monthIndex) => {
      if (numberMonth !== false && numberMonth > monthIndex) return;
      month.shift = "night";
      month.days.forEach((day) => {
        const { numberDay, dayInfo } = day;
        const statusDay = day.statusDay;
        const isNightWorkDay = [6, 0, 1, 2, 3].includes(numberDay);
        if (isNightWorkDay && statusDay === "weekend") {
          dayInfo.nightShiftAutoOn = {
            status: true,
            previousStatus: "weekend",
          };
          day.statusDay = "workDay";
          dayInfo.weekend.status = false;
          dayInfo.workDay.status = true;
          dayInfo.workDay.time = 8;
          dayInfo.workDay.scheduledTime = 8;
          setDayShift(dayInfo, "workDay", "night");
        } else if (!isNightWorkDay && (statusDay === "workDay" || statusDay === "addHours100")) {
          dayInfo.nightShiftAutoOff = {
            status: true,
            previousStatus: statusDay,
            workDayTime: dayInfo.workDay.time,
            scheduledTime: dayInfo.workDay.scheduledTime,
            addHours100Time: dayInfo.addHours100.time,
          };
          dayInfo.workDay.status = false;
          dayInfo.workDay.time = 0;
          dayInfo.workDay.scheduledTime = 0;
          dayInfo.addHours100.status = false;
          dayInfo.addHours100.time = 0;
          dayInfo.weekend.status = true;
          dayInfo.backshift.status = false;
          dayInfo.workShift = null;
          day.statusDay = "weekend";
        } else {
          setDayShift(dayInfo, statusDay, isNightWorkDay ? "night" : "first");
        }
      });
    });
    return;
  }

  let current = shiftName === "green" ? true : false;
  if (!numberMonth) {
    months.forEach((month) => {
      const { days } = month;
      month.shift = shiftName;
      days.forEach((day) => {
        restoreNightShiftAutoOff(day);
        restoreNightShiftAutoOn(day);
        const { numberDay, dayInfo, statusDay } = day;
        if (numberDay === 5) {
          current = !current;
        } else if (current && numberDay !== 5 && numberDay !== 6) {
          setDayShift(dayInfo, statusDay, "second");
        } else {
          setDayShift(dayInfo, statusDay, "first");
        }
      });
    });
  } else {
    months.forEach((month, index) => {
      const { days } = month;
      days.forEach((day) => {
        const { numberDay, dayInfo, statusDay } = day;
        if (numberMonth > index) return;
        restoreNightShiftAutoOff(day);
        restoreNightShiftAutoOn(day);
        const restoredStatusDay = day.statusDay;
        if (numberDay === 5) {
          current = !current;
        } else if (current && numberDay !== 5 && numberDay !== 6) {
          setDayShift(dayInfo, restoredStatusDay, "second");
        } else {
          setDayShift(dayInfo, restoredStatusDay, "first");
        }
      });
      if (numberMonth > index) return;
      month.shift = shiftName;
    });
  }
}

function restoreNightShiftAutoOff(day) {
  const marker = day.dayInfo.nightShiftAutoOff;
  if (!marker?.status) return;

  day.statusDay = marker.previousStatus;
  day.dayInfo.weekend.status = false;
  if (marker.previousStatus === "addHours100") {
    day.dayInfo.workDay.status = false;
    day.dayInfo.workDay.time = 0;
    day.dayInfo.workDay.scheduledTime = 0;
    day.dayInfo.addHours100.status = true;
    day.dayInfo.addHours100.time = marker.addHours100Time || 8;
  } else {
    day.dayInfo.workDay.status = true;
    day.dayInfo.workDay.time =
      marker.workDayTime || marker.scheduledTime || 8;
    day.dayInfo.workDay.scheduledTime =
      marker.scheduledTime || marker.workDayTime || 8;
  }
  marker.status = false;
}

function restoreNightShiftAutoOn(day) {
  const marker = day.dayInfo.nightShiftAutoOn;
  if (!marker?.status) return;

  day.statusDay = marker.previousStatus;
  day.dayInfo.weekend.status = true;
  day.dayInfo.workDay.status = false;
  day.dayInfo.workDay.time = 0;
  day.dayInfo.workDay.scheduledTime = 0;
  day.dayInfo.backshift.status = false;
  day.dayInfo.workShift = null;
  marker.status = false;
}

function setDayShift(dayInfo, statusDay, shift) {
  const isWorkDay = statusDay === "workDay" || statusDay === "addHours100";
  dayInfo.backshift.status = isWorkDay && shift === "second";
  dayInfo.workShift = isWorkDay ? shift : null;
}

export function applyShiftRange(schedule, startYear, startMonth, shiftName) {
  const yearKeys = Object.keys(schedule)
    .map(Number)
    .filter((year) => Number.isInteger(year) && year >= startYear)
    .sort((a, b) => a - b);

  let current = shiftName === "green";

  yearKeys.forEach((year) => {
    const yearData = schedule[year];
    if (!yearData?.months) return;

    yearData.shift = shiftName;

    yearData.months.forEach((month, monthIndex) => {
      if (year === startYear && monthIndex < startMonth) return;
      month.shift = shiftName;

      if (shiftName === "night") {
        month.days.forEach((day) => {
          const { numberDay, dayInfo } = day;
          const isNightWorkDay = [6, 0, 1, 2, 3].includes(numberDay);

          if (isNightWorkDay && day.statusDay === "weekend") {
            dayInfo.nightShiftAutoOn = {
              status: true,
              previousStatus: "weekend",
            };
            day.statusDay = "workDay";
            dayInfo.weekend.status = false;
            dayInfo.workDay.status = true;
            dayInfo.workDay.time = 8;
            dayInfo.workDay.scheduledTime = 8;
            setDayShift(dayInfo, "workDay", "night");
          } else if (
            !isNightWorkDay &&
            (day.statusDay === "workDay" || day.statusDay === "addHours100")
          ) {
            const hasManualWorkValue =
              dayInfo.addHours100.status ||
              dayInfo.addHours50.status ||
              dayInfo.addHours120.status ||
              dayInfo.higherPower.status;
            if (day.statusDay === "workDay" && !hasManualWorkValue) {
              dayInfo.nightShiftAutoOff = {
                status: true,
                previousStatus: "workDay",
                workDayTime: dayInfo.workDay.time,
                scheduledTime: dayInfo.workDay.scheduledTime,
              };
              day.statusDay = "weekend";
              dayInfo.workDay.status = false;
              dayInfo.workDay.time = 0;
              dayInfo.workDay.scheduledTime = 0;
              dayInfo.weekend.status = true;
              dayInfo.workShift = null;
              dayInfo.backshift.status = false;
            } else {
              setDayShift(dayInfo, day.statusDay, "first");
            }
          } else {
            setDayShift(
              dayInfo,
              day.statusDay,
              isNightWorkDay ? "night" : "first"
            );
          }
        });
        return;
      }

      month.days.forEach((day) => {
        restoreNightShiftAutoOff(day);
        restoreNightShiftAutoOn(day);
        if (day.numberDay === 5) {
          current = !current;
        } else if (
          current &&
          day.numberDay !== 5 &&
          day.numberDay !== 6
        ) {
          setDayShift(day.dayInfo, day.statusDay, "second");
        } else {
          setDayShift(day.dayInfo, day.statusDay, "first");
        }
      });
    });
  });
}

export default generateSecondShiftPlan;
