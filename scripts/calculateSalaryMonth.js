"use strict";

import calculateTimeMonth from "./calculateTimeMonth.js";

function calculateSalaryMonth(
  activeMonth,
  nightBonusHour,
  vacationRate = false,
  hospitalRate = false
) {
  // const { vacationPay, hospitalRate } = activeMonth;
  const { rate } = activeMonth;

  const salary = {
    sumWorkPrice: 0,
    sumDayTime100Price: 0,
    sumTime50Price: 0,
    sumTime120Price: 0,
    sumHigherPowerPrice: 0,
    sumBirthdayPrice: 0,
    sumWorkHolidayPrice: 0,
    sumLeaveOnRequestPrice: 0,
    sumHospitalPrice: 0,
    sumBloodDonationPrice: 0,
    sumBloodDonationRestPrice: 0,
    sumMaternityLeavePrice: 0,
    sumParentalLeavePrice: 0,
    sumPaternityLeavePrice: 0,
    sumChildCareLeavePrice: 0,
    sumCareAllowancePrice: 0,
    sumSpecialLeavePrice: 0,
    sumUnpaidLeavePrice: 0,
  };
  const time = calculateTimeMonth(activeMonth);

  salary.sumWorkPrice = Number(
    (
      sumSalaryHoursType(time.workDayTime, rate) +
      (time.nightShiftTime
        ? sumSalaryHoursType(time.nightShiftTime, nightBonusHour)
        : 0)
    ).toFixed(2)
  );
  salary.sumDayTime100Price = Number(
    (
      sumSalaryHoursType(time.dayTime100, rate, 1, 2) +
      sumSalaryHoursType(time.nightShift100Time, nightBonusHour)
    ).toFixed(2)
  );
  salary.sumTime50Price = Number(
    (
      sumSalaryHoursType(time.dayTime50, rate, 1, 1.5) +
      sumSalaryHoursType(time.nightShift50Time, nightBonusHour)
    ).toFixed(2)
  );
  salary.sumTime120Price = sumSalaryHoursType(
    time.dayTime120,
    rate,
    1,
    2,
    true,
    nightBonusHour
  );
  salary.sumHigherPowerPrice = sumSalaryHoursType(
    time.higherPowerTime,
    rate,
    1,
    0.5
  );
  salary.sumBloodDonationPrice = sumSalaryHoursType(
    time.bloodDonationTime,
    rate,
    8
  );
  salary.sumBloodDonationRestPrice = sumSalaryHoursType(
    time.bloodDonationRestTime,
    rate,
    8
  );

  if (hospitalRate) {
    salary.sumHospitalPrice = Number(
      (
        hospitalRate *
        (time.hospital80Time + time.hospital100Time * (100 / 80))
      ).toFixed(2)
    );
  }

  if (vacationRate) {
    salary.sumBirthdayPrice = sumSalaryHoursType(
      time.birthdayTime,
      vacationRate,
      8
    );
    salary.sumWorkHolidayPrice = sumSalaryHoursType(
      time.workHolidayTime,
      vacationRate,
      8
    );
    salary.sumLeaveOnRequestPrice = sumSalaryHoursType(
      time.leaveOnRequestTime,
      vacationRate,
      8
    );
    salary.sumChildCareLeavePrice = sumSalaryHoursType(
      time.vacationTypeTime.opiekaDziecko || 0,
      vacationRate,
      8
    );
    salary.sumSpecialLeavePrice = sumSalaryHoursType(
      time.vacationTypeTime.okolicznosciowy || 0,
      vacationRate,
      8
    );
  }

  function sumSalaryHoursType(
    time,
    rate,
    workdayToHours = 1,
    overtimeBonusRate = 1,
    hasNightBonus = false,
    nightBonusHour = 1
  ) {
    const baseSalary = time * rate * workdayToHours * overtimeBonusRate;
    const nightBonus = hasNightBonus ? time * nightBonusHour : 0;
    return Number((baseSalary + nightBonus).toFixed(2));
  }

  return salary;
}

export default calculateSalaryMonth;
