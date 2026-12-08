"use strict";

import sumSalaryDay from "./sumSalaryDay.js";
import createDayInfo from "./createDayInfo.js";
import modalUrlopInfo from "./modalUrlopInfo.js";
import setTodayDate from "./setTodayDate.js";
import applyDayForm from "./applyDayForm.js";
import getScheduleLimitMessage from "./getScheduleLimitMessage.js";
import vacationTypes from "./vacationTypes.js";
import dayOffTypes from "./dayOffTypes.js";
import calculateTimeMonth from "./calculateTimeMonth.js";
import calculateNightBonus from "./calculateNightBonus.js";

function initializeDayEditor({
  state,
  form,
  modalWindow,
  dayInfoTable,
  scrollModal,
  persistSchedule,
  renderSchedule,
  resetSelection,
}) {
  let editingDayIndices = [];
  let initialState = null;
  let draft = null;
  let previouslyFocusedElement = null;
  let bodyScrollPosition = 0;
  let isSaving = false;
  const modalBody = modalWindow.querySelector(".dayEditorBody");
  const dayEditorSummary = modalWindow.querySelector("#dayEditorSummary");
  const cancelButton = modalWindow.querySelector("#cancelDayEditor");
  const saveButton = modalWindow.querySelector("#saveDayEditor");
  const resetButton = modalWindow.querySelector("#resetDayEditor");
  const closeButton = modalWindow.querySelector(".btnClose");
  const liveStatus = modalWindow.querySelector("#dayEditorLiveStatus");

  function serializeForm() {
    return [...new FormData(form).entries()];
  }

  function cloneValue(value) {
    if (typeof structuredClone === "function") {
      return structuredClone(value);
    }
    return JSON.parse(JSON.stringify(value));
  }

  function isDirty() {
    if (!initialState || !draft) return false;
    return JSON.stringify(draft) !== JSON.stringify(initialState);
  }

  function refreshSaveButton() {
    draft = serializeForm();
    const dirty = isDirty();
    if (saveButton) {
      saveButton.disabled =
        isSaving ||
        !editingDayIndices.length ||
        !dirty;
    }
    if (resetButton) {
      resetButton.disabled = isSaving || !dirty;
    }
  }

  function updateDayPreview() {
    if (!dayEditorSummary || !editingDayIndices.length) return;

    if (editingDayIndices.length > 1) {
      const dateLabels = editingDayIndices
        .slice(0, 3)
        .map((dayIndex) => String(dayIndex).padStart(2, "0"))
        .join(", ");
      const remaining = editingDayIndices.length - 3;
      dayEditorSummary.innerHTML = `
        <div class="daySummaryTop">
          <time class="daySummaryDate">${editingDayIndices.length} dni · ${dateLabels}${remaining > 0 ? ` +${remaining}` : ""}</time>
          <div class="daySummarySalary" role="status" aria-live="polite" aria-atomic="true">
            <span class="daySummarySalaryLabel">Brutto</span>
            <strong>— <small>zł</small></strong>
          </div>
        </div>
        <div class="daySummaryChips">
          <span class="daySummaryChip">Zastosuj do zaznaczonych dni</span>
        </div>
      `;
      return;
    }

    const values = Object.fromEntries(new FormData(form).entries());
    const month = state.schedule[state.year].months[state.month];
    const dayIndex = editingDayIndices[0];
    const previewDay = cloneValue(month.days[dayIndex - 1]);

    try {
      applyDayForm(previewDay, values);
    } catch {
      return;
    }

    const monthTime = calculateTimeMonth({
      ...month,
      days: month.days.map((day, index) =>
        index === dayIndex - 1 ? previewDay : day
      ),
    });
    const [nightBonusHour] = calculateNightBonus(
      monthTime,
      month.minSalary ?? 4666
    );
    const info = previewDay.dayInfo;
    const salaryDay = sumSalaryDay(
      info.addHours100,
      info.addHours120,
      info.addHours50,
      info.birthday,
      info.higherPower,
      info.hospital,
      info.leaveOnRequest,
      info.workDay,
      info.workHoliday,
      month.rate,
      month.vacationPay,
      month.hospitalRate,
      info.bloodDonation,
      info.bloodDonationRest,
      info.workShift,
      nightBonusHour
    ).toFixed(2);

    dayEditorSummary.innerHTML = createDayInfo(
      info.addHours100,
      info.addHours120,
      info.addHours50,
      info.backshift,
      info.birthday,
      info.higherPower,
      info.holiday,
      info.hospital,
      info.leaveOnRequest,
      info.weekend,
      info.workDay,
      info.workHoliday,
      dayIndex,
      state.month + 1,
      salaryDay,
      info.bloodDonation,
      info.bloodDonationRest,
      info.vacation,
      info.workShift,
      state.year
    );
  }

  function getFocusableElements() {
    return Array.from(
      modalWindow.querySelectorAll(
        'button:not([disabled]), input:not([disabled]), select:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
      )
    ).filter(
      (element) =>
        element.offsetParent !== null &&
        element.getAttribute("aria-hidden") !== "true"
    );
  }

  function focusModal() {
    const focusable = getFocusableElements();
    (closeButton || focusable[0] || modalWindow).focus();
  }

  function unlockPageScroll() {
    document.body.style.overflow = "";
    document.body.style.position = "";
    document.body.style.top = "";
    document.body.style.width = "";
    window.scrollTo(0, bodyScrollPosition);
  }

  function lockPageScroll() {
    bodyScrollPosition = window.scrollY;
    document.body.style.overflow = "hidden";
    document.body.style.position = "fixed";
    document.body.style.top = `-${bodyScrollPosition}px`;
    document.body.style.width = "100%";
  }
  const hospitalSubcategories = form.querySelector("#hospitalSubcategories");
  const statusDayInputs = form.querySelectorAll('input[name="statusDay"]');
  const hospitalPercentageInputs = form.querySelectorAll(
    'input[name="hospitalPercentage"]'
  );
  const hospital80Input = form.querySelector("#hospital80");
  const hospital100Input = form.querySelector("#hospital100");
  const vacationSubcategories = form.querySelector("#vacationSubcategories");
  const vacationTypeInputs = form.querySelectorAll(
    'input[name="vacationType"]'
  );
  const dayOffSubcategories = form.querySelector("#dayOffSubcategories");
  const dayOffTypeInputs = form.querySelectorAll('input[name="dayOffType"]');
  const workDayOptions = form.querySelector("#workDayOptions");
  const workDayControls = form.querySelector("#workDayControls");
  const workDayTimeInput = form.querySelector("#workDayTime");
  const workShiftInputs = form.querySelectorAll('input[name="workShift"]');
  const additionalHourOptions = [
    {
      checkbox: form.querySelector("#addHours100"),
      select: form.querySelector("#time100"),
    },
    {
      checkbox: form.querySelector("#higherPower"),
      select: form.querySelector("#higherPowerTime"),
    },
    {
      checkbox: form.querySelector("#addHours50"),
      select: form.querySelector("#time50"),
    },
    {
      checkbox: form.querySelector("#addHours120"),
      select: form.querySelector("#time120"),
    },
  ].map((option) => ({ ...option, initialValue: option.select.value }));

  function resetWorkDayOptions() {
    workShiftInputs.forEach((input) => {
      input.checked = false;
    });
    workDayTimeInput.value = "8";
    workDayTimeInput.disabled = false;
    delete workDayTimeInput.dataset.baseHours;
    delete workDayTimeInput.dataset.baseBeforeHundred;
    additionalHourOptions.forEach(({ checkbox, select, initialValue }) => {
      checkbox.checked = false;
      select.value = initialValue;
      select.disabled = true;
    });
  }

  function updateWorkDayOptions() {
    const isWorkDaySelected =
      form.querySelector('input[name="statusDay"]:checked')?.value ===
      "workDay";
    const addHours100Checkbox = form.querySelector("#addHours100");
    const higherPowerCheckbox = form.querySelector("#higherPower");
    const higherPowerSelect = form.querySelector("#higherPowerTime");
    const time100Select = form.querySelector("#time100");
    const time50Select = form.querySelector("#time50");
    const time120Select = form.querySelector("#time120");
    const hasFullDayOvertime = Boolean(addHours100Checkbox.checked);
    const hasHigherPower = Boolean(higherPowerCheckbox.checked);

    if (isWorkDaySelected && hasFullDayOvertime && hasHigherPower) {
      higherPowerCheckbox.checked = false;
    }
    higherPowerCheckbox.disabled =
      !isWorkDaySelected || hasFullDayOvertime;
    addHours100Checkbox.disabled =
      !isWorkDaySelected || higherPowerCheckbox.checked;
    higherPowerSelect.disabled =
      !isWorkDaySelected || !higherPowerCheckbox.checked;
    time100Select.disabled =
      !isWorkDaySelected || !addHours100Checkbox.checked;
    if (
      !time100Select.value ||
      Number(time100Select.value) > 12
    ) {
      time100Select.value = "12";
    }
    if (
      !time50Select.value ||
      Number(time50Select.value) > 8
    ) {
      time50Select.value = "8";
    }
    if (
      !time120Select.value ||
      Number(time120Select.value) > 8
    ) {
      time120Select.value = "8";
    }

    workDayTimeInput.disabled =
      !isWorkDaySelected ||
      hasFullDayOvertime ||
      hasHigherPower;

    if (isWorkDaySelected && hasFullDayOvertime) {
      workDayTimeInput.value = "0";
    } else if (
      isWorkDaySelected &&
      hasHigherPower
    ) {
      if (!workDayTimeInput.dataset.baseHours) {
        const currentHours = Number(workDayTimeInput.value || 0);
        const higherHours = Number(higherPowerSelect.value);
        workDayTimeInput.dataset.baseHours = String(
          Math.min(8, currentHours + higherHours)
        );
      }
      const baseHours = Number(workDayTimeInput.dataset.baseHours);
      const higherHours = Number(higherPowerSelect.value);
      workDayTimeInput.value = String(
        Math.max(0, baseHours - higherHours)
      );
    } else if (isWorkDaySelected) {
      const restoredBase =
        workDayTimeInput.dataset.baseBeforeHundred ||
        workDayTimeInput.dataset.baseHours;
      if (restoredBase) {
        workDayTimeInput.value = String(
          Math.min(8, Number(restoredBase))
        );
      }
      workDayTimeInput.disabled = false;
    }

    workDayControls.disabled = !isWorkDaySelected;
    workDayOptions.classList.toggle("is-collapsed", !isWorkDaySelected);
    workDayOptions.setAttribute("aria-hidden", String(!isWorkDaySelected));

    if (isWorkDaySelected) {
      if (![...workShiftInputs].some((input) => input.checked)) {
        form.querySelector('input[name="workShift"][value="first"]').checked =
          true;
      }
    } else {
      resetWorkDayOptions();
    }

    additionalHourOptions.forEach(({ checkbox, select }) => {
      select.disabled = !isWorkDaySelected || !checkbox.checked;
    });
  }

  function updateHospitalSubcategories() {
    const selectedStatus = form.querySelector(
      'input[name="statusDay"]:checked'
    )?.value;
    const hasMedicalSubcategories = [
      "hospital",
      "bloodDonation",
      "bloodDonationRest",
    ].includes(selectedStatus);
    hospitalSubcategories.hidden = !hasMedicalSubcategories;

    if (selectedStatus === "hospital") {
      hospital80Input.disabled = false;
      if (![...hospitalPercentageInputs].some((input) => input.checked)) {
        hospital80Input.checked = true;
      }
    } else if (
      selectedStatus === "bloodDonation" ||
      selectedStatus === "bloodDonationRest"
    ) {
      hospital80Input.checked = false;
      hospital80Input.disabled = true;
      hospital100Input.checked = true;
    } else {
      hospitalPercentageInputs.forEach((input) => {
        input.checked = false;
        input.disabled = false;
      });
    }
  }

  function updateVacationSubcategories() {
    const isVacationSelected =
      form.querySelector('input[name="statusDay"]:checked')?.value ===
      "vacationGroup";
    vacationSubcategories.hidden = !isVacationSelected;

    if (isVacationSelected) {
      if (![...vacationTypeInputs].some((input) => input.checked)) {
        form.querySelector("#vacationWypoczynkowy").checked = true;
      }
    } else {
      vacationTypeInputs.forEach((input) => {
        input.checked = false;
      });
    }
  }

  function updateDayOffSubcategories() {
    const isDayOffSelected =
      form.querySelector('input[name="statusDay"]:checked')?.value ===
      "dayOffGroup";
    dayOffSubcategories.hidden = !isDayOffSelected;

    if (isDayOffSelected) {
      if (![...dayOffTypeInputs].some((input) => input.checked)) {
        form.querySelector("#dayOffScheduled").checked = true;
      }
    } else {
      dayOffTypeInputs.forEach((input) => {
        input.checked = false;
      });
    }
  }

  statusDayInputs.forEach((input) => {
    input.addEventListener("change", () => {
      updateHospitalSubcategories();
      updateVacationSubcategories();
      updateDayOffSubcategories();
      updateWorkDayOptions();
      updateDayPreview();
      refreshSaveButton();
    });
  });

  additionalHourOptions.forEach(({ checkbox, select }) => {
    checkbox.addEventListener("change", () => {
      if (checkbox.id === "addHours100" && checkbox.checked) {
        workDayTimeInput.dataset.baseBeforeHundred =
          workDayTimeInput.dataset.baseHours ||
          workDayTimeInput.value ||
          "8";
      } else if (checkbox.id === "addHours100") {
        workDayTimeInput.value =
          workDayTimeInput.dataset.baseBeforeHundred || "8";
        workDayTimeInput.disabled = false;
        delete workDayTimeInput.dataset.baseBeforeHundred;
        delete workDayTimeInput.dataset.baseHours;
      }
      if (checkbox.id === "higherPower") {
        if (checkbox.checked) {
          if (!workDayTimeInput.dataset.baseHours) {
            workDayTimeInput.dataset.baseHours =
              workDayTimeInput.value || "8";
          }
        } else {
          workDayTimeInput.value =
            workDayTimeInput.dataset.baseHours || workDayTimeInput.value;
          workDayTimeInput.disabled = false;
          delete workDayTimeInput.dataset.baseHours;
        }
      }
      updateWorkDayOptions();
      updateDayPreview();
      refreshSaveButton();
    });
    select.addEventListener("change", () => {
      if (select === form.querySelector("#higherPowerTime")) {
        updateWorkDayOptions();
      }
      if (select === form.querySelector("#time50") ||
          select === form.querySelector("#time120")) {
        if (Number(select.value) > 8) select.value = "8";
      }
      updateDayPreview();
      refreshSaveButton();
    });
  });
  workDayTimeInput.addEventListener("change", () => {
    workDayTimeInput.value = String(
      Math.min(8, Math.max(0, Number(workDayTimeInput.value)))
    );
    updateDayPreview();
    refreshSaveButton();
  });
  form.addEventListener("change", () => {
    updateDayPreview();
    refreshSaveButton();
  });
  form.addEventListener("input", () => {
    updateDayPreview();
    refreshSaveButton();
  });

  function openDayEditor(dayIndices) {
    previouslyFocusedElement =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    editingDayIndices = dayIndices;
    initialState = null;
    draft = null;
    isSaving = false;
    const month = state.schedule[state.year].months[state.month];
    const firstDay = month.days[dayIndices[0] - 1];
    form.reset();

    modalWindow.classList.add("listItemsShow");
    modalWindow
      .querySelector(".listItemsEvents")
      ?.classList.remove("is-compact");
    lockPageScroll();
    modalBody.scrollTop = 0;
    scrollModal.scrollTop = 0;
    setTodayDate(firstDay.dayInfo, firstDay.statusDay);
    updateHospitalSubcategories();
    updateVacationSubcategories();
    updateDayOffSubcategories();
    updateWorkDayOptions();
    updateDayPreview();
    initialState = cloneValue(serializeForm());
    draft = cloneValue(initialState);
    refreshSaveButton();
    requestAnimationFrame(focusModal);
  }

  function closeDayEditor() {
    modalWindow.classList.remove("listItemsShow");
    modalWindow
      .querySelector(".listItemsEvents")
      ?.classList.remove("is-compact");
    unlockPageScroll();
    editingDayIndices = [];
    initialState = null;
    draft = null;
    isSaving = false;
    form.reset();
    resetWorkDayOptions();
    workDayControls.disabled = true;
    workDayOptions.classList.add("is-collapsed");
    workDayOptions.setAttribute("aria-hidden", "true");
    if (saveButton) {
      saveButton.disabled = true;
      saveButton.textContent = "Zapisz";
    }
    if (resetButton) {
      resetButton.disabled = true;
    }
    if (
      previouslyFocusedElement &&
      typeof previouslyFocusedElement.focus === "function"
    ) {
      previouslyFocusedElement.focus();
    }
    previouslyFocusedElement = null;
  }

  function cancelDayEditor() {
    closeDayEditor();
  }

  function resetDayEditor() {
    if (!initialState || !isDirty() || isSaving) return;

    form.reset();
    form
      .querySelectorAll('input[type="radio"], input[type="checkbox"]')
      .forEach((input) => {
        input.checked = false;
      });

    initialState.forEach(([name, value]) => {
      const elements = form.elements.namedItem(name);
      if (!elements) return;
      const controls =
        typeof elements.length === "number" && !elements.tagName
          ? [...elements]
          : [elements];

      controls.forEach((control) => {
        if (!control) return;
        if (control.type === "radio" || control.type === "checkbox") {
          control.checked = control.value === value;
        } else if (control.tagName === "SELECT") {
          control.value = value;
        }
      });
    });

    updateHospitalSubcategories();
    updateVacationSubcategories();
    updateDayOffSubcategories();
    updateWorkDayOptions();
    updateDayPreview();
    draft = cloneValue(initialState);
    refreshSaveButton();

    if (liveStatus) {
      liveStatus.textContent = "";
      requestAnimationFrame(() => {
        liveStatus.textContent = "Zmiany zostały zresetowane";
      });
    }

    requestAnimationFrame(() => {
      const firstField = modalWindow.querySelector(
        '#form input:not([disabled]), #form select:not([disabled])'
      );
      firstField?.focus();
    });
  }

  resetButton.addEventListener("click", resetDayEditor);

  modalWindow.addEventListener("click", (event) => {
    const target = event.target;
    if (
      target instanceof Element &&
      (target === closeButton ||
        target.classList.contains("listItemsBlock"))
    ) {
      cancelDayEditor();
    }
  });
  cancelButton.addEventListener("click", cancelDayEditor);

  function updateModalViewport() {
    const viewportHeight =
      window.visualViewport?.height ??
      window.innerHeight ??
      document.documentElement.clientHeight;
    modalWindow.style.setProperty(
      "--modal-viewport-height",
      `${Math.round(viewportHeight)}px`
    );
  }

  updateModalViewport();
  window.visualViewport?.addEventListener("resize", updateModalViewport);
  window.addEventListener("resize", updateModalViewport);
  modalBody.addEventListener("scroll", () => {
    modalWindow
      .querySelector(".listItemsEvents")
      ?.classList.toggle("is-compact", modalBody.scrollTop > 24);
  });

  document.addEventListener("focusin", (event) => {
    if (
      modalWindow.classList.contains("listItemsShow") &&
      modalBody.contains(event.target)
    ) {
      requestAnimationFrame(() => {
        event.target.scrollIntoView({
          block: "nearest",
          inline: "nearest",
        });
      });
    }
  });

  document.addEventListener("keydown", (event) => {
    if (!modalWindow.classList.contains("listItemsShow")) return;

    if (event.key === "Escape") {
      event.preventDefault();
      cancelDayEditor();
      return;
    }

    if (event.key !== "Tab") return;
    const focusable = getFocusableElements();
    if (!focusable.length) {
      event.preventDefault();
      modalWindow.focus();
      return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (isSaving || saveButton.disabled) return;
    const values = Object.fromEntries(new FormData(form).entries());
    if (!editingDayIndices.length) return;

    isSaving = true;
    if (saveButton) {
      saveButton.disabled = true;
      saveButton.textContent = "Zapisywanie...";
    }

    const candidateSchedule = JSON.parse(JSON.stringify(state.schedule));
    editingDayIndices.forEach((dayIndex) => {
      applyDayForm(
        candidateSchedule[state.year].months[state.month].days[dayIndex - 1],
        values
      );
    });

    const selectedVacation =
      values.statusDay === "vacationGroup"
        ? vacationTypes[values.vacationType]
        : null;
    const selectedDayOff =
      values.statusDay === "dayOffGroup"
        ? dayOffTypes[values.dayOffType]
        : null;
    const limitMessage = getScheduleLimitMessage(
      state.schedule,
      candidateSchedule,
      state.year,
      selectedVacation?.dayStatus ||
        selectedDayOff?.dayStatus ||
        values.statusDay
    );
    if (limitMessage) {
      isSaving = false;
      if (saveButton) {
        saveButton.textContent = "Zapisz";
      }
      refreshSaveButton();
      modalUrlopInfo(limitMessage);
      return;
    }

    editingDayIndices.forEach((dayIndex) => {
      const day =
        state.schedule[state.year].months[state.month].days[dayIndex - 1];
      Object.assign(
        day,
        candidateSchedule[state.year].months[state.month].days[dayIndex - 1]
      );
    });

    closeDayEditor();
    resetSelection();
    persistSchedule();
    renderSchedule();
  });

  return { openDayEditor };
}

export default initializeDayEditor;
