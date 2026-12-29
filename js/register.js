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
const registerAlert = document.getElementById("registerAlert");
const registerSubmitBtn = document.getElementById("registerSubmitBtn");
const alertSound = new Audio(new URL("../Audio/done.mp3", import.meta.url).href);
alertSound.preload = "auto";

function playSoundAndWait(audio, maxWaitMs = 3000) {
    return new Promise((resolve) => {
        let settled = false;
        const finish = () => {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            audio.removeEventListener('ended', finish);
            audio.removeEventListener('error', finish);
            resolve();
        };

        const timer = setTimeout(finish, maxWaitMs);
        audio.addEventListener('ended', finish, { once: true });
        audio.addEventListener('error', finish, { once: true });

        try {
            audio.currentTime = 0;
            const playPromise = audio.play();
            if (playPromise && typeof playPromise.catch === 'function') {
                playPromise.catch((error) => {
                    console.error("Could not play the confirmation sound:", error);
                    finish();
                });
            }
        } catch (error) {
            console.error("Could not play the confirmation sound:", error);
            finish();
        }
    });
}

form.addEventListener('submit', async (e) => {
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

    if (!window.sb) {
        alert('Cannot connect to the server. Check your internet connection.');
        return;
    }

    if (registerSubmitBtn) registerSubmitBtn.disabled = true;

    const { data, error } = await window.sb.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName } },
    });
    if (error || !data.session) {
        if (registerSubmitBtn) registerSubmitBtn.disabled = false;
        if (registerAlert) {
            registerAlert.className = error ? 'alert alert-error' : 'alert alert-success';
            registerAlert.textContent = error
                ? error.message
                : 'Check your email to confirm your account, then log in.';
        }
        return;
    }
    window.appAuth.saveUser(data.user);

    if (registerAlert) {
        registerAlert.className = 'alert alert-success';
        registerAlert.textContent = 'Registration successful! Redirecting...';
    }

    // Play confirmation sound and wait for it to finish before showing alert and redirecting
    await playSoundAndWait(alertSound);
    alert('Registration successful!');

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


