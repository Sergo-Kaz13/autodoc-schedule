"use strict";

import vacationTypes from "./vacationTypes.js";
import dayOffTypes from "./dayOffTypes.js";

function formatSalary(value) {
  const number = Number(value);
  const safeNumber = Number.isFinite(number) ? number : 0;
  return safeNumber
    .toFixed(2)
    .replace(".", ",")
    .replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

function createDayInfo(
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
  dayNumber,
  monthNumber,
  salaryDay,
  bloodDonation = { status: false },
  bloodDonationRest = { status: false },
  vacation = { status: false },
  workShift = null,
  year = new Date().getFullYear()
) {
  const monthIndex = Number(monthNumber) - 1;
  const date = new Date(year, monthIndex, Number(dayNumber));
  const dateLabel = new Intl.DateTimeFormat("pl-PL", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(date);
  const formattedDate =
    dateLabel.charAt(0).toUpperCase() + dateLabel.slice(1);

  const selectedShift =
    workShift || (backshift.status ? "second" : "first");
  const shift = {
    first: ["I zmiana", "06:00–14:00"],
    second: ["II zmiana", "14:00–22:00"],
    night: ["Zmiana nocna", ""],
  }[selectedShift] || ["I zmiana", "06:00–14:00"];

  const vacationType = vacation.status
    ? vacation.type
    : leaveOnRequest.status
      ? "naZadanie"
      : workHoliday.status
        ? "wypoczynkowy"
        : birthday.status
          ? "urodzinowy"
          : null;
  const vacationLabel = vacationTypes[vacationType]?.label;
  const dayOffLabel =
    dayOffTypes[
      weekend.status ? "scheduled" : holiday.status ? "holiday" : null
    ]?.label;

  const chips = [];
  const isWorking =
    workDay.status ||
    addHours100.status ||
    addHours50.status ||
    addHours120.status ||
    higherPower.status;

  if (isWorking) {
    chips.push(
      `<span class="daySummaryChip daySummaryChipShift"><span aria-hidden="true">◷</span>${shift[0]}${shift[1] ? ` · ${shift[1]}` : ""}</span>`
    );
  }
  if (workDay.status) {
    chips.push(
      `<span class="daySummaryChip"><span aria-hidden="true">●</span>Dzień roboczy · ${workDay.time} godz.</span>`
    );
  }
  if (addHours100.status) {
    chips.push(
      `<span class="daySummaryChip">Nadgodziny 100% · ${addHours100.time} godz.</span>`
    );
  }
  if (addHours50.status) {
    chips.push(
      `<span class="daySummaryChip">Nadgodziny 50% · ${addHours50.time} godz.</span>`
    );
  }
  if (addHours120.status) {
    chips.push(
      `<span class="daySummaryChip">Nadgodziny 120% · ${addHours120.time} godz.</span>`
    );
  }
  if (higherPower.status) {
    chips.push(
      `<span class="daySummaryChip">Siła wyższa · ${higherPower.time} godz.</span>`
    );
  }
  if (dayOffLabel) {
    chips.push(
      `<span class="daySummaryChip"><span aria-hidden="true">◌</span>${dayOffLabel}</span>`
    );
  }
  if (vacationLabel) {
    chips.push(
      `<span class="daySummaryChip"><span aria-hidden="true">◌</span>${vacationLabel}</span>`
    );
  }
  if (hospital.status) {
    const percentage = Number(hospital.percentage) === 100 ? 100 : 80;
    chips.push(
      `<span class="daySummaryChip">Zwolnienie lekarskie · ${percentage}%</span>`
    );
  }
  if (bloodDonation.status) {
    chips.push(
      `<span class="daySummaryChip">Krwiodawstwo</span>`
    );
  }
  if (bloodDonationRest.status) {
    chips.push(
      `<span class="daySummaryChip">Wolne za krew</span>`
    );
  }

  return `
    <div class="daySummaryTop">
      <time class="daySummaryDate" datetime="${year}-${String(Number(monthNumber)).padStart(2, "0")}-${String(Number(dayNumber)).padStart(2, "0")}">${formattedDate}</time>
      <div class="daySummarySalary" role="status" aria-live="polite" aria-atomic="true">
        <span class="daySummarySalaryLabel">Brutto</span>
        <strong>${formatSalary(salaryDay)} <small>zł</small></strong>
      </div>
    </div>
    <div class="daySummaryChips">${chips.join("")}</div>
  `;
}

export default createDayInfo;
