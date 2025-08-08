// i18n.js
function setLanguage(lang) {
    localStorage.setItem("lang", lang);
    applyLanguage();
}

function applyLanguage() {
    const lang = localStorage.getItem("lang") || "zh";
    const translations = window.i18n[lang];

    document.querySelectorAll("[data-i18n]").forEach(el => {
        const key = el.getAttribute("data-i18n");
        if (translations[key]) {
            el.textContent = translations[key];
        }
    });
}

// 初始化语言
document.addEventListener("DOMContentLoaded", () => {
    applyLanguage();

    const switcher = document.getElementById("langSwitcher");
    if (switcher) {
        switcher.value = localStorage.getItem("lang") || "zh";
        switcher.addEventListener("change", function () {
            setLanguage(this.value);
            location.reload();
        });
    }
});