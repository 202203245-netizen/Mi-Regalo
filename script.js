// =====================================
// MI REGALO 2027 ❤️
// Animaciones, cohete, fuegos artificiales
// y música instrumental.
// =====================================

const scene = document.getElementById("launchScene");

const launchBtn = document.getElementById("launchBtn");

const musicBtn = document.getElementById("musicBtn");

const musicLabel = document.getElementById("musicLabel");

const musicIcon = document.getElementById("musicIcon");

const hint = document.getElementById("sceneHint");

const canvas = document.getElementById("fireworks");

const ctx = canvas.getContext("2d");


// =====================================
// VARIABLES
// =====================================

let particles = [];

let animating = false;

let launched = false;

let pendingTimers = [];

let audioContext = null;

let musicTimer = null;

let musicOn = false;

let noteIndex = 0;


// =====================================
// AJUSTAR CANVAS
// =====================================

function resizeCanvas() {

    const rect = canvas.getBoundingClientRect();

    const dpr = window.devicePixelRatio || 1;

    canvas.width = Math.max(1, rect.width * dpr);

    canvas.height = Math.max(1, rect.height * dpr);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

}

window.addEventListener("resize", resizeCanvas);

resizeCanvas();


// =====================================
// CONTROL DE TEMPORIZADORES
// =====================================

function later(callback, delay) {

    const timer = setTimeout(() => {

        pendingTimers = pendingTimers.filter(
            item => item !== timer
        );

        callback();

    }, delay);

    pendingTimers.push(timer);

}

function clearPendingTimers() {

    pendingTimers.forEach(timer => {

        clearTimeout(timer);

        clearInterval(timer);

    });

    pendingTimers = [];

}


// =====================================
// CREAR EXPLOSIÓN
// =====================================

function burst(x, y) {

    const colors = [
        "#ffe6a1",
        "#f6c45e",
        "#fff8df",
        "#ff9db8",
        "#9bdcff",
        "#e9a5ff"
    ];

    for (let i = 0; i < 95; i++) {

        const angle = Math.random() * Math.PI * 2;

        const speed = 1 + Math.random() * 4.1;

        particles.push({

            x: x,

            y: y,

            vx: Math.cos(angle) * speed,

            vy: Math.sin(angle) * speed,

            life: 55 + Math.random() * 35,

            max: 90,

            radius: 1 + Math.random() * 2.2,

            color: colors[
                Math.floor(Math.random() * colors.length)
            ]

        });

    }

}


// =====================================
// ANIMACIÓN DE PARTÍCULAS
// =====================================

function drawFrame() {

    const width = canvas.clientWidth;

    const height = canvas.clientHeight;

    ctx.clearRect(0, 0, width, height);

    particles = particles.filter(
        particle => particle.life > 0
    );

    for (const particle of particles) {

        particle.x += particle.vx;

        particle.y += particle.vy;

        particle.vy += 0.025;

        particle.vx *= 0.993;

        particle.life--;

        ctx.globalAlpha = Math.max(
            0,
            particle.life / particle.max
        );

        ctx.fillStyle = particle.color;

        ctx.beginPath();

        ctx.arc(
            particle.x,
            particle.y,
            particle.radius,
            0,
            Math.PI * 2
        );

        ctx.fill();

    }

    ctx.globalAlpha = 1;

    if (particles.length > 0) {

        requestAnimationFrame(drawFrame);

    } else {

        animating = false;

    }

}


// =====================================
// LANZAR FUEGOS ARTIFICIALES
// =====================================

function fireworksBurst() {

    if (!animating) {

        animating = true;

        requestAnimationFrame(drawFrame);

    }

    const width = canvas.clientWidth;

    const height = canvas.clientHeight;

    burst(

        width * (0.15 + Math.random() * 0.7),

        height * (0.12 + Math.random() * 0.48)

    );

}


// =====================================
// INICIAR LA SORPRESA
// =====================================

function startShow() {

    // Reiniciar si ya se había iniciado

    if (launched) {

        clearPendingTimers();

        scene.classList.remove(
            "started",
            "launched",
            "celebrating"
        );

        particles = [];

        ctx.clearRect(
            0,
            0,
            canvas.clientWidth,
            canvas.clientHeight
        );

        launchBtn.innerHTML =
            "🚀 Iniciar la sorpresa <span>↗</span>";

        hint.textContent =
            "PULSA EL BOTÓN PARA COMENZAR EL LANZAMIENTO";

        launched = false;

        return;

    }

    launched = true;

    scene.classList.add("started");

    launchBtn.textContent = "✨ Volver a ver la sorpresa";

    hint.textContent =
        "¡QUE TODOS TUS DESEOS LLEGUEN A LAS ESTRELLAS!";

    // Encender el cohete

    later(() => {

        scene.classList.add("launched");

    }, 500);


    // Mostrar el año nuevo

    later(() => {

        scene.classList.add("celebrating");

        for (let i = 0; i < 5; i++) {

            later(() => {

                fireworksBurst();

            }, i * 380);

        }

    }, 3600);


    // Secuencia de fuegos artificiales

    let count = 0;

    const fireworksInterval = setInterval(() => {

        fireworksBurst();

        count++;

        if (count >= 13) {

            clearInterval(fireworksInterval);

        }

    }, 550);

    pendingTimers.push(fireworksInterval);

}


// =====================================
// BOTÓN DE LANZAMIENTO
// =====================================

launchBtn.addEventListener("click", startShow);


// =====================================
// MÚSICA INSTRUMENTAL ORIGINAL
// =====================================

// Notas musicales en frecuencias Hz.
// Esta melodía se genera en el navegador.

const melody = [

    523.25,
    659.25,
    783.99,
    659.25,

    587.33,
    698.46,
    880,
    698.46,

    523.25,
    659.25,
    783.99,
    1046.5,

    880,
    783.99,
    659.25,
    587.33

];


// =====================================
// REPRODUCIR UNA NOTA
// =====================================

function playNote() {

    if (!audioContext || !musicOn) {

        return;

    }

    const now = audioContext.currentTime;

    const frequency = melody[
        noteIndex % melody.length
    ];

    noteIndex++;

    // Sonido principal

    const oscillator = audioContext.createOscillator();

    const gain = audioContext.createGain();

    oscillator.type = "sine";

    oscillator.frequency.value = frequency;

    gain.gain.setValueAtTime(0.0001, now);

    gain.gain.exponentialRampToValueAtTime(
        0.055,
        now + 0.04
    );

    gain.gain.exponentialRampToValueAtTime(
        0.0001,
        now + 0.62
    );

    oscillator.connect(gain);

    gain.connect(audioContext.destination);

    oscillator.start(now);

    oscillator.stop(now + 0.65);


    // Segunda nota armónica

    const shimmer = audioContext.createOscillator();

    const shimmerGain = audioContext.createGain();

    shimmer.type = "sine";

    shimmer.frequency.value = frequency * 2.01;

    shimmerGain.gain.setValueAtTime(0.0001, now);

    shimmerGain.gain.exponentialRampToValueAtTime(
        0.012,
        now + 0.04
    );

    shimmerGain.gain.exponentialRampToValueAtTime(
        0.0001,
        now + 0.5
    );

    shimmer.connect(shimmerGain);

    shimmerGain.connect(audioContext.destination);

    shimmer.start(now);

    shimmer.stop(now + 0.55);

}


// =====================================
// ACTIVAR O PAUSAR MÚSICA
// =====================================

function toggleMusic() {

    // Crear el motor de audio después
    // de que el usuario pulse el botón.

    if (!audioContext) {

        const AudioContextClass =
            window.AudioContext ||
            window.webkitAudioContext;

        if (!AudioContextClass) {

            musicLabel.textContent =
                "Audio no disponible";

            return;

        }

        audioContext = new AudioContextClass();

    }

    if (audioContext.state === "suspended") {

        audioContext.resume();

    }

    musicOn = !musicOn;

    if (musicOn) {

        playNote();

        musicTimer = setInterval(playNote, 390);

        musicLabel.textContent = "Pausar música";

        musicIcon.textContent = "♫";

        musicBtn.setAttribute(
            "aria-pressed",
            "true"
        );

    } else {

        clearInterval(musicTimer);

        musicLabel.textContent = "Activar música";

        musicIcon.textContent = "♪";

        musicBtn.setAttribute(
            "aria-pressed",
            "false"
        );

    }

}


// =====================================
// BOTÓN DE MÚSICA
// =====================================

musicBtn.addEventListener("click", toggleMusic);


console.log("❤️ Mi regalo está funcionando correctamente.");
