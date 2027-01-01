// ==========================================
// MI REGALO 2027 ❤️
// COHETE -> EXPLOSION -> 2026 -> 2027 -> AMOR
// ==========================================

const scene = document.getElementById("launchScene");
const rocket = document.getElementById("rocketButton");
const canvas = document.getElementById("particleCanvas");
const ctx = canvas.getContext("2d");
const statusText = document.getElementById("sceneStatus");
const music = document.getElementById("backgroundMusic");

const PARTICLES_PER_DIGIT = 3000;
const TOTAL_PARTICLES = 12000;

let particles = [];
let W = 0;
let H = 0;
let started = false;
let mode = "none";
let animationId = null;
let animationActive = false;

let explosionTime = 0;
let explosionX = 0;
let explosionY = 0;


// ==========================================
// MUSICA PERSONAL
// ==========================================

music.volume = 0.85;
music.loop = true;

function startMusic() {

    if (!music.paused) return;

    music.play().catch(error => {
        console.log(
            "El navegador necesita que el usuario interactúe para reproducir la música.",
            error
        );
    });

}

// Intentar reproducir al abrir.
window.addEventListener("load", startMusic, { once: true });

// Si el navegador bloquea la reproducción automática,
// el primer toque en la pantalla inicia la canción.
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
// AJUSTAR CANVAS
// ==========================================

function resizeCanvas() {

    const rect = scene.getBoundingClientRect();

    const dpr = Math.min(
        window.devicePixelRatio || 1,
        2
    );

    W = rect.width;
    H = rect.height;

    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

}

window.addEventListener("resize", resizeCanvas);

resizeCanvas();


// ==========================================
// MASCARA DE LETRAS Y NUMEROS
// ==========================================

function getMaskPoints(text, font, centerX, centerY) {

    const offscreen = document.createElement("canvas");

    offscreen.width = Math.ceil(W);
    offscreen.height = Math.ceil(H);

    const off = offscreen.getContext("2d");

    off.font = font;
    off.textAlign = "center";
    off.textBaseline = "middle";
    off.fillStyle = "#ffffff";

    off.fillText(text, centerX, centerY);

    const image = off.getImageData(
        0, 0,
        offscreen.width,
        offscreen.height
    );

    const samples = [];

    // Recorrer el interior de las letras.
    // Cada punto representa una zona iluminada del texto.

    for (let y = 0; y < offscreen.height; y += 2) {

        for (let x = 0; x < offscreen.width; x += 2) {

            const index = (
                y * offscreen.width + x
            ) * 4;

            if (image.data[index + 3] > 100) {

                samples.push({ x, y });

            }

        }

    }

    return samples;

}


// ==========================================
// DISTRIBUIR PUNTOS ALEATORIAMENTE
// ==========================================

function choosePoints(source, count) {

    if (!source.length) {

        return Array.from({ length: count }, () => ({
            x: W / 2,
            y: H / 2
        }));

    }

    const pool = source.slice();

    const result = [];

    const limit = Math.min(count, pool.length);

    // Mezclar los píxeles antes de seleccionarlos.
    // Esto evita las líneas horizontales.

    for (let i = 0; i < limit; i++) {

        const j = i + Math.floor(
            Math.random() * (pool.length - i)
        );

        [pool[i], pool[j]] = [pool[j], pool[i]];

        result.push(pool[i]);

    }

    // Completar con puntos distribuidos si hacen falta.

    while (result.length < count) {

        const p = source[
            Math.floor(Math.random() * source.length)
        ];

        result.push({

            x: p.x + (Math.random() - 0.5),

            y: p.y + (Math.random() - 0.5)

        });

    }

    return result;

}


// ==========================================
// FORMAR 2026 Y 2027
// ==========================================

function getDigitGroups(text) {

    const size = Math.min(230, W * 0.20);

    const font = `900 ${size}px Georgia`;

    const measureCanvas = document.createElement("canvas");

    const measure = measureCanvas.getContext("2d");

    measure.font = font;

    const gap = size * 0.08;

    const widths = [...text].map(char =>
        measure.measureText(char).width
    );

    const totalWidth = widths.reduce(
        (a, b) => a + b,
        0
    ) + gap * (text.length - 1);

    let cursor = (W - totalWidth) / 2;

    const groups = [];

    const centerY = H * 0.45;

    for (let i = 0; i < text.length; i++) {

        const centerX = cursor + widths[i] / 2;

        const mask = getMaskPoints(
            text[i],
            font,
            centerX,
            centerY
        );

        groups.push(
            choosePoints(mask, PARTICLES_PER_DIGIT)
        );

        cursor += widths[i] + gap;

    }

    return groups;

}


// ==========================================
// MENSAJE ROMANTICO GRANDE
// ==========================================

function getMessageTargets() {

    const lines = [
        {
            text: "Mi niña hermosa",
            size: Math.min(48, Math.max(30, W * 0.043)),
            color: "#ffe7a2",
            weight: 900
        },
        {
            text: "Que este 2027 te regale",
            size: Math.min(25, Math.max(15, W * 0.021)),
            color: "#fff3d0"
        },
        {
            text: "razones infinitas para sonreír,",
            size: Math.min(25, Math.max(15, W * 0.021)),
            color: "#fff3d0"
        },
        {
            text: "sueños que se hagan realidad.",
            size: Math.min(25, Math.max(15, W * 0.021)),
            color: "#fff3d0"
        },
        {
            text: "Gracias por iluminar mis días.",
            size: Math.min(25, Math.max(15, W * 0.021)),
            color: "#fff3d0"
        },
        {
            text: "Mereces todo lo bonito de la vida.",
            size: Math.min(25, Math.max(15, W * 0.021)),
            color: "#fff3d0"
        },
        {
            text: "Espero vivir momentos preciosos",
            size: Math.min(25, Math.max(15, W * 0.021)),
            color: "#fff3d0"
        },
        {
            text: "y crear recuerdos junto a ti.",
            size: Math.min(25, Math.max(15, W * 0.021)),
            color: "#fff3d0"
        },
        {
            text: "Con todo mi cariño ❤️",
            size: Math.min(28, Math.max(16, W * 0.023)),
            color: "#ffabc4",
            weight: 800
        }
    ];

    const availableWidth = W - 55;

    // Ajustar automáticamente cada línea al ancho.
    const measure = document.createElement("canvas").getContext("2d");

    lines.forEach(line => {

        let size = line.size;

        while (size > 11) {

            measure.font =
                `${line.weight || 700} ${size}px Georgia`;

            if (
                measure.measureText(line.text).width
                <= availableWidth
            ) {
                break;
            }

            size--;

        }

        line.finalSize = size;

    });

    const totalHeight = lines.reduce(
        (sum, line) => sum + line.finalSize * 1.36,
        0
    );

    let cursorY = (H - totalHeight) / 2;

    const masks = [];

    // Crear la máscara individual de cada línea.
    lines.forEach(line => {

        const font =
            `${line.weight || 700} ${line.finalSize}px Georgia`;

        const centerY =
            cursorY + line.finalSize * 0.55;

        const samples = getMaskPoints(
            line.text,
            font,
            W / 2,
            centerY
        );

        masks.push({
            samples,
            color: line.color
        });

        cursorY += line.finalSize * 1.36;

    });

    // Repartir las partículas según la superficie
    // real que ocupa cada línea.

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

        const points = choosePoints(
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

    return targets.slice(0, TOTAL_PARTICLES);

}


// ==========================================
// MOTOR DE PARTICULAS OPTIMIZADO
// ==========================================

function startAnimation() {

    if (animationActive) return;

    animationActive = true;

    function animate() {

        if (!animationActive) {

            animationId = null;
            return;

        }

        ctx.clearRect(0, 0, W, H);

        // DESTELLO INICIAL

        if (explosionTime > 0) {

            const elapsed =
                performance.now() - explosionTime;

            if (elapsed < 550) {

                const progress = elapsed / 550;

                ctx.beginPath();

                ctx.arc(
                    explosionX,
                    explosionY,
                    20 + progress * 170,
                    0,
                    Math.PI * 2
                );

                ctx.strokeStyle =
                    `rgba(255,235,170,${1-progress})`;

                ctx.lineWidth = 8 * (1-progress);

                ctx.stroke();

            }

        }

        // AGRUPAR POR COLOR Y OPACIDAD.
        // Evita dibujar cada partícula con un fill separado.

        const batches = new Map();

        for (const p of particles) {

            if (mode === "burst") {

                p.x += p.vx;
                p.y += p.vy;

                p.vx *= 0.985;
                p.vy *= 0.985;
                p.vy += 0.018;

            } else {

                const dx = p.tx - p.x;
                const dy = p.ty - p.y;

                p.vx = (p.vx + dx * 0.06) * 0.72;
                p.vy = (p.vy + dy * 0.06) * 0.72;

                p.x += p.vx;
                p.y += p.vy;

                p.alpha += (
                    p.alphaTarget - p.alpha
                ) * 0.12;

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

        // UN SOLO TRAZADO POR GRUPO.
        // Sin shadowBlur: letras mucho más nítidas.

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

    animationId = requestAnimationFrame(animate);

}


// ==========================================
// UNA GRAN EXPLOSION
// ==========================================

function createExplosion() {

    explosionX = W / 2;
    explosionY = H * 0.42;

    explosionTime = performance.now();

    const colors = [
        "#ffffff",
        "#fff5cf",
        "#ffe09a",
        "#f5c768",
        "#efb84f"
    ];

    particles = [];
    mode = "burst";

    for (let digit = 0; digit < 4; digit++) {

        for (
            let i = 0;
            i < PARTICLES_PER_DIGIT;
            i++
        ) {

            const angle =
                Math.random() * Math.PI * 2;

            const speed =
                4 + Math.random() * 10;

            particles.push({

                x: explosionX,
                y: explosionY,

                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,

                tx: explosionX,
                ty: explosionY,

                alpha: 1,
                alphaTarget: 1,

                radius: 0.9 + Math.random() * 0.7,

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
        "✨ ¡UNA GRAN EXPLOSION DE LUZ! ✨";

    setTimeout(formYear2026, 950);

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

        p.color = "#f5cf7b";

    });

    statusText.textContent =
        "✨ LAS PARTICULAS FORMAN 2026 ✨";

    setTimeout(transformSixToSeven, 1700);

}


// ==========================================
// TRANSFORMAR EL 6 EN 7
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
                45 + Math.random() * 110;

            p.tx = p.x + Math.cos(angle) * distance;
            p.ty = p.y + Math.sin(angle) * distance;

            p.alphaTarget = 0;

            p.vx = 0;
            p.vy = 0;

        }

    });

    setTimeout(formYear2027, 550);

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

    setTimeout(formRomanticMessage, 1300);

}


// ==========================================
// FORMAR DEDICATORIA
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

    // Mantener el mensaje unos segundos
    // y detener el trabajo cuando esté formado.

    setTimeout(() => {

        animationActive = false;

        if (animationId !== null) {

            cancelAnimationFrame(animationId);

            animationId = null;

        }

    }, 4500);

}


// ==========================================
// DESPEGUE INMEDIATO
// ==========================================

function startRocketSequence() {

    if (started) return;

    started = true;

    rocket.disabled = true;

    // La canción intenta iniciar con este mismo toque.
    startMusic();

    // El cohete sale inmediatamente.
    scene.classList.add("launching");

    statusText.textContent =
        "🚀 ¡EL COHETE ESTA DESPEGANDO!";

    // La explosión ocurre al terminar el despegue.
    setTimeout(createExplosion, 1000);

}


// ==========================================
// UNICO COHETE FUNCIONAL
// ==========================================

rocket.addEventListener(
    "click",
    startRocketSequence
);

console.log(
    "❤️ Mi Regalo: escena cargada correctamente."
);
