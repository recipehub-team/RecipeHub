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



const co = document.getElementById('co');
const sound = new Audio(new URL("../Audio/done.mp3", import.meta.url).href);
co.addEventListener('submit', (e) => {
    e.preventDefault();

    // Get Value
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value.trim();

    if (!email || !password) {
        alert('Please enter both your email and password.');
        return;
    }

    // Check if the user registered earlier to grab their saved name
    let fullName = email.split('@')[0];
    try {
        const savedUsers = JSON.parse(localStorage.getItem('recipehub_registered_users') || '[]');
        const matchedUser = savedUsers.find((u) => u.email.toLowerCase() === email.toLowerCase());
        if (matchedUser && matchedUser.name) {
            fullName = matchedUser.name;
        }
    } catch (_e) {
        // Ignore storage read errors
    }

    // Save logged-in user session
    try {
        localStorage.setItem('recipehub_user', JSON.stringify({
            email,
            name: fullName,
            avatar: './images/default-avatar.jpg',
            loggedIn: true,
        }));
    } catch (_e) {
        // Ignore storage write errors
    }

    // alert sound
    sound.currentTime = 0;
    sound.play().catch((error) => {
        console.error("Could not play the confirmation sound:", error);
    });
    alert('You have succesful!');

    // Redirect back to requested page (e.g., share page) or home
    const params = new URLSearchParams(window.location.search);
    const next = params.get('next');
    const safeNext = next && /^[a-zA-Z0-9._-]+\.html$/.test(next) ? `./${next}` : './index.html';
    window.location.href = safeNext;
});

// Show the Password

const showps = document.querySelector('.password-toggle');

showps.addEventListener('click', () => {
    const inputId = showps.dataset.togglePassword;
    const passwordInput = document.getElementById(inputId);

    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        showps.textContent = 'Hide';
        showps.setAttribute('aria-pressed', 'true');
        showps.setAttribute('aria-label', 'Hide password');
    } else {
        passwordInput.type = 'password';
        showps.textContent = 'Show';
        showps.setAttribute('aria-pressed', 'false');
        showps.setAttribute('aria-label', 'Show password');
    }
});
