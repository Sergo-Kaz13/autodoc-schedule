function calculateTimeMonth(month) {
  const { days } = month;

  const allTime = {
    workDayTime: 0,
    nightShiftTime: 0,
    nightShift100Time: 0,
    nightShift50Time: 0,
    dayTime100: 0,
    dayTime50: 0,
    dayTime120: 0,
    higherPowerTime: 0,
    birthdayTime: 0,
    workHolidayTime: 0,
    leaveOnRequestTime: 0,
    vacationTypeTime: {},
    hospitalTime: 0,
    hospital80Time: 0,
    hospital100Time: 0,
    bloodDonationTime: 0,
    bloodDonationRestTime: 0,
  };

  days.forEach((day) => {
    const { dayInfo } = day;
    if (dayInfo.workDay?.status && dayInfo.workShift === "night") {
      allTime.nightShiftTime += dayInfo.workDay.time;
      if (dayInfo.addHours100?.status) {
        allTime.nightShift100Time += dayInfo.addHours100.time;
      }
      if (dayInfo.addHours50?.status) {
        allTime.nightShift50Time += dayInfo.addHours50.time;
      }
    }

    for (const key in dayInfo) {
      switch (key) {
        case "workDay":
          dayInfo[key].status ? (allTime.workDayTime += dayInfo[key].time) : "";
          break;
        case "addHours100":
          dayInfo[key].status ? (allTime.dayTime100 += dayInfo[key].time) : "";
          break;
        case "addHours50":
          dayInfo[key].status ? (allTime.dayTime50 += dayInfo[key].time) : "";
          break;
        case "addHours120":
          dayInfo[key].status ? (allTime.dayTime120 += dayInfo[key].time) : "";
          break;
        case "higherPower":
          dayInfo[key].status
            ? (allTime.higherPowerTime += dayInfo[key].time)
            : "";
          break;
        case "birthday":
          dayInfo[key].status ? (allTime.birthdayTime += 1) : "";
          break;
        case "workHoliday":
          if (dayInfo[key].status) {
            allTime.workHolidayTime += 1;
            allTime.vacationTypeTime.wypoczynkowy =
              (allTime.vacationTypeTime.wypoczynkowy || 0) + 1;
          }
          break;
        case "leaveOnRequest":
          if (dayInfo[key].status) {
            allTime.leaveOnRequestTime += 1;
            allTime.vacationTypeTime.naZadanie =
              (allTime.vacationTypeTime.naZadanie || 0) + 1;
          }
          break;
        case "vacation":
          if (
            dayInfo[key].status &&
            !["wypoczynkowy", "naZadanie"].includes(dayInfo[key].type)
          ) {
            const type = dayInfo[key].type;
            allTime.vacationTypeTime[type] =
              (allTime.vacationTypeTime[type] || 0) + 1;
          }
          break;
        case "hospital":
          if (dayInfo[key].status) {
            allTime.hospitalTime += 1;
            if (Number(dayInfo[key].percentage) === 100) {
              allTime.hospital100Time += 1;
            } else {
              allTime.hospital80Time += 1;
            }
          }
          break;
        case "bloodDonation":
          dayInfo[key].status ? (allTime.bloodDonationTime += 1) : "";
          break;
        case "bloodDonationRest":
          dayInfo[key].status ? (allTime.bloodDonationRestTime += 1) : "";
          break;
      }
    }
  });

  return allTime;
}

export default calculateTimeMonth;
