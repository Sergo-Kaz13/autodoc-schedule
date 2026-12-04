"use strict";

function sumSalaryDay(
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
  bloodDonation = { status: false },
  bloodDonationRest = { status: false },
  workShift = "first",
  nightBonusHour = 0
) {
  let daySalary = 0;
  if (addHours100.status) {
    daySalary += addHours100.time * 2 * rate;
    if (workShift === "night" && Number.isFinite(nightBonusHour)) {
      daySalary += addHours100.time * nightBonusHour;
    }
  }
  if (addHours120.status) {
    daySalary +=
      addHours120.time * 2.2 * rate +
      (Number.isFinite(nightBonusHour) ? addHours120.time * nightBonusHour : 0);
  }
  if (addHours50.status) {
    daySalary += addHours50.time * 1.5 * rate;
    if (workShift === "night" && Number.isFinite(nightBonusHour)) {
      daySalary += addHours50.time * nightBonusHour;
    }
  }
  if (birthday.status) daySalary += (8 * rate * vacationPay) / 100;
  if (higherPower.status) daySalary += higherPower.time * 0.5 * rate;
  if (hospital.status) {
    const hospitalMultiplier =
      Number(hospital.percentage) === 100 ? 100 / 80 : 1;
    daySalary += ((8 * rate * hospitalRate) / 100) * hospitalMultiplier;
  }
  if (leaveOnRequest.status) daySalary += (8 * rate * vacationPay) / 100;
  if (workDay.status) {
    daySalary += workDay.time * rate;
    if (workShift === "night" && Number.isFinite(nightBonusHour)) {
      daySalary += workDay.time * nightBonusHour;
    }
  }
  if (workHoliday.status) daySalary += (8 * rate * vacationPay) / 100;
  if (bloodDonation.status) daySalary += 8 * rate;
  if (bloodDonationRest.status) daySalary += 8 * rate;

  return daySalary;
}

export default sumSalaryDay;
