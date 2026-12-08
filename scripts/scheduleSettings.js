"use strict";

import showMonthInfo from "./showMonthInfo.js";
import { applyShiftRange } from "./generateSecondShiftPlan.js";

function initializeScheduleSettings({
  state,
  persistSchedule,
  renderSchedule,
}) {
  const periodMonths = document.querySelector("#periodMonths");
  const switchShift = document.querySelector("#shiftOptions");
  const actualSalaryChecked = document.querySelector("#actualSalary");

  periodMonths.addEventListener("change", (event) => {
    state.schedule.periodSalary = Number(event.target.value);
    persistSchedule();
    showMonthInfo(state.schedule);
  });

  switchShift.addEventListener("change", (event) => {
    const shift = event.target.value;
    applyShiftRange(
      state.schedule,
      state.year,
      state.month,
      shift
    );
    persistSchedule();
    renderSchedule();
  });

  actualSalaryChecked.addEventListener("change", (event) => {
    state.schedule.showActualSalary = event.target.checked;
    persistSchedule();
    showMonthInfo(state.schedule);
  });
}

export default initializeScheduleSettings;
