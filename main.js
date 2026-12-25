// ============================================================
// CHANGE THIS NAME EVERY TIME BEFORE YOU SHARE THE LINK:
const RECIPIENT_NAME = "Pramod";
// ============================================================

let currentMode = "look";
let timeState = 0; // 0 = Night, 1 = Dusk, 2 = Day
let fireworksEnabled = true;
let clock = new THREE.Clock();

// Walk Mode Controls
const keys = {};
let walkYaw = Math.PI;
let walkPitch = 0;
let isDragging = false;
let prevMouse = { x: 0, y: 0 };

window.addEventListener("DOMContentLoaded", () => {
    document.getElementById("recipient-header").textContent = RECIPIENT_NAME;
    init3DVillage(RECIPIENT_NAME);
    setupWalkInputs();
    animate();
});

// Switch Between the 4 Camera Modes
function setMode(mode) {
    currentMode = mode;
    document.querySelectorAll(".mode-btn").forEach(b => b.classList.remove("active"));
    document.getElementById(`mode-${mode}`).classList.add("active");

    const walkHint = document.getElementById("walk-hint");
    walkHint.classList.toggle("hidden", mode !== "walk");

    if (mode === "look") {
        controls.enabled = true;
        controls.autoRotate = true;
        camera.position.set(0, 26, 52);
        controls.target.set(0, 4, 0);
    } else {
        controls.enabled = false;
        controls.autoRotate = false;
    }

    if (mode === "walk") {
        camera.position.set(0, 2.2, 24);
        walkYaw = 0;
        walkPitch = 0;
    }
}

// Toggle Night -> Dusk -> Day
function cycleTimeOfDay() {
    timeState = (timeState + 1) % 3;
    const btn = document.getElementById("btn-time");

    if (timeState === 0) {
        btn.innerHTML = "🌙 Night";
        scene.background = new THREE.Color(0x0b162c);
        scene.fog.color.setHex(0x0b162c);
        ambientLight.intensity = 0.55;
        sunLight.intensity = 0.8;
    } else if (timeState === 1) {
        btn.innerHTML = "🌅 Dusk";
        scene.background = new THREE.Color(0x3b1d4a);
        scene.fog.color.setHex(0x3b1d4a);
        ambientLight.intensity = 0.85;
        sunLight.color.setHex(0xff9e6d);
        sunLight.intensity = 1.1;
    } else {
        btn.innerHTML = "☀️ Day";
        scene.background = new THREE.Color(0x7dd3fc);
        scene.fog.color.setHex(0xbae6fd);
        ambientLight.intensity = 1.2;
        sunLight.color.setHex(0xffffff);
        sunLight.intensity = 1.4;
    }
}

// Toggle Fireworks
function toggleFireworks() {
    fireworksEnabled = !fireworksEnabled;
    document.getElementById("btn-fireworks").innerHTML = fireworksEnabled
        ? "🎆 Fireworks: ON"
        : "🎆 Fireworks: OFF";
}

// Walk Mode Keyboard & Mouse Look/Zoom
function setupWalkInputs() {
    window.addEventListener("keydown", e => { keys[e.key.toLowerCase()] = true; });
    window.addEventListener("keyup", e => { keys[e.key.toLowerCase()] = false; });

    window.addEventListener("mousedown", e => {
        isDragging = true;
        prevMouse = { x: e.clientX, y: e.clientY };
    });
    window.addEventListener("mouseup", () => { isDragging = false; });
    window.addEventListener("mousemove", e => {
        if (!isDragging || currentMode !== "walk") return;
        walkYaw -= (e.clientX - prevMouse.x) * 0.004;
        walkPitch = Math.max(-0.6, Math.min(0.6, walkPitch - (e.clientY - prevMouse.y) * 0.004));
        prevMouse = { x: e.clientX, y: e.clientY };
    });

    // Zoom in/out via scroll wheel in Walk mode
    window.addEventListener("wheel", e => {
        if (currentMode !== "walk") return;
        camera.fov = Math.max(30, Math.min(85, camera.fov + e.deltaY * 0.03));
        camera.updateProjectionMatrix();
    });
}

// Main 3D Animation Loop
function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    // Rotate Tree Star & Funfair Rides
    if (starMesh) starMesh.rotation.y = t * 1.5;
    if (ferrisWheel) ferrisWheel.rotation.z = t * 0.35;
    if (carousel) carousel.rotation.y = t * 0.7;

    // Move Villagers Along Circular Paths with Bobbing Step
    villagers.forEach(v => {
        v.angle += v.speed * 0.015;
        v.mesh.position.x = Math.cos(v.angle) * v.radius;
        v.mesh.position.z = Math.sin(v.angle) * v.radius;
        v.mesh.position.y = Math.abs(Math.sin(t * 6 + v.phase)) * 0.18;
        v.mesh.rotation.y = -v.angle + (v.speed > 0 ? 0 : Math.PI);
    });

    // Move Train Around Circular Track
    const trainAngle = t * 0.28;
    const trackR = 27.5;
    trainGroup.position.set(Math.cos(trainAngle) * trackR, 0, Math.sin(trainAngle) * trackR);
    trainGroup.rotation.y = -trainAngle;

    // Move Santa Sleigh in Sky Above Village
    const santaAngle = -t * 0.32;
    const skyR = 22;
    santaGroup.position.set(
        Math.cos(santaAngle) * skyR,
        20 + Math.sin(t * 2) * 1.5,
        Math.sin(santaAngle) * skyR
    );
    santaGroup.rotation.y = -santaAngle + Math.PI;

    // Camera Mode Handling
    if (currentMode === "look") {
        controls.update();
    } else if (currentMode === "walk") {
        const speed = 0.22;
        const forward = new THREE.Vector3(-Math.sin(walkYaw), 0, -Math.cos(walkYaw));
        const right = new THREE.Vector3(Math.cos(walkYaw), 0, -Math.sin(walkYaw));

        if (keys["w"] || keys["arrowup"]) camera.position.addScaledVector(forward, speed);
        if (keys["s"] || keys["arrowdown"]) camera.position.addScaledVector(forward, -speed);
        if (keys["a"] || keys["arrowleft"]) camera.position.addScaledVector(right, -speed);
        if (keys["d"] || keys["arrowright"]) camera.position.addScaledVector(right, speed);

        // Keep player inside village boundary
        const dist = Math.hypot(camera.position.x, camera.position.z);
        if (dist > 37) {
            camera.position.x *= 37 / dist;
            camera.position.z *= 37 / dist;
        }

        const lookTarget = new THREE.Vector3(
            camera.position.x - Math.sin(walkYaw),
            camera.position.y + Math.sin(walkPitch),
            camera.position.z - Math.cos(walkYaw)
        );
        camera.lookAt(lookTarget);
    } else if (currentMode === "train") {
        // Ride inside the train looking forward along the track
        const camOffset = new THREE.Vector3(0, 3.1, 0.5).applyAxisAngle(new THREE.Vector3(0, 1, 0), -trainAngle);
        camera.position.copy(trainGroup.position).add(camOffset);

        const nextAngle = trainAngle + 0.25;
        camera.lookAt(Math.cos(nextAngle) * trackR, 2.5, Math.sin(nextAngle) * trackR);
    } else if (currentMode === "santa") {
        // Ride inside Santa's sleigh looking down over the village
        const sleighOffset = new THREE.Vector3(0, 2.4, -2.5).applyAxisAngle(new THREE.Vector3(0, 1, 0), -santaAngle + Math.PI);
        camera.position.copy(santaGroup.position).add(sleighOffset);
        camera.lookAt(0, 5, 0);
    }

    // Snowfall Update
    if (snowParticles) {
        const pos = snowParticles.geometry.attributes.position.array;
        for (let i = 1; i < pos.length; i += 3) {
            pos[i] -= 0.08;
            if (pos[i] < 0) pos[i] = 55;
        }
        snowParticles.geometry.attributes.position.needsUpdate = true;
    }

    // Fireworks Update
    if (fireworksEnabled && Math.random() < 0.03) {
        spawnFirework();
    }
    for (let i = fireworks.length - 1; i >= 0; i--) {
        const fw = fireworks[i];
        const pos = fw.points.geometry.attributes.position.array;
        for (let j = 0; j < fw.velocities.length; j++) {
            pos[j * 3] += fw.velocities[j].x;
            pos[j * 3 + 1] += fw.velocities[j].y;
            pos[j * 3 + 2] += fw.velocities[j].z;
            fw.velocities[j].y -= 0.008;
        }
        fw.points.geometry.attributes.position.needsUpdate = true;
        fw.life -= 0.018;
        fw.points.material.opacity = fw.life;

        if (fw.life <= 0) {
            scene.remove(fw.points);
            fireworks.splice(i, 1);
        }
    }

    renderer.render(scene, camera);
}
