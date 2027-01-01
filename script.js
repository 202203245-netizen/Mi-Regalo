// ============================================
// MI REGALO 2027 ❤️
// COHETE -> EXPLOSION -> 2026 -> 2027 -> TARJETA
// ============================================

const scene = document.getElementById("launchScene");
const rocket = document.getElementById("rocketButton");
const canvas = document.getElementById("particleCanvas");
const ctx = canvas.getContext("2d");

const statusText = document.getElementById("sceneStatus");
const finalMessage = document.getElementById("finalMessage");
const music = document.getElementById("backgroundMusic");

const PARTICLES_PER_DIGIT = 3000;
const TOTAL_PARTICLES = 12000;
const FRAME_PARTICLES = 2600;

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


// ============================================
// MUSICA PERSONAL
// ============================================

music.volume = 0.85;
music.loop = true;
music.preload = "auto";

function startMusic() {

    if (!music.paused) return;

    music.currentTime = 0;

    const promise = music.play();

    if (promise) {

        promise.catch(error => {

            console.error(
                "No se pudo reproducir musica.mp3:",
                error
            );

        });

    }

}

music.addEventListener("error", () => {

    console.error(
        "No se encuentra musica.mp3. Comprueba que esté en la raíz del proyecto."
    );

});


// ============================================
// CANVAS RESPONSIVE
// ============================================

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


// ============================================
// CREAR MASCARA DE TEXTO
// ============================================

function createMask(text, font, centerX, centerY) {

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
        0,
        0,
        offscreen.width,
        offscreen.height
    );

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


// ============================================
// DISTRIBUIR PARTICULAS ALEATORIAMENTE
// ============================================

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

            x: point.x + (Math.random() - 0.5) * 0.5,

            y: point.y + (Math.random() - 0.5) * 0.5

        });

    }

    return result;

}


// ============================================
// FORMAR LOS NUMEROS
// ============================================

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
        (a, b) => a + b,
        0
    ) + gap * (text.length - 1);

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

        groups.push(
            distribute(points, PARTICLES_PER_DIGIT)
        );

        cursor += widths[i] + gap;

    }

    return groups;

}


// ============================================
// CREAR PUNTOS DEL RECTANGULO
// ============================================

function getRectanglePoints(x, y, width, height, count) {

    const perimeter = 2 * (width + height);

    const points = [];

    // Los puntos recorren los cuatro lados
    // del rectángulo de manera uniforme.

    for (let i = 0; i < count; i++) {

        let distance = i / count * perimeter;

        let px;
        let py;

        if (distance < width) {

            // LADO SUPERIOR

            px = x + distance;
            py = y;

        } else if (distance < width + height) {

            // LADO DERECHO

            distance -= width;

            px = x + width;
            py = y + distance;

        } else if (distance < width * 2 + height) {

            // LADO INFERIOR

            distance -= width + height;

            px = x + width - distance;
            py = y + height;

        } else {

            // LADO IZQUIERDO

            distance -= width * 2 + height;

            px = x;
            py = y + height - distance;

        }

        // Pequeña variación para dar aspecto de estrellas.

        points.push({

            x: px + (Math.random() - 0.5) * 1.5,

            y: py + (Math.random() - 0.5) * 1.5

        });

    }

    return points;

}


// ============================================
// SELECCIONAR PARTICULAS SIN PREFERIR UN DIGITO
// ============================================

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


// ============================================
// MOTOR DE ANIMACION
// ============================================

function animate() {

    if (!running) {

        animationId = null;
        return;

    }

    ctx.clearRect(0, 0, W, H);

    // DESTELLO DE LA EXPLOSION

    if (explosionTime > 0) {

        const elapsed =
            performance.now() - explosionTime;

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

    // AGRUPAR PARTICULAS PARA MEJOR RENDIMIENTO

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

            p.vx = (
                p.vx + dx * 0.07
            ) * 0.72;

            p.vy = (
                p.vy + dy * 0.07
            ) * 0.72;

            p.x += p.vx;
            p.y += p.vy;

            p.alpha += (
                p.alphaTarget - p.alpha
            ) * 0.13;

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

    // DIBUJAR CADA GRUPO DE PARTICULAS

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


// ============================================
// INICIAR MOTOR
// ============================================

function startAnimation() {

    if (running) return;

    running = true;

    animate();

}


// ============================================
// EXPLOSION UNICA
// ============================================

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

        for (let i = 0; i < PARTICLES_PER_DIGIT; i++) {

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

    statusText.textContent =
        "✨ ¡UNA GRAN EXPLOSION DE LUZ! ✨";

    setTimeout(form2026, 950);

}


// ============================================
// FORMAR 2026
// ============================================

function form2026() {

    const groups = getDigits("2026");

    mode = "gather";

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

    statusText.textContent = "✨ 2026 ✨";

    setTimeout(changeSix, 1800);

}


// ============================================
// DESINTEGRAR EL 6
// ============================================

function changeSix() {

    mode = "gather";

    particles.forEach(p => {

        if (p.digitIndex === 3) {

            const angle =
                Math.random() * Math.PI * 2;

            const distance =
                40 + Math.random() * 100;

            p.tx = p.x + Math.cos(angle) * distance;
            p.ty = p.y + Math.sin(angle) * distance;

            p.alphaTarget = 0;

            p.vx = 0;
            p.vy = 0;

        }

    });

    statusText.textContent =
        "✨ UN NUEVO AÑO COMIENZA ✨";

    setTimeout(form2027, 650);

}


// ============================================
// FORMAR 2027
// ============================================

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


// ============================================
// LAS PARTICULAS FORMAN EL RECTANGULO
// ============================================

function formRectangle() {

    // Obtener la posición real de la tarjeta
    // aunque todavía esté invisible.

    const sceneRect = scene.getBoundingClientRect();

    const cardRect = finalMessage.getBoundingClientRect();

    // Colocar las partículas alrededor de la tarjeta.

    const padding = 9;

    const x = cardRect.left - sceneRect.left - padding;

    const y = cardRect.top - sceneRect.top - padding;

    const width = cardRect.width + padding * 2;

    const height = cardRect.height + padding * 2;

    // Crear los puntos del marco.

    const frameTargets = getRectanglePoints(
        x,
        y,
        width,
        height,
        FRAME_PARTICLES
    );

    // Seleccionar partículas mezcladas de todo el 2027.

    const selected = randomIndexes(
        particles.length,
        FRAME_PARTICLES
    );

    const selectedSet = new Set(selected);

    mode = "gather";

    // PARTICULAS QUE FORMARAN EL MARCO

    selected.forEach((particleIndex, i) => {

        const p = particles[particleIndex];

        const target = frameTargets[i];

        p.tx = target.x;
        p.ty = target.y;

        p.vx = 0;
        p.vy = 0;

        p.alpha = 1;
        p.alphaTarget = 1;

        p.radius = 1.5;

        p.isFrame = true;

        p.digitIndex = -1;

        p.color = i % 4 === 0
            ? "#fff1bd"
            : "#f5cf7b";

    });


    // LAS DEMAS PARTICULAS SE DISPERSAN Y DESAPARECEN

    particles.forEach((p, index) => {

        if (selectedSet.has(index)) return;

        const angle =
            Math.random() * Math.PI * 2;

        const distance =
            35 + Math.random() * 130;

        p.tx = p.x + Math.cos(angle) * distance;
        p.ty = p.y + Math.sin(angle) * distance;

        p.alphaTarget = 0;

        p.vx = 0;
        p.vy = 0;

    });

    statusText.textContent =
        "✨ LAS ESTRELLAS ESTAN FORMANDO TU REGALO ✨";


    // ESPERAR A QUE SE CIERRE EL MARCO

    setTimeout(showFinalMessage, 1450);

}


// ============================================
// MOSTRAR MENSAJE PREDETERMINADO
// ============================================

function showFinalMessage() {

    // Aparece la tarjeta con su dedicatoria normal.

    finalMessage.classList.add("visible");

    scene.classList.add("finished");

    statusText.textContent =
        "❤️ PARA MI NIÑA HERMOSA ❤️";


    // Conservar solamente las partículas del rectángulo.

    particles = particles.filter(p => p.isFrame);

    // Redibujar y congelar el marco ya formado.

    running = false;

    if (animationId !== null) {

        cancelAnimationFrame(animationId);

        animationId = null;

    }

    // Dibujar la última posición sin iniciar
    // otro ciclo de animación.

    renderFinalFrame();

}


// ============================================
// DIBUJAR EL MARCO FINAL ESTATICO
// ============================================

function renderFinalFrame() {

    ctx.clearRect(0, 0, W, H);

    const batches = new Map();

    for (const p of particles) {

        const key = p.color;

        if (!batches.has(key)) {

            batches.set(key, []);

        }

        batches.get(key).push(p);

    }

    for (const [color, group] of batches) {

        ctx.fillStyle = color;

        ctx.beginPath();

        for (const p of group) {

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

}


// ============================================
// INICIAR TODO AL PULSAR EL COHETE
// ============================================

function startSequence() {

    if (started) return;

    started = true;

    rocket.disabled = true;

    // MUSICA PERSONAL: SE INICIA CON EL CLIC.

    startMusic();

    // DESPEGUE

    scene.classList.add("launching");

    statusText.textContent =
        "🚀 ¡EL COHETE ESTA DESPEGANDO!";

    // EXPLOSION

    setTimeout(createExplosion, 1050);

}


// ============================================
// UNICO COHETE FUNCIONAL
// ============================================

rocket.addEventListener("click", startSequence);

console.log(
    "Mi Regalo 2027: secuencia de tarjeta preparada ❤️"
);