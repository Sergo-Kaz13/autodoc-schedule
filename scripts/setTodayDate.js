function setTodayDate(today) {
  console.log(["today"], today);

  const form = document.querySelector("#form");
  const elements = form.elements;

  Array.from(elements).forEach((el) => {
    for (const key in today) {
      if (el.id === key) {
        if (today[key].status) {
          el.checked = true;

          if (el.id === "workDay") {
            document.querySelector("#workDayTime").value = today[key].time;
          } else if (el.id === "addHours100") {
            document.querySelector("#time100").value = today[key].time;
          } else if (el.id === "higherPower") {
            document.querySelector("#higherPowerTime").value = today[key].time;
          } else if (el.id === "addHours50") {
            document.querySelector("#time50").value = today[key].time;
          } else if (el.id === "addHours120") {
            document.querySelector("#time120").value = today[key].time;
          }
        }
      }
    }
  });

  if (today.hospital?.status) {
    const percentage = Number(today.hospital.percentage) === 100 ? 100 : 80;
    document.querySelector(`#hospital${percentage}`).checked = true;
  }

  const vacationType = today.vacation?.status
    ? today.vacation.type
    : today.leaveOnRequest?.status
      ? "naZadanie"
      : today.workHoliday?.status
        ? "wypoczynkowy"
        : today.birthday?.status
          ? "urodzinowy"
          : null;
  if (vacationType) {
    document.querySelector("#vacationGroup").checked = true;
    const vacationTypeInput = Array.from(form.elements).find(
      (element) =>
        element.name === "vacationType" && element.value === vacationType
    );
    if (vacationTypeInput) vacationTypeInput.checked = true;
  }

  const dayOffType = today.weekend?.status
    ? "scheduled"
    : today.holiday?.status
      ? "holiday"
      : null;
  if (dayOffType) {
    document.querySelector("#dayOffGroup").checked = true;
    const dayOffTypeInput = Array.from(form.elements).find(
      (element) =>
        element.name === "dayOffType" && element.value === dayOffType
    );
    if (dayOffTypeInput) dayOffTypeInput.checked = true;
  }
}

export default setTodayDate;
