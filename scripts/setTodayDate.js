function setTodayDate(today, dayStatus) {
  const form = document.querySelector("#form");
  const elements = form.elements;

  const vacationType = today.vacation?.status
    ? today.vacation.type
    : today.leaveOnRequest?.status
      ? "naZadanie"
      : today.workHoliday?.status
        ? "wypoczynkowy"
        : today.birthday?.status
          ? "urodzinowy"
          : null;
  const dayOffType = today.weekend?.status
    ? "scheduled"
    : today.holiday?.status
      ? "holiday"
      : null;

  const inferredStatus =
    dayStatus ||
    (today.workDay?.status
      ? "workDay"
      : today.addHours100?.status
        ? "addHours100"
        : today.hospital?.status
          ? "hospital"
          : today.bloodDonation?.status
            ? "bloodDonation"
            : today.bloodDonationRest?.status
              ? "bloodDonationRest"
              : vacationType
                ? "vacationGroup"
                : dayOffType === "scheduled"
                  ? "weekend"
                  : dayOffType === "holiday"
                    ? "holiday"
                    : null);

  const statusToInput = {
    workDay: "workDay",
    addHours100: "workDay",
    weekend: "dayOffGroup",
    holiday: "dayOffGroup",
    workHoliday: "vacationGroup",
    leaveOnRequest: "vacationGroup",
    birthday: "vacationGroup",
    hospital: "hospital",
    bloodDonation: "bloodDonation",
    bloodDonationRest: "bloodDonationRest",
    vacationGroup: "vacationGroup",
    dayOffGroup: "dayOffGroup",
  };
  const selectedStatus =
    statusToInput[inferredStatus] ||
    (vacationType ? "vacationGroup" : dayOffType ? "dayOffGroup" : null);
  if (selectedStatus) {
    const statusInput = elements.namedItem("statusDay");
    Array.from(statusInput).find(
      (input) => input.value === selectedStatus
    ).checked = true;
  }

  if (today.workDay?.status) {
    const workDayTimeInput = document.querySelector("#workDayTime");
    let workHours = Number(today.workDay.time);
    if (today.higherPower?.status) {
      workHours = Math.max(
        0,
        workHours ||
          Math.max(
            0,
            Number(today.workDay.scheduledTime) -
              Number(today.higherPower.time)
          )
      );
    }
    workDayTimeInput.value = String(Math.min(8, workHours));
  } else if (inferredStatus === "addHours100") {
    document.querySelector("#workDayTime").value = 0;
  }
  document.querySelector("#addHours100").checked =
    Boolean(today.addHours100?.status);
  if (today.addHours100?.status) {
    document.querySelector("#time100").value = String(
      Math.min(12, Math.max(1, Number(today.addHours100.time)))
    );
  }

  ["higherPower", "addHours50", "addHours120"].forEach((key) => {
    const item = today[key];
    const checkbox = document.querySelector(`#${key}`);
    checkbox.checked = Boolean(item?.status);
    if (item?.status) {
      const timeInputId =
        key === "higherPower" ? "higherPowerTime" : `time${key.slice(8)}`;
      const timeInput = document.querySelector(`#${timeInputId}`);
      if (key === "addHours50" || key === "addHours120") {
        timeInput.value = String(Math.min(8, Math.max(1, Number(item.time))));
      } else {
        timeInput.value = item.time;
      }
    }
  });

  const shift =
    today.workShift || (today.backshift?.status ? "second" : "first");
  const shiftInput = Array.from(form.elements).find(
    (element) => element.name === "workShift" && element.value === shift
  );
  if (shiftInput) shiftInput.checked = true;

  if (today.hospital?.status) {
    const percentage = Number(today.hospital.percentage) === 100 ? 100 : 80;
    document.querySelector(`#hospital${percentage}`).checked = true;
  }

  if (vacationType) {
    const vacationTypeInput = Array.from(elements).find(
      (element) =>
        element.name === "vacationType" && element.value === vacationType
    );
    if (vacationTypeInput) vacationTypeInput.checked = true;
  }

  if (dayOffType) {
    const dayOffTypeInput = Array.from(elements).find(
      (element) =>
        element.name === "dayOffType" && element.value === dayOffType
    );
    if (dayOffTypeInput) dayOffTypeInput.checked = true;
  }
}

export default setTodayDate;
