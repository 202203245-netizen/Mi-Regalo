// ============================================
// MI REGALO - NEW YEAR ROCKET LAUNCH
// Secuencia de partículas 2026 -> 2027 -> AMOR
// ============================================


// ELEMENTOS HTML

const scene = document.getElementById("launchScene");

const rocketButton = document.getElementById("rocketButton");

const canvas = document.getElementById("particleCanvas");

const ctx = canvas.getContext("2d");

const sceneStatus = document.getElementById("sceneStatus");

const musicButton = document.getElementById("musicButton");

const musicText = document.getElementById("musicText");

const musicIcon = document.getElementById("musicIcon");

const audio = document.getElementById("backgroundMusic");


// VARIABLES PRINCIPALES

const PARTICLES_PER_DIGIT = 180;

const TOTAL_PARTICLES = PARTICLES_PER_DIGIT * 4;

const GOLD = "#f5cf7b";

let particles = [];

let particleMode = "none";

let started = false;

let animationFrame = null;

let flashStart = 0;

let explosionX = 0;

let explosionY = 0;

let musicPlaying = false;


// CONFIGURAR MÚSICA

audio.volume = 0.70;

audio.loop = true;


// ============================================
// AJUSTAR EL CANVAS
// ============================================

let W = 0;

let H = 0;

function resizeCanvas() {

    const rect = scene.getBoundingClientRect();

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    W = rect.width;

    H = rect.height;

    canvas.width = Math.max(1, Math.round(W * dpr));

    canvas.height = Math.max(1, Math.round(H * dpr));

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

}

window.addEventListener("resize", resizeCanvas);

resizeCanvas();


// ============================================
// GENERADOR DE PUNTOS PARA FORMAR LETRAS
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
// OBTENER LAS PARTÍCULAS DE UN NÚMERO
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

    const left = Math.max(0, Math.floor(x - 2));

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

    const imageWidth = Math.max(1, right - left);

    const imageHeight = Math.max(1, bottom - top);

    for (let y = 0; y < imageHeight; y += 2) {

        for (let px = 0; px < imageWidth; px += 2) {

            const index = (y * imageWidth + px) * 4;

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
// CONSTRUIR LOS OBJETIVOS 2026 O 2027
// ============================================

function getDigitGroups(text) {

    const fontSize = Math.min(170, W * 0.19);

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

        const char = text[i];

        const points = sampleGlyph(
            char,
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
// CREAR EL OBJETIVO DEL MENSAJE ROMÁNTICO
// ============================================

function sampleMessageLine(text, fontSize, baseline) {

    const offscreen = document.createElement("canvas");

    offscreen.width = Math.ceil(W);

    offscreen.height = Math.ceil(H);

    const off = offscreen.getContext("2d");

    let size = fontSize;

    off.font = `700 ${size}px Georgia`;

    // Ajustar texto para que quepa en el celular.

    while (
        off.measureText(text).width > W - 26 &&
        size > 8
    ) {

        size--;

        off.font = `700 ${size}px Georgia`;

    }

    off.textAlign = "center";

    off.textBaseline = "middle";

    off.fillStyle = "#ffffff";

    off.fillText(text, W / 2, baseline);

    const top = Math.max(0, Math.floor(baseline - size));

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

    const height = Math.max(1, bottom - top);

    for (let y = 0; y < height; y += 2) {

        for (let x = 0; x < W; x += 2) {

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
// CONSTRUIR EL MENSAJE FINAL
// ============================================

function getMessageTargets() {

    const lines = [

        "Mi niña hermosa",

        "Que este 2027 te regale razones infinitas",

        "para sonreír, sueños que se hagan realidad",

        "y momentos que se queden para siempre",

        "en tu corazón. Gracias por ser esa",

        "personita tan especial que ilumina mis días.",

        "Deseo que cada paso te acerque a todo",

        "lo bonito que mereces.",

        "No sé qué sorpresas traerá el futuro,",

        "pero me hace mucha ilusión imaginar",

        "momentos bonitos a tu lado."

    ];

    const titleSize = Math.min(34, W * 0.09);

    const bodySize = Math.min(15, W * 0.033);

    const lineGap = bodySize * 1.48;

    const totalHeight =
        titleSize * 1.2 +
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

        const colors = isTitle
            ? ["#fff0bd", "#f6cf79"]
            : ["#fff1d1", "#f5d99d"];

        selected.forEach((point, i) => {

            targets.push({

                x: point.x,

                y: point.y,

                color: colors[i % colors.length]

            });

        });

        if (isTitle) {

            baseline += titleSize * 1.2 + 8;

        } else {

            baseline += lineGap;

        }

    });

    // Completar cualquier partícula sobrante.

    while (targets.length < TOTAL_PARTICLES) {

        targets.push({

            x: W / 2,

            y: H / 2,

            color: GOLD

        });

    }

    return targets.slice(0, TOTAL_PARTICLES);

}


// ============================================
// ENCENDER EL MOTOR DE ANIMACIÓN
// ============================================

function startAnimation() {

    if (animationFrame !== null) {

        return;

    }

    function animate() {

        const now = performance.now();

        ctx.clearRect(0, 0, W, H);


        // EFECTO DE LUZ DE LA EXPLOSIÓN

        if (flashStart > 0) {

            const elapsed = now - flashStart;

            const duration = 550;

            if (elapsed < duration) {

                const progress = elapsed / duration;

                const radius = 15 + progress * 115;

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

                ctx.lineWidth = 5 * (1 - progress);

                ctx.stroke();

            }

        }


        // DIBUJAR CADA PARTÍCULA

        for (const p of particles) {

            if (particleMode === "burst") {

                p.x += p.vx;

                p.y += p.vy;

                p.vx *= 0.985;

                p.vy *= 0.985;

                p.vy += 0.012;

            } else {

                const dx = p.tx - p.x;

                const dy = p.ty - p.y;

                p.vx = (p.vx + dx * 0.035) * 0.82;

                p.vy = (p.vy + dy * 0.035) * 0.82;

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

            ctx.shadowBlur = 4;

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

    animate();

}


// ============================================
// UNA SOLA GRAN EXPLOSIÓN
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

        "#efb84f"

    ];

    particles = [];

    particleMode = "burst";

    for (let digit = 0; digit < 4; digit++) {

        for (
            let i = 0;
            i < PARTICLES_PER_DIGIT;
            i++
        ) {

            const angle = Math.random() * Math.PI * 2;

            const speed = 3 + Math.random() * 8;

            particles.push({

                x: explosionX,

                y: explosionY,

                vx: Math.cos(angle) * speed,

                vy: Math.sin(angle) * speed,

                tx: explosionX,

                ty: explosionY,

                alpha: 1,

                alphaTarget: 1,

                radius: 1.2 + Math.random() * 1.4,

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
        "✨ ¡UNA EXPLOSIÓN DE SUEÑOS! ✨";


    // DESPUÉS DE LA EXPLOSIÓN SE FORMA 2026

    setTimeout(() => {

        formYear2026();

    }, 1050);

}


// ============================================
// LAS PARTÍCULAS FORMAN 2026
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

        p.color = GOLD;

    });

    sceneStatus.textContent =
        "✨ LOS DESEOS SE CONVIERTEN EN 2026 ✨";


    // DESPUÉS EL SEIS SE DESINTEGRA

    setTimeout(() => {

        transformSixToSeven();

    }, 2600);

}


// ============================================
// EL NÚMERO SEIS DESAPARECE
// ============================================

function transformSixToSeven() {

    particleMode = "sixFade";

    sceneStatus.textContent =
        "✨ UN NUEVO AÑO ESTÁ POR COMENZAR...";


    particles.forEach(p => {

        // SOLAMENTE ACTUAMOS SOBRE EL ÚLTIMO DÍGITO.

        if (p.digitIndex === 3) {

            const angle = Math.random() * Math.PI * 2;

            const distance = 35 + Math.random() * 100;

            p.tx = p.x + Math.cos(angle) * distance;

            p.ty = p.y + Math.sin(angle) * distance;

            p.alphaTarget = 0;

            p.vx = 0;

            p.vy = 0;

        }

    });


    // LAS MISMAS PARTÍCULAS SE REORGANIZAN EN EL 7

    setTimeout(() => {

        formYear2027();

    }, 800);

}


// ============================================
// SE FORMA 2027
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


    // DESPUÉS LOS NÚMEROS SE CONVIERTEN EN EL MENSAJE

    setTimeout(() => {

        formRomanticMessage();

    }, 2300);

}


// ============================================
// LAS PARTÍCULAS FORMAN LA DEDICATORIA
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

}


// ============================================
// SECUENCIA COMPLETA DEL COHETE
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


    // INICIAR LA MÚSICA PERSONAL

    playMusic();


    // UNA SOLA EXPLOSIÓN AL TERMINAR EL DESPEGUE

    setTimeout(() => {

        createExplosion();

    }, 1450);

}


// ============================================
// CLIC EN EL COHETE
// ============================================

rocketButton.addEventListener(
    "click",
    startRocketSequence
);


// ============================================
// REPRODUCIR LA CANCIÓN DEL USUARIO
// ============================================

async function playMusic() {

    try {

        await audio.play();

        musicPlaying = true;

        musicText.textContent = "Pausar música";

        musicIcon.textContent = "♫";

    } catch (error) {

        musicPlaying = false;

        musicText.textContent =
            "Revisar archivo musica.mp3";

        musicIcon.textContent = "♪";

        console.error(
            "No se pudo reproducir la música:",
            error
        );

    }

}


// ============================================
// BOTÓN PARA PAUSAR O REANUDAR LA CANCIÓN
// ============================================

musicButton.addEventListener("click", async () => {

    if (musicPlaying) {

        audio.pause();

        musicPlaying = false;

        musicText.textContent = "Activar mi música";

        musicIcon.textContent = "♪";

    } else {

        await playMusic();

    }

});


console.log(
    "❤️ Secuencia New Year Rocket Launch preparada."
);