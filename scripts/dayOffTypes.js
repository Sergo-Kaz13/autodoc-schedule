"use strict";

const dayOffTypes = Object.freeze({
  scheduled: {
    dayStatus: "weekend",
    label: "Dzień wolny zgodnie z grafikiem",
  },
  holiday: {
    dayStatus: "holiday",
    label: "Dzień wolny z okazji święta",
  },
});

export default dayOffTypes;
