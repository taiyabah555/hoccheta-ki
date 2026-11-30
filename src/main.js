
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
    moving: false,
    facing: "down"
};


const objects = [
    {
        x: 150,
        y: 155,
        name: "Tea Stall",
        color: "#d97736",
        questionsCompleted: 0,
        questionStart: 0,
        questionLimit: 3
    },
    {
        x: 790,
        y: 175,
        name: "Rickshaw Stand",
        color: "#e5b83d",
        questionsCompleted: 0,
        questionStart: 3,
        questionLimit: 3
    },
    {
        x: 260,
        y: 430,
        name: "Newspaper Corner",
        color: "#eeeeee",
        questionsCompleted: 0,
        questionStart: 6,
        questionLimit: 3
    },
    {
        x: 700,
        y: 430,
        name: "Notice Board",
        color: "#65a56a",
        questionsCompleted: 0,
        questionStart: 9,
        questionLimit: 3
    },
    {
        x: 480,
        y: 190,
        name: "Local Market",
        color: "#bd7651",
        questionsCompleted: 0,
        questionStart: 12,
        questionLimit: 3
    }
];

const QUESTIONS_PER_ROUND = 15;

let selectedQuestions = [];
let currentQuestionIndex = 0;
let score = 50;
let answered = false;
let nearbyObject = null;
let gameFinished = false;
let questionOpen = false;
let activeObject = null;
let activeQuestionIndex = null;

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

    // Reset every location for a new round
    objects.forEach(function(object) {
        object.questionsCompleted = 0;
    });

    activeObject = null;
    activeQuestionIndex = null;
    nearbyObject = null;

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
        nearbyObject &&
        nearbyObject.questionsCompleted < nearbyObject.questionLimit
    ) 
function openQuestion() {
    if (!nearbyObject || gameFinished) return;

    // Remember the location that opened the question
    activeObject = nearbyObject;

    // Check whether this location has any questions remaining
    if (
        activeObject.questionsCompleted >=
        activeObject.questionLimit
    ) {
        activeObject = null;
        return;
    }

    // Find the next question assigned to this location
    activeQuestionIndex =
        activeObject.questionStart +
        activeObject.questionsCompleted;

    const question = selectedQuestions[activeQuestionIndex];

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


    if (!questionOpen && !gameFinished) {
        keys[key] = true;
    }
});

document.addEventListener("keyup", function(event) {
    keys[event.key.toLowerCase()] = false;
});

// Player movement
function movePlayer() {
    if (questionOpen || gameFinished) {
        player.moving = false;
        return;
    }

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

    // Remember the direction the character is facing
    if (player.moving) {
        if (Math.abs(dx) > Math.abs(dy)) {
            player.facing = dx > 0 ? "right" : "left";
        } else {
            player.facing = dy > 0 ? "down" : "up";
        }
    }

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
    objects.forEach(function(object) {
        const pulse = Math.sin(Date.now() / 200) * 3;

        // Object marker
        ctx.fillStyle = object.color;
        ctx.fillRect(
            object.x - 20,
            object.y - 15,
            40,
            30
        );

        ctx.strokeStyle = "#292929";
        ctx.lineWidth = 2;
        ctx.strokeRect(
            object.x - 20,
            object.y - 15,
            40,
            30
        );

        // Discovery marker
        if (object.questionsCompleted < object.questionLimit) {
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
        } else {
            // Completed marker
            ctx.fillStyle = "#65d68a";
            ctx.font = "bold 18px Arial";
            ctx.textAlign = "center";
            ctx.fillText("✓", object.x, object.y - 30);
        }

        // Object name
        ctx.fillStyle = "#ffffff";
        ctx.font = "12px Arial";
        ctx.textAlign = "center";
        ctx.fillText(object.name, object.x, object.y + 35);

        // Nearby object highlight
        if (nearbyObject === object) {
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 3;
            ctx.strokeRect(
                object.x - 24,
                object.y - 19,
                48,
                38
            );
        }
    });
}


// Pixel-art player character
function drawPlayer() {
    const step = player.moving
        ? Math.floor(Date.now() / 140) % 2
        : 0;

    const bob = player.moving && step === 1 ? -1 : 0;

    const x = Math.round(player.x);
    const y = Math.round(player.y + bob);

    // Helper: draw rectangular pixel blocks
    function block(offsetX, offsetY, width, height, color) {
        ctx.fillStyle = color;
        ctx.fillRect(
            x + offsetX,
            y + offsetY,
            width,
            height
        );
    }

    // Ground shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
    ctx.fillRect(x - 11, y + 15, 22, 4);

    // Backpack
    block(7, -9, 7, 13, "#873b2e");
    block(9, -7, 4, 8, "#b64e39");
    block(8, 2, 5, 2, "#713329");

    // Legs
    const leftLegOffset = step === 1 ? -2 : 0;
    const rightLegOffset = step === 1 ? 2 : 0;

    block(-7, 5 + leftLegOffset, 6, 9, "#172b48");
    block(1, 5 + rightLegOffset, 6, 9, "#172b48");

    // Shoes
    block(-8, 13 + leftLegOffset, 7, 4, "#eee6d5");
    block(1, 13 + rightLegOffset, 8, 4, "#eee6d5");

    // T-shirt
    block(-7, -5, 14, 12, "#dcae39");
    block(-5, -7, 10, 3, "#dcae39");

    // Shirt details
    block(-1, -4, 2, 8, "#f3d16a");
    block(-7, 3, 14, 2, "#b68128");

    // Arms
    block(-10, -4, 3, 9, "#b9784e");
    block(7, -4, 3, 9, "#b9784e");

    // Head
    block(-6, -17, 12, 11, "#a96845");

    // Hair
    block(-7, -19, 14, 5, "#29201c");
    block(-7, -15, 3, 5, "#29201c");
    block(4, -15, 3, 4, "#29201c");

    // Direction-specific face details
    if (player.facing === "down") {
        // Looking toward the camera
        block(-4, -12, 2, 2, "#211b19");
        block(2, -12, 2, 2, "#211b19");
        block(-2, -8, 4, 1, "#75412e");
    }

    if (player.facing === "left") {
        block(-5, -12, 2, 2, "#211b19");
        block(-6, -9, 2, 2, "#a96845");
    }

    if (player.facing === "right") {
        block(3, -12, 2, 2, "#211b19");
        block(4, -9, 2, 2, "#a96845");
    }

    if (player.facing === "up") {
        // Back of the head: hide the facial features
        block(-6, -16, 12, 8, "#29201c");
        block(-7, -14, 2, 5, "#29201c");
        block(5, -14, 2, 5, "#29201c");
    }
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

    ctx.textAlign = "center";
    ctx.font = "bold 15px Arial";

    if (
        nearbyObject.questionsCompleted >=
        nearbyObject.questionLimit
    ) {
        ctx.fillStyle = "#a9e6b8";

        ctx.fillText(
            "Completed!",
            player.x,
            player.y - 38
        );

        return;
    }

    ctx.fillStyle = "#ffffff";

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

    const question = selectedQuestions[activeQuestionIndex];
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

    // Record progress for this particular location
    activeObject.questionsCompleted++;

    // Record total questions answered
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

    activeObject = null;
    activeQuestionIndex = null;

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
