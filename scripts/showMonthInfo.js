import calculateHourlyRate from "./calculateHourlyRate.js";
import calculateNightBonus from "./calculateNightBonus.js";
import calculateSalaryMonth from "./calculateSalaryMonth.js";
import calculateSalaryNetto from "./calculateSalaryNetto.js";
import calculateTimeMonth from "./calculateTimeMonth.js";
import getMonths from "./getMonths.js";
import renderMonthlyHours from "./renderMonthlyHours.js";
import renderSalaryMonth from "./renderSalaryMonth.js";
import salarySummaryLabels from "./salarySummaryLabels.js";

const showMonthInfo = (schedule) => {
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const key = element.dataset.i18n;
    if (salarySummaryLabels[key]) {
      element.textContent = salarySummaryLabels[key];
    }
  });

  const updateSummaryRowStates = () => {
    document.querySelectorAll("[data-summary-row]").forEach((row) => {
      const value = row.querySelector("strong");
      if (!value) return;
      const text = value.textContent.replace(/\s+/g, " ").trim();
      const moneyMatch = text.match(/(\d+(?:[.,]\d+)?)\s*zł/i);
      const isZero =
        text.includes("—") ||
        (moneyMatch !== null && Number(moneyMatch[1].replace(",", ".")) === 0);
      row.classList.toggle("is-zero", isZero);
    });
  };

  const actualSalaryChecken = document.querySelector("#actualSalary");
  const periodMonths = document.querySelector("#periodMonths");
  const activeYearItem = Number(
    document.querySelector(".activeYear").textContent
  );
  const monthIndex = Number(document.querySelector(".monthItem").id);
  const activeMonth = schedule[activeYearItem].months[monthIndex];

  const {
    rate,
    tax,
    premiumPay,
    minSalary = "4666",
    actualSalary = 0,
  } = activeMonth;

  const showActualSalary = schedule?.showActualSalary;
  actualSalaryChecken.checked = showActualSalary;

  if (showActualSalary) {
    document.querySelector(".actualSalary").classList.add("activeActualSalary");
    document
      .querySelector(".yearSalaryStats")
      ?.classList.add("activeYearSalaryStats");
  } else {
    document
      .querySelector(".actualSalary")
      .classList.remove("activeActualSalary");
    document
      .querySelector(".yearSalaryStats")
      ?.classList.remove("activeYearSalaryStats");
  }

  const calculateYearFieldStats = (fieldName) => {
    const values = schedule[activeYearItem].months
      .map((month) => Number(month?.[fieldName]))
      .filter((value) => Number.isFinite(value) && value > 0);
    const total = Number(
      values.reduce((sum, value) => sum + value, 0).toFixed(2)
    );
    const count = values.length;
    const average = count ? Number((total / count).toFixed(2)) : 0;

    return { total, count, average };
  };

  const actualSalaryStats = calculateYearFieldStats("actualSalary");
  const premiumStats = calculateYearFieldStats("premiumPay");

  const salaryMonths = schedule.periodSalary ?? 3;
  periodMonths.value = salaryMonths;

  const workedMonths = getMonths(schedule, salaryMonths);
  const [vacationRate] = calculateHourlyRate(workedMonths);

  const sickPayMonths = getMonths(schedule, 12);
  const [, hospitalRate] = calculateHourlyRate(sickPayMonths, vacationRate);

  renderMonthlyHours(activeMonth);
  const time = calculateTimeMonth(activeMonth);

  const [nightBonusHour] = calculateNightBonus(time, minSalary);
  const sumSalaryMonth = calculateSalaryMonth(
    activeMonth,
    nightBonusHour,
    vacationRate,
    hospitalRate
  );
  renderSalaryMonth(sumSalaryMonth);

  const salaryMonthBrutto =
    Number(
      (
        sumSalaryMonth.sumWorkPrice +
        sumSalaryMonth.sumDayTime100Price +
        sumSalaryMonth.sumTime50Price +
        sumSalaryMonth.sumTime120Price +
        sumSalaryMonth.sumHigherPowerPrice +
        sumSalaryMonth.sumBirthdayPrice +
        sumSalaryMonth.sumWorkHolidayPrice +
        sumSalaryMonth.sumLeaveOnRequestPrice +
        sumSalaryMonth.sumHospitalPrice +
        sumSalaryMonth.sumBloodDonationPrice +
        sumSalaryMonth.sumBloodDonationRestPrice +
        sumSalaryMonth.sumChildCareLeavePrice +
        sumSalaryMonth.sumSpecialLeavePrice +
        premiumPay
      ).toFixed(2)
    ) || 0;

  // const salaryMonthNetto = (
  //   salaryMonthBrutto -
  //   salaryMonthBrutto * (tax / 100)
  // ).toFixed(2);

  const salaryMonthNetto = calculateSalaryNetto(salaryMonthBrutto);

  const salaryDifference = Number((actualSalary - salaryMonthNetto).toFixed(2));

  const fields = [
    { selector: ".grossSalary", value: salaryMonthBrutto },
    { selector: ".salaryMonthNetto", value: salaryMonthNetto },
    { selector: ".rateSpan", value: rate },
    { selector: ".taxSpan", value: tax },
    { selector: ".editPremiumSpan", value: premiumPay },
    { selector: ".minSalarySpan", value: minSalary },
    { selector: ".editActualSalarySpan", value: actualSalary },
    { selector: ".salaryDifference", value: salaryDifference },
  ];

  fields.forEach(({ selector, value }) => {
    const element = document.querySelector(selector);
    if (element) {
      element.textContent = value;
    }
  });
  updateSummaryRowStates();

  const yearStatsFields = [
    { selector: ".actualSalaryYearTotal", value: actualSalaryStats.total },
    { selector: ".actualSalaryYearMonths", value: actualSalaryStats.count },
    { selector: ".actualSalaryYearAverage", value: actualSalaryStats.average },
    { selector: ".premiumYearTotal", value: premiumStats.total },
    { selector: ".premiumYearMonths", value: premiumStats.count },
    { selector: ".premiumYearAverage", value: premiumStats.average },
  ];

  yearStatsFields.forEach(({ selector, value }) => {
    const element = document.querySelector(selector);
    if (element) element.textContent = value;
  });
};

export default showMonthInfo;
