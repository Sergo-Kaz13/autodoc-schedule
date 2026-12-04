"use strict";

import sumSalaryDay from "./sumSalaryDay.js";
import createDayInfo from "./createDayInfo.js";
import modalUrlopInfo from "./modalUrlopInfo.js";
import setTodayDate from "./setTodayDate.js";
import applyDayForm from "./applyDayForm.js";
import getScheduleLimitMessage from "./getScheduleLimitMessage.js";
import vacationTypes from "./vacationTypes.js";
import dayOffTypes from "./dayOffTypes.js";
import calculateTimeMonth from "./calculateTimeMonth.js";
import calculateNightBonus from "./calculateNightBonus.js";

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
  const workDayOptions = form.querySelector("#workDayOptions");
  const workDayControls = form.querySelector("#workDayControls");
  const workDayTimeInput = form.querySelector("#workDayTime");
  const workShiftInputs = form.querySelectorAll('input[name="workShift"]');
  const additionalHoursMessage = form.querySelector(
    "#additionalHoursMessage"
  );
  const additionalHoursSummary = form.querySelector(
    "#additionalHoursSummary"
  );
  const additionalHourOptions = [
    {
      checkbox: form.querySelector("#addHours100"),
      select: form.querySelector("#time100"),
    },
    {
      checkbox: form.querySelector("#higherPower"),
      select: form.querySelector("#higherPowerTime"),
    },
    {
      checkbox: form.querySelector("#addHours50"),
      select: form.querySelector("#time50"),
    },
    {
      checkbox: form.querySelector("#addHours120"),
      select: form.querySelector("#time120"),
    },
  ].map((option) => ({ ...option, initialValue: option.select.value }));

  function resetWorkDayOptions() {
    workShiftInputs.forEach((input) => {
      input.checked = false;
    });
    workDayTimeInput.value = "8";
    additionalHourOptions.forEach(({ checkbox, select, initialValue }) => {
      checkbox.checked = false;
      select.value = initialValue;
      select.disabled = true;
    });
    additionalHoursMessage.hidden = true;
    additionalHoursMessage.textContent = "";
    additionalHoursSummary.textContent =
      "Łącznie dodatkowe godziny: 0 / 24 godz.";
  }

  function validateAdditionalHours() {
    const isWorkDay =
      form.querySelector('input[name="statusDay"]:checked')?.value ===
      "workDay";
    const total = additionalHourOptions.reduce(
      (sum, { checkbox, select }) =>
        sum + (checkbox.checked ? Number(select.value) : 0),
      0
    );
    const higherPowerTime = form.querySelector("#higherPower").checked
      ? Number(form.querySelector("#higherPowerTime").value)
      : 0;
    const scheduledTime = Number(workDayTimeInput.value);
    additionalHoursSummary.textContent =
      `Łącznie dodatkowe godziny: ${total} / 24 godz.`;
    let message = "";

    if (isWorkDay && total > 24) {
      message = "Łączna liczba dodatkowych godzin nie może przekraczać 24.";
    } else if (isWorkDay && higherPowerTime > scheduledTime) {
      message =
        "Liczba godzin siły wyższej nie może przekraczać godzin pracy.";
    }

    additionalHoursMessage.textContent = message;
    additionalHoursMessage.hidden = !message;
    return message;
  }

  function updateWorkDayOptions() {
    const isWorkDaySelected =
      form.querySelector('input[name="statusDay"]:checked')?.value ===
      "workDay";
    workDayControls.disabled = !isWorkDaySelected;
    workDayOptions.classList.toggle("is-collapsed", !isWorkDaySelected);
    workDayOptions.setAttribute("aria-hidden", String(!isWorkDaySelected));

    if (isWorkDaySelected) {
      if (![...workShiftInputs].some((input) => input.checked)) {
        form.querySelector('input[name="workShift"][value="first"]').checked =
          true;
      }
    } else {
      resetWorkDayOptions();
    }

    additionalHourOptions.forEach(({ checkbox, select }) => {
      select.disabled = !isWorkDaySelected || !checkbox.checked;
    });
    validateAdditionalHours();
  }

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
      updateWorkDayOptions();
    });
  });

  additionalHourOptions.forEach(({ checkbox, select }) => {
    checkbox.addEventListener("change", updateWorkDayOptions);
    select.addEventListener("change", validateAdditionalHours);
  });
  workDayTimeInput.addEventListener("change", validateAdditionalHours);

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
      const monthTime = calculateTimeMonth(month);
      const [nightBonusHour] = calculateNightBonus(
        monthTime,
        month.minSalary ?? 4666
      );
      const workShift =
        firstDay.dayInfo.workShift || (backshift.status ? "second" : "first");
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
        bloodDonationRest,
        workShift,
        nightBonusHour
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
        vacation,
        workShift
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
    setTodayDate(firstDay.dayInfo, firstDay.statusDay);
    updateHospitalSubcategories();
    updateVacationSubcategories();
    updateDayOffSubcategories();
    updateWorkDayOptions();
  }

  function closeDayEditor() {
    modalWindow.classList.remove("listItemsShow");
    document.body.style.overflow = "auto";
    document.body.style.position = "";
    editingDayIndices = [];
    form.reset();
    resetWorkDayOptions();
    workDayControls.disabled = true;
    workDayOptions.classList.add("is-collapsed");
    workDayOptions.setAttribute("aria-hidden", "true");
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
    if (validateAdditionalHours()) return;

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
