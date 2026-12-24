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

    // alert sound
    sound.currentTime = 0;
    sound.play().catch((error) => {
        console.error("Could not play the confirmation sound:", error);
    });
    alert('You have succesful!')

    // Get Value
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value.trim();
    console.log("Login values captured.", {
        emailEntered: Boolean(email),
        passwordEntered: Boolean(password),
    });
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
