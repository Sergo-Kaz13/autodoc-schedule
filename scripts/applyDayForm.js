"use strict";

import vacationTypes from "./vacationTypes.js";
import dayOffTypes from "./dayOffTypes.js";

function applyDayForm(day, values) {
  const {
    statusDay,
    higherPower: higherPowerForm,
    addHours100: addHours100Form,
    addHours50: addHours50Form,
    addHours120: addHours120Form,
    hospitalPercentage,
    vacationType,
    dayOffType,
    workShift: selectedWorkShift,
    time100,
    time50,
    time120,
    higherPowerTime,
    workDayTime,
  } = values;

  day.dayInfo.bloodDonation = day.dayInfo.bloodDonation || {
    status: false,
    day: 0,
  };
  day.dayInfo.bloodDonationRest = day.dayInfo.bloodDonationRest || {
    status: false,
    day: 0,
  };
  day.dayInfo.hospital = day.dayInfo.hospital || {
    status: false,
    day: 0,
    percentage: 80,
  };

  const {
    addHours100,
    addHours120,
    addHours50,
    backshift,
    birthday,
    bloodDonation,
    bloodDonationRest,
    higherPower,
    holiday,
    hospital,
    leaveOnRequest,
    weekend,
    workDay,
    workHoliday,
  } = day.dayInfo;

  const vacation = day.dayInfo.vacation || {
    status: false,
    type: null,
    paymentRate: null,
    paymentBasis: null,
  };
  day.dayInfo.vacation = vacation;
  const selectedVacation =
    statusDay === "vacationGroup" ? vacationTypes[vacationType] : null;
  if (statusDay === "vacationGroup" && !selectedVacation) {
    throw new Error("Не вибрано тип відпустки.");
  }
  const selectedDayOff =
    statusDay === "dayOffGroup" ? dayOffTypes[dayOffType] : null;
  if (statusDay === "dayOffGroup" && !selectedDayOff) {
    throw new Error("Не вибрано тип вихідного.");
  }
  const appliedStatus =
    selectedVacation?.dayStatus || selectedDayOff?.dayStatus || statusDay;
  const isWorkDay = appliedStatus === "workDay";

  day.statusDay = appliedStatus;
  workDay.status = isWorkDay;
  workDay.scheduledTime = isWorkDay ? Number(workDayTime) : 0;
  workDay.time = workDay.scheduledTime;
  addHours100.status = isWorkDay && Boolean(addHours100Form);
  addHours100.time = addHours100.status ? Number(time100) : 0;
  workHoliday.status = appliedStatus === "workHoliday";
  workHoliday.day = workHoliday.status ? 1 : 0;
  leaveOnRequest.status = appliedStatus === "leaveOnRequest";
  leaveOnRequest.day = leaveOnRequest.status ? 1 : 0;
  birthday.status = appliedStatus === "birthday";
  birthday.day = birthday.status ? 1 : 0;
  bloodDonation.status = appliedStatus === "bloodDonation";
  bloodDonation.day = bloodDonation.status ? 1 : 0;
  bloodDonationRest.status = appliedStatus === "bloodDonationRest";
  bloodDonationRest.day = bloodDonationRest.status ? 1 : 0;
  hospital.status = appliedStatus === "hospital";
  hospital.day = hospital.status ? 1 : 0;
  if (hospital.status) {
    hospital.percentage = Number(hospitalPercentage) === 100 ? 100 : 80;
  } else if (Number(hospital.percentage) !== 100) {
    hospital.percentage = 80;
  }
  weekend.status = appliedStatus === "weekend";
  holiday.status = appliedStatus === "holiday";
  vacation.status = Boolean(selectedVacation);
  if (selectedVacation) {
    vacation.type = vacationType;
    vacation.paymentRate = selectedVacation.paymentRate;
    vacation.paymentBasis = selectedVacation.paymentBasis;
  }
  const workShift = isWorkDay ? selectedWorkShift : null;
  if (isWorkDay && !["first", "second", "night"].includes(workShift)) {
    throw new Error("Не вибрано зміну.");
  }
  day.dayInfo.workShift = workShift;
  backshift.status = workShift === "second";

  addHours50.status = Boolean(addHours50Form) && isWorkDay;
  addHours50.time = addHours50.status ? Number(time50) : 0;
  addHours120.status = Boolean(addHours120Form) && isWorkDay;
  addHours120.time = addHours120.status ? Number(time120) : 0;
  higherPower.status = Boolean(higherPowerForm) && isWorkDay;
  higherPower.time = higherPower.status ? Number(higherPowerTime) : 0;

  if (higherPower.status) {
    workDay.time = Math.max(
      0,
      workDay.scheduledTime - Number(higherPowerTime)
    );
  }

  if (
    addHours100.status &&
    addHours100.time >= workDay.scheduledTime &&
    workDay.scheduledTime > 0
  ) {
    workDay.time = 0;
  }
}

export default applyDayForm;
