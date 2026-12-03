"use strict";

import { showSchedule } from "./scripts/showSchedule.js";
import { months, scheduleBlock } from "./scripts/data.js";
import { createSchedule } from "./scripts/createSchedule.js";
import toggleInputActive from "./scripts/toggleInputActive.js";
import switchGreenToOrange from "./scripts/switchGreenToOrange.js";
import sendNewUserId from "./scripts/sendNewUserId.js";
import { loadSchedule, saveSchedule } from "./scripts/scheduleStorage.js";
import initializeDayEditor from "./scripts/dayEditor.js";
import initializeDaySelection from "./scripts/daySelection.js";
import initializeInstallPrompt from "./scripts/installPrompt.js";
import initializeScheduleNavigation from "./scripts/scheduleNavigation.js";
import initializeScheduleSettings from "./scripts/scheduleSettings.js";

const { form } = document.forms;
const activeYear = document.querySelector(".activeYear");
const monthItem = document.querySelector(".monthItem");
const modalWindow = document.querySelector(".listItemsBlock");
const dayInfoTable = document.querySelector(".dayInfoTable");
const scrollModal = document.querySelector(".listItemsEvents");

const state = {
  schedule: null,
  year: new Date().getFullYear(),
  month: new Date().getMonth(),
  selectedDayIndices: new Set(),
  multiSelectMode: false,
};

function renderSchedule() {
  activeYear.textContent = state.year;
  monthItem.textContent = months[state.month];
  monthItem.id = state.month;
  scheduleBlock.innerHTML = "";
  showSchedule(
    state.schedule,
    state.year,
    state.month,
    state.selectedDayIndices
  );
}

function persistSchedule() {
  saveSchedule(state.schedule).catch((error) => {
    console.error("Помилка збереження розкладу:", error);
  });
}

function initializeEditableSettings() {
  toggleInputActive(".editBoard", "rateSpan", "rateInput", state.schedule);
  toggleInputActive(".taxBoard", "taxSpan", "taxInput", state.schedule);
  toggleInputActive(
    ".editHolidayDays",
    "holidayDaysSpan",
    "holidayDaysInput",
    state.schedule
  );
  toggleInputActive(
    ".editPremium",
    "editPremiumSpan",
    "editPremiumInput",
    state.schedule
  );
  toggleInputActive(
    ".minSalaryBlock",
    "minSalarySpan",
    "minSalaryInput",
    state.schedule
  );
  toggleInputActive(
    ".editActualSalary",
    "editActualSalarySpan",
    "editActualSalaryInput",
    state.schedule
  );
}

async function initializeApp() {
  const storedSchedule = await loadSchedule();

  if (Object.keys(storedSchedule).length !== 0) {
    state.schedule = storedSchedule;
  } else {
    state.schedule = JSON.parse(localStorage.getItem("schedule")) || {};
    if (Object.keys(state.schedule).length === 0) {
      state.schedule[state.year] = createSchedule(state.year);
    }
    await saveSchedule(state.schedule);
  }

  switchGreenToOrange(state.schedule);
  renderSchedule();
  sendNewUserId(state.schedule);

  let dayEditor;
  const daySelection = initializeDaySelection({
    state,
    scheduleBlock,
    openDayEditor: (dayIndices) => dayEditor.openDayEditor(dayIndices),
  });

  dayEditor = initializeDayEditor({
    state,
    form,
    modalWindow,
    dayInfoTable,
    scrollModal,
    persistSchedule,
    renderSchedule,
    resetSelection: daySelection.resetSelection,
  });

  initializeScheduleNavigation({
    state,
    renderSchedule,
    clearSelection: daySelection.clearSelection,
    persistSchedule,
  });

  initializeScheduleSettings({
    state,
    persistSchedule,
    renderSchedule,
  });

  initializeEditableSettings();
}

initializeInstallPrompt();

window.addEventListener("DOMContentLoaded", () => {
  initializeApp().catch((error) => {
    console.error("Помилка ініціалізації розкладу:", error);
  });
});
