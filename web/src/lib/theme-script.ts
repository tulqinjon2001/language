// Server va brauzer uchun umumiy: layout.tsx (server) shu fayldan foydalanadi.

export const THEME_KEY = "russkiy:theme";

/** Sahifa chizilishidan oldin ishlaydigan skript: oq "miltillash" bo'lmasligi uchun */
export const THEME_SCRIPT = `(function(){try{var c=localStorage.getItem("${THEME_KEY}")||"system";var d=c==="dark"||(c==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.dataset.theme=d?"dark":"light";}catch(e){}})();`;
