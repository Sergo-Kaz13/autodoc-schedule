"use strict";

const vacationTypes = Object.freeze({
  wypoczynkowy: {
    dayStatus: "workHoliday",
    label: "Urlop wypoczynkowy",
    paymentRate: 100,
    paymentBasis: "salary",
  },
  naZadanie: {
    dayStatus: "leaveOnRequest",
    label: "Urlop na żądanie",
    paymentRate: 100,
    paymentBasis: "salary",
  },
  urodzinowy: {
    dayStatus: "birthday",
    label: "Urlop urodzinowy",
    paymentRate: 100,
    paymentBasis: "salary",
  },
  macierzynski: {
    dayStatus: "maternityLeave",
    label: "Urlop macierzyński",
    paymentRate: 100,
    paymentBasis: "zus",
  },
  rodzicielski: {
    dayStatus: "parentalLeave",
    label: "Urlop rodzicielski",
    paymentRate: 70,
    paymentBasis: "zus",
  },
  ojcowski: {
    dayStatus: "paternityLeave",
    label: "Urlop ojcowski",
    paymentRate: 100,
    paymentBasis: "zus",
  },
  opiekaDziecko: {
    dayStatus: "childCareLeave",
    label: "Opieka nad dzieckiem (art. 188)",
    paymentRate: 100,
    paymentBasis: "salary",
  },
  zasilekOpiekunczy: {
    dayStatus: "careAllowance",
    label: "Zasiłek opiekuńczy",
    paymentRate: 80,
    paymentBasis: "zus",
  },
  okolicznosciowy: {
    dayStatus: "specialLeave",
    label: "Urlop okolicznościowy",
    paymentRate: 100,
    paymentBasis: "salary",
  },
  bezplatny: {
    dayStatus: "unpaidLeave",
    label: "Urlop bezpłatny",
    paymentRate: 0,
    paymentBasis: "none",
  },
});

export default vacationTypes;
