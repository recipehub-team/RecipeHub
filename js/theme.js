const themeToggle = document.getElementById("themeToggle");
const themeToggleLabel = document.getElementById("themeToggleLabel");

if (themeToggle && themeToggleLabel) {
    themeToggle.addEventListener("click", () => {
        const isDarkMode = document.body.classList.toggle("dark-mode");
        themeToggle.setAttribute("aria-pressed", String(isDarkMode));
        themeToggle.setAttribute("aria-label", isDarkMode ? "Enable light mode" : "Enable dark mode");
        themeToggleLabel.textContent = isDarkMode ? "Light mode" : "Dark mode";
    });
}
