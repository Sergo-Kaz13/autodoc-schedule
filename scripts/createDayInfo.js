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
  vacation = { status: false }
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
      backshift.status && (workDay.status || addHours100.status)
        ? `
        <tr>
          <td>друга зміна</td>
          <td>14:00 - 22:00</td>
        </tr>
      `
        : ``
    }
    ${
      (workDay.status || addHours100.status) && !backshift.status
        ? `
        <tr>
          <td>перша  зміна</td>
          <td>06:00 - 14:00</td>
        </tr>
      `
        : ``
    }
    ${
      workDay.status
        ? `<tr>
      <td>Робочий день</td>
      <td>${workDay.time} год.</td>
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
        <td>понаднормові 100%</td>
        <td>${addHours100.time} год.</td>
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
          <td>понаднормові 50%</td>
          <td>${addHours50.time} год.</td>
        </tr>
      `
        : ``
    }
    ${
      addHours120.status
        ? `
        <tr>
          <td>понаднормові 120%</td>
          <td>${addHours120.time} год.</td>
        </tr>
      `
        : ``
    }
    ${
      higherPower.status
        ? `
        <tr>
          <td>вища сила</td>
          <td>${higherPower.time} год.</td>
        </tr>
      `
        : ``
    }
    ${
      showVacationSalary
        ? `<tr class="salaryDay">
      <td>дохід брутто</td>
      <td>${salaryDay} zl</td>
    </tr>`
        : ""
    }
  </tbody>
`;
}

export default createDayInfo;
