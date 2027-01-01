// ===========================================
// MI REGALO 2027 ❤️
// VERSION FINAL: PARTICULAS MAS LEGIBLES
// ===========================================

const scene = document.getElementById("launchScene");
const rocket = document.getElementById("rocketButton");
const canvas = document.getElementById("particleCanvas");
const ctx = canvas.getContext("2d");
const statusText = document.getElementById("sceneStatus");
const music = document.getElementById("backgroundMusic");

const PER_DIGIT = 3000;
const TOTAL = 12000;

let particles = [];
let W = 0, H = 0;
let started = false;
let mode = "none";
let running = false;
let animationId = null;
let messageLayout = [];


// ===========================================
// MUSICA AUTOMATICA
// ===========================================

music.volume = 0.85;
music.loop = true;
music.preload = "auto";

function startMusic() {

    if (!music.paused) return;

    music.play().catch(error => {
        console.log(
            "Reproducción automática bloqueada por el navegador.",
            error
        );
    });
}

// Intentar al abrir.
window.addEventListener("load", startMusic, { once: true });

// Iniciar con el primer toque o clic en cualquier zona.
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

music.addEventListener("error", () => {
    console.error(
        "No se encontró musica.mp3. Comprueba que esté en la raíz."
    );
});


// ===========================================
// CANVAS
// ===========================================

function resize() {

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

window.addEventListener("resize", resize);
resize();


// ===========================================
// MASCARA DE TEXTO
// ===========================================

function createMask(text, font, centerX, centerY) {

    const offscreen = document.createElement("canvas");

    offscreen.width = Math.ceil(W);
    offscreen.height = Math.ceil(H);

    const off = offscreen.getContext("2d");

    off.font = font;
    off.textAlign = "center";
    off.textBaseline = "middle";
    off.fillStyle = "white";

    off.fillText(text, centerX, centerY);

    const image = off.getImageData(
        0, 0, offscreen.width, offscreen.height
    );

    const points = [];

    // Escaneo de píxeles para rellenar todo
    // el interior de los trazos de las letras.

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


// ===========================================
// SELECCION ALEATORIA DE PUNTOS
// ===========================================

function distribute(source, count) {

    const result = [];

    if (!source.length) {
        return Array.from({ length: count }, () => ({
            x: W / 2,
            y: H / 2
        }));
    }

    for (let i = 0; i < count; i++) {

        const point = source[
            Math.floor(Math.random() * source.length)
        ];

        result.push({
            x: point.x + (Math.random() - 0.5) * 0.5,
            y: point.y + (Math.random() - 0.5) * 0.5
        });

    }

    return result;
}


// ===========================================
// FORMAR LOS NUMEROS 2026 Y 2027
// ===========================================

function getDigits(text) {

    const size = Math.min(220, W * 0.19);

    const font = `900 ${size}px Georgia`;

    const measure = document.createElement("canvas")
        .getContext("2d");

    measure.font = font;

    const gap = size * 0.08;

    const widths = [...text].map(char =>
        measure.measureText(char).width
    );

    const totalWidth = widths.reduce(
        (a, b) => a + b, 0
    ) + gap * (text.length - 1);

    let x = (W - totalWidth) / 2;

    const result = [];

    for (let i = 0; i < text.length; i++) {

        const centerX = x + widths[i] / 2;

        const points = createMask(
            text[i],
            font,
            centerX,
            H * 0.44
        );

        result.push(
            distribute(points, PER_DIGIT)
        );

        x += widths[i] + gap;

    }

    return result;
}


// ===========================================
// MENSAJE ROMANTICO
// ===========================================

function getMessageTargets() {

    const titleSize = Math.max(
        32,
        Math.min(49, W * 0.045)
    );

    const bodySize = Math.max(
        17,
        Math.min(29, W * 0.027)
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
            color: "#fff4d8",
            weight: 800
        },
        {
            text: "razones infinitas para sonreír,",
            size: bodySize,
            color: "#fff4d8",
            weight: 800
        },
        {
            text: "sueños cumplidos y momentos preciosos,",
            size: bodySize,
            color: "#fff4d8",
            weight: 800
        },
        {
            text: "que llenen tu corazón de alegría.",
            size: bodySize,
            color: "#fff4d8",
            weight: 800
        },
        {
            text: "Con todo mi cariño ❤️",
            size: bodySize + 2,
            color: "#ffabc4",
            weight: 900
        }
    ];

    const measure = document.createElement("canvas")
        .getContext("2d");

    // Adaptar las líneas al ancho del escenario.

    lines.forEach(line => {

        let size = line.size;

        while (size > 12) {

            measure.font =
                `${line.weight} ${size}px Arial`;

            if (
                measure.measureText(line.text).width
                < W - 40
            ) break;

            size--;

        }

        line.finalSize = size;

    });

    const totalHeight = lines.reduce(
        (sum, line) => sum + line.finalSize * 1.42,
        0
    );

    let y = (H - totalHeight) / 2 +
        lines[0].finalSize / 2;

    const masks = [];

    messageLayout = [];

    lines.forEach(line => {

        const font =
            `${line.weight} ${line.finalSize}px Arial`;

        const points = createMask(
            line.text,
            font,
            W / 2,
            y
        );

        masks.push({
            points,
            color: line.color
        });

        // Guardar la posición para dibujar una
        // silueta muy tenue debajo de las partículas.

        messageLayout.push({
            text: line.text,
            font,
            y,
            color: line.color
        });

        y += line.finalSize * 1.42;

    });


    // Distribución proporcional de las 12.000 partículas.

    const totalPoints = masks.reduce(
        (sum, item) => sum + item.points.length,
        0
    );

    const quotas = masks.map(item =>
        TOTAL * item.points.length /
        Math.max(1, totalPoints)
    );

    const counts = quotas.map(Math.floor);

    let remaining = TOTAL -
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

        const points = distribute(
            item.points,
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


// ===========================================
// SILUETA DE TEXTO PARA MEJOR LECTURA
// ===========================================

function drawMessageUnderlay() {

    if (mode !== "message") return;

    ctx.save();

    // Capa tenue para que las palabras sean
    // legibles mientras las estrellas se acomodan.

    ctx.globalAlpha = 0.22;

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    for (const line of messageLayout) {

        ctx.font = line.font;
        ctx.fillStyle = line.color;

        ctx.shadowColor = line.color;
        ctx.shadowBlur = 4;

        ctx.fillText(
            line.text,
            W / 2,
            line.y
        );

    }

    ctx.restore();

}


// ===========================================
// ANIMACION OPTIMIZADA
// ===========================================

function animate() {

    if (!running) return;

    ctx.clearRect(0, 0, W, H);

    // Dibujar la silueta debajo de los puntos.

    drawMessageUnderlay();

    // DESTELLO DE LA EXPLOSION

    if (explosionTime > 0) {

        const elapsed = performance.now() - explosionTime;

        if (elapsed < 550) {

            const progress = elapsed / 550;

            ctx.beginPath();

            ctx.arc(
                explosionX,
                explosionY,
                20 + progress * 150,
                0,
                Math.PI * 2
            );

            ctx.strokeStyle =
                `rgba(255,230,170,${1-progress})`;

            ctx.lineWidth = 7 * (1-progress);

            ctx.stroke();

        }

    }

    // AGRUPAR PARTICULAS POR COLOR.

    const batches = new Map();

    for (const p of particles) {

        if (mode === "burst") {

            p.x += p.vx;
            p.y += p.vy;

            p.vx *= 0.985;
            p.vy *= 0.985;

        } else {

            const dx = p.tx - p.x;
            const dy = p.ty - p.y;

            p.vx = (
                p.vx + dx * 0.065
            ) * 0.74;

            p.vy = (
                p.vy + dy * 0.065
            ) * 0.74;

            p.x += p.vx;
            p.y += p.vy;

            p.alpha += (
                p.alphaTarget - p.alpha
            ) * 0.14;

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

    // DIBUJAR LOS GRUPOS DE PARTICULAS.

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


// ===========================================
// EXPLOSION GIGANTE
// ===========================================

let explosionTime = 0;
let explosionX = 0;
let explosionY = 0;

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

                radius: 1.4 + Math.random() * 0.6,

                digitIndex: digit,
                slot: i,

                color: colors[
                    Math.floor(Math.random() * colors.length)
                ]

            });

        }

    }

    running = true;
    animate();

    statusText.textContent =
        "✨ ¡UNA EXPLOSION DE LUZ! ✨";

    setTimeout(form2026, 850);

}


// ===========================================
// FORMAR 2026
// ===========================================

function form2026() {

    const groups = getDigits("2026");

    mode = "year";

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

    setTimeout(changeSix, 1400);

}


// ===========================================
// TRANSFORMAR 6 EN 7
// ===========================================

function changeSix() {

    mode = "fade";

    particles.forEach(p => {

        if (p.digitIndex === 3) {

            const angle = Math.random() * Math.PI * 2;

            const distance = 40 + Math.random() * 100;

            p.tx = p.x + Math.cos(angle) * distance;
            p.ty = p.y + Math.sin(angle) * distance;

            p.alphaTarget = 0;

        }

    });

    statusText.textContent =
        "✨ UN NUEVO AÑO COMIENZA ✨";

    setTimeout(form2027, 500);

}


// ===========================================
// FORMAR 2027
// ===========================================

function form2027() {

    const groups = getDigits("2027");

    mode = "year";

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

    statusText.textContent =
        "❤️ ¡BIENVENIDO 2027! ❤️";

    setTimeout(formMessage, 1300);

}


// ===========================================
// FORMAR MENSAJE FINAL
// ===========================================

function formMessage() {

    const targets = getMessageTargets();

    mode = "message";

    particles.forEach((p, index) => {

        const target = targets[index];

        p.tx = target.x;
        p.ty = target.y;

        p.vx = 0;
        p.vy = 0;

        p.alpha = 1;
        p.alphaTarget = 1;

        p.radius = 1.45 + Math.random() * 0.45;

        p.color = target.color;

        p.digitIndex = -1;

    });

    statusText.textContent =
        "❤️ CON TODO MI CARIÑO, PARA TI ❤️";

    // Dejar el mensaje visible y detener
    // la animación cuando termine de formarse.

    setTimeout(() => {

        running = false;

        if (animationId !== null) {
            cancelAnimationFrame(animationId);
            animationId = null;
        }

    }, 3200);

}


// ===========================================
// INICIAR COHETE
// ===========================================

function startSequence() {

    if (started) return;

    started = true;
    rocket.disabled = true;

    // El mismo toque que lanza el cohete
    // inicia el audio si el navegador lo permite.

    startMusic();

    scene.classList.add("launching");

    statusText.textContent =
        "🚀 ¡EL COHETE ESTA DESPEGANDO!";

    setTimeout(createExplosion, 1000);

}

rocket.addEventListener("click", startSequence);

console.log("Mi regalo 2027 preparado correctamente ❤️");
