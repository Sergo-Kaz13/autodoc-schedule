"use strict";

function applyDayForm(day, values) {
  const {
    statusDay,
    backshift: backshiftStatus,
    higherPower: higherPowerForm,
    addHours100: addHours100Form,
    addHours50: addHours50Form,
    addHours120: addHours120Form,
    hospitalPercentage,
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

  day.statusDay = statusDay;
  workDay.status = statusDay === "workDay";
  workDay.time = workDay.status ? Number(workDayTime) : 0;
  addHours100.status = statusDay === "addHours100";
  addHours100.time = addHours100.status ? Number(time100) : 0;
  workHoliday.status = statusDay === "workHoliday";
  workHoliday.day = workHoliday.status ? 1 : 0;
  leaveOnRequest.status = statusDay === "leaveOnRequest";
  leaveOnRequest.day = leaveOnRequest.status ? 1 : 0;
  birthday.status = statusDay === "birthday";
  birthday.day = birthday.status ? 1 : 0;
  bloodDonation.status = statusDay === "bloodDonation";
  bloodDonation.day = bloodDonation.status ? 1 : 0;
  bloodDonationRest.status = statusDay === "bloodDonationRest";
  bloodDonationRest.day = bloodDonationRest.status ? 1 : 0;
  hospital.status = statusDay === "hospital";
  hospital.day = hospital.status ? 1 : 0;
  if (hospital.status) {
    hospital.percentage = Number(hospitalPercentage) === 100 ? 100 : 80;
  } else if (Number(hospital.percentage) !== 100) {
    hospital.percentage = 80;
  }
  weekend.status = statusDay === "weekend";
  holiday.status = statusDay === "holiday";
  backshift.status = Boolean(backshiftStatus);

  addHours50.status =
    Boolean(addHours50Form) &&
    (statusDay === "workDay" || statusDay === "addHours100");
  addHours50.time = addHours50.status ? Number(time50) : 0;
  addHours120.status =
    Boolean(addHours120Form) &&
    (statusDay === "workDay" || statusDay === "addHours100");
  addHours120.time = addHours120.status ? Number(time120) : 0;
  higherPower.status = Boolean(higherPowerForm) && statusDay === "workDay";
  higherPower.time = higherPower.status ? Number(higherPowerTime) : 0;

  if (higherPower.status) {
    workDay.time = 8 - Number(higherPowerTime);
    if (workDay.time === 0) workDay.status = false;
  }
}

export default applyDayForm;
