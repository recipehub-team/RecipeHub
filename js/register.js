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
const alertSound = new Audio("Audio/done.mp3");

form.addEventListener('submit', (e) => {
    e.preventDefault();

    const nameInput = document.getElementById('regFullName');
    const emailInput = document.getElementById('regEmail');
    const passwordInput = document.getElementById('regPassword');
    const confirmInput = document.getElementById('regConfirmPassword');

    const fullName = nameInput ? nameInput.value.trim() : '';
    const email = emailInput ? emailInput.value.trim() : '';
    const password = passwordInput ? passwordInput.value : '';
    const confirmPassword = confirmInput ? confirmInput.value : '';

    if (!fullName || !email || !password) {
        alert('Please fill in your name, email, and password.');
        return;
    }

    if (password.length < 6) {
        alert('Password must be at least 6 characters.');
        return;
    }

    if (password !== confirmPassword) {
        alert('Passwords do not match.');
        return;
    }

    try {
        const users = JSON.parse(localStorage.getItem('recipehub_registered_users') || '[]');
        const existingIndex = users.findIndex((u) => u.email.toLowerCase() === email.toLowerCase());
        const record = { name: fullName, email };
        if (existingIndex >= 0) {
            users[existingIndex] = record;
        } else {
            users.push(record);
        }
        localStorage.setItem('recipehub_registered_users', JSON.stringify(users));
        localStorage.setItem('recipehub_user', JSON.stringify({
            email,
            name: fullName,
            avatar: './images/default-avatar.jpg',
            loggedIn: true,
        }));
    } catch (_e) {
        // Ignore storage errors
    }

    alertSound.currentTime = 0;
    alertSound.play().catch((error) => {
        console.error("Could not play the confirmation sound:", error);
    });

    // alert 
    alert("Registration successful!");

    const params = new URLSearchParams(window.location.search);
    const next = params.get('next');
    const safeNext = next && /^[a-zA-Z0-9._-]+\.html$/.test(next) ? `./${next}` : './index.html';
    window.location.href = safeNext;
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


