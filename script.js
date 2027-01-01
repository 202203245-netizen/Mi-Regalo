// ==========================================
// MI REGALO 2027 ❤️
// COHETE > EXPLOSION > 2026 > 2027 > MARCO
// ==========================================

const scene = document.getElementById("launchScene");
const rocket = document.getElementById("rocketButton");
const canvas = document.getElementById("particleCanvas");
const ctx = canvas.getContext("2d");

const statusText = document.getElementById("sceneStatus");
const finalMessage = document.getElementById("finalMessage");
const music = document.getElementById("backgroundMusic");

const PER_DIGIT = 3000;
const TOTAL = 12000;
const FRAME_COUNT = 2800;

let particles = [];
let W = 0;
let H = 0;

let started = false;
let mode = "none";
let running = false;
let animationId = null;

let explosionTime = 0;
let explosionX = 0;
let explosionY = 0;


// ==========================================
// MUSICA PERSONAL
// ==========================================

music.loop = true;
music.volume = 0.85;
music.preload = "auto";

function startMusic() {

    if (!music.paused) return;

    music.play().catch(error => {
        console.error("Error de música:", error);
    });

}


// ==========================================
// CANVAS
// ==========================================

function resizeCanvas() {

    const rect = scene.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    W = rect.width;
    H = rect.height;

    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();


// ==========================================
// MASCARA DE NUMEROS
// ==========================================

function createMask(text, font, centerX, centerY) {

    const offscreen = document.createElement("canvas");

    offscreen.width = Math.ceil(W);
    offscreen.height = Math.ceil(H);

    const off = offscreen.getContext("2d");

    off.font = font;
    off.textAlign = "center";
    off.textBaseline = "middle";
    off.fillStyle = "#fff";

    off.fillText(text, centerX, centerY);

    const image = off.getImageData(0, 0, offscreen.width, offscreen.height);

    const points = [];

    for (let y = 0; y < offscreen.height; y += 2) {

        for (let x = 0; x < offscreen.width; x += 2) {

            const index = (y * offscreen.width + x) * 4;

            if (image.data[index + 3] > 100) {
                points.push({ x, y });
            }

        }

    }

    return points;

}


// ==========================================
// DISTRIBUIR PARTICULAS
// ==========================================

function distribute(points, count) {

    const result = [];

    if (!points.length) {

        return Array.from({ length: count }, () => ({
            x: W / 2,
            y: H / 2
        }));

    }

    for (let i = 0; i < count; i++) {

        const point = points[
            Math.floor(Math.random() * points.length)
        ];

        result.push({
            x: point.x,
            y: point.y
        });

    }

    return result;

}


// ==========================================
// OBJETIVOS PARA 2026 Y 2027
// ==========================================

function getDigits(text) {

    const size = Math.min(220, W * 0.19);
    const font = `900 ${size}px Georgia`;

    const measure = document.createElement("canvas").getContext("2d");

    measure.font = font;

    const gap = size * 0.08;

    const widths = [...text].map(char =>
        measure.measureText(char).width
    );

    const totalWidth =
        widths.reduce((a, b) => a + b, 0) +
        gap * (text.length - 1);

    let cursor = (W - totalWidth) / 2;

    const groups = [];

    for (let i = 0; i < text.length; i++) {

        const centerX = cursor + widths[i] / 2;

        const points = createMask(
            text[i],
            font,
            centerX,
            H * 0.44
        );

        groups.push(distribute(points, PER_DIGIT));

        cursor += widths[i] + gap;

    }

    return groups;

}


// ==========================================
// CREAR RECTANGULO DE PARTICULAS
// ==========================================

function getRectanglePoints(x, y, width, height, count) {

    const perimeter = 2 * (width + height);
    const points = [];

    for (let i = 0; i < count; i++) {

        let distance = (i / count) * perimeter;

        let px;
        let py;

        if (distance < width) {

            px = x + distance;
            py = y;

        } else if (distance < width + height) {

            distance -= width;

            px = x + width;
            py = y + distance;

        } else if (distance < width * 2 + height) {

            distance -= width + height;

            px = x + width - distance;
            py = y + height;

        } else {

            distance -= width * 2 + height;

            px = x;
            py = y + height - distance;

        }

        points.push({
            x: px,
            y: py
        });

    }

    return points;

}


// ==========================================
// ELEGIR PARTICULAS ALEATORIAS
// ==========================================

function randomIndexes(total, amount) {

    const indexes = Array.from(
        { length: total },
        (_, i) => i
    );

    for (let i = 0; i < amount; i++) {

        const j = i + Math.floor(
            Math.random() * (total - i)
        );

        [indexes[i], indexes[j]] =
            [indexes[j], indexes[i]];

    }

    return indexes.slice(0, amount);

}


// ==========================================
// ANIMACION OPTIMIZADA
// ==========================================

function animate() {

    if (!running) {
        animationId = null;
        return;
    }

    ctx.clearRect(0, 0, W, H);

    // DESTELLO

    if (explosionTime > 0) {

        const elapsed = performance.now() - explosionTime;

        if (elapsed < 600) {

            const progress = elapsed / 600;

            ctx.beginPath();

            ctx.arc(
                explosionX,
                explosionY,
                20 + progress * 155,
                0,
                Math.PI * 2
            );

            ctx.strokeStyle =
                `rgba(255,230,170,${1 - progress})`;

            ctx.lineWidth = 7 * (1 - progress);

            ctx.stroke();

        }

    }

    // AGRUPAR PARTICULAS POR COLOR

    const batches = new Map();

    for (const p of particles) {

        if (mode === "burst") {

            p.x += p.vx;
            p.y += p.vy;

            p.vx *= 0.985;
            p.vy *= 0.985;

            p.vy += 0.012;

        } else {

            const dx = p.tx - p.x;
            const dy = p.ty - p.y;

            p.vx = (p.vx + dx * 0.07) * 0.72;
            p.vy = (p.vy + dy * 0.07) * 0.72;

            p.x += p.vx;
            p.y += p.vy;

            p.alpha +=
                (p.alphaTarget - p.alpha) * 0.13;

        }

        if (p.alpha < 0.02) continue;

        const opacity =
            Math.round(p.alpha * 10) / 10;

        const key = p.color + "|" + opacity;

        if (!batches.has(key)) {

            batches.set(key, {
                color: p.color,
                opacity,
                items: []
            });

        }

        batches.get(key).items.push(p);

    }

    for (const group of batches.values()) {

        ctx.globalAlpha = group.opacity;
        ctx.fillStyle = group.color;
        ctx.beginPath();

        for (const p of group.items) {

            ctx.moveTo(p.x + p.radius, p.y);

            ctx.arc(
                p.x,
                p.y,
                p.radius,
                0,
                Math.PI * 2
            );

        }

        ctx.fill();

    }

    ctx.globalAlpha = 1;

    animationId = requestAnimationFrame(animate);

}


function startAnimation() {

    if (running) return;

    running = true;
    animate();

}


// ==========================================
// GRAN EXPLOSION
// ==========================================

function createExplosion() {

    explosionX = W / 2;
    explosionY = H * 0.42;

    explosionTime = performance.now();

    particles = [];
    mode = "burst";

    const colors = [
        "#ffffff",
        "#fff5cf",
        "#ffe09a",
        "#f5c768",
        "#efb84f"
    ];

    for (let digit = 0; digit < 4; digit++) {

        for (let i = 0; i < PER_DIGIT; i++) {

            const angle = Math.random() * Math.PI * 2;
            const speed = 4 + Math.random() * 10;

            particles.push({

                x: explosionX,
                y: explosionY,

                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,

                tx: explosionX,
                ty: explosionY,

                alpha: 1,
                alphaTarget: 1,

                radius: 1.3 + Math.random() * 0.5,

                digitIndex: digit,
                slot: i,

                isFrame: false,

                color: colors[
                    Math.floor(Math.random() * colors.length)
                ]

            });

        }

    }

    startAnimation();

    statusText.textContent = "✨ ¡UNA GRAN EXPLOSION! ✨";

    setTimeout(form2026, 950);

}


// ==========================================
// FORMAR 2026
// ==========================================

function form2026() {

    const groups = getDigits("2026");

    mode = "gather";

    particles.forEach(p => {

        const target = groups[p.digitIndex][p.slot];

        p.tx = target.x;
        p.ty = target.y;

        p.vx = 0;
        p.vy = 0;

        p.alpha = 1;
        p.alphaTarget = 1;

        p.color = "#f5cf7b";

    });

    statusText.textContent = "✨ 2026 ✨";

    setTimeout(changeSix, 1800);

}


// ==========================================
// DESINTEGRAR EL 6
// ==========================================

function changeSix() {

    particles.forEach(p => {

        if (p.digitIndex === 3) {

            const angle = Math.random() * Math.PI * 2;
            const distance = 40 + Math.random() * 100;

            p.tx = p.x + Math.cos(angle) * distance;
            p.ty = p.y + Math.sin(angle) * distance;

            p.alphaTarget = 0;

        }

    });

    statusText.textContent = "✨ UN NUEVO AÑO COMIENZA ✨";

    setTimeout(form2027, 650);

}


// ==========================================
// FORMAR 2027
// ==========================================

function form2027() {

    const groups = getDigits("2027");

    mode = "gather";

    particles.forEach(p => {

        if (p.digitIndex === 3) {

            const target = groups[3][p.slot];

            p.tx = target.x;
            p.ty = target.y;

            p.vx = 0;
            p.vy = 0;

            p.alpha = 0.01;
            p.alphaTarget = 1;

            p.color = "#ffe7a2";

        }

    });

    statusText.textContent = "❤️ ¡BIENVENIDO 2027! ❤️";

    setTimeout(formRectangle, 1700);

}


// ==========================================
// PARTICULAS FORMAN EL MARCO RECTANGULAR
// ==========================================

function formRectangle() {

    // Medir la tarjeta oculta.
    // visibility:hidden conserva sus dimensiones.

    const sceneRect = scene.getBoundingClientRect();
    const cardRect = finalMessage.getBoundingClientRect();

    const padding = 9;

    const x = cardRect.left - sceneRect.left - padding;
    const y = cardRect.top - sceneRect.top - padding;

    const width = cardRect.width + padding * 2;
    const height = cardRect.height + padding * 2;

    const frameTargets = getRectanglePoints(
        x,
        y,
        width,
        height,
        FRAME_COUNT
    );

    // Seleccionar partículas de todas las cifras.

    const selected = randomIndexes(
        particles.length,
        FRAME_COUNT
    );

    const selectedSet = new Set(selected);

    mode = "gather";

    // REUNIR PARTICULAS EN EL RECTANGULO

    selected.forEach((particleIndex, i) => {

        const p = particles[particleIndex];
        const target = frameTargets[i];

        p.tx = target.x;
        p.ty = target.y;

        p.vx = 0;
        p.vy = 0;

        p.alpha = 1;
        p.alphaTarget = 1;

        p.radius = 1.7;
        p.isFrame = true;
        p.color = i % 4 === 0
            ? "#fff1bd"
            : "#f5cf7b";

    });

    // LAS DEMAS PARTICULAS SE DISPERSAN

    particles.forEach((p, index) => {

        if (selectedSet.has(index)) return;

        const angle = Math.random() * Math.PI * 2;
        const distance = 50 + Math.random() * 130;

        p.tx = p.x + Math.cos(angle) * distance;
        p.ty = p.y + Math.sin(angle) * distance;

        p.alphaTarget = 0;

    });

    statusText.textContent =
        "✨ LAS ESTRELLAS ESTAN FORMANDO TU REGALO ✨";

    setTimeout(showFinalMessage, 1700);

}


// ==========================================
// MOSTRAR MENSAJE PREDETERMINADO
// ==========================================

function showFinalMessage() {

    // Ajustar las partículas del marco a sus
    // posiciones exactas para dejar un rectángulo nítido.

    particles = particles.filter(p => p.isFrame);

    particles.forEach(p => {

        p.x = p.tx;
        p.y = p.ty;

        p.alpha = 1;

    });

    // Mostrar dedicatoria HTML.

    finalMessage.classList.add("visible");

    scene.classList.add("finished");

    statusText.textContent =
        "❤️ PARA MI NIÑA HERMOSA ❤️";

    // Detener animación y conservar el marco estático.

    running = false;

    if (animationId !== null) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }

    renderFinalFrame();

}


// ==========================================
// DIBUJAR MARCO FINAL
// ==========================================

function renderFinalFrame() {

    ctx.clearRect(0, 0, W, H);

    ctx.fillStyle = "#f5cf7b";
    ctx.beginPath();

    for (const p of particles) {

        ctx.moveTo(p.x + p.radius, p.y);

        ctx.arc(
            p.x,
            p.y,
            p.radius,
            0,
            Math.PI * 2
        );

    }

    ctx.fill();

}


// ==========================================
// INICIAR SECUENCIA COMPLETA
// ==========================================

function startSequence() {

    if (started) return;

    started = true;

    rocket.disabled = true;

    // TU MUSICA EMPIEZA AL TOCAR EL COHETE.

    startMusic();

    scene.classList.add("launching");

    statusText.textContent =
        "🚀 ¡EL COHETE ESTA DESPEGANDO!";

    setTimeout(createExplosion, 1050);

}


// ==========================================
// UNICO COHETE FUNCIONAL
// ==========================================

rocket.addEventListener("click", startSequence);

console.log("❤️ Mi Regalo 2027 preparado.");
