"use strict";

function initializeDaySelection({ state, scheduleBlock, openDayEditor }) {
  const toggleMultiSelect = document.querySelector("#toggleMultiSelect");
  const multiSelectControls = document.querySelector("#multiSelectControls");
  const selectedDaysCount = document.querySelector("#selectedDaysCount");
  const editSelectedDays = document.querySelector("#editSelectedDays");
  const clearSelectedDays = document.querySelector("#clearSelectedDays");

  function updateControls() {
    toggleMultiSelect.textContent = state.multiSelectMode
      ? "Завершити вибір"
      : "Вибрати кілька днів";
    multiSelectControls.hidden =
      !state.multiSelectMode && state.selectedDayIndices.size === 0;
    selectedDaysCount.textContent = `Вибрано: ${state.selectedDayIndices.size}`;
    editSelectedDays.disabled = state.selectedDayIndices.size === 0;
  }

  function clearSelection() {
    state.selectedDayIndices.clear();
    document
      .querySelectorAll(".scheduleItem.multiSelected")
      .forEach((day) => day.classList.remove("multiSelected"));
    updateControls();
  }

  function resetSelection() {
    state.multiSelectMode = false;
    clearSelection();
  }

  toggleMultiSelect.addEventListener("click", () => {
    state.multiSelectMode = !state.multiSelectMode;
    if (state.multiSelectMode) {
      updateControls();
    } else {
      clearSelection();
    }
  });

  editSelectedDays.addEventListener("click", () => {
    if (state.selectedDayIndices.size) {
      openDayEditor(
        Array.from(state.selectedDayIndices).sort((a, b) => a - b)
      );
    }
  });

  clearSelectedDays.addEventListener("click", clearSelection);

  scheduleBlock.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const scheduleItem = target.closest(".scheduleItem");
    if (!scheduleItem) return;

    const dayIndex = Number(scheduleItem.id);
    if (state.multiSelectMode) {
      if (state.selectedDayIndices.has(dayIndex)) {
        state.selectedDayIndices.delete(dayIndex);
        scheduleItem.classList.remove("multiSelected");
      } else {
        state.selectedDayIndices.add(dayIndex);
        scheduleItem.classList.add("multiSelected");
      }
      updateControls();
      return;
    }

    openDayEditor([dayIndex]);
  });

  updateControls();

  return { clearSelection, resetSelection };
}

export default initializeDaySelection;
