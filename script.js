/**
 * ==========================================================================
 * SORRY CARD - INTERACTIVE JAVASCRIPT CONTROLLER
 * Handles Envelope Opening, Runaway "No" Physics, Slide Progression,
 * Audio Synthesizer, Confetti Bursts, and URL Customization.
 * ==========================================================================
 */

document.addEventListener('DOMContentLoaded', () => {
    // --- STATE & CONFIGURATION ---
    let currentSlide = 1;
    let dodgeCount = 0;
    let isSoundOn = false;
    let audioCtx = null;
    let melodyInterval = null;

    // --- DOM ELEMENTS ---
    const envelopeScene = document.getElementById('envelopeScene');
    const cardScene = document.getElementById('cardScene');
    const envelope = document.getElementById('envelope');
    const waxSealBtn = document.getElementById('waxSealBtn');
    const bgDecorations = document.getElementById('bgDecorations');

    const soundToggle = document.getElementById('soundToggle');
    const soundIcon = document.getElementById('soundIcon');
    const customizeBtn = document.getElementById('customizeBtn');
    const customizeModal = document.getElementById('customizeModal');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const customizeForm = document.getElementById('customizeForm');
    
    const recipientInput = document.getElementById('recipientInput');
    const senderInput = document.getElementById('senderInput');
    const messageInput = document.getElementById('messageInput');

    const recipientDisplays = document.querySelectorAll('.recipient-name-display');
    const senderNameDisplay = document.getElementById('senderNameDisplay');
    const apologyTextDisplay = document.getElementById('apologyTextDisplay');

    const yesBtn = document.getElementById('yesBtn');
    const noBtn = document.getElementById('noBtn');
    const noBtnText = document.getElementById('noBtnText');
    const dodgeSubtitle = document.getElementById('dodgeSubtitle');
    const dodgeHintText = document.getElementById('dodgeHintText');

    const burstConfettiBtn = document.getElementById('burstConfettiBtn');
    const shareCardBtn = document.getElementById('shareCardBtn');
    const restartBtn = document.getElementById('restartBtn');
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');

    // Funny / cute pleading lines for the dodging No button
    const dodgeMessages = [
        "Are you sure? 🥺",
        "Think again! 😭",
        "Dil mat todo mera! 💔",
        "Ek chance dedo na! 🥹",
        "Look how sad I am! 😿",
        "Aise mat karo na! 🥺",
        "Pakka pakka sorry! 🙇‍♂️",
        "Misclick right? 😉",
        "No button is broken! 😜",
        "Just say Yes! ❤️",
        "I promise to be good! 🤞",
        "Free ice cream forever! 🍦",
        "Please please please! 🥺👉👈"
    ];

    // ==========================================================================
    // 1. FLOATING HEARTS BACKGROUND
    // ==========================================================================
    function createFloatingHearts() {
        const heartIcons = ['💖', '💕', '🌸', '✨', '💗', '💌', '🤍'];
        const heartCount = window.innerWidth < 480 ? 14 : 22;

        for (let i = 0; i < heartCount; i++) {
            const heart = document.createElement('span');
            heart.classList.add('floating-heart');
            heart.textContent = heartIcons[Math.floor(Math.random() * heartIcons.length)];
            
            // Random properties
            const left = Math.random() * 100;
            const size = Math.random() * 1.2 + 0.8;
            const duration = Math.random() * 6 + 6;
            const delay = Math.random() * 8;

            heart.style.left = `${left}vw`;
            heart.style.fontSize = `${size}rem`;
            heart.style.animationDuration = `${duration}s`;
            heart.style.animationDelay = `${delay}s`;

            bgDecorations.appendChild(heart);
        }
    }
    createFloatingHearts();


    // ==========================================================================
    // 2. WEB AUDIO SYNTHESIZER (No External MP3 Needed)
    // ==========================================================================
    function initAudio() {
        if (!audioCtx) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            audioCtx = new AudioContext();
        }
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
    }

    // Play sweet chimes / sound effects
    function playChime(frequencies, duration = 0.35, type = 'sine') {
        if (!isSoundOn) return;
        try {
            initAudio();
            frequencies.forEach((freq, index) => {
                const osc = audioCtx.createOscillator();
                const gain = audioCtx.createGain();

                osc.type = type;
                osc.frequency.setValueAtTime(freq, audioCtx.currentTime + index * 0.08);

                gain.gain.setValueAtTime(0.001, audioCtx.currentTime + index * 0.08);
                gain.gain.exponentialRampToValueAtTime(0.2, audioCtx.currentTime + index * 0.08 + 0.02);
                gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + index * 0.08 + duration);

                osc.connect(gain);
                gain.connect(audioCtx.destination);

                osc.start(audioCtx.currentTime + index * 0.08);
                osc.stop(audioCtx.currentTime + index * 0.08 + duration);
            });
        } catch (e) {
            console.warn("Audio not initialized:", e);
        }
    }

    // Background Romantic Melody Arpeggio
    const melodyNotes = [
        523.25, 659.25, 783.99, 1046.50, // C5, E5, G5, C6
        587.33, 698.46, 880.00, 1174.66, // D5, F5, A5, D6
        440.00, 523.25, 659.25, 880.00,  // A4, C5, E5, A5
        392.00, 493.88, 587.33, 783.99   // G4, B4, D5, G5
    ];
    let noteIdx = 0;

    function startBackgroundMelody() {
        if (melodyInterval) clearInterval(melodyInterval);
        melodyInterval = setInterval(() => {
            if (!isSoundOn) return;
            initAudio();
            const note = melodyNotes[noteIdx];
            noteIdx = (noteIdx + 1) % melodyNotes.length;

            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(note, audioCtx.currentTime);

            gain.gain.setValueAtTime(0.001, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.05, audioCtx.currentTime + 0.05);
            gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.7);

            osc.connect(gain);
            gain.connect(audioCtx.destination);

            osc.start(audioCtx.currentTime);
            osc.stop(audioCtx.currentTime + 0.75);
        }, 550);
    }

    function toggleSound() {
        isSoundOn = !isSoundOn;
        if (isSoundOn) {
            initAudio();
            soundIcon.textContent = '🔊';
            soundToggle.classList.add('sound-playing');
            startBackgroundMelody();
            playChime([523.25, 659.25, 783.99]); // Happy chord
            showToast("Music & sounds enabled 🎵");
        } else {
            soundIcon.textContent = '🔇';
            soundToggle.classList.remove('sound-playing');
            if (melodyInterval) clearInterval(melodyInterval);
            showToast("Sound muted 🔇");
        }
    }

    soundToggle.addEventListener('click', toggleSound);


    // ==========================================================================
    // 3. ENVELOPE OPENING ANIMATION
    // ==========================================================================
    function openEnvelope() {
        if (envelope.classList.contains('opened')) return;

        envelope.classList.add('opened');
        playChime([440, 554.37, 659.25, 880]); // Opening chime

        // Slight delay to allow flap and letter animation to complete
        setTimeout(() => {
            envelopeScene.classList.add('hidden');
            cardScene.classList.remove('hidden');
            showSlide(1);
        }, 1100);
    }

    waxSealBtn.addEventListener('click', openEnvelope);
    envelope.addEventListener('click', openEnvelope);


    // ==========================================================================
    // 4. SLIDE NAVIGATION & PROGRESS
    // ==========================================================================
    function showSlide(slideNumber) {
        currentSlide = slideNumber;

        // Update all slides
        document.querySelectorAll('.card-slide').forEach(slide => {
            slide.classList.remove('active-slide');
        });

        const targetSlide = document.getElementById(`slide${slideNumber}`);
        if (targetSlide) {
            targetSlide.classList.add('active-slide');
        }

        // Update progress bar
        document.querySelectorAll('.progress-step').forEach((step, index) => {
            if (index < slideNumber) {
                step.classList.add('active');
            } else {
                step.classList.remove('active');
            }
        });

        // Play subtle transition chime
        playChime([659.25, 783.99], 0.2);

        // Reset runaway button if coming to slide 3
        if (slideNumber === 3) {
            resetNoButton();
        }
    }

    // Attach Next / Prev Buttons
    document.querySelectorAll('.next-slide-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const nextIndex = parseInt(btn.getAttribute('data-next'), 10);
            showSlide(nextIndex);
        });
    });

    document.querySelectorAll('.prev-slide-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const prevIndex = parseInt(btn.getAttribute('data-prev'), 10);
            showSlide(prevIndex);
        });
    });


    // ==========================================================================
    // 5. RUNAWAY "NO" BUTTON PHYSICS & DIALOGUES
    // ==========================================================================
    function resetNoButton() {
        noBtn.classList.remove('dodging');
        noBtn.style.position = '';
        noBtn.style.left = '';
        noBtn.style.top = '';
        noBtn.style.transform = '';
        dodgeCount = 0;
        noBtnText.textContent = "No 😤";
        dodgeSubtitle.textContent = "Please say yes! Look how much I care! 😭❤️";
        yesBtn.style.transform = 'scale(1)';
    }

    function dodgeNoButton(e) {
        if (e) {
            e.preventDefault();
            e.stopPropagation();
        }

        dodgeCount++;

        // Make button fixed on first dodge
        noBtn.classList.add('dodging');

        // Play funny blip sound
        playChime([880, 440], 0.15, 'triangle');

        // Update text
        const randomMsg = dodgeMessages[dodgeCount % dodgeMessages.length];
        noBtnText.textContent = randomMsg;

        // Update subtitle on card
        if (dodgeCount === 1) {
            dodgeSubtitle.textContent = "Hey! You can't click that! 🥺";
        } else if (dodgeCount === 3) {
            dodgeSubtitle.textContent = "Look at my tears, please forgive me! 😭💔";
        } else if (dodgeCount >= 5) {
            dodgeSubtitle.textContent = "Okay now you're just teasing me! Say YES! 🥰";
        }

        // Calculate safe random coordinates within screen bounds
        const btnWidth = noBtn.offsetWidth || 120;
        const btnHeight = noBtn.offsetHeight || 50;
        const padding = 20;

        const maxW = window.innerWidth - btnWidth - padding;
        const maxH = window.innerHeight - btnHeight - padding;

        const randomX = Math.max(padding, Math.floor(Math.random() * maxW));
        const randomY = Math.max(padding, Math.floor(Math.random() * maxH));

        noBtn.style.position = 'fixed';
        noBtn.style.left = `${randomX}px`;
        noBtn.style.top = `${randomY}px`;
        noBtn.style.zIndex = '9999';

        // Scale up the "Yes" button with each dodge to make it irresistible
        const scaleFactor = Math.min(1 + dodgeCount * 0.08, 1.45);
        yesBtn.style.transform = `scale(${scaleFactor})`;
    }

    // Dodging triggers for mouse and mobile touch
    noBtn.addEventListener('mouseenter', dodgeNoButton);
    noBtn.addEventListener('mouseover', dodgeNoButton);
    noBtn.addEventListener('touchstart', dodgeNoButton, { passive: false });
    noBtn.addEventListener('click', dodgeNoButton);


    // ==========================================================================
    // 6. "YES" BUTTON CLICK & CELEBRATION
    // ==========================================================================
    function celebrateForgiveness() {
        showSlide(4);

        // Play grand joyful chord
        playChime([523.25, 659.25, 783.99, 1046.50, 1318.51], 0.8);

        // Fire rich multi-colored confetti burst
        fireConfettiCannon();
    }

    function fireConfettiCannon() {
        if (typeof confetti !== 'function') return;

        // Initial burst
        confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#ff4d79', '#ff8099', '#ffd166', '#06d6a0', '#118ab2', '#ff9fa8']
        });

        // Heart shaped confetti burst
        setTimeout(() => {
            confetti({
                particleCount: 40,
                angle: 60,
                spread: 55,
                origin: { x: 0 },
                colors: ['#ff4d79', '#ff1753', '#f43f5e']
            });
            confetti({
                particleCount: 40,
                angle: 120,
                spread: 55,
                origin: { x: 1 },
                colors: ['#ff4d79', '#ff1753', '#f43f5e']
            });
        }, 250);

        // Gentle falling sparkles
        const end = Date.now() + 1500;
        const interval = setInterval(() => {
            if (Date.now() > end) {
                return clearInterval(interval);
            }
            confetti({
                startVelocity: 25,
                spread: 360,
                ticks: 60,
                origin: {
                    x: Math.random(),
                    y: Math.random() * 0.5
                },
                colors: ['#ffb4a2', '#ff4d79', '#fedee7', '#ffd166']
            });
        }, 200);
    }

    yesBtn.addEventListener('click', celebrateForgiveness);
    burstConfettiBtn.addEventListener('click', () => {
        playChime([659.25, 783.99, 1046.50]);
        fireConfettiCannon();
    });


    // ==========================================================================
    // 7. RESTART & SHARING
    // ==========================================================================
    restartBtn.addEventListener('click', () => {
        envelope.classList.remove('opened');
        cardScene.classList.add('hidden');
        envelopeScene.classList.remove('hidden');
        showSlide(1);
    });

    shareCardBtn.addEventListener('click', () => {
        const to = recipientInput.value.trim();
        const from = senderInput.value.trim();
        const msg = messageInput.value.trim();

        const url = new URL(window.location.href);
        url.searchParams.set('to', to);
        url.searchParams.set('from', from);
        url.searchParams.set('msg', msg);

        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(url.toString()).then(() => {
                showToast("💌 Apology link copied to clipboard!");
            }).catch(() => {
                prompt("Copy this link to share:", url.toString());
            });
        } else {
            prompt("Copy this link to share:", url.toString());
        }
    });


    // ==========================================================================
    // 8. CUSTOMIZATION MODAL & URL PARAMS
    // ==========================================================================
    function openModal() {
        customizeModal.classList.add('active');
    }

    function closeModal() {
        customizeModal.classList.remove('active');
    }

    customizeBtn.addEventListener('click', openModal);
    closeModalBtn.addEventListener('click', closeModal);
    customizeModal.addEventListener('click', (e) => {
        if (e.target === customizeModal) closeModal();
    });

    const senderHighlights = document.querySelectorAll('.sender-highlight');

    function applyCustomizations(toName, fromName, customMessage) {
        if (toName) {
            recipientDisplays.forEach(el => el.textContent = toName);
            recipientInput.value = toName;
        }
        if (fromName) {
            senderNameDisplay.textContent = `${fromName} ❤️`;
            senderHighlights.forEach(el => el.textContent = fromName);
            senderInput.value = fromName;
        }
        if (customMessage) {
            apologyTextDisplay.textContent = customMessage;
            messageInput.value = customMessage;
        }
    }

    customizeForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const toName = recipientInput.value.trim() || 'Nanu';
        const fromName = senderInput.value.trim() || 'Kaku';
        const customMessage = messageInput.value.trim() || apologyTextDisplay.textContent;

        applyCustomizations(toName, fromName, customMessage);
        closeModal();

        // Update URL
        const url = new URL(window.location.href);
        url.searchParams.set('to', toName);
        url.searchParams.set('from', fromName);
        url.searchParams.set('msg', customMessage);
        window.history.replaceState({}, '', url.toString());

        showToast("Card updated successfully! ✨");
    });

    // Load from URL parameters on first load
    function loadFromUrl() {
        const params = new URLSearchParams(window.location.search);
        const toParam = params.get('to');
        const fromParam = params.get('from');
        const msgParam = params.get('msg');

        if (toParam || fromParam || msgParam) {
            applyCustomizations(toParam, fromParam, msgParam);
        }
    }
    loadFromUrl();


    // ==========================================================================
    // 9. TOAST NOTIFICATION UTILITY
    // ==========================================================================
    let toastTimeout = null;
    function showToast(message) {
        toastMessage.textContent = message;
        toast.classList.add('show');
        if (toastTimeout) clearTimeout(toastTimeout);
        toastTimeout = setTimeout(() => {
            toast.classList.remove('show');
        }, 3200);
    }
});
