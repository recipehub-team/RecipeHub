// Get the hamburger button and navigation elements
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");
const navAuthSlot = document.getElementById("navAuthSlot");
const mobileAuthSlot = document.getElementById("mobileAuthSlot");

// Copy Log in and Register buttons into the mobile menu
if (navAuthSlot && mobileAuthSlot) {
    mobileAuthSlot.innerHTML = navAuthSlot.innerHTML;
}

// Helper function to open or close the hamburger menu
function setMenuOpen(isOpen) {
    navLinks.classList.toggle("show", isOpen);
    menuToggle.classList.toggle("is-open", isOpen);
}

if (menuToggle && navLinks) {
    // Open or close when clicking the hamburger button
    menuToggle.addEventListener("click", (event) => {
        event.stopPropagation();
        const isOpen = navLinks.classList.contains("show");
        setMenuOpen(!isOpen);
    });

    // Close menu when clicking outside the menu
    document.addEventListener("click", (event) => {
        const clickedInsideMenu = navLinks.contains(event.target);
        const clickedToggle = menuToggle.contains(event.target);

        if (!clickedInsideMenu && !clickedToggle) {
            setMenuOpen(false);
        }
    });
}

// Alert Sound
const form = document.getElementById("registerForm");
const alertSound = new Audio("/Frontend/Audio/done.mp3");

form.addEventListener('submit', (e) => {
    e.preventDefault();
    alertSound.currentTime = 0;
    alertSound.play();

    // alert 
    alert("Registration successful!");

});
// Show or hide each password field independently.
const passwordToggles = document.querySelectorAll('[data-toggle-password]');

passwordToggles.forEach((toggle) => {
    toggle.addEventListener('click', () => {
        const inputId = toggle.dataset.togglePassword;
        const passwordInput = document.getElementById(inputId);

        if (!passwordInput) {
            return;
        }

        if (passwordInput.type === 'password') {
            passwordInput.type = 'text';
            toggle.textContent = 'Hide';
            toggle.setAttribute('aria-pressed', 'true');
            toggle.setAttribute('aria-label', 'Hide password');
        } else {
            passwordInput.type = 'password';
            toggle.textContent = 'Show';
            toggle.setAttribute('aria-pressed', 'false');
            toggle.setAttribute('aria-label', 'Show password');
        }
    });
});


