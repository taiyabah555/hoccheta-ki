const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const messageBox = document.getElementById("message");

// Player
const player = {
    x: 480,
    y: 400,
    width: 28,
    height: 36,
    speed: 3
};

// Keyboard controls
const keys = {};

// Game objects
const objects = [
    {
        x: 180,
        y: 170,
        name: "Tea Stall",
        color: "#d97736",
        description: "এক কাপ চা, আর এক কাপ জাতীয় আলোচনা!"
    },
    {
        x: 750,
        y: 170,
        name: "Rickshaw",
        color: "#e5b83d",
        description: "দেশের রাস্তায় রিকশার গল্প কখনো শেষ হয় না!"
    },
    {
        x: 300,
        y: 410,
        name: "Newspaper",
        color: "#eeeeee",
        description: "আজকের খবর, কালকের বিতর্ক!"
    },
    {
        x: 690,
        y: 390,
        name: "Notice Board",
        color: "#65a56a",
        description: "এখানে কী লেখা আছে, সেটা জানার আগ্রহই বিপজ্জনক!"
    }
];

let nearbyObject = null;

// Keyboard input
document.addEventListener("keydown", function (event) {
    const key = event.key.toLowerCase();

    if (
        ["arrowup", "arrowdown", "arrowleft", "arrowright", " "]
        .includes(key)
    ) {
        event.preventDefault();
    }

    keys[key] = true;

    if (key === "e" && nearbyObject) {
        showMessage(nearbyObject.description);
    }

    if (key === "escape") {
        hideMessage();
    }
});

document.addEventListener("keyup", function (event) {
    keys[event.key.toLowerCase()] = false;
});

// Player movement
function movePlayer() {
    if (keys["w"] || keys["arrowup"]) {
        player.y -= player.speed;
    }

    if (keys["s"] || keys["arrowdown"]) {
        player.y += player.speed;
    }

    if (keys["a"] || keys["arrowleft"]) {
        player.x -= player.speed;
    }

    if (keys["d"] || keys["arrowright"]) {
        player.x += player.speed;
    }

    // Keep player inside the game area
    player.x = Math.max(
        player.width / 2,
        Math.min(canvas.width - player.width / 2, player.x)
    );

    player.y = Math.max(
        player.height / 2,
        Math.min(canvas.height - player.height / 2, player.y)
    );
}

// Draw the environment
function drawEnvironment() {
    // Grass / ground
    ctx.fillStyle = "#71965c";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Main road
    ctx.fillStyle = "#777777";
    ctx.fillRect(0, 230, canvas.width, 160);

    // Road markings
    ctx.strokeStyle = "#eeeeaa";
    ctx.lineWidth = 4;
    ctx.setLineDash([25, 20]);

    ctx.beginPath();
    ctx.moveTo(0, 310);
    ctx.lineTo(canvas.width, 310);
    ctx.stroke();

    ctx.setLineDash([]);

    // Sidewalks
    ctx.fillStyle = "#c6b99b";
    ctx.fillRect(0, 210, canvas.width, 20);
    ctx.fillRect(0, 390, canvas.width, 20);

    // Decorative trees
    drawTree(80, 100);
    drawTree(880, 110);
    drawTree(90, 460);
    drawTree(870, 465);

    // Decorative buildings
    ctx.fillStyle = "#b56c50";
    ctx.fillRect(350, 35, 240, 100);

    ctx.fillStyle = "#f0d59b";
    ctx.fillRect(375, 55, 55, 45);
    ctx.fillRect(460, 55, 55, 45);
    ctx.fillRect(545, 55, 25, 80);
}

function drawTree(x, y) {
    ctx.fillStyle = "#65452d";
    ctx.fillRect(x - 7, y, 14, 35);

    ctx.fillStyle = "#245d37";
    ctx.beginPath();
    ctx.arc(x, y, 25, 0, Math.PI * 2);
    ctx.fill();
}

// Draw objects
function drawObjects() {
    objects.forEach(function (object) {
        ctx.fillStyle = object.color;
        ctx.fillRect(object.x - 22, object.y - 18, 44, 36);

        ctx.strokeStyle = "#222222";
        ctx.lineWidth = 2;
        ctx.strokeRect(object.x - 22, object.y - 18, 44, 36);

        ctx.fillStyle = "#ffffff";
        ctx.font = "13px Arial";
        ctx.textAlign = "center";
        ctx.fillText(object.name, object.x, object.y + 32);
    });
}

// Draw player
function drawPlayer() {
    // Body
    ctx.fillStyle = "#2868b2";
    ctx.fillRect(
        player.x - player.width / 2,
        player.y - player.height / 2,
        player.width,
        player.height
    );

    // Head
    ctx.fillStyle = "#e7b68d";
    ctx.beginPath();
    ctx.arc(player.x, player.y - 22, 12, 0, Math.PI * 2);
    ctx.fill();

    // Eyes
    ctx.fillStyle = "#222222";
    ctx.fillRect(player.x - 5, player.y - 25, 3, 3);
    ctx.fillRect(player.x + 3, player.y - 25, 3, 3);
}

// Find the nearest object
function checkNearbyObjects() {
    nearbyObject = null;

    let closestDistance = 65;

    objects.forEach(function (object) {
        const dx = player.x - object.x;
        const dy = player.y - object.y;

        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < closestDistance) {
            closestDistance = distance;
            nearbyObject = object;
        }
    });
}

// Interaction prompt
function drawInteractionPrompt() {
    if (nearbyObject) {
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 16px Arial";
        ctx.textAlign = "center";

        ctx.fillText(
            "Press E to interact",
            player.x,
            player.y - 45
        );
    }
}

// Show and hide messages
function showMessage(text) {
    messageBox.textContent = text;
    messageBox.classList.remove("hidden");
}

function hideMessage() {
    messageBox.classList.add("hidden");
}

// Main game loop
function gameLoop() {
    movePlayer();
    checkNearbyObjects();

    drawEnvironment();
    drawObjects();
    drawPlayer();
    drawInteractionPrompt();

    requestAnimationFrame(gameLoop);
}

// Start game
gameLoop();