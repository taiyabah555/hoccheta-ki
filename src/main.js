
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const questionPanel = document.getElementById("questionPanel");
const resultPanel = document.getElementById("resultPanel");

const questionText = document.getElementById("questionText");
const questionNumber = document.getElementById("questionNumber");
const answerOptions = document.getElementById("answerOptions");
const feedback = document.getElementById("feedback");
const nextButton = document.getElementById("nextButton");

const questionCount = document.getElementById("questionCount");
const deshiMeter = document.getElementById("deshiMeter");
const meterValue = document.getElementById("meterValue");

const keys = {};

const player = {
    x: 480,
    y: 450,
    width: 26,
    height: 34,
    speed: 3,
    moving: false
};

const objects = [
    { x: 150, y: 155, name: "Tea Stall", color: "#d97736" },
    { x: 790, y: 175, name: "Rickshaw", color: "#e5b83d" },
    { x: 260, y: 430, name: "Newspaper", color: "#eeeeee" },
    { x: 700, y: 430, name: "Notice Board", color: "#65a56a" }
];

const QUESTIONS_PER_ROUND = 15;

let selectedQuestions = [];
let currentQuestionIndex = 0;
let score = 50;
let answered = false;
let nearbyObject = null;
let gameFinished = false;
let questionOpen = false;

// Shuffle an array without changing the original
function shuffleArray(array) {
    const shuffled = [...array];

    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    return shuffled;
}

// Start a new round
function startRound() {
    selectedQuestions = shuffleArray(questionBank)
        .slice(0, QUESTIONS_PER_ROUND);

    currentQuestionIndex = 0;
    score = 50;
    answered = false;
    gameFinished = false;
    questionOpen = false;

    player.x = 480;
    player.y = 450;

    updateHUD();

    resultPanel.classList.add("hidden");
    questionPanel.classList.add("hidden");
}

// Keyboard controls
document.addEventListener("keydown", function(event) {
    const key = event.key.toLowerCase();

    if ([
        "arrowup",
        "arrowdown",
        "arrowleft",
        "arrowright",
        " "
    ].includes(key)) {
        event.preventDefault();
    }

    if (key === "escape" && questionOpen && answered) {
        closeQuestion();
        return;
    }

    if (
        key === "e" &&
        !event.repeat &&
        !questionOpen &&
        !gameFinished &&
        nearbyObject
    ) {
        openQuestion();
        return;
    }

    if (!questionOpen && !gameFinished) {
        keys[key] = true;
    }
});

document.addEventListener("keyup", function(event) {
    keys[event.key.toLowerCase()] = false;
});

// Player movement
function movePlayer() {
    if (questionOpen || gameFinished) return;

    let dx = 0;
    let dy = 0;

    if (keys["w"] || keys["arrowup"]) dy--;
    if (keys["s"] || keys["arrowdown"]) dy++;
    if (keys["a"] || keys["arrowleft"]) dx--;
    if (keys["d"] || keys["arrowright"]) dx++;

    if (dx !== 0 && dy !== 0) {
        dx *= 0.707;
        dy *= 0.707;
    }

    player.moving = dx !== 0 || dy !== 0;

    player.x += dx * player.speed;
    player.y += dy * player.speed;

    player.x = Math.max(18, Math.min(canvas.width - 18, player.x));
    player.y = Math.max(35, Math.min(canvas.height - 18, player.y));
}

// Environment
function drawEnvironment() {
    ctx.fillStyle = "#71965c";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#82a96c";

    for (let i = 0; i < 45; i++) {
        const x = (i * 137) % 950;
        const y = (i * 83) % 530;
        ctx.fillRect(x, y, 12, 5);
    }

    ctx.fillStyle = "#696969";
    ctx.fillRect(0, 225, 960, 165);

    ctx.fillStyle = "#d2c3a0";
    ctx.fillRect(0, 210, 960, 15);
    ctx.fillRect(0, 390, 960, 15);

    ctx.strokeStyle = "#eee6b7";
    ctx.lineWidth = 4;
    ctx.setLineDash([30, 25]);

    ctx.beginPath();
    ctx.moveTo(0, 307);
    ctx.lineTo(960, 307);
    ctx.stroke();

    ctx.setLineDash([]);

    ctx.fillStyle = "#b56c50";
    ctx.fillRect(335, 35, 290, 130);

    ctx.fillStyle = "#f0d59b";
    ctx.fillRect(355, 65, 65, 55);
    ctx.fillRect(450, 65, 65, 55);
    ctx.fillRect(545, 65, 55, 100);

    ctx.fillStyle = "#704638";
    ctx.fillRect(325, 25, 310, 15);

    ctx.fillStyle = "#f4c95d";
    ctx.fillRect(390, 43, 190, 20);

    ctx.fillStyle = "#222";
    ctx.font = "bold 13px Arial";
    ctx.textAlign = "center";
    ctx.fillText("ঢাকার এক কোণে", 485, 58);

    drawTree(65, 110);
    drawTree(895, 110);
    drawTree(65, 470);
    drawTree(895, 470);
}

function drawTree(x, y) {
    ctx.fillStyle = "#65452d";
    ctx.fillRect(x - 6, y, 12, 35);

    ctx.fillStyle = "#245d37";
    ctx.beginPath();
    ctx.arc(x, y, 25, 0, Math.PI * 2);
    ctx.fill();
}

// Objects

function drawObjects() {
    objects.forEach(function(object, index) {
        const pulse = Math.sin(Date.now() / 250 + index) * 2;

        // Object shadow
        ctx.fillStyle = "rgba(0, 0, 0, 0.2)";
        ctx.beginPath();
        ctx.ellipse(
            object.x,
            object.y + 20,
            25,
            6,
            0,
            0,
            Math.PI * 2
        );
        ctx.fill();

        // Object body
        ctx.fillStyle = object.color;
        ctx.fillRect(
            object.x - 22,
            object.y - 18,
            44,
            36
        );

        // Outline
        ctx.strokeStyle = nearbyObject === object
            ? "#ffe16b"
            : "#222222";

        ctx.lineWidth = nearbyObject === object ? 4 : 2;

        ctx.strokeRect(
            object.x - 22,
            object.y - 18,
            44,
            36
        );

        // Discovery marker
        ctx.fillStyle = "#fff1a8";
        ctx.beginPath();
        ctx.arc(
            object.x,
            object.y - 30 + pulse,
            5,
            0,
            Math.PI * 2
        );
        ctx.fill();

        // Name
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 13px Arial";
        ctx.textAlign = "center";

        ctx.fillText(
            object.name,
            object.x,
            object.y + 38
        );
    });
}


// Player

function drawPlayer() {
    const bob = player.moving
        ? Math.sin(Date.now() / 75) * 2
        : 0;

    // Shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
    ctx.beginPath();
    ctx.ellipse(
        player.x,
        player.y + 13,
        13,
        5,
        0,
        0,
        Math.PI * 2
    );
    ctx.fill();

    // Legs
    ctx.fillStyle = "#292929";
    ctx.fillRect(player.x - 9, player.y + 7 + bob, 7, 9);
    ctx.fillRect(player.x + 2, player.y + 7 - bob, 7, 9);

    // Shoes
    ctx.fillStyle = "#eeeeee";
    ctx.fillRect(player.x - 10, player.y + 14 + bob, 9, 4);
    ctx.fillRect(player.x + 2, player.y + 14 - bob, 9, 4);

    // Body
    ctx.fillStyle = "#2868b2";
    ctx.fillRect(player.x - 12, player.y - 7 + bob, 24, 19);

    // Shirt detail
    ctx.fillStyle = "#4388ce";
    ctx.fillRect(player.x - 2, player.y - 6 + bob, 4, 15);

    // Arms
    ctx.fillStyle = "#e7b68d";
    ctx.fillRect(player.x - 16, player.y - 4 + bob, 5, 13);
    ctx.fillRect(player.x + 11, player.y - 4 + bob, 5, 13);

    // Head
    ctx.fillStyle = "#e7b68d";
    ctx.fillRect(player.x - 10, player.y - 27 + bob, 20, 20);

    // Hair
    ctx.fillStyle = "#29201b";
    ctx.fillRect(player.x - 11, player.y - 29 + bob, 22, 7);
    ctx.fillRect(player.x - 11, player.y - 23 + bob, 4, 6);

    // Eyes
    ctx.fillStyle = "#222222";
    ctx.fillRect(player.x - 5, player.y - 20 + bob, 3, 3);
    ctx.fillRect(player.x + 3, player.y - 20 + bob, 3, 3);
}


// Detect nearby object
function checkNearbyObjects() {
    nearbyObject = null;

    if (questionOpen || gameFinished) return;

    let closestDistance = 55;

    objects.forEach(function(object) {
        const dx = player.x - object.x;
        const dy = player.y - object.y;

        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < closestDistance) {
            closestDistance = distance;
            nearbyObject = object;
        }
    });
}

function drawInteractionPrompt() {
    if (!nearbyObject || questionOpen || gameFinished) return;

    ctx.fillStyle = "#fff";
    ctx.font = "bold 16px Arial";
    ctx.textAlign = "center";

    ctx.fillText(
        "Press E to explore",
        player.x,
        player.y - 38
    );
}

// Question engine
function openQuestion() {
    if (currentQuestionIndex >= QUESTIONS_PER_ROUND) {
        finishRound();
        return;
    }

    const question = selectedQuestions[currentQuestionIndex];

    questionOpen = true;
    answered = false;

    questionNumber.textContent =
        `Question ${currentQuestionIndex + 1} / ${QUESTIONS_PER_ROUND}`;

    questionText.textContent = question.question;

    answerOptions.replaceChildren();
    feedback.textContent = "";
    nextButton.classList.add("hidden");

    question.options.forEach(function(option, index) {
        const button = document.createElement("button");

        button.className = "answer-button";
        button.textContent = `${index + 1}. ${option}`;

        button.addEventListener("click", function() {
            selectAnswer(index);
        });

        answerOptions.appendChild(button);
    });

    questionPanel.classList.remove("hidden");
}

function selectAnswer(selectedIndex) {
    if (answered) return;

    answered = true;

    const question = selectedQuestions[currentQuestionIndex];
    const buttons = answerOptions.querySelectorAll("button");

    const isCorrect = selectedIndex === question.answer;

    if (isCorrect) {
        score += 5;
        feedback.textContent = question.correctReaction;
    } else {
        score -= 5;
        feedback.textContent = question.wrongReaction;
    }

    score = Math.max(0, Math.min(100, score));

    buttons.forEach(function(button, index) {
        button.disabled = true;

        if (index === question.answer) {
            button.classList.add("correct");
        }

        if (index === selectedIndex && !isCorrect) {
            button.classList.add("wrong");
        }
    });

    currentQuestionIndex++;

    updateHUD();

    nextButton.textContent =
        currentQuestionIndex === QUESTIONS_PER_ROUND
            ? "See Results"
            : "Continue";

    nextButton.classList.remove("hidden");
}

function closeQuestion() {
    questionPanel.classList.add("hidden");
    questionOpen = false;
    answered = false;

    if (currentQuestionIndex >= QUESTIONS_PER_ROUND) {
        finishRound();
    }
}

nextButton.addEventListener("click", closeQuestion);

// HUD
function updateHUD() {
    questionCount.textContent =
        `${currentQuestionIndex} / ${QUESTIONS_PER_ROUND}`;

    meterValue.textContent = score;
    deshiMeter.style.width = score + "%";
}

// Final result
function finishRound() {
    gameFinished = true;
    questionOpen = false;

    questionPanel.classList.add("hidden");

    let finalMessage;

    if (score >= 80) {
        finalMessage = "পুরোদস্তুর দেশী! এবার একটু বিশ্রাম নিন!";
    } else if (score >= 60) {
        finalMessage = "বেশ দেশী! পরিস্থিতি বুঝতে শুরু করেছেন!";
    } else if (score >= 40) {
        finalMessage = "মোটামুটি দেশী। আরও একটু ঘুরে আসুন!";
    } else if (score >= 20) {
        finalMessage = "দেশী হওয়ার চেষ্টা চলছে!";
    } else {
        finalMessage = "দেশী মিটার বলছে, আপনার অবস্থা একটু রহস্যময়!";
    }

    document.getElementById("finalScore").textContent =
        `আপনার দেশী স্কোর: ${score}/100`;

    document.getElementById("finalMessage").textContent =
        finalMessage;

    resultPanel.classList.remove("hidden");
}

document.getElementById("restartButton").addEventListener(
    "click",
    startRound
);

// Main loop
function gameLoop() {
    movePlayer();
    checkNearbyObjects();

    drawEnvironment();
    drawObjects();
    drawPlayer();
    drawInteractionPrompt();

    requestAnimationFrame(gameLoop);
}

startRound();
gameLoop();
