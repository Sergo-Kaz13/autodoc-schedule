"use strict";

import sumSalaryDay from "./sumSalaryDay.js";
import createDayInfo from "./createDayInfo.js";
import modalUrlopInfo from "./modalUrlopInfo.js";
import setTodayDate from "./setTodayDate.js";
import applyDayForm from "./applyDayForm.js";
import getScheduleLimitMessage from "./getScheduleLimitMessage.js";
import vacationTypes from "./vacationTypes.js";
import dayOffTypes from "./dayOffTypes.js";

function initializeDayEditor({
  state,
  form,
  modalWindow,
  dayInfoTable,
  scrollModal,
  persistSchedule,
  renderSchedule,
  resetSelection,
}) {
  let editingDayIndices = [];
  const hospitalSubcategories = form.querySelector("#hospitalSubcategories");
  const statusDayInputs = form.querySelectorAll('input[name="statusDay"]');
  const hospitalPercentageInputs = form.querySelectorAll(
    'input[name="hospitalPercentage"]'
  );
  const hospital80Input = form.querySelector("#hospital80");
  const hospital100Input = form.querySelector("#hospital100");
  const vacationSubcategories = form.querySelector("#vacationSubcategories");
  const vacationTypeInputs = form.querySelectorAll(
    'input[name="vacationType"]'
  );
  const dayOffSubcategories = form.querySelector("#dayOffSubcategories");
  const dayOffTypeInputs = form.querySelectorAll('input[name="dayOffType"]');

  function updateHospitalSubcategories() {
    const selectedStatus = form.querySelector(
      'input[name="statusDay"]:checked'
    )?.value;
    const hasMedicalSubcategories = [
      "hospital",
      "bloodDonation",
      "bloodDonationRest",
    ].includes(selectedStatus);
    hospitalSubcategories.hidden = !hasMedicalSubcategories;

    if (selectedStatus === "hospital") {
      hospital80Input.disabled = false;
      if (![...hospitalPercentageInputs].some((input) => input.checked)) {
        hospital80Input.checked = true;
      }
    } else if (
      selectedStatus === "bloodDonation" ||
      selectedStatus === "bloodDonationRest"
    ) {
      hospital80Input.checked = false;
      hospital80Input.disabled = true;
      hospital100Input.checked = true;
    } else {
      hospitalPercentageInputs.forEach((input) => {
        input.checked = false;
        input.disabled = false;
      });
    }
  }

  function updateVacationSubcategories() {
    const isVacationSelected =
      form.querySelector('input[name="statusDay"]:checked')?.value ===
      "vacationGroup";
    vacationSubcategories.hidden = !isVacationSelected;

    if (isVacationSelected) {
      if (![...vacationTypeInputs].some((input) => input.checked)) {
        form.querySelector("#vacationWypoczynkowy").checked = true;
      }
    } else {
      vacationTypeInputs.forEach((input) => {
        input.checked = false;
      });
    }
  }

  function updateDayOffSubcategories() {
    const isDayOffSelected =
      form.querySelector('input[name="statusDay"]:checked')?.value ===
      "dayOffGroup";
    dayOffSubcategories.hidden = !isDayOffSelected;

    if (isDayOffSelected) {
      if (![...dayOffTypeInputs].some((input) => input.checked)) {
        form.querySelector("#dayOffScheduled").checked = true;
      }
    } else {
      dayOffTypeInputs.forEach((input) => {
        input.checked = false;
      });
    }
  }

  statusDayInputs.forEach((input) => {
    input.addEventListener("change", () => {
      updateHospitalSubcategories();
      updateVacationSubcategories();
      updateDayOffSubcategories();
    });
  });

  function openDayEditor(dayIndices) {
    editingDayIndices = dayIndices;
    const month = state.schedule[state.year].months[state.month];
    const firstDay = month.days[dayIndices[0] - 1];
    form.reset();

    if (dayIndices.length === 1) {
      const {
        addHours100,
        addHours120,
        addHours50,
        backshift,
        birthday,
        bloodDonation = { status: false },
        bloodDonationRest = { status: false },
        higherPower,
        holiday,
        hospital,
        leaveOnRequest,
        vacation = { status: false },
        weekend,
        workDay,
        workHoliday,
      } = firstDay.dayInfo;
      const { rate, vacationPay, hospitalRate } = month;
      const salaryDay = sumSalaryDay(
        addHours100,
        addHours120,
        addHours50,
        birthday,
        higherPower,
        hospital,
        leaveOnRequest,
        workDay,
        workHoliday,
        rate,
        vacationPay,
        hospitalRate,
        bloodDonation,
        bloodDonationRest
      ).toFixed(2);
      const dayInfo =
        dayIndices[0] < 10 ? "0" + dayIndices[0] : dayIndices[0];
      const monthInfo = state.month + 1;
      const monthInfoStr =
        monthInfo < 10 ? "0" + monthInfo : monthInfo;

      dayInfoTable.innerHTML = createDayInfo(
        addHours100,
        addHours120,
        addHours50,
        backshift,
        birthday,
        higherPower,
        holiday,
        hospital,
        leaveOnRequest,
        weekend,
        workDay,
        workHoliday,
        dayInfo,
        monthInfoStr,
        salaryDay,
        bloodDonation,
        bloodDonationRest,
        vacation
      );
    } else {
      const selectedDates = dayIndices
        .map((day) => `${day}.${String(state.month + 1).padStart(2, "0")}`)
        .join(", ");
      dayInfoTable.innerHTML = `
        <thead><tr><th>Зміни для ${dayIndices.length} днів</th></tr></thead>
        <tbody><tr><td>${selectedDates}</td></tr></tbody>
      `;
    }

    modalWindow.classList.add("listItemsShow");
    document.body.style.overflow = "hidden";
    document.body.style.position = "fixed";
    scrollModal.scrollTop = 0;
    setTodayDate(firstDay.dayInfo);
    updateHospitalSubcategories();
    updateVacationSubcategories();
    updateDayOffSubcategories();
  }

  function closeDayEditor() {
    modalWindow.classList.remove("listItemsShow");
    document.body.style.overflow = "auto";
    document.body.style.position = "";
    editingDayIndices = [];
    form.reset();
  }

  modalWindow.addEventListener("click", (event) => {
    const target = event.target;
    if (
      target instanceof Element &&
      (target.classList.contains("btnClose") ||
        target.classList.contains("listItemsBlock"))
    ) {
      closeDayEditor();
    }
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(form).entries());
    if (!editingDayIndices.length) return;

    const candidateSchedule = JSON.parse(JSON.stringify(state.schedule));
    editingDayIndices.forEach((dayIndex) => {
      applyDayForm(
        candidateSchedule[state.year].months[state.month].days[dayIndex - 1],
        values
      );
    });

    const selectedVacation =
      values.statusDay === "vacationGroup"
        ? vacationTypes[values.vacationType]
        : null;
    const selectedDayOff =
      values.statusDay === "dayOffGroup"
        ? dayOffTypes[values.dayOffType]
        : null;
    const limitMessage = getScheduleLimitMessage(
      state.schedule,
      candidateSchedule,
      state.year,
      selectedVacation?.dayStatus ||
        selectedDayOff?.dayStatus ||
        values.statusDay
    );
    if (limitMessage) {
      modalUrlopInfo(limitMessage);
      return;
    }

    editingDayIndices.forEach((dayIndex) => {
      const day =
        state.schedule[state.year].months[state.month].days[dayIndex - 1];
      Object.assign(
        day,
        candidateSchedule[state.year].months[state.month].days[dayIndex - 1]
      );
    });

    closeDayEditor();
    resetSelection();
    persistSchedule();
    renderSchedule();
  });

  return { openDayEditor };
}

export default initializeDayEditor;
