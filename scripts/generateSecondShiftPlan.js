function generateSecondShiftPlan(
  shiftPeriod,
  shiftName = "green",
  numberMonth = false
) {
  const { months } = shiftPeriod;
  let current = shiftName === "green" ? true : false;
  if (!numberMonth) {
    months.forEach((month) => {
      const { days } = month;
      month.shift = shiftName;
      days.forEach(({ numberDay, dayInfo, statusDay }) => {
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
      days.forEach(({ numberDay, dayInfo, statusDay }) => {
        if (numberDay === 5) {
          current = !current;
        } else if (current && numberDay !== 5 && numberDay !== 6) {
          if (numberMonth > index) return;
          setDayShift(dayInfo, statusDay, "second");
        } else {
          if (numberMonth > index) return;
          setDayShift(dayInfo, statusDay, "first");
        }
      });
      if (numberMonth > index) return;
      month.shift = shiftName;
    });
  }
}

function setDayShift(dayInfo, statusDay, shift) {
  const isWorkDay = statusDay === "workDay" || statusDay === "addHours100";
  dayInfo.backshift.status = isWorkDay && shift === "second";
  dayInfo.workShift = isWorkDay ? shift : null;
}

export default generateSecondShiftPlan;
