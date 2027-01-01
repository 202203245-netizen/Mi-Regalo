// ============================================
// MI REGALO 2027 ❤️
// EXPLOSIÓN -> 2026 -> 2027 -> DEDICATORIA
// ============================================


// ELEMENTOS

const scene = document.getElementById("launchScene");

const rocketButton = document.getElementById("rocketButton");

const canvas = document.getElementById("particleCanvas");

const ctx = canvas.getContext("2d");

const sceneStatus = document.getElementById("sceneStatus");

const audio = document.getElementById("backgroundMusic");


// ============================================
// CONFIGURACIÓN DE PARTÍCULAS
// ============================================

// 1200 partículas para cada número.
// 4800 partículas en total.

const PARTICLES_PER_DIGIT = 1200;

const TOTAL_PARTICLES = PARTICLES_PER_DIGIT * 4;


// VARIABLES

let particles = [];

let particleMode = "none";

let started = false;

let animationFrame = null;

let animationActive = false;

let flashStart = 0;

let explosionX = 0;

let explosionY = 0;

let W = 0;

let H = 0;


// ============================================
// CONFIGURACIÓN DE MÚSICA
// ============================================

audio.volume = 0.85;

audio.loop = true;


// Intentar reproducir automáticamente al abrir.
// Algunos navegadores pueden bloquearlo.

audio.play().catch(() => {

    console.log(
        "La reproducción automática está bloqueada. Se iniciará al tocar el cohete."
    );

});


// Reproducir la música sin botón independiente.

async function playMusic() {

    try {

        await audio.play();

    } catch (error) {

        console.log(
            "El navegador no permitió reproducir el audio:",
            error
        );

    }

}


// ============================================
// AJUSTAR CANVAS
// ============================================

function resizeCanvas() {

    const rect = scene.getBoundingClientRect();

    const dpr = Math.min(
        window.devicePixelRatio || 1,
        2
    );

    W = rect.width;

    H = rect.height;

    canvas.width = Math.max(
        1,
        Math.round(W * dpr)
    );

    canvas.height = Math.max(
        1,
        Math.round(H * dpr)
    );

    ctx.setTransform(
        dpr,
        0,
        0,
        dpr,
        0,
        0
    );

}

window.addEventListener("resize", resizeCanvas);

resizeCanvas();


// ============================================
// DISTRIBUIR PUNTOS EN LAS LETRAS
// ============================================

function pickPoints(samples, count, fallbackX, fallbackY) {

    const result = [];

    if (samples.length === 0) {

        for (let i = 0; i < count; i++) {

            result.push({
                x: fallbackX,
                y: fallbackY
            });

        }

        return result;

    }

    for (let i = 0; i < count; i++) {

        const index = Math.floor(
            i * samples.length / count
        );

        result.push(samples[index]);

    }

    return result;

}


// ============================================
// OBTENER PUNTOS DE CADA NÚMERO
// ============================================

function sampleGlyph(char, x, baseline, fontSize) {

    const offscreen = document.createElement("canvas");

    offscreen.width = Math.ceil(W);

    offscreen.height = Math.ceil(H);

    const off = offscreen.getContext("2d");

    off.font = `900 ${fontSize}px Georgia`;

    off.textAlign = "left";

    off.textBaseline = "alphabetic";

    off.fillStyle = "#ffffff";

    const width = off.measureText(char).width;

    off.fillText(char, x, baseline);

    const left = Math.max(
        0,
        Math.floor(x - 2)
    );

    const top = Math.max(
        0,
        Math.floor(baseline - fontSize * 1.15)
    );

    const right = Math.min(
        W,
        Math.ceil(x + width + 3)
    );

    const bottom = Math.min(
        H,
        Math.ceil(baseline + fontSize * 0.25)
    );

    const image = off.getImageData(

        left,

        top,

        Math.max(1, right - left),

        Math.max(1, bottom - top)

    );

    const samples = [];

    const imageWidth = Math.max(
        1,
        right - left
    );

    const imageHeight = Math.max(
        1,
        bottom - top
    );

    for (let y = 0; y < imageHeight; y += 2) {

        for (let px = 0; px < imageWidth; px += 2) {

            const index = (
                y * imageWidth + px
            ) * 4;

            const alpha = image.data[index + 3];

            if (alpha > 65) {

                samples.push({

                    x: left + px,

                    y: top + y

                });

            }

        }

    }

    return pickPoints(
        samples,
        PARTICLES_PER_DIGIT,
        x + width / 2,
        baseline - fontSize / 2
    );

}


// ============================================
// FORMAR LOS NÚMEROS
// ============================================

function getDigitGroups(text) {

    const fontSize = Math.min(
        190,
        W * 0.19
    );

    const font = `900 ${fontSize}px Georgia`;

    const measureCanvas = document.createElement("canvas");

    const measure = measureCanvas.getContext("2d");

    measure.font = font;

    const gap = fontSize * 0.10;

    const widths = [...text].map(char => {

        return measure.measureText(char).width;

    });

    const totalWidth = widths.reduce(
        (sum, width) => sum + width,
        0
    ) + gap * (text.length - 1);

    let cursor = (W - totalWidth) / 2;

    const baseline = H * 0.46 + fontSize * 0.30;

    const groups = [];

    for (let i = 0; i < text.length; i++) {

        const points = sampleGlyph(
            text[i],
            cursor,
            baseline,
            fontSize
        );

        groups.push(points);

        cursor += widths[i] + gap;

    }

    return groups;

}


// ============================================
// OBTENER PUNTOS PARA EL MENSAJE
// ============================================

function sampleMessageLine(text, fontSize, baseline) {

    const offscreen = document.createElement("canvas");

    offscreen.width = Math.ceil(W);

    offscreen.height = Math.ceil(H);

    const off = offscreen.getContext("2d");

    let size = fontSize;

    off.textAlign = "center";

    off.textBaseline = "middle";

    off.fillStyle = "#ffffff";

    off.font = `700 ${size}px Georgia`;

    while (
        off.measureText(text).width > W - 30 &&
        size > 10
    ) {

        size--;

        off.font = `700 ${size}px Georgia`;

    }

    off.fillText(
        text,
        W / 2,
        baseline
    );

    const top = Math.max(
        0,
        Math.floor(baseline - size)
    );

    const bottom = Math.min(
        H,
        Math.ceil(baseline + size)
    );

    const image = off.getImageData(
        0,
        top,
        Math.ceil(W),
        Math.max(1, bottom - top)
    );

    const samples = [];

    const height = Math.max(
        1,
        bottom - top
    );

    // Muestreo de un píxel para rellenar mejor
    // el interior de las letras.

    for (let y = 0; y < height; y++) {

        for (let x = 0; x < W; x++) {

            const index = (
                y * Math.ceil(W) + x
            ) * 4;

            if (image.data[index + 3] > 65) {

                samples.push({

                    x: x,

                    y: top + y

                });

            }

        }

    }

    return samples;

}


// ============================================
// CONSTRUIR LA DEDICATORIA COMPLETA
// ============================================

function getMessageTargets() {

    const lines = [

        "Mi niña hermosa",

        "Que este 2027 te regale razones infinitas",

        "para sonreír, sueños que se hagan realidad",

        "y momentos que se queden para siempre",

        "en tu corazón. Gracias por ser esa",

        "personita tan especial que ilumina mis días.",

        "Deseo que cada paso que des te acerque",

        "a todo lo bonito que mereces.",

        "No sé qué sorpresas traerá el futuro,",

        "pero me hace mucha ilusión vivir momentos",

        "bonitos a tu lado. ❤️"

    ];

    // TAMAÑO MÁS GRANDE DEL MENSAJE

    const titleSize = Math.max(
        29,
        Math.min(45, W * 0.047)
    );

    const bodySize = Math.max(
        13,
        Math.min(20, W * 0.022)
    );

    const lineGap = bodySize * 1.55;

    const totalHeight =

        titleSize * 1.25 +

        8 +

        (lines.length - 1) * lineGap;

    let baseline =

        (H - totalHeight) / 2 +

        titleSize * 0.58;

    const targets = [];

    const perLine = Math.floor(
        TOTAL_PARTICLES / lines.length
    );

    lines.forEach((line, index) => {

        const isTitle = index === 0;

        const fontSize = isTitle
            ? titleSize
            : bodySize;

        const samples = sampleMessageLine(
            line,
            fontSize,
            baseline
        );

        const selected = pickPoints(
            samples,
            perLine,
            W / 2,
            baseline
        );

        selected.forEach((point, i) => {

            targets.push({

                x: point.x,

                y: point.y,

                color: isTitle
                    ? (i % 2 === 0 ? "#fff0bd" : "#f6cf79")
                    : (i % 2 === 0 ? "#fff1d1" : "#f5d99d")

            });

        });

        if (isTitle) {

            baseline += titleSize * 1.25 + 8;

        } else {

            baseline += lineGap;

        }

    });

    while (targets.length < TOTAL_PARTICLES) {

        targets.push({

            x: W / 2,

            y: H / 2,

            color: "#fff0bd"

        });

    }

    return targets.slice(0, TOTAL_PARTICLES);

}


// ============================================
// MOTOR DE ANIMACIÓN
// ============================================

function startAnimation() {

    if (animationActive) {

        return;

    }

    animationActive = true;

    function animate() {

        if (!animationActive) {

            animationFrame = null;

            return;

        }

        ctx.clearRect(
            0,
            0,
            W,
            H
        );


        // DESTELLO DE LA EXPLOSIÓN

        if (flashStart > 0) {

            const elapsed = performance.now() - flashStart;

            const duration = 650;

            if (elapsed < duration) {

                const progress = elapsed / duration;

                const radius = 20 + progress * 150;

                ctx.beginPath();

                ctx.arc(
                    explosionX,
                    explosionY,
                    radius,
                    0,
                    Math.PI * 2
                );

                ctx.strokeStyle =
                    `rgba(255,235,170,${1 - progress})`;

                ctx.lineWidth = 7 * (1 - progress);

                ctx.stroke();

            }

        }


        // DIBUJAR LAS PARTÍCULAS

        ctx.shadowBlur = 3;

        for (const p of particles) {

            if (particleMode === "burst") {

                // EXPLOSIÓN

                p.x += p.vx;

                p.y += p.vy;

                p.vx *= 0.985;

                p.vy *= 0.985;

                p.vy += 0.012;

            } else {

                // REUNIR PARTÍCULAS

                const dx = p.tx - p.x;

                const dy = p.ty - p.y;

                p.vx = (
                    p.vx + dx * 0.035
                ) * 0.82;

                p.vy = (
                    p.vy + dy * 0.035
                ) * 0.82;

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

        animationFrame = requestAnimationFrame(animate);

    }

    animationFrame = requestAnimationFrame(animate);

}


// ============================================
// UNA SOLA EXPLOSIÓN GIGANTE
// ============================================

function createExplosion() {

    explosionX = W / 2;

    explosionY = H * 0.43;

    flashStart = performance.now();

    const colors = [

        "#fff6d0",

        "#ffe09a",

        "#f5c768",

        "#ffffff",

        "#efb84f",

        "#ffeca8"

    ];

    particles = [];

    particleMode = "burst";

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

            const angle = Math.random() * Math.PI * 2;

            const speed = 3 + Math.random() * 9;

            particles.push({

                x: explosionX,

                y: explosionY,

                vx: Math.cos(angle) * speed,

                vy: Math.sin(angle) * speed,

                tx: explosionX,

                ty: explosionY,

                alpha: 1,

                alphaTarget: 1,

                radius: 0.9 + Math.random() * 1.5,

                digitIndex: digit,

                slot: i,

                color: colors[
                    Math.floor(Math.random() * colors.length)
                ]

            });

        }

    }

    startAnimation();

    sceneStatus.textContent =
        "✨ ¡UNA EXPLOSIÓN DE LUZ Y SUEÑOS! ✨";


    // DESPUÉS DE LA EXPLOSIÓN SE FORMA 2026

    setTimeout(() => {

        formYear2026();

    }, 1150);

}


// ============================================
// FORMAR 2026
// ============================================

function formYear2026() {

    const groups = getDigitGroups("2026");

    particleMode = "gather2026";

    particles.forEach(p => {

        const target = groups[p.digitIndex][p.slot];

        p.tx = target.x;

        p.ty = target.y;

        p.alphaTarget = 1;

        p.vx = 0;

        p.vy = 0;

        p.color = GOLD();

    });

    sceneStatus.textContent =
        "✨ LAS PARTÍCULAS FORMAN EL AÑO 2026 ✨";


    setTimeout(() => {

        transformSixToSeven();

    }, 2800);

}


// ============================================
// COLOR DORADO
// ============================================

function GOLD() {

    return Math.random() > 0.5
        ? "#f5cf7b"
        : "#fff0bd";

}


// ============================================
// DESINTEGRAR EL 6
// ============================================

function transformSixToSeven() {

    particleMode = "sixFade";

    sceneStatus.textContent =
        "✨ UN NUEVO AÑO ESTÁ POR COMENZAR...";

    particles.forEach(p => {

        if (p.digitIndex === 3) {

            const angle = Math.random() * Math.PI * 2;

            const distance = 45 + Math.random() * 130;

            p.tx = p.x + Math.cos(angle) * distance;

            p.ty = p.y + Math.sin(angle) * distance;

            p.alphaTarget = 0;

            p.vx = 0;

            p.vy = 0;

        }

    });


    // RECONSTRUIR EL ÚLTIMO NÚMERO COMO 7

    setTimeout(() => {

        formYear2027();

    }, 1000);

}


// ============================================
// FORMAR 2027
// ============================================

function formYear2027() {

    const groups = getDigitGroups("2027");

    particleMode = "gather2027";

    particles.forEach(p => {

        if (p.digitIndex === 3) {

            const target = groups[3][p.slot];

            p.tx = target.x;

            p.ty = target.y;

            p.alpha = 0.02;

            p.alphaTarget = 1;

            p.vx = 0;

            p.vy = 0;

            p.color = "#ffe7a2";

        }

    });

    sceneStatus.textContent =
        "❤️ ¡BIENVENIDO 2027! ❤️";


    setTimeout(() => {

        formRomanticMessage();

    }, 2500);

}


// ============================================
// FORMAR MENSAJE ROMÁNTICO
// ============================================

function formRomanticMessage() {

    particleMode = "messageGather";

    const targets = getMessageTargets();

    particles.forEach((p, index) => {

        const target = targets[index];

        p.tx = target.x;

        p.ty = target.y;

        p.color = target.color;

        p.alphaTarget = 1;

        p.vx = 0;

        p.vy = 0;

        p.digitIndex = -1;

    });

    sceneStatus.textContent =
        "❤️ CON TODO MI CARIÑO, PARA TI ❤️";


    // Detener la animación cuando el mensaje
    // ya esté formado y las partículas se hayan asentado.

    setTimeout(() => {

        animationActive = false;

    }, 4500);

}


// ============================================
// INICIAR TODA LA SECUENCIA
// ============================================

function startRocketSequence() {

    if (started) {

        return;

    }

    started = true;

    rocketButton.disabled = true;

    scene.classList.add("launching");

    sceneStatus.textContent =
        "🚀 ¡EL COHETE ESTÁ DESPEGANDO!";


    // LA MÚSICA SE ACTIVA CON EL TOQUE AL COHETE

    playMusic();


    // UNA SOLA EXPLOSIÓN

    setTimeout(() => {

        createExplosion();

    }, 1500);

}


// ============================================
// TOCAR EL COHETE
// ============================================

rocketButton.addEventListener(
    "click",
    startRocketSequence
);


console.log(
    "❤️ Mi niña hermosa: secuencia de partículas preparada."
);