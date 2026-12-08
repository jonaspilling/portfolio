(() => {
  const storageKey = "terrace-theme";
  const root = document.documentElement;

  // "js" aktiviert die Scroll-Reveals im CSS; faellt app.js aus, wird es wieder entfernt
  root.classList.add("js");
  window.setTimeout(() => {
    if (!root.classList.contains("js-ready")) root.classList.remove("js");
  }, 4000);

  const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";

  let storedTheme = null;

  try {
    storedTheme = localStorage.getItem(storageKey);
  } catch (error) {
    console.warn("Die gespeicherte Design-Auswahl konnte nicht gelesen werden.", error);
  }

  const initialTheme = storedTheme === "dark" || storedTheme === "light"
    ? storedTheme
    : systemTheme;

  const applyTheme = (theme) => {
    const isDark = theme === "dark";
    root.classList.toggle("dark-mode", isDark);
    root.style.colorScheme = theme;

    if (document.body) {
      document.body.classList.toggle("dark-mode", isDark);
    }

    const toggle = document.getElementById("theme-toggle");
    if (toggle) {
      toggle.setAttribute("aria-pressed", String(isDark));
      toggle.setAttribute(
        "aria-label",
        isDark ? "Helles Design aktivieren" : "Dunkles Design aktivieren"
      );
      toggle.title = isDark ? "Helles Design aktivieren" : "Dunkles Design aktivieren";
      toggle.querySelector(".theme-toggle-label").textContent = isDark ? "Hell" : "Dunkel";
    }

    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) {
      themeColor.content = isDark ? "#16110d" : "#f3f0e8";
    }
  };

  applyTheme(initialTheme);

  document.addEventListener("DOMContentLoaded", () => {
    applyTheme(initialTheme);

    const toggle = document.getElementById("theme-toggle");
    if (!toggle) return;

    toggle.addEventListener("click", (event) => {
      const nextTheme = root.classList.contains("dark-mode") ? "light" : "dark";

      try {
        localStorage.setItem(storageKey, nextTheme);
      } catch (error) {
        console.warn("Die Design-Auswahl konnte nicht gespeichert werden.", error);
      }

      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      // Kreis-Reveal ab dem Button (View Transitions API), sonst weicher Farbwechsel
      if (document.startViewTransition && !reduce) {
        const rect = toggle.getBoundingClientRect();
        const x = event.clientX || rect.left + rect.width / 2;
        const y = event.clientY || rect.top + rect.height / 2;
        const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
        const transition = document.startViewTransition(() => applyTheme(nextTheme));
        transition.ready.then(() => {
          root.animate(
            { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
            { duration: 800, easing: "cubic-bezier(0.16, 1, 0.3, 1)", pseudoElement: "::view-transition-new(root)" }
          );
        }).catch(() => {});
        return;
      }

      root.classList.add("theme-anim");
      applyTheme(nextTheme);
      window.setTimeout(() => root.classList.remove("theme-anim"), 600);
    });
  });
})();
