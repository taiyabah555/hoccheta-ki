
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const messageBox = document.getElementById("message");

const player = {
    x: 480,
    y: 450,
    width: 26,
    height: 34,
    speed: 3
};

const keys = {};

let nearbyObject = null;
let discoveredCount = 0;
let messageOpen = false;

const objects = [
    {
        x: 150,
        y: 155,
        name: "Tea Stall",
        description: "এক কাপ চা, আর এক কাপ জাতীয় আলোচনা!",
        discovered: false,
        color: "#d97736"
    },
    {
        x: 790,
        y: 175,
        name: "Rickshaw",
        description: "দেশের রাস্তায় রিকশার গল্প কখনো শেষ হয় না!",
        discovered: false,
        color: "#e5b83d"
    },
    {
        x: 260,
        y: 430,
        name: "Newspaper",
        description: "আজকের খবর, কালকের বিতর্ক!",
        discovered: false,
        color: "#eeeeee"
    },
    {
        x: 700,
        y: 430,
        name: "Notice Board",
        description: "নোটিশটা পড়েছেন, নাকি শুধু শেয়ার করেছেন?",
        discovered: false,
        color: "#65a56a"
    }
];

// Keyboard input
document.addEventListener("keydown", function(event) {
    const key = event.key.toLowerCase();

    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) {
        event.preventDefault();
    }

    if (key === "escape" && messageOpen) {
        hideMessage();
        return;
    }

    if (key === "e" && !event.repeat && !messageOpen && nearbyObject) {
        discoverObject(nearbyObject);
        return;
    }

    if (!messageOpen) {
        keys[key] = true;
    }
});

document.addEventListener("keyup", function(event) {
    keys[event.key.toLowerCase()] = false;
});

function movePlayer() {
    if (messageOpen) return;

    let dx = 0;
    let dy = 0;

    if (keys["w"] || keys["arrowup"]) dy -= 1;
    if (keys["s"] || keys["arrowdown"]) dy += 1;
    if (keys["a"] || keys["arrowleft"]) dx -= 1;
    if (keys["d"] || keys["arrowright"]) dx += 1;

    // Normalize diagonal movement
    if (dx !== 0 && dy !== 0) {
        dx *= 0.707;
        dy *= 0.707;
    }

    player.x += dx * player.speed;
    player.y += dy * player.speed;

    player.x = Math.max(18, Math.min(canvas.width - 18, player.x));
    player.y = Math.max(35, Math.min(canvas.height - 18, player.y));
}

function drawEnvironment() {
    // Grass
    ctx.fillStyle = "#71965c";
    ctx.fillRect(0, 0, 960, 540);

    // Decorative grass patches
    ctx.fillStyle = "#82a96c";

    for (let i = 0; i < 45; i++) {
        const x = (i * 137) % 950;
        const y = (i * 83) % 530;
        ctx.fillRect(x, y, 12, 5);
    }

    // Road
    ctx.fillStyle = "#696969";
    ctx.fillRect(0, 225, 960, 165);

    // Road borders
    ctx.fillStyle = "#d2c3a0";
    ctx.fillRect(0, 210, 960, 15);
    ctx.fillRect(0, 390, 960, 15);

    // Road markings
    ctx.strokeStyle = "#eee6b7";
    ctx.lineWidth = 4;
    ctx.setLineDash([30, 25]);

    ctx.beginPath();
    ctx.moveTo(0, 307);
    ctx.lineTo(960, 307);
    ctx.stroke();

    ctx.setLineDash([]);

    // Building
    ctx.fillStyle = "#b56c50";
    ctx.fillRect(335, 35, 290, 130);

    ctx.fillStyle = "#f0d59b";
    ctx.fillRect(355, 65, 65, 55);
    ctx.fillRect(450, 65, 65, 55);
    ctx.fillRect(545, 65, 55, 100);

    // Building roof
    ctx.fillStyle = "#704638";
    ctx.fillRect(325, 25, 310, 15);

    // Shop sign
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

function drawObjects() {
    objects.forEach(function(object) {
        if (object.discovered) return;

        ctx.fillStyle = object.color;
        ctx.fillRect(object.x - 22, object.y - 18, 44, 36);

        ctx.strokeStyle = "#222";
        ctx.lineWidth = 2;
        ctx.strokeRect(object.x - 22, object.y - 18, 44, 36);

        ctx.fillStyle = "#fff";
        ctx.font = "13px Arial";
        ctx.textAlign = "center";
        ctx.fillText(object.name, object.x, object.y + 33);
    });
}

function drawPlayer() {
    // Body
    ctx.fillStyle = "#2868b2";
    ctx.fillRect(player.x - 13, player.y - 5, 26, 25);

    // Head
    ctx.fillStyle = "#e7b68d";
    ctx.beginPath();
    ctx.arc(player.x, player.y - 15, 11, 0, Math.PI * 2);
    ctx.fill();

    // Hair
    ctx.fillStyle = "#29201b";
    ctx.fillRect(player.x - 10, player.y - 25, 20, 5);

    // Eyes
    ctx.fillStyle = "#222";
    ctx.fillRect(player.x - 5, player.y - 17, 3, 3);
    ctx.fillRect(player.x + 3, player.y - 17, 3, 3);
}

function checkNearbyObjects() {
    nearbyObject = null;

    if (messageOpen) return;

    let closestDistance = 55;

    objects.forEach(function(object) {
        if (object.discovered) return;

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
    if (!nearbyObject || messageOpen) return;

    ctx.fillStyle = "#fff";
    ctx.font = "bold 16px Arial";
    ctx.textAlign = "center";

    ctx.fillText("Press E to discover", player.x, player.y - 38);
}

function drawHUD() {
    ctx.fillStyle = "rgba(20, 20, 20, 0.8)";
    ctx.fillRect(15, 15, 190, 38);

    ctx.fillStyle = "#fff";
    ctx.font = "bold 15px Arial";
    ctx.textAlign = "left";

    ctx.fillText(
        "Discovered: " + discoveredCount + "/" + objects.length,
        28,
        39
    );
}

function discoverObject(object) {
    object.discovered = true;
    discoveredCount++;

    showMessage(object.description);

    if (discoveredCount === objects.length) {
        setTimeout(function() {
            showMessage("সবকিছু খুঁজে ফেলেছেন! কিন্তু আসল রহস্য এখনো বাকি...");
        }, 100);
    }
}

function showMessage(text) {
    messageBox.textContent = text;
    messageBox.classList.remove("hidden");
    messageOpen = true;
}

function hideMessage() {
    messageBox.classList.add("hidden");
    messageOpen = false;
}

function gameLoop() {
    movePlayer();
    checkNearbyObjects();

    drawEnvironment();
    drawObjects();
    drawPlayer();
    drawInteractionPrompt();
    drawHUD();

    requestAnimationFrame(gameLoop);
}

gameLoop();
