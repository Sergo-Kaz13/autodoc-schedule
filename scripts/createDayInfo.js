"use strict";

import vacationTypes from "./vacationTypes.js";
import dayOffTypes from "./dayOffTypes.js";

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
  dayInfo,
  monthInfoStr,
  salaryDay,
  bloodDonation = { status: false },
  bloodDonationRest = { status: false },
  vacation = { status: false },
  workShift = null
) {
  const hospitalPercentage = Number(hospital.percentage) === 100 ? 100 : 80;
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
  const dayOffType = weekend.status
    ? "scheduled"
    : holiday.status
      ? "holiday"
      : null;
  const dayOffLabel = dayOffTypes[dayOffType]?.label;
  const selectedWorkShift =
    workShift || (backshift.status ? "second" : "first");
  const workShiftLabels = {
    first: ["I zmiana", "06:00–14:00"],
    second: ["II zmiana", "14:00–22:00"],
    night: ["Zmiana nocna", ""],
  };
  const [workShiftLabel, workShiftHours] =
    workShiftLabels[selectedWorkShift] || workShiftLabels.first;
  const showVacationSalary =
    !vacation.status ||
    vacationType === "wypoczynkowy" ||
    vacationType === "naZadanie";

  return `
  <thead>
    <th colspan="2">Інформація за ${dayInfo + "." + monthInfoStr}</th>
  </thead>
  <tbody>
    ${
      (workDay.status || addHours100.status) &&
      (backshift.status || selectedWorkShift === "night")
        ? `
        <tr>
          <td>${workShiftLabel}</td>
          <td>${workShiftHours}</td>
        </tr>
      `
        : ``
    }
    ${
      (workDay.status || addHours100.status) &&
      !backshift.status &&
      selectedWorkShift !== "night"
        ? `
        <tr>
          <td>${workShiftLabel}</td>
          <td>${workShiftHours}</td>
        </tr>
      `
        : ``
    }
    ${
      workDay.status
        ? `<tr>
      <td>Dzień roboczy</td>
      <td>${workDay.time} godz.</td>
    </tr>`
        : ``
    }
    ${
      weekend.status
        ? `
        <tr>
          <td>${dayOffLabel}</td>
          <td></td>
        </tr>
      `
        : ``
    }
    ${
      addHours100.status
        ? `
      <tr>
        <td>Nadgodziny 100%</td>
        <td>${addHours100.time} godz.</td>
      </tr>
    `
        : ``
    }
    ${
      holiday.status
        ? `
      <tr>
        <td>${dayOffLabel}</td>
        <td></td>
      </tr>
    `
        : ``
    }
    ${
      vacationLabel
        ? `
        <tr>
          <td>${vacationLabel}</td>
          <td></td>
        </tr>
      `
        : ``
    }
    ${
      birthday.status && vacationType !== "urodzinowy"
        ? `
        <tr>
          <td>вихідний до ДН 🎂🎈</td>
          <td></td>
        </tr>
      `
        : ``
    }
    ${
      hospital.status
        ? `
        <tr>
          <td>Zwolnienie lekarskie (${hospitalPercentage}%)</td>
          <td></td>
        </tr>
      `
        : ``
    }
    ${
      bloodDonation.status
        ? `
        <tr>
          <td>Krwiodawstwo</td>
          <td></td>
        </tr>
      `
        : ``
    }
    ${
      bloodDonationRest.status
        ? `
        <tr>
          <td>Wolne za krew</td>
          <td></td>
        </tr>
      `
        : ``
    }
    ${
      addHours50.status
        ? `
        <tr>
          <td>Nadgodziny 50%</td>
          <td>${addHours50.time} godz.</td>
        </tr>
      `
        : ``
    }
    ${
      addHours120.status
        ? `
        <tr>
          <td>Nadgodziny 120%</td>
          <td>${addHours120.time} godz.</td>
        </tr>
      `
        : ``
    }
    ${
      higherPower.status
        ? `
        <tr>
          <td>Siła wyższa</td>
          <td>${higherPower.time} godz.</td>
        </tr>
      `
        : ``
    }
    ${
      showVacationSalary
        ? `<tr class="salaryDay">
      <td>Wynagrodzenie brutto</td>
      <td>${salaryDay} zl</td>
    </tr>`
        : ""
    }
  </tbody>
`;
}

export default createDayInfo;
