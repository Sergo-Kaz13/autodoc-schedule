"use strict";

import { saveSchedule } from "./scheduleStorage.js";

function editDataField(board = "", value = "", schedule) {
  const activeYear = document.querySelector(".activeYear").textContent;
  const activeMonthId = document.querySelector(".monthItem").id;

  const activeMonth = schedule[activeYear].months[activeMonthId];

  switch (board) {
    case ".editBoard":
      activeMonth.rate = Number(value);
      break;
    case ".taxBoard":
      activeMonth.tax = Number(value);
      break;
    case ".hospitalBoard":
      activeMonth.hospitalRate = Number(value);
      break;
    case ".holidayBoard":
      activeMonth.vacationPay = Number(value);
      break;
    case ".editPremium":
      activeMonth.premiumPay = Number(value);
      break;
    case ".editHolidayDays":
      schedule[activeYear].workHolidayDays = Number(value);
      break;
  }

  saveSchedule(schedule).catch((error) => {
    console.error("Помилка збереження розкладу:", error);
  });
}

export default editDataField;
