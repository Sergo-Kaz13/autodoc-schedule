"use strict";

import { createSchedule } from "./createSchedule.js";
import getDecemberData from "./getDecemberData.js";
import switchGreenToOrange from "./switchGreenToOrange.js";

function initializeScheduleNavigation({
  state,
  renderSchedule,
  clearSelection,
  persistSchedule,
}) {
  const btnMinMonth = document.querySelector(".btnLeft");
  const btnPlusMonth = document.querySelector(".btnRight");

  function changeMonth(direction) {
    clearSelection();
    state.month += direction;

    if (state.month < 0) {
      state.month = 11;
      state.year -= 1;

      if (!(state.year in state.schedule)) {
        state.schedule[state.year] = createSchedule(state.year);
        switchGreenToOrange(
          state.schedule,
          state.year,
          undefined,
          true,
          "decrement"
        );
      }
    } else if (state.month > 11) {
      state.month = 0;
      state.year += 1;

      if (!(state.year in state.schedule)) {
        const decemberData = getDecemberData(state.schedule[state.year - 1]);
        state.schedule[state.year] = createSchedule(state.year, decemberData);
        switchGreenToOrange(
          state.schedule,
          state.year,
          undefined,
          true,
          "increment"
        );
      }
    }

    renderSchedule();
    persistSchedule();
  }

  btnMinMonth.addEventListener("click", () => changeMonth(-1));
  btnPlusMonth.addEventListener("click", () => changeMonth(1));
}

export default initializeScheduleNavigation;
