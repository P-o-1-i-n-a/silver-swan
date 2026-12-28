
// ========================================
// 1. ФОНОВОЕ ЗВЁЗДНОЕ НЕБО
// ========================================

const canvas = document.getElementById("starCanvas");
const ctx = canvas.getContext("2d");

let stars = [];

function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    stars = Array.from({ length: 260 }, (_, i) => ({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        radius: i < 35
            ? Math.random() * 2 + 1.3
            : Math.random() * 1.5 + 0.5,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.006 + 0.004,
        minOpacity: 0.12 + Math.random() * 0.2,
        maxOpacity: 0.75 + Math.random() * 0.25,
        glow: Math.random() * 15 + 10
    }));
}

function drawStar(star, time) {
    const wave =
        (Math.sin(time * star.speed + star.phase) + 1) / 2;

    const opacity =
        star.minOpacity +
        wave * (star.maxOpacity - star.minOpacity);

    const pulse = 0.75 + wave * 0.5;
    const radius = star.radius * pulse;

    ctx.beginPath();
    ctx.arc(star.x, star.y, radius * 3, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(150, 195, 255, ${opacity * 0.18})`;
    ctx.shadowBlur = star.glow;
    ctx.shadowColor = "#9dcaff";
    ctx.fill();

    ctx.beginPath();
    ctx.arc(star.x, star.y, radius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 255, 255, ${opacity})`;
    ctx.shadowBlur = star.glow;
    ctx.shadowColor = "#d5e8ff";
    ctx.fill();

    ctx.shadowBlur = 0;
}

function animateStars(time = 0) {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    stars.forEach(star => drawStar(star, time));

    requestAnimationFrame(animateStars);
}

resizeCanvas();
window.addEventListener("resize", resizeCanvas);
animateStars();


// ========================================
// 2. ПЕРЕХОДЫ МЕЖДУ СЦЕНАМИ
// ========================================

const startButton = document.getElementById("startButton");
const backgroundMusic = document.getElementById("backgroundMusic");

// Плавное включение фоновой музыки
function startBackgroundMusic() {
    backgroundMusic.volume = 0;
    backgroundMusic.currentTime = 0;

    backgroundMusic.play()
        .then(() => {
            const startTime = performance.now();
            const duration = 4000;
            const targetVolume = 0.25;

            function fadeIn(time) {
                const progress = Math.min(
                    (time - startTime) / duration,
                    1
                );

                backgroundMusic.volume = targetVolume * progress;

                if (progress < 1) {
                    requestAnimationFrame(fadeIn);
                }
            }

            requestAnimationFrame(fadeIn);
        })
        .catch(error => {
            console.error("Не удалось включить музыку:", error);
        });
}
const welcomeScreen = document.querySelector(".welcome");

const scene1 = document.getElementById("scene1");
const scene2 = document.getElementById("scene2");

const nextButton = document.getElementById("nextButton");

startButton.addEventListener("click", () => {
    startBackgroundMusic();
    welcomeScreen.style.transition = "opacity 1.5s ease";
    welcomeScreen.style.opacity = "0";

    setTimeout(() => {
        welcomeScreen.style.display = "none";
        scene1.classList.add("active");
    }, 1500);
});

nextButton.addEventListener("click", () => {
    scene1.classList.remove("active");
    scene2.classList.add("active");
});


// ========================================
// 3. ЭЛЕМЕНТЫ СОЗВЕЗДИЯ
// ========================================

const starMap = document.getElementById("starMap");
const starHint = document.getElementById("starHint");

const constellationStars = Array.from(
    document.querySelectorAll(".map-star")
);

const achievement = document.getElementById("achievement");
const achievementTitle = document.getElementById("achievementTitle");
const achievementText = document.getElementById("achievementText");

const nextStarButton = document.getElementById("nextStarButton");

const finalMessage = document.getElementById("finalMessage");
const nextChapterButton = document.getElementById("nextChapterButton");
const assemblyIntro = document.getElementById("assemblyIntro");
const assemblyContinueButton =
    document.getElementById("assemblyContinueButton");
// ========================================
// АНИМАЦИЯ СБОРКИ ЛЕБЕДЯ ИЗ ЧАСТИЦ
// ========================================

async function animateSwanAssembly(starOrigins) {

    const canvas = document.getElementById("swanCanvas");
    const ctx = canvas.getContext("2d");

    // Подготавливаем Canvas под размер экрана.
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Загружаем изображение лебедя.
    const swanImage = new Image();
    swanImage.crossOrigin = "anonymous";

    const imageLoaded = new Promise((resolve, reject) => {
        swanImage.onload = resolve;
        swanImage.onerror = () => reject(
            new Error("Не удалось загрузить images/swan.png")
        );
    });

    swanImage.src = "images/swan.png";

    await imageLoaded;

    // Определяем размер будущего силуэта.
    const maxWidth = Math.min(window.innerWidth * 0.68, 420);
    const maxHeight = Math.min(window.innerHeight * 0.32, 260);

    const scale = Math.min(
        maxWidth / swanImage.naturalWidth,
        maxHeight / swanImage.naturalHeight
    );

    const swanWidth = Math.round(swanImage.naturalWidth * scale);
    const swanHeight = Math.round(swanImage.naturalHeight * scale);

    // Создаём временный Canvas для чтения прозрачности PNG.
    const sampleCanvas = document.createElement("canvas");

    sampleCanvas.width = swanWidth;
    sampleCanvas.height = swanHeight;

    const sampleCtx = sampleCanvas.getContext("2d", {
        willReadFrequently: true
    });

    sampleCtx.drawImage(
        swanImage,
        0,
        0,
        swanWidth,
        swanHeight
    );

    const imageData = sampleCtx.getImageData(
        0,
        0,
        swanWidth,
        swanHeight
    );

    // Находим видимые пиксели изображения.
    const targets = [];

    for (let y = 0; y < swanHeight; y += 4) {
        for (let x = 0; x < swanWidth; x += 4) {

            const index = (y * swanWidth + x) * 4;
            const alpha = imageData.data[index + 3];

            if (alpha > 65) {
                targets.push({
                    x,
                    y,
                    alpha: alpha / 255
                });
            }
        }
    }

    if (targets.length === 0) {
        throw new Error("Не удалось определить форму лебедя в PNG.");
    }

    // Ограничиваем число частиц для плавной работы.
    const stride = Math.max(1, Math.ceil(targets.length / 900));

    const selectedTargets = targets.filter(
        (_, index) => index % stride === 0
    );

    // Центр будущего изображения на экране.
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight * 0.42;

    // Если координаты звёзд не найдены, используем центр экрана.
    const sources = starOrigins.length
        ? starOrigins
        : [{ x: centerX, y: centerY }];

    // Создаём частицы.
    const particles = selectedTargets.map(target => {

        const source = sources[
            Math.floor(Math.random() * sources.length)
        ];

        return {
            startX: source.x + (Math.random() - 0.5) * 18,
            startY: source.y + (Math.random() - 0.5) * 18,

            targetX: centerX - swanWidth / 2 + target.x,
            targetY: centerY - swanHeight / 2 + target.y,

            alpha: target.alpha,

            radius: Math.random() * 1.5 + 0.7,

            delay: Math.random() * 650,

            curveX: (Math.random() - 0.5) * 100,
            curveY: (Math.random() - 0.5) * 75,

            phase: Math.random() * Math.PI * 2,

            warm: Math.random() < 0.18
        };
    });

    // Запускаем анимацию.
    const duration = 4400;
    const startTime = performance.now();

    return new Promise(resolve => {

        function drawFrame(now) {

            const elapsed = now - startTime;

            ctx.clearRect(
                0,
                0,
                window.innerWidth,
                window.innerHeight
            );

            // Сначала слегка пульсируют исходные звёзды.
            const flare = Math.max(0, 1 - elapsed / 1100);

            sources.forEach((source, index) => {

                const pulse =
                    1 + Math.sin(now * 0.008 + index) * 0.3;

                ctx.globalAlpha = flare;

                ctx.beginPath();

                ctx.arc(
                    source.x,
                    source.y,
                    3.5 * pulse,
                    0,
                    Math.PI * 2
                );

                ctx.fillStyle = "#ffffff";
                ctx.shadowBlur = 22;
                ctx.shadowColor = "#b8dcff";
                ctx.fill();
            });

            // Частицы постепенно летят к силуэту.
            particles.forEach(particle => {

                if (elapsed < particle.delay) return;

                const progress = Math.min(
                    1,
                    (elapsed - particle.delay) /
                    (duration - particle.delay)
                );

                // Плавное замедление у конечной точки.
                const eased = 1 - Math.pow(1 - progress, 3);

                // Небольшая дуга во время полёта.
                const arc = Math.sin(progress * Math.PI);

                const x =
                    particle.startX +
                    (particle.targetX - particle.startX) * eased +
                    particle.curveX * arc;

                const y =
                    particle.startY +
                    (particle.targetY - particle.startY) * eased +
                    particle.curveY * arc;

                // Мягкое мерцание.
                const twinkle =
                    0.72 +
                    Math.sin(now * 0.006 + particle.phase) * 0.28;

                ctx.globalAlpha = particle.alpha * twinkle;

                ctx.beginPath();

                ctx.arc(
                    x,
                    y,
                    particle.radius,
                    0,
                    Math.PI * 2
                );

                ctx.fillStyle = particle.warm
                    ? "#fff0bd"
                    : "#e4f2ff";

                ctx.shadowBlur = 9;
                ctx.shadowColor = particle.warm
                    ? "#ffe5a0"
                    : "#9bcaff";

                ctx.fill();
            });

            ctx.globalAlpha = 1;
            ctx.shadowBlur = 0;

            if (elapsed < duration) {
                requestAnimationFrame(drawFrame);
            } else {
                ctx.clearRect(
                    0,
                    0,
                    window.innerWidth,
                    window.innerHeight
                );

                resolve();
            }
        }

        requestAnimationFrame(drawFrame);
    });
}


// ========================================
// 4. ВОСЕМЬ МГНОВЕНИЙ УХОДЯЩЕГО ГОДА
// ========================================

const stories = [

    {
        title: "Последняя школьная страница",

        text: "В этом году ты закончила школу. Кажется, ещё совсем недавно она была привычной частью жизни, а теперь этот этап уже позади. Столько лет учёбы, занятий, разных событий — и вот всё это осталось в прошлом. Зато теперь можно с интересом смотреть на то, что начинается дальше."
    },

    {
        title: "Дверь в новую главу",

        text: "И долго ждать нового этапа не пришлось — ты поступила в университет! Наверное, это одно из самых важных событий года. Впереди совсем другая учёба, новые знакомства и много всего, с чем раньше не приходилось сталкиваться."
    },

    {
        title: "Город больших возможностей",

        text: "А вместе с университетом в твоей жизни появился ещё и большой город. Новый дом, незнакомые улицы, другие маршруты и совсем другой ритм. К такому, конечно, нужно привыкнуть. Зато теперь вокруг столько мест, которые можно открыть для себя, и столько всего интересного, что ещё предстоит увидеть."
    },

    {
        title: "Мир, который нужно создать",

        text: "И ты выбрала для себя архитектуру — направление, которое точно нельзя назвать простым. Проекты, чертежи, расчёты и бесконечные задания. Наверное, иногда приходится изрядно поломать голову над очередной работой. Но мне кажется очень интересным учиться создавать что-то, чего раньше просто не существовало. Кто знает, может быть, однажды мы будем гулять по городу и ты скажешь: «А вот это я бы спроектировала совсем иначе»."
    },

    {
        title: "Год в красках",

        text: "А ещё в этом году ты нарисовала столько картин! Несмотря на учёбу и все перемены, ты находила время для рисования. Мне очень нравится, что ты продолжаешь заниматься тем, что тебе действительно интересно. Надеюсь, в следующем году появится ещё много новых идей и поводов взять в руки кисти."
    },

    {
        title: "Немного сладкого волшебства",

        text: "А ещё в этом году у тебя стало получаться всё больше вкусных десертов. Приятно, что помимо рисования у тебя есть ещё одно хобби — готовить что-нибудь сладкое. Надеюсь, ты и дальше будешь находить на это время и получать удовольствие от процесса."
    },    
    {
        title: "Маленькие шаги большого пути",

        text: "Если подумать, за этот год ты успела очень многое. И дело не только в больших событиях, вроде окончания школы, поступления или переезда. Были сотни обычных дней, новые задачи, непривычные ситуации и вещи, которым пришлось учиться с нуля. Не всегда замечаешь, как много всего уже получается, пока не оглянешься назад. И мне хочется, чтобы ты тоже иногда вспоминала об этом и гордилась собой."
    },

    {
        title: "Новая страница",

        text: "Ну вот, ещё один год подходит к концу. И впереди уже следующий! Очень хочется, чтобы он оказался для тебя счастливым. Чтобы учёба приносила не только сложные задания, но и удовольствие от того, что получается. Чтобы было время рисовать, готовить что-нибудь вкусное, встречаться с близкими и просто отдыхать. Пусть в новом году будет побольше хороших новостей, приятных неожиданностей и поводов улыбаться. И пусть всё задуманное постепенно сбывается!"
    }

];


// ========================================
// 5. ПРОВЕРКА И НАЧАЛЬНОЕ СОСТОЯНИЕ
// ========================================

let currentStar = 0;
let litStars = new Set();

if (
    constellationStars.length !== 8 ||
    stories.length !== 8
) {
    console.error(
        "Проверь HTML: найдено звёзд:",
        constellationStars.length,
        "Историй:",
        stories.length
    );
}

// При загрузке доступна только первая звезда.
constellationStars.forEach((star, index) => {
    star.disabled = index !== 0;
    star.classList.remove("current", "lit");

    if (index === 0) {
        star.classList.add("current");
    }
});


// ========================================
// 6. НАЖАТИЕ НА ЗВЕЗДЫ
// ========================================

constellationStars.forEach((star, index) => {

    star.addEventListener("click", () => {

        // Проверяем, что звезда доступна.
        if (index !== currentStar) return;

        if (litStars.has(index)) return;

        // Зажигаем звезду.
        litStars.add(index);

        star.classList.add("lit");
        star.classList.remove("current");
        star.disabled = true;

        // Показываем соответствующую историю.
        achievementTitle.textContent = stories[index].title;
        achievementText.textContent = stories[index].text;

        achievement.classList.add("visible");

        starHint.textContent =
            `Зажжено звёзд: ${litStars.size} из 8`;

        // Меняем подпись кнопки для последней звезды.
        if (index === 7) {
            nextStarButton.textContent = "Увидеть своё созвездие";
        } else {
            nextStarButton.textContent = "Продолжить историю";
        }

    });

});


// ========================================
// 7. ПЕРЕХОД К СЛЕДУЮЩЕЙ ЗВЕЗДЕ
// ========================================

nextStarButton.addEventListener("click", async () => {

    // Закрываем текущее послание.
    achievement.classList.remove("visible");

    // Если зажжены все восемь звёзд.
    if (litStars.size === 8) {

        // Запоминаем положение всех восьми звёзд.
        const starOrigins = constellationStars.map(star => {

            const rect = star.getBoundingClientRect();

            return {
                x: rect.left + rect.width / 2,
                y: rect.top + rect.height / 2
            };

        });

        starHint.style.display = "none";

        // Подготавливаем финальную сцену.
        scene2.classList.add("final-stage", "preparing");

        // Показываем вступительный текст.
        assemblyIntro.classList.add("visible");

        // Ждём, пока Лера сама нажмёт кнопку.
        await new Promise(resolve => {

            assemblyContinueButton.addEventListener(
                "click",
                resolve,
                { once: true }
            );

        });

        // Убираем вступительный текст.
        assemblyIntro.classList.remove("visible");

        // Переключаемся в режим анимации.
        scene2.classList.remove("preparing");
        scene2.classList.add("assembling");

        try {

            // Собираем лебедя из частиц.
            await animateSwanAssembly(starOrigins);

        } catch (error) {

            console.error("Ошибка анимации лебедя:", error);

        }

        // Завершаем анимацию.
        scene2.classList.remove("assembling");

        // Показываем готового лебедя.
        finalMessage.classList.add("visible");

        return;
    }

    // Переходим к следующей звезде.
    currentStar++;

    const nextStar = constellationStars[currentStar];

    if (!nextStar) {
        console.error("Следующая звезда не найдена!");
        return;
    }

    // Разблокируем следующую звезду.
    nextStar.disabled = false;
    nextStar.classList.add("current");

    starHint.textContent =
        `Зажжено звёзд: ${litStars.size} из 8`;

});

// ========================================
// 8. ПЕРЕХОД К СЛЕДУЮЩЕЙ ГЛАВЕ
// ========================================

const finalIntro = document.getElementById("finalIntro");
const finalClosing = document.getElementById("finalClosing");

nextChapterButton.addEventListener("click", () => {
    finalIntro.style.display = "none";
    finalClosing.classList.add("visible");
});
