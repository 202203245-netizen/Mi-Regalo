// ==========================================
// MI REGALO 2027 ❤️
// EXPLOSION -> 2026 -> 2027 -> MENSAJE
// ==========================================

const scene = document.getElementById("launchScene");
const rocket = document.getElementById("rocketButton");
const canvas = document.getElementById("particleCanvas");
const ctx = canvas.getContext("2d");
const statusText = document.getElementById("sceneStatus");
const music = document.getElementById("backgroundMusic");

// 12.000 PARTICULAS
const PARTICLES_PER_DIGIT = 3000;
const TOTAL_PARTICLES = 12000;

let particles = [];
let W = 0;
let H = 0;
let started = false;
let mode = "none";
let frameId = null;
let animationActive = false;
let explosionTime = 0;
let explosionX = 0;
let explosionY = 0;


// ==========================================
// MUSICA: SIN BOTON VISIBLE
// ==========================================

music.volume = 0.85;
music.loop = true;

function startMusic() {
    if (!music.paused) return;

    music.play().catch(error => {
        console.log(
            "El navegador espera una interacción para reproducir la canción.",
            error
        );
    });
}

// Intentar reproducir al abrir la página.
window.addEventListener("load", startMusic, { once: true });

// Si el navegador bloquea el autoplay,
// el primer toque en cualquier zona de la página lo activa.
document.addEventListener(
    "pointerdown",
    startMusic,
    { once: true, capture: true }
);

document.addEventListener(
    "keydown",
    startMusic,
    { once: true }
);


// ==========================================
// CONFIGURAR CANVAS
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
// CREAR UNA MASCARA DE TEXTO
// ==========================================

function getMaskPoints(text, font, centerX, baseline) {
    const offscreen = document.createElement("canvas");

    offscreen.width = Math.ceil(W);
    offscreen.height = Math.ceil(H);

    const off = offscreen.getContext("2d");

    off.clearRect(0, 0, offscreen.width, offscreen.height);

    off.font = font;
    off.textAlign = "center";
    off.textBaseline = "alphabetic";
    off.fillStyle = "#ffffff";

    off.fillText(text, centerX, baseline);

    const image = off.getImageData(
        0,
        0,
        offscreen.width,
        offscreen.height
    );

    const samples = [];

    // Buscar todos los píxeles que forman las letras.
    // No saltamos las filas ni tomamos índices consecutivos:
    // así evitamos las rayas horizontales de la versión anterior.

    for (let y = 0; y < offscreen.height; y++) {
        for (let x = 0; x < offscreen.width; x++) {

            const index = (y * offscreen.width + x) * 4;

            if (image.data[index + 3] > 90) {
                samples.push({ x, y });
            }
        }
    }

    return samples;
}


// ==========================================
// SELECCION ALEATORIA DE PUNTOS
// ==========================================

function randomPoints(source, count) {
    if (!source.length) {
        return Array.from({ length: count }, () => ({
            x: W / 2,
            y: H / 2
        }));
    }

    const pool = source.slice();
    const result = [];

    // Mezcla aleatoria parcial: evita seleccionar
    // partículas en orden horizontal o por filas.

    const limit = Math.min(count, pool.length);

    for (let i = 0; i < limit; i++) {
        const j = i + Math.floor(
            Math.random() * (pool.length - i)
        );

        [pool[i], pool[j]] = [pool[j], pool[i]];

        result.push(pool[i]);
    }

    // Completar con puntos ligeramente desplazados
    // cuando el tamaño de pantalla tiene pocos píxeles.

    while (result.length < count) {
        const p = source[
            Math.floor(Math.random() * source.length)
        ];

        result.push({
            x: p.x + (Math.random() - 0.5) * 0.7,
            y: p.y + (Math.random() - 0.5) * 0.7
        });
    }

    return result;
}


// ==========================================
// FORMAR LOS NUMEROS
// ==========================================

function getDigitGroups(text) {

    const fontSize = Math.min(230, W * 0.19);
    const font = `900 ${fontSize}px Georgia`;

    const measureCanvas = document.createElement("canvas");
    const measure = measureCanvas.getContext("2d");

    measure.font = font;

    const gap = fontSize * 0.08;

    const widths = [...text].map(char =>
        measure.measureText(char).width
    );

    const totalWidth =
        widths.reduce((a, b) => a + b, 0) +
        gap * (text.length - 1);

    let cursor = (W - totalWidth) / 2;

    const baseline = H * 0.47 + fontSize * 0.30;

    const groups = [];

    for (let i = 0; i < text.length; i++) {

        const centerX = cursor + widths[i] / 2;

        const samples = getMaskPoints(
            text[i],
            font,
            centerX,
            baseline
        );

        groups.push(
            randomPoints(samples, PARTICLES_PER_DIGIT)
        );

        cursor += widths[i] + gap;
    }

    return groups;
}


// ==========================================
// CONSTRUIR MENSAJE COMPLETO
// ==========================================

function getMessageTargets() {

    const titleSize = Math.max(
        30,
        Math.min(44, W * 0.038)
    );

    const bodySize = Math.max(
        14,
        Math.min(21, W * 0.018)
    );

    const lines = [
        {
            text: "Mi niña hermosa",
            size: titleSize,
            color: "#ffe6a0",
            weight: 900
        },
        {
            text: "Que este 2027 te regale",
            size: bodySize,
            color: "#fff1d1",
            weight: 700
        },
        {
            text: "razones infinitas para sonreír,",
            size: bodySize,
            color: "#fff1d1",
            weight: 700
        },
        {
            text: "sueños que se hagan realidad",
            size: bodySize,
            color: "#fff1d1",
            weight: 700
        },
        {
            text: "y momentos preciosos para recordar.",
            size: bodySize,
            color: "#fff1d1",
            weight: 700
        },
        {
            text: "Gracias por iluminar mis días.",
            size: bodySize,
            color: "#fff1d1",
            weight: 700
        },
        {
            text: "Deseo que la vida te sorprenda bonito.",
            size: bodySize,
            color: "#fff1d1",
            weight: 700
        },
        {
            text: "Con todo mi cariño ❤️",
            size: bodySize + 1,
            color: "#ffb1c4",
            weight: 800
        }
    ];

    // Calcular la altura de todo el mensaje.
    const totalHeight = lines.reduce(
        (sum, line) => sum + line.size * 1.35 + 5,
        0
    );

    // Centrar verticalmente la dedicatoria.
    let baseline = (H - totalHeight) / 2 + titleSize;

    const masks = [];

    // Crear una máscara individual para cada línea.
    for (const line of lines) {

        const font =
            `${line.weight} ${line.size}px Georgia`;

        const samples = getMaskPoints(
            line.text,
            font,
            W / 2,
            baseline
        );

        masks.push({
            samples,
            color: line.color
        });

        baseline += line.size * 1.35 + 5;
    }

    // Distribuir las 12.000 partículas según la
    // cantidad de píxeles que ocupa cada línea.
    // Así las letras no quedan vacías ni a rayas.

    const totalSamples = masks.reduce(
        (sum, item) => sum + item.samples.length,
        0
    );

    const quotas = masks.map(item =>
        TOTAL_PARTICLES *
        item.samples.length /
        Math.max(1, totalSamples)
    );

    const counts = quotas.map(Math.floor);

    let remaining = TOTAL_PARTICLES -
        counts.reduce((a, b) => a + b, 0);

    const remainders = quotas
        .map((value, index) => ({
            index,
            fraction: value - Math.floor(value)
        }))
        .sort((a, b) => b.fraction - a.fraction);

    for (let i = 0; i < remaining; i++) {
        counts[remainders[i].index]++;
    }

    const targets = [];

    masks.forEach((item, index) => {

        const points = randomPoints(
            item.samples,
            counts[index]
        );

        points.forEach(point => {
            targets.push({
                x: point.x,
                y: point.y,
                color: item.color
            });
        });

    });

    return targets;
}


// ==========================================
// MOTOR DE ANIMACION
// ==========================================

function startAnimation() {

    if (animationActive) return;

    animationActive = true;

    function animate() {

        if (!animationActive) {
            frameId = null;
            return;
        }

        ctx.clearRect(0, 0, W, H);

        // DESTELLO DE LA EXPLOSION

        if (explosionTime > 0) {

            const elapsed = performance.now() - explosionTime;

            if (elapsed < 650) {

                const progress = elapsed / 650;

                ctx.beginPath();

                ctx.arc(
                    explosionX,
                    explosionY,
                    20 + progress * 150,
                    0,
                    Math.PI * 2
                );

                ctx.strokeStyle =
                    `rgba(255,235,170,${1-progress})`;

                ctx.lineWidth = 7 * (1-progress);

                ctx.stroke();
            }
        }

        // DIBUJAR PARTICULAS

        ctx.shadowBlur = 4;

        for (const p of particles) {

            if (mode === "burst") {

                // MOVIMIENTO DE EXPLOSION

                p.x += p.vx;
                p.y += p.vy;

                p.vx *= 0.986;
                p.vy *= 0.986;

            } else {

                // REUNIR LAS PARTICULAS

                const dx = p.tx - p.x;
                const dy = p.ty - p.y;

                p.vx = (p.vx + dx * 0.035) * 0.80;
                p.vy = (p.vy + dy * 0.035) * 0.80;

                p.x += p.vx;
                p.y += p.vy;

                p.alpha += (
                    p.alphaTarget - p.alpha
                ) * 0.075;

            }

            ctx.globalAlpha = Math.max(
                0,
                Math.min(1, p.alpha)
            );

            ctx.fillStyle = p.color;
            ctx.shadowColor = p.color;

            ctx.beginPath();

            ctx.arc(
                p.x,
                p.y,
                p.radius,
                0,
                Math.PI * 2
            );

            ctx.fill();
        }

        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;

        frameId = requestAnimationFrame(animate);
    }

    frameId = requestAnimationFrame(animate);
}


// ==========================================
// UNA SOLA GRAN EXPLOSION
// ==========================================

function createExplosion() {

    explosionX = W / 2;
    explosionY = H * 0.43;

    explosionTime = performance.now();

    const colors = [
        "#ffffff",
        "#fff5cf",
        "#ffe09a",
        "#f5c768",
        "#efb84f",
        "#ffeca8"
    ];

    particles = [];
    mode = "burst";

    // Crear las 12.000 partículas desde un único centro.

    for (
        let digit = 0;
        digit < 4;
        digit++
    ) {

        for (
            let i = 0;
            i < PARTICLES_PER_DIGIT;
            i++
        ) {

            const angle =
                Math.random() * Math.PI * 2;

            const speed =
                4 + Math.random() * 9;

            particles.push({

                x: explosionX,
                y: explosionY,

                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,

                tx: explosionX,
                ty: explosionY,

                alpha: 1,
                alphaTarget: 1,

                radius: 1.3 + Math.random() * 0.65,

                digitIndex: digit,
                slot: i,

                color: colors[
                    Math.floor(Math.random() * colors.length)
                ]

            });

        }
    }

    startAnimation();

    statusText.textContent =
        "✨ ¡UNA GRAN EXPLOSIÓN DE LUZ! ✨";

    setTimeout(formYear2026, 1350);
}


// ==========================================
// FORMAR 2026
// ==========================================

function formYear2026() {

    const groups = getDigitGroups("2026");

    mode = "gather2026";

    particles.forEach(p => {

        const target =
            groups[p.digitIndex][p.slot];

        p.tx = target.x;
        p.ty = target.y;

        p.vx = 0;
        p.vy = 0;

        p.alpha = 1;
        p.alphaTarget = 1;

        p.color = GOLD();

    });

    statusText.textContent =
        "✨ LAS PARTICULAS FORMAN 2026 ✨";

    setTimeout(transformSixToSeven, 2800);
}


// ==========================================
// DORADO
// ==========================================

function GOLD() {

    return Math.random() > 0.5
        ? "#f5cf7b"
        : "#fff0bd";
}


// ==========================================
// EL 6 SE DESINTEGRA
// ==========================================

function transformSixToSeven() {

    mode = "sixFade";

    statusText.textContent =
        "✨ UN NUEVO AÑO ESTA POR COMENZAR...";

    particles.forEach(p => {

        if (p.digitIndex === 3) {

            const angle =
                Math.random() * Math.PI * 2;

            const distance =
                50 + Math.random() * 130;

            p.tx = p.x + Math.cos(angle) * distance;
            p.ty = p.y + Math.sin(angle) * distance;

            p.alphaTarget = 0;

            p.vx = 0;
            p.vy = 0;
        }

    });

    setTimeout(formYear2027, 1000);
}


// ==========================================
// FORMAR 2027
// ==========================================

function formYear2027() {

    const groups = getDigitGroups("2027");

    mode = "gather2027";

    particles.forEach(p => {

        if (p.digitIndex === 3) {

            const target = groups[3][p.slot];

            p.tx = target.x;
            p.ty = target.y;

            p.vx = 0;
            p.vy = 0;

            p.alpha = 0.02;
            p.alphaTarget = 1;

            p.color = "#ffe7a2";
        }

    });

    statusText.textContent =
        "❤️ ¡BIENVENIDO 2027! ❤️";

    setTimeout(formRomanticMessage, 2500);
}


// ==========================================
// FORMAR MENSAJE CON LAS MISMAS PARTICULAS
// ==========================================

function formRomanticMessage() {

    const targets = getMessageTargets();

    mode = "messageGather";

    particles.forEach((p, index) => {

        const target = targets[index];

        p.tx = target.x;
        p.ty = target.y;

        p.vx = 0;
        p.vy = 0;

        p.alphaTarget = 1;

        p.color = target.color;

        p.digitIndex = -1;

    });

    statusText.textContent =
        "❤️ CON TODO MI CARIÑO, PARA TI ❤️";

    // Dejar las partículas quietas cuando
    // la dedicatoria esté completamente formada.

    setTimeout(() => {

        animationActive = false;

        if (frameId !== null) {
            cancelAnimationFrame(frameId);
            frameId = null;
        }

    }, 7500);
}


// ==========================================
// SECUENCIA DEL COHETE
// ==========================================

function startRocketSequence() {

    if (started) return;

    started = true;

    rocket.disabled = true;

    // Activar música aprovechando el toque
    // del usuario sobre el propio cohete.

    startMusic();

    scene.classList.add("launching");

    statusText.textContent =
        "🚀 ¡EL COHETE ESTA DESPEGANDO!";

    // UNA UNICA EXPLOSION

    setTimeout(() => {

        createExplosion();

    }, 1500);
}


// ==========================================
// TOCAR COHETE
// ==========================================

rocket.addEventListener(
    "click",
    startRocketSequence
);


console.log(
    "Mi Regalo 2027: secuencia de partículas lista."
);
