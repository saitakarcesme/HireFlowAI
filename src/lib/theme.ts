export type AppTheme = "dark" | "light";

export const THEME_STORAGE_KEY = "hireflowai-theme";

export const THEME_SCRIPT = `(function(){try{var stored=localStorage.getItem("${THEME_STORAGE_KEY}");var theme=stored==="light"||stored==="dark"?stored:"dark";document.documentElement.dataset.theme=theme;document.documentElement.style.colorScheme=theme;}catch(error){document.documentElement.dataset.theme="dark";document.documentElement.style.colorScheme="dark";}})();`;
