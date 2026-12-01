
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Game world dimensions
const WORLD_WIDTH = 1920;
const WORLD_HEIGHT = 1080;

// Camera: controls which part of the world is visible
const camera = {
    x: 0,
    y: 0
};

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

// Mobile joystick movement
let touchDirectionX = 0;
let touchDirectionY = 0;

const player = {
    x: 480,
    y: 270,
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
        
    },
    {
        x: 1200,
        y: 350,
        name: "Rickshaw Stand",
        color: "#e5b83d",
        questionsCompleted: 0,
        
    },
    {
        x: 260,
        y: 606,
        name: "Newspaper Corner",
        color: "#eeeeee",
        questionsCompleted: 0,
        
    },
    {
        x: 725,
        y: 950,
        name: "Notice Board",
        color: "#65a56a",
        questionsCompleted: 0,
        
    },
    {
        x: 480,
        y: 350,
        name: "Local Market",
        color: "#bd7651",
        questionsCompleted: 0,
        
    },
    {
        x: 1500,
        y: 650,
        name: "সিঁড়ির তলে বিড়ির দোকান",
        color: "#bd7651",
        questionsCompleted: 0,
        
    }
];

// Solid building areas that the player cannot enter
const solidBuildings = [
    { x: 280, y: 55, width: 240, height: 145 },
    { x: 590, y: 55, width: 190, height: 145 },
    { x: 1120, y: 55, width: 250, height: 145 },
    { x: 1510, y: 55, width: 260, height: 145 },

    { x: 80, y: 730, width: 230, height: 165 },
    { x: 390, y: 730, width: 250, height: 165 },
    { x: 1120, y: 730, width: 280, height: 165 },
    { x: 1510, y: 730, width: 260, height: 165 }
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
    player.y = 270;

    // Reset every location for a new round
    objects.forEach(function(object) {
        object.questionsCompleted = 0;
    });

    // Randomly assign 15 questions across 6 locations
// 3 locations get 3 questions each
// The other 3 locations get 2 questions each

const shuffledObjects = shuffleArray(objects);

let nextQuestionStart = 0;

shuffledObjects.forEach(function(object, index) {
    object.questionStart = nextQuestionStart;

    object.questionLimit = index < 3 ? 3 : 2;

    nextQuestionStart += object.questionLimit;
});

// Debug: check the allocation in the browser console
console.log(
    "Question allocation:",
    objects.map(function(object) {
        return {
            name: object.name,
            start: object.questionStart,
            limit: object.questionLimit
        };
    })
);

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
    ) {
        openQuestion();
    }

    if (!questionOpen && !gameFinished) {
        keys[key] = true;
    }
});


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
            console.log("Answer clicked:", index);
            selectAnswer(index);
        });

        answerOptions.appendChild(button);
    });

    questionPanel.classList.remove("hidden");
}

document.addEventListener("keyup", function(event) {
    keys[event.key.toLowerCase()] = false;
});

// Check whether the player overlaps a building
function isBlocked(x, y) {
    const playerLeft = x - player.width / 2;
    const playerRight = x + player.width / 2;
    const playerTop = y - player.height / 2;
    const playerBottom = y + player.height / 2;

    return solidBuildings.some(function(building) {
        return (
            playerRight > building.x - 6 &&
            playerLeft < building.x + building.width + 6 &&
            playerBottom > building.y - 10 &&
            playerTop < building.y + building.height
        );
    });
}

// Player movement
function movePlayer() {
    if (questionOpen || gameFinished) {
        player.moving = false;
        return;
    }

    let dx = 0;
    let dy = 0;

    // Keyboard movement
    if (keys["w"] || keys["arrowup"]) dy--;
    if (keys["s"] || keys["arrowdown"]) dy++;
    if (keys["a"] || keys["arrowleft"]) dx--;
    if (keys["d"] || keys["arrowright"]) dx++;

    // Mobile joystick movement
    dx += touchDirectionX;
    dy += touchDirectionY;

    // Keep movement within the normal range
    dx = Math.max(-1, Math.min(1, dx));
    dy = Math.max(-1, Math.min(1, dy));

    player.moving = dx !== 0 || dy !== 0;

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

    // Calculate the next horizontal position
    const nextX = player.x + dx * player.speed;

    // Move horizontally only if there is no collision
    if (!isBlocked(nextX, player.y)) {
        player.x = nextX;
    }

    // Calculate the next vertical position
    const nextY = player.y + dy * player.speed;

    // Move vertically only if there is no collision
    if (!isBlocked(player.x, nextY)) {
        player.y = nextY;
    }

    // Keep player inside the world boundaries
    player.x = Math.max(18, Math.min(WORLD_WIDTH - 18, player.x));
    player.y = Math.max(35, Math.min(WORLD_HEIGHT - 18, player.y));
}

// Camera follows the player
function updateCamera() {
    const targetX = player.x - canvas.width / 2;
    const targetY = player.y - canvas.height / 2;

    camera.x = Math.max(
        0,
        Math.min(WORLD_WIDTH - canvas.width, targetX)
    );

    camera.y = Math.max(
        0,
        Math.min(WORLD_HEIGHT - canvas.height, targetY)
    );
}

// Environment

function drawEnvironment() {
    // Grass background
    ctx.fillStyle = "#71965c";
    ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    // Small grass details
    ctx.fillStyle = "#82a96c";

    for (let i = 0; i < 350; i++) {
        const x = (i * 137) % WORLD_WIDTH;
        const y = (i * 83) % WORLD_HEIGHT;
        ctx.fillRect(x, y, 12, 5);
    }

    // Main horizontal road
    ctx.fillStyle = "#696969";
    ctx.fillRect(0, 430, WORLD_WIDTH, 140);

    // Main vertical road
    ctx.fillRect(860, 0, 180, WORLD_HEIGHT);

    // Sidewalks beside horizontal road
    ctx.fillStyle = "#c9b99a";
    ctx.fillRect(0, 410, WORLD_WIDTH, 20);
    ctx.fillRect(0, 570, WORLD_WIDTH, 20);

    // Sidewalks beside vertical road
    ctx.fillRect(840, 0, 20, WORLD_HEIGHT);
    ctx.fillRect(1040, 0, 20, WORLD_HEIGHT);

    // Horizontal road markings
    ctx.strokeStyle = "#eee6b7";
    ctx.lineWidth = 4;
    ctx.setLineDash([35, 30]);

    ctx.beginPath();
    ctx.moveTo(0, 500);
    ctx.lineTo(WORLD_WIDTH, 500);
    ctx.stroke();

    // Vertical road markings
    ctx.beginPath();
    ctx.moveTo(950, 0);
    ctx.lineTo(950, WORLD_HEIGHT);
    ctx.stroke();

    ctx.setLineDash([]);

    // Buildings in the northern neighbourhood
    drawBuilding(280, 55, 240, 145, "#b56c50", "শুঁড়ীখানা");
    drawBuilding(590, 55, 190, 145, "#d49a58", "দোকান");
    drawBuilding(1120, 55, 250, 145, "#a96e61", "বাসা");
    drawBuilding(1510, 55, 260, 145, "#c28b65", "আ-পিস");

    // Buildings in the southern neighbourhood
    drawBuilding(80, 730, 230, 165, "#c28b65", "আবাসিক হোটেল");
    drawBuilding(390, 730, 250, 165, "#a96e61", "বাসা");
    drawBuilding(1120, 730, 280, 165, "#d49a58", "ইস্কুল");
    drawBuilding(1510, 730, 260, 165, "#b56c50", "বাসা");

    // Trees around the neighbourhood
    drawTree(100, 300);
    drawTree(700, 300);
    drawTree(1200, 300);
    drawTree(1750, 300);

    drawTree(100, 680);
    drawTree(700, 680);
    drawTree(1200, 680);
    drawTree(1750, 680);
}


// Draw a simple neighbourhood building
function drawBuilding(x, y, width, height, color, label) {
    // Building shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.2)";
    ctx.fillRect(x + 8, y + 8, width, height);

    // Main wall
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);

    // Roof edge
    ctx.fillStyle = "#704638";
    ctx.fillRect(x - 6, y - 10, width + 12, 14);

    // Windows
    const windowColor = "#f0d59b";

    ctx.fillStyle = windowColor;
    ctx.fillRect(x + 20, y + 30, 45, 45);
    ctx.fillRect(x + width - 65, y + 30, 45, 45);

    // Window frames
    ctx.strokeStyle = "#704638";
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 20, y + 30, 45, 45);
    ctx.strokeRect(x + width - 65, y + 30, 45, 45);

    // Window dividers
    ctx.beginPath();
    ctx.moveTo(x + 42, y + 30);
    ctx.lineTo(x + 42, y + 75);
    ctx.moveTo(x + width - 43, y + 30);
    ctx.lineTo(x + width - 43, y + 75);
    ctx.stroke();

    // Door
    ctx.fillStyle = "#704638";
    ctx.fillRect(x + width / 2 - 18, y + height - 55, 36, 55);

    // Building label
    ctx.fillStyle = "#fff4d6";
    ctx.font = "bold 14px Arial";
    ctx.textAlign = "center";
    ctx.fillText(label, x + width / 2, y + height - 65);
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

        // Draw each location according to its type
        if (object.name === "Tea Stall") {
            drawTeaStall(object.x, object.y);
        } else if (object.name === "Rickshaw Stand") {
            drawRickshawStand(object.x, object.y);
        } else if (object.name === "Local Market") {
            drawLocalMarket(object.x, object.y);
        } else if (object.name === "Newspaper Corner") {
            drawNewspaperCorner(object.x, object.y);
        } else if (object.name === "Notice Board") {
            drawNoticeBoard(object.x, object.y);
        } else if (object.name === "Notice Board") {
            drawNoticeBoard(object.x, object.y);
        } else if (object.name === "সিঁড়ির তলে বিড়ির দোকান") {
            drawBiriShop(object.x, object.y);
        } else {
            // Keep other locations unchanged for now
            ctx.fillStyle = object.color;
            ctx.fillRect(object.x - 20, object.y - 15, 40, 30);

            ctx.strokeStyle = "#292929";
            ctx.lineWidth = 2;
            ctx.strokeRect(object.x - 20, object.y - 15, 40, 30);
        }

        // Discovery marker
        if (object.questionsCompleted < object.questionLimit) {
            ctx.fillStyle = "#fff1a8";
            ctx.beginPath();
            ctx.arc(
                object.x,
                object.y - 45 + pulse,
                5,
                0,
                Math.PI * 2
            );
            ctx.fill();
        } else {
            ctx.fillStyle = "#65d68a";
            ctx.font = "bold 18px Arial";
            ctx.textAlign = "center";
            ctx.fillText("✓", object.x, object.y - 45);
        }

        // Location name
        ctx.fillStyle = "#ffffff";
        ctx.font = "12px Arial";
        ctx.textAlign = "center";
        ctx.fillText(object.name, object.x, object.y + 45);

        // Nearby highlight
        if (nearbyObject === object) {
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 3;
            ctx.strokeRect(
                object.x - 48,
                object.y - 38,
                96,
                76
            );
        }
    });
}


function drawTeaStall(x, y) {
    // Stall roof
    ctx.fillStyle = "#8b3428";
    ctx.fillRect(x - 42, y - 32, 84, 9);

    // Roof stripe
    ctx.fillStyle = "#e6bd58";
    ctx.fillRect(x - 42, y - 23, 84, 4);

    // Support poles
    ctx.fillStyle = "#70452d";
    ctx.fillRect(x - 36, y - 19, 5, 43);
    ctx.fillRect(x + 31, y - 19, 5, 43);

    // Wooden counter
    ctx.fillStyle = "#96552e";
    ctx.fillRect(x - 43, y + 8, 86, 17);

    ctx.fillStyle = "#c58a4d";
    ctx.fillRect(x - 43, y + 8, 86, 5);

    // Tea kettle
    ctx.fillStyle = "#bfc4c5";
    ctx.fillRect(x - 12, y - 5, 18, 15);

    ctx.fillStyle = "#747d80";
    ctx.fillRect(x - 9, y - 9, 12, 4);

    // Kettle handle
    ctx.strokeStyle = "#4c5051";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x - 3, y - 6, 7, Math.PI, 0);
    ctx.stroke();

    // Tea cups
    ctx.fillStyle = "#f2e5c5";
    ctx.fillRect(x + 13, y - 3, 8, 10);
    ctx.fillRect(x + 23, y - 3, 8, 10);

    // Snacks
    ctx.fillStyle = "#d9a33d";
    ctx.fillRect(x - 34, y - 2, 8, 7);
    ctx.fillRect(x - 27, y - 3, 8, 8);

    // Small signboard
    ctx.fillStyle = "#f1d89b";
    ctx.fillRect(x - 25, y - 48, 50, 12);

    ctx.fillStyle = "#713d25";
    ctx.font = "bold 9px Arial";
    ctx.textAlign = "center";
    ctx.fillText("চা ১০৳", x, y - 39);
}

function drawRickshawStand(x, y) {
    // Rickshaw rear wheel
    ctx.fillStyle = "#252525";
    ctx.beginPath();
    ctx.arc(x - 25, y + 13, 12, 0, Math.PI * 2);
    ctx.fill();

    // Rickshaw front wheel
    ctx.beginPath();
    ctx.arc(x + 30, y + 13, 12, 0, Math.PI * 2);
    ctx.fill();

    // Wheel hubs
    ctx.fillStyle = "#b8b8b8";
    ctx.beginPath();
    ctx.arc(x - 25, y + 13, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(x + 30, y + 13, 4, 0, Math.PI * 2);
    ctx.fill();

    // Rickshaw body
    ctx.fillStyle = "#247c45";
    ctx.fillRect(x - 35, y - 5, 65, 17);

    // Passenger seat
    ctx.fillStyle = "#8b302c";
    ctx.fillRect(x - 27, y - 14, 43, 10);

    // Decorative hood
    ctx.fillStyle = "#e5bd42";
    ctx.fillRect(x - 25, y - 34, 42, 5);

    ctx.fillStyle = "#d94a3d";
    ctx.fillRect(x - 20, y - 29, 32, 13);

    // Hood decorations
    ctx.fillStyle = "#f5e6a5";
    ctx.fillRect(x - 14, y - 26, 5, 5);
    ctx.fillRect(x + 1, y - 26, 5, 5);

    // Driver handle
    ctx.strokeStyle = "#292929";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 30, y - 10);
    ctx.lineTo(x + 39, y - 23);
    ctx.stroke();

    // Small front light
    ctx.fillStyle = "#fff2a3";
    ctx.fillRect(x + 35, y - 10, 7, 6);
}

function drawLocalMarket(x, y) {

    // Awning
    ctx.fillStyle = "#a83232";
    ctx.fillRect(x - 48, y - 38, 96, 10);

    // Awning stripes
    ctx.fillStyle = "#f2d27b";
    ctx.fillRect(x - 32, y - 38, 12, 10);
    ctx.fillRect(x - 8, y - 38, 12, 10);
    ctx.fillRect(x + 16, y - 38, 12, 10);

    // Support poles
    ctx.fillStyle = "#70452d";
    ctx.fillRect(x - 43, y - 28, 5, 58);
    ctx.fillRect(x + 38, y - 28, 5, 58);

    // Shop background
    ctx.fillStyle = "#e7c58b";
    ctx.fillRect(x - 40, y - 18, 80, 40);

    // Wooden counter
    ctx.fillStyle = "#87502e";
    ctx.fillRect(x - 48, y + 8, 96, 17);

    ctx.fillStyle = "#bd8250";
    ctx.fillRect(x - 48, y + 8, 96, 5);

    // Vegetable baskets
    ctx.fillStyle = "#a66b35";
    ctx.fillRect(x - 34, y - 3, 24, 12);
    ctx.fillRect(x + 10, y - 3, 24, 12);

    // Tomatoes
    ctx.fillStyle = "#d94335";
    ctx.fillRect(x - 30, y - 9, 7, 7);
    ctx.fillRect(x - 19, y - 8, 7, 7);

    // Green vegetables
    ctx.fillStyle = "#398747";
    ctx.fillRect(x + 14, y - 9, 7, 7);
    ctx.fillRect(x + 25, y - 8, 7, 7);

    // Pumpkin
    ctx.fillStyle = "#e69a35";
    ctx.fillRect(x - 4, y + 1, 12, 9);

    // Shop sign
    ctx.fillStyle = "#f5e4b5";
    ctx.fillRect(x - 27, y - 53, 54, 13);

    ctx.fillStyle = "#653c25";
    ctx.font = "bold 9px Arial";
    ctx.textAlign = "center";
    ctx.fillText("বাজার", x, y - 43);
}

function drawNewspaperCorner(x, y) {

    // Stall roof
    ctx.fillStyle = "#356b83";
    ctx.fillRect(x - 48, y - 38, 96, 10);

    // Roof border
    ctx.fillStyle = "#e5c66e";
    ctx.fillRect(x - 48, y - 28, 96, 4);

    // Support poles
    ctx.fillStyle = "#70452d";
    ctx.fillRect(x - 43, y - 24, 5, 53);
    ctx.fillRect(x + 38, y - 24, 5, 53);

    // Back wall
    ctx.fillStyle = "#d6b98a";
    ctx.fillRect(x - 39, y - 20, 78, 38);

    // Newspaper display rack
    ctx.fillStyle = "#70452d";
    ctx.fillRect(x - 34, y - 14, 68, 27);

    // Newspaper 1
    ctx.fillStyle = "#f5f0dc";
    ctx.fillRect(x - 29, y - 11, 17, 21);

    ctx.fillStyle = "#263d56";
    ctx.fillRect(x - 26, y - 8, 11, 3);

    ctx.fillStyle = "#777777";
    ctx.fillRect(x - 26, y - 2, 10, 2);
    ctx.fillRect(x - 26, y + 2, 10, 2);

    // Newspaper 2
    ctx.fillStyle = "#fff9e9";
    ctx.fillRect(x - 8, y - 11, 17, 21);

    ctx.fillStyle = "#a93232";
    ctx.fillRect(x - 5, y - 8, 11, 4);

    ctx.fillStyle = "#777777";
    ctx.fillRect(x - 5, y - 1, 11, 2);
    ctx.fillRect(x - 5, y + 3, 11, 2);

    // Newspaper 3
    ctx.fillStyle = "#f5f0dc";
    ctx.fillRect(x + 13, y - 11, 16, 21);

    ctx.fillStyle = "#34734b";
    ctx.fillRect(x + 16, y - 8, 10, 3);

    ctx.fillStyle = "#777777";
    ctx.fillRect(x + 16, y - 2, 10, 2);
    ctx.fillRect(x + 16, y + 2, 10, 2);

    // Counter
    ctx.fillStyle = "#87502e";
    ctx.fillRect(x - 48, y + 13, 96, 14);

    ctx.fillStyle = "#bd8250";
    ctx.fillRect(x - 48, y + 13, 96, 4);

    // Stacked newspapers
    ctx.fillStyle = "#f5f0dc";
    ctx.fillRect(x - 32, y + 7, 19, 5);

    ctx.fillStyle = "#d8d0bb";
    ctx.fillRect(x - 30, y + 4, 19, 4);

    // Signboard
    ctx.fillStyle = "#f5e4b5";
    ctx.fillRect(x - 32, y - 54, 64, 14);

    ctx.fillStyle = "#263d56";
    ctx.font = "bold 10px Arial";
    ctx.textAlign = "center";
    ctx.fillText("আজকের খবর", x, y - 44);
}

function drawNoticeBoard(x, y) {

    // Wooden support posts
    ctx.fillStyle = "#70452d";
    ctx.fillRect(x - 35, y + 10, 7, 45);
    ctx.fillRect(x + 28, y + 10, 7, 45);

    // Wooden outer frame
    ctx.fillStyle = "#754326";
    ctx.fillRect(x - 47, y - 42, 94, 65);

    // Inner board
    ctx.fillStyle = "#c69b65";
    ctx.fillRect(x - 40, y - 35, 80, 51);

    // Main heading background
    ctx.fillStyle = "#a83232";
    ctx.fillRect(x - 39, y - 34, 78, 13);

    // Heading
    ctx.fillStyle = "#fff4d6";
    ctx.font = "bold 9px Arial";
    ctx.textAlign = "center";
    ctx.fillText("জনসাধারণের", x, y - 26);

    // Notice 1
    ctx.fillStyle = "#fff8e5";
    ctx.fillRect(x - 33, y - 16, 29, 26);

    ctx.fillStyle = "#293e59";
    ctx.fillRect(x - 29, y - 12, 21, 3);
    ctx.fillRect(x - 29, y - 5, 17, 2);
    ctx.fillRect(x - 29, y, 20, 2);
    ctx.fillRect(x - 29, y + 5, 14, 2);

    // Notice 2
    ctx.fillStyle = "#e9d8a5";
    ctx.fillRect(x + 5, y - 17, 29, 27);

    ctx.fillStyle = "#a83232";
    ctx.fillRect(x + 9, y - 13, 21, 3);
    ctx.fillRect(x + 9, y - 6, 17, 2);
    ctx.fillRect(x + 9, y - 1, 20, 2);
    ctx.fillRect(x + 9, y + 4, 13, 2);

    // Small pinned poster
    ctx.fillStyle = "#6b9b76";
    ctx.fillRect(x - 7, y - 3, 13, 16);

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x - 4, y, 7, 2);
    ctx.fillRect(x - 4, y + 5, 7, 2);

    // Red drawing pins
    ctx.fillStyle = "#c83232";

    ctx.beginPath();
    ctx.arc(x - 29, y - 14, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(x + 28, y - 15, 2, 0, Math.PI * 2);
    ctx.fill();

    // Bottom wooden border
    ctx.fillStyle = "#4e3020";
    ctx.fillRect(x - 47, y + 17, 94, 6);
}

function drawBiriShop(x, y) {

    // Staircase behind the shop
    ctx.fillStyle = "#77716a";

    ctx.fillRect(x - 42, y - 52, 12, 9);
    ctx.fillRect(x - 30, y - 43, 12, 9);
    ctx.fillRect(x - 18, y - 34, 12, 9);
    ctx.fillRect(x - 6, y - 25, 12, 9);
    ctx.fillRect(x + 6, y - 16, 12, 9);

    // Dark underside of staircase
    ctx.fillStyle = "#4b4038";

    ctx.beginPath();
    ctx.moveTo(x - 42, y - 43);
    ctx.lineTo(x + 20, y - 4);
    ctx.lineTo(x + 20, y + 13);
    ctx.lineTo(x - 42, y - 26);
    ctx.closePath();
    ctx.fill();

    // Shop background
    ctx.fillStyle = "#d6b98a";
    ctx.fillRect(x - 39, y - 22, 78, 43);

    // Shelves
    ctx.fillStyle = "#70452d";
    ctx.fillRect(x - 34, y - 15, 68, 5);
    ctx.fillRect(x - 34, y - 1, 68, 5);

    // Packets
    const packetColors = [
        "#d84b3e",
        "#e6c34f",
        "#477d58",
        "#5b6fa8"
    ];

    packetColors.forEach(function(color, index) {
        ctx.fillStyle = color;

        ctx.fillRect(x - 29 + index * 16, y - 28, 10, 12);
        ctx.fillRect(x - 29 + index * 16, y - 12, 10, 10);
    });

    // Glass jars
    ctx.fillStyle = "rgba(225, 238, 225, 0.9)";
    ctx.fillRect(x - 27, y + 7, 12, 12);
    ctx.fillRect(x + 15, y + 7, 12, 12);

    ctx.fillStyle = "#bd8a3e";
    ctx.fillRect(x - 25, y + 11, 8, 6);
    ctx.fillRect(x + 17, y + 11, 8, 6);

    // Wooden counter
    ctx.fillStyle = "#87502e";
    ctx.fillRect(x - 46, y + 20, 92, 12);

    ctx.fillStyle = "#bd8250";
    ctx.fillRect(x - 46, y + 20, 92, 4);

    // Bengali signboard
    ctx.fillStyle = "#f5e4b5";
    ctx.fillRect(x - 36, y - 55, 72, 14);

    ctx.strokeStyle = "#70452d";
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 36, y - 55, 72, 14);

    ctx.fillStyle = "#653c25";
    ctx.font = "bold 9px Arial";
    ctx.textAlign = "center";

    ctx.fillText("বিড়ির দোকান", x, y - 45);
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


function selectAnswer(selectedIndex) {
    if (answered) return;

    answered = true;

    console.log("Active question index:", activeQuestionIndex);
    console.log("Selected questions length:", selectedQuestions.length);
    console.log("Active object:", activeObject);

    const question = selectedQuestions[activeQuestionIndex];

    console.log("Question found:", question);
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
    updateCamera();
    checkNearbyObjects();

    // Draw the world from the camera's viewpoint
    ctx.save();
    ctx.translate(-camera.x, -camera.y);

    drawEnvironment();
    drawObjects();
    drawPlayer();
    drawInteractionPrompt();

    ctx.restore();

    requestAnimationFrame(gameLoop);
}

// ===================================
// MOBILE JOYSTICK CONTROLS
// ===================================

const joystick = document.getElementById("joystick");
const joystickKnob = document.getElementById("joystickKnob");

if (joystick && joystickKnob) {

    let joystickPointerId = null;

    function updateJoystick(event) {
        const rect = joystick.getBoundingClientRect();

        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        let x = event.clientX - centerX;
        let y = event.clientY - centerY;

        const maxDistance = 29;
        const distance = Math.sqrt(x * x + y * y);

        if (distance > maxDistance) {
            x = (x / distance) * maxDistance;
            y = (y / distance) * maxDistance;
        }

        joystickKnob.style.transform =
            `translate(${x}px, ${y}px)`;

        touchDirectionX = x / maxDistance;
        touchDirectionY = y / maxDistance;

        if (Math.abs(touchDirectionX) < 0.12) {
            touchDirectionX = 0;
        }

        if (Math.abs(touchDirectionY) < 0.12) {
            touchDirectionY = 0;
        }
    }

    function resetJoystick() {
        joystickPointerId = null;

        touchDirectionX = 0;
        touchDirectionY = 0;

        joystickKnob.style.transform = "translate(0, 0)";
    }

    joystick.addEventListener("pointerdown", function(event) {
        event.preventDefault();

        joystickPointerId = event.pointerId;
        joystick.setPointerCapture(event.pointerId);

        updateJoystick(event);
    });

    joystick.addEventListener("pointermove", function(event) {
        if (event.pointerId === joystickPointerId) {
            event.preventDefault();
            updateJoystick(event);
        }
    });

    joystick.addEventListener("pointerup", resetJoystick);
    joystick.addEventListener("pointercancel", resetJoystick);
}

// Mobile interaction button

const interactButton = document.getElementById("interactButton");

if (interactButton) {
    interactButton.addEventListener("click", function(event) {
        event.preventDefault();

        if (
            !questionOpen &&
            !gameFinished &&
            nearbyObject &&
            nearbyObject.questionsCompleted < nearbyObject.questionLimit
        ) {
            openQuestion();
        }
    });
}

startRound();
gameLoop();
