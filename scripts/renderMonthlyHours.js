import calculateTimeMonth from "./calculateTimeMonth.js";

function renderMonthlyHours(month) {
  const workDayTime = document.querySelector(".workDayTime");
  const dayTime100 = document.querySelector(".dayTime100");
  const dayTime50 = document.querySelector(".dayTime50");
  const dayTime120 = document.querySelector(".dayTime120");
  const higherPowerTime = document.querySelector(".higherPowerTime");
  const birthdayTime = document.querySelector(".birthdayTime");
  const workHolidayTime = document.querySelector(".workHolidayTime");
  const leaveOnRequestTime = document.querySelector(".leaveOnRequestTime");
  const hospitalTime = document.querySelector(".hospitalTime");
  const bloodDonationTime = document.querySelector(".bloodDonationTime");
  const bloodDonationRestTime = document.querySelector(
    ".bloodDonationRestTime"
  );
  const maternityLeaveTime = document.querySelector(".maternityLeaveTime");
  const parentalLeaveTime = document.querySelector(".parentalLeaveTime");
  const paternityLeaveTime = document.querySelector(".paternityLeaveTime");
  const childCareLeaveTime = document.querySelector(".childCareLeaveTime");
  const careAllowanceTime = document.querySelector(".careAllowanceTime");
  const specialLeaveTime = document.querySelector(".specialLeaveTime");
  const unpaidLeaveTime = document.querySelector(".unpaidLeaveTime");
  const allWorkTime = document.querySelector(".hoursWorked");

  const allTime = calculateTimeMonth(month);

  const sumWorkTime =
    allTime.workDayTime +
    allTime.dayTime100 +
    allTime.dayTime50 +
    allTime.dayTime120;

  workDayTime.textContent = allTime.workDayTime;
  dayTime100.textContent = allTime.dayTime100;
  dayTime50.textContent = allTime.dayTime50;
  dayTime120.textContent = allTime.dayTime120;
  higherPowerTime.textContent = allTime.higherPowerTime;
  birthdayTime.textContent = allTime.birthdayTime;
  workHolidayTime.textContent = allTime.workHolidayTime;
  leaveOnRequestTime.textContent = allTime.leaveOnRequestTime;
  hospitalTime.textContent = allTime.hospitalTime;
  bloodDonationTime.textContent = allTime.bloodDonationTime;
  bloodDonationRestTime.textContent = allTime.bloodDonationRestTime;
  maternityLeaveTime.textContent =
    allTime.vacationTypeTime.macierzynski || 0;
  parentalLeaveTime.textContent =
    allTime.vacationTypeTime.rodzicielski || 0;
  paternityLeaveTime.textContent =
    allTime.vacationTypeTime.ojcowski || 0;
  childCareLeaveTime.textContent =
    allTime.vacationTypeTime.opiekaDziecko || 0;
  careAllowanceTime.textContent =
    allTime.vacationTypeTime.zasilekOpiekunczy || 0;
  specialLeaveTime.textContent =
    allTime.vacationTypeTime.okolicznosciowy || 0;
  unpaidLeaveTime.textContent =
    allTime.vacationTypeTime.bezplatny || 0;
  allWorkTime.textContent = sumWorkTime;
}

export default renderMonthlyHours;
