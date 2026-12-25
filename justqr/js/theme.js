export function initializeTheme({ button, sunIcon, moonIcon, action, translate }) {
  const colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  const systemScheme = window.matchMedia("(prefers-color-scheme: dark)");

  function update() {
    const override = ["dark", "light"].includes(colorSchemeMeta.content)
      ? colorSchemeMeta.content
      : null;
    const isDark = override ? override === "dark" : systemScheme.matches;

    button.dataset.currentTheme = isDark ? "dark" : "light";
    sunIcon.hidden = isDark;
    moonIcon.hidden = !isDark;
    action.textContent = override
      ? translate("useSystem")
      : translate(isDark ? "useLight" : "useDark");
    themeColorMeta.content = isDark ? "#11131a" : "#f7f7ff";
  }

  button.addEventListener("click", () => {
    const current = ["dark", "light"].includes(colorSchemeMeta.content)
      ? colorSchemeMeta.content
      : systemScheme.matches
        ? "dark"
        : "light";
    const next = current === "dark" ? "light" : "dark";
    const system = systemScheme.matches ? "dark" : "light";

    try {
      if (next === system) localStorage.removeItem("justqr-theme");
      else localStorage.setItem("justqr-theme", next);
    } catch { }

    colorSchemeMeta.content = next === system ? "light dark" : next;
    update();
  });

  systemScheme.addEventListener?.("change", update);
  window.addEventListener("storage", (event) => {
    if (event.key !== "justqr-theme") return;

    colorSchemeMeta.content = ["dark", "light"].includes(event.newValue)
      ? event.newValue
      : "light dark";
    update();
  });

  update();
  return update;
}
