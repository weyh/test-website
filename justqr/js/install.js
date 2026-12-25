export function initializeInstall(button, showStatus, translate) {
  let promptEvent = null;

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    promptEvent = event;
    button.hidden = false;
  });

  button.addEventListener("click", async () => {
    if (!promptEvent) {
      showStatus(translate("installFallback"));
      return;
    }

    promptEvent.prompt();
    await promptEvent.userChoice;
    promptEvent = null;
    button.hidden = true;
    showStatus(translate("installDone"));
  });
}
