"use strict";

function initializeInstallPrompt() {
  let deferredPrompt;
  const modal = document.getElementById("install-modal");
  const closeButton = document.getElementById("close-btn");
  const installButton = document.getElementById("install-btn");

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredPrompt = event;
    modal.style.display = "block";
  });

  installButton.addEventListener("click", async () => {
    if (!deferredPrompt) return;

    modal.style.display = "none";
    const installEvent = deferredPrompt;
    deferredPrompt = null;

    try {
      await installEvent.prompt();
      const choiceResult = await installEvent.userChoice;
      if (choiceResult.outcome === "accepted") {
        console.log("Користувач погодився на встановлення");
      } else {
        console.log("Користувач відмовився");
      }
    } catch (error) {
      console.error("Помилка встановлення застосунку:", error);
    }
  });

  closeButton.addEventListener("click", () => {
    modal.style.display = "none";
  });
}

export default initializeInstallPrompt;
