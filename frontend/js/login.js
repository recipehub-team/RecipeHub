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
const loginAlert = document.getElementById('loginAlert');
const loginSubmitBtn = document.getElementById('loginSubmitBtn');
const soundUrl = new URL("../Audio/done.mp3", import.meta.url).href;
const sound = new Audio(soundUrl);
sound.preload = "auto";

let audioCtx = null;
let decodedBuffer = null;
let decodePromise = null;

function loadSoundBuffer() {
    if (decodePromise || !audioCtx) return decodePromise;
    decodePromise = fetch(soundUrl)
        .then((res) => {
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            return res.arrayBuffer();
        })
        .then((data) => audioCtx.decodeAudioData(data))
        .then((buffer) => {
            decodedBuffer = buffer;
            return buffer;
        })
        .catch((error) => {
            console.warn("Could not decode confirmation sound:", error);
            decodePromise = null;
            return null;
        });
    return decodePromise;
}

// Must run synchronously inside the submit gesture so browsers allow playback after await.
function unlockSound() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    if (!audioCtx) {
        audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === "suspended") {
        audioCtx.resume().catch(() => {});
    }
    loadSoundBuffer();
}

function playWithAudioElement(audio, maxWaitMs = 4000) {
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
            audio.muted = false;
            audio.volume = 1;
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

async function playSoundAndWait(maxWaitMs = 4000) {
    if (audioCtx) {
        if (audioCtx.state === "suspended") {
            try {
                await audioCtx.resume();
            } catch {
                // Fall back to HTMLAudioElement below
            }
        }

        if (!decodedBuffer) {
            await (decodePromise || loadSoundBuffer());
        }

        if (decodedBuffer && audioCtx.state === "running") {
            return new Promise((resolve) => {
                let settled = false;
                const finish = () => {
                    if (settled) return;
                    settled = true;
                    clearTimeout(timer);
                    resolve();
                };

                const source = audioCtx.createBufferSource();
                source.buffer = decodedBuffer;
                source.connect(audioCtx.destination);
                const durationMs = Math.ceil(decodedBuffer.duration * 1000) + 500;
                const timer = setTimeout(finish, Math.min(durationMs, 10000));
                source.addEventListener('ended', finish, { once: true });

                try {
                    source.start(0);
                    return;
                } catch (error) {
                    console.error("Web Audio playback failed:", error);
                    clearTimeout(timer);
                    settled = true;
                }
                playWithAudioElement(sound, maxWaitMs).then(resolve);
            });
        }
    }

    return playWithAudioElement(sound, maxWaitMs);
}

co.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Get Value
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;

    if (!email || !password) {
        alert('Please enter both your email and password.');
        return;
    }

    if (!window.sb) {
        alert('Cannot connect to the server. Check your internet connection.');
        return;
    }

    unlockSound();
    if (loginSubmitBtn) loginSubmitBtn.disabled = true;

    const { data, error } = await window.sb.auth.signInWithPassword({ email, password });
    if (error) {
        if (loginSubmitBtn) loginSubmitBtn.disabled = false;
        if (loginAlert) {
            loginAlert.className = 'alert alert-error';
            loginAlert.textContent = error.message;
        }
        return;
    }
    await window.RecipeHub.auth.completeAuth(data.user);

    if (loginAlert) {
        loginAlert.className = 'alert alert-success';
        loginAlert.textContent = 'Login successful! Redirecting...';
    }

    // Play confirmation sound and wait for it to finish before showing alert and redirecting
    await playSoundAndWait();
    alert('Login successful!');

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
