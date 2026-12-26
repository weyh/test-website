import { elements } from "./elements.js";
import { initializeInstall } from "./install.js";
import { language, ready, setLanguage, getTranslation } from "./i18n.js";
import { CameraScanner, decodeImage } from "./scanner.js";
import { initializeTheme } from "./theme.js";
import "./version.js";

await ready;

if (
  window.matchMedia("(display-mode: standalone)").matches ||
  navigator.standalone === true
) {
  document.documentElement.classList.add("is-installed");
}

const scanner = new CameraScanner(elements.cameraPreview);
document.getElementById("app-version").textContent = `v${globalThis.JUSTQR_VERSION}`;
let toastTimer;

function renderTranslations() {
  document.querySelectorAll("[data-i18n]").forEach((node) => {
    node.textContent = getTranslation(node.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-aria]").forEach((node) => {
    node.setAttribute("aria-label", getTranslation(node.dataset.i18nAria));
  });
  elements.cameraPreview.setAttribute("aria-label", getTranslation("scanning"));
  elements.photoInput.setAttribute("aria-label", getTranslation("photoInput"));
}

function showStatus(message) {
  elements.scannerStatus.textContent = message;
  elements.scannerStatus.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    elements.scannerStatus.classList.remove("visible");
  }, 3500);
}

function rememberFirstUse() {
  document.documentElement.classList.add("has-used");
  try {
    localStorage.setItem("justqr-used", "true");
  } catch { }
}

function showResult(value) {
  scanner.stop();
  document.documentElement.classList.remove("is-scanning");
  elements.previewWrap.hidden = true;
  elements.emptyPreview.hidden = true;
  elements.scanButton.hidden = true;
  elements.stopButton.hidden = true;
  elements.scannerCard.hidden = true;
  elements.resultCard.hidden = false;
  elements.resultText.textContent = value;

  let url;
  try {
    const parsed = new URL(value);
    if (["http:", "https:"].includes(parsed.protocol)) url = parsed;
  } catch { }

  elements.resultHost.hidden = !url;
  elements.resultHost.textContent = url?.hostname ?? "";
  elements.openLink.hidden = !url;
  if (url) elements.openLink.href = url.href;
  else elements.openLink.removeAttribute("href");

  showStatus(getTranslation("found"));
  elements.resultHeading.focus();
}

function resetResult() {
  document.documentElement.classList.remove("is-scanning");
  elements.resultCard.hidden = true;
  elements.scannerCard.hidden = false;
  elements.previewWrap.hidden = true;
  elements.emptyPreview.hidden = false;
  elements.scanButton.hidden = false;
  elements.stopButton.hidden = true;
  elements.resultHost.textContent = "";
}

function showCameraError(error) {
  const message = error.message === "unsupported"
    ? "unsupported"
    : error.name === "NotFoundError"
      ? "noCamera"
      : "cameraError";
  showStatus(getTranslation(message));
}

renderTranslations();
elements.languageChoice.value = language;

const updateTheme = initializeTheme({
  button: elements.themeButton,
  sunIcon: elements.sunIcon,
  moonIcon: elements.moonIcon,
  action: elements.themeAction,
  translate: getTranslation,
});
initializeInstall(elements.installButton, showStatus, getTranslation);

elements.languageChoice.addEventListener("change", (event) => {
  setLanguage(event.target.value);
  renderTranslations();
  updateTheme();
});

window.addEventListener("storage", (event) => {
  if (event.key !== "justqr-language" || !["en", "hu"].includes(event.newValue)) return;
  setLanguage(event.newValue);
  elements.languageChoice.value = event.newValue;
  renderTranslations();
  updateTheme();
});

elements.scanButton.addEventListener("click", async () => {
  rememberFirstUse();
  elements.scanButton.disabled = true;
  try {
    await scanner.start(showResult);
    document.documentElement.classList.add("is-scanning");
    elements.previewWrap.hidden = false;
    elements.emptyPreview.hidden = true;
    elements.scanButton.hidden = true;
    elements.stopButton.hidden = false;
    elements.scanHint.textContent = getTranslation("scanning");
    showStatus(getTranslation("scanning"));
  } catch (error) {
    scanner.stop();
    document.documentElement.classList.remove("is-scanning");
    elements.scanHint.textContent = getTranslation("hint");
    showCameraError(error);
  } finally {
    elements.scanButton.disabled = false;
  }
});

elements.stopButton.addEventListener("click", () => {
  scanner.stop();
  document.documentElement.classList.remove("is-scanning");
  elements.previewWrap.hidden = true;
  elements.emptyPreview.hidden = false;
  elements.scanHint.textContent = getTranslation("hint");
  elements.stopButton.hidden = true;
  elements.scanButton.hidden = false;
  elements.scanButton.focus();
  showStatus(getTranslation("stopped"));
});

elements.againButton.addEventListener("click", () => {
  resetResult();
  elements.scanButton.focus();
});

elements.copyButton.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(elements.resultText.textContent);
    showStatus(getTranslation("copied"));
  } catch {
    showStatus(getTranslation("copyFailed"));
  }
});

elements.photoInput.addEventListener("change", async (event) => {
  const file = event.target.files?.[0];
  if (!file) return;
  rememberFirstUse();

  try {
    const result = await decodeImage(file);
    if (result) showResult(result);
    else showStatus(getTranslation("noQr"));
  } catch {
    showStatus(getTranslation("photoError"));
  }
  event.target.value = "";
});

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  navigator.serviceWorker.register("./sw.js", { scope: "./" }).catch(() => { });
}

document.addEventListener("visibilitychange", () => {
  if (!document.hidden || !scanner.stream) return;
  scanner.stop();
  document.documentElement.classList.remove("is-scanning");
  elements.previewWrap.hidden = true;
  elements.emptyPreview.hidden = false;
  elements.scanHint.textContent = getTranslation("hint");
  elements.stopButton.hidden = true;
  elements.scanButton.hidden = false;
  showStatus(getTranslation("hidden"));
});

window.addEventListener("pagehide", () => scanner.stop());
