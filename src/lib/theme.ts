export type Theme = "light" | "dark";
export const THEME_STORAGE_KEY = "trustflow-theme";

// Runs before the page is painted so a saved preference does not flash.
export const themeInitScript = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t;}catch(e){}})();`;
