// ============================================================
// CHANGE THIS NAME EVERY TIME BEFORE YOU SHARE THE LINK:
const RECIPIENT_NAME = "Pramod Niwas";
// ============================================================

let currentMode = "look";
let timeState = 0; // 0 = Night, 1 = Dusk, 2 = Day
let fireworksEnabled = true;
let clock = new THREE.Clock();

// Walk Mode & 360° Joystick State
const keys = {};
let walkYaw = 0;
let walkPitch = 0;
let isLooking = false;
let prevPointer = { x: 0, y: 0 };

let joyActive = false;
let joyVector = { x: 0, y: 0 }; // Normalized -1 to 1 in 360 degrees

window.addEventListener("DOMContentLoaded", () => {
    document.getElementById("recipient-header").textContent = RECIPIENT_NAME;
    init3DVillage(RECIPIENT_NAME);
    setupWalkInputs();
    setupJoystick();
    animate();
});

// Switch Between the 4 Camera Modes
function setMode(mode) {
    currentMode = mode;
    document.querySelectorAll(".mode-btn").forEach(b => b.classList.remove("active"));
    document.getElementById(`mode-${mode}`).classList.add("active");

    const isWalk = mode === "walk";
    document.getElementById("walk-hint").classList.toggle("hidden", !isWalk);
    document.getElementById("walk-controls").classList.toggle("hidden", !isWalk);

    if (mode === "look") {
        controls.enabled = true;
        controls.autoRotate = true;
        camera.fov = 60;
        camera.updateProjectionMatrix();
        camera.position.set(0, 26, 52);
        controls.target.set(0, 4, 0);
    } else {
        controls.enabled = false;
        controls.autoRotate = false;
    }

    if (isWalk) {
        camera.position.set(0, 2.2, 24);
        walkYaw = 0;
        walkPitch = 0;
    }
}

// Zoom In / Out Helper for Walk Mode
function adjustWalkZoom(delta) {
    if (currentMode !== "walk") return;
    camera.fov = Math.max(30, Math.min(85, camera.fov + delta));
    camera.updateProjectionMatrix();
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

// 360° Circular Joystick Controller (Touch + Mouse)
function setupJoystick() {
    const base = document.getElementById("joystick-base");
    const knob = document.getElementById("joystick-knob");
    const maxRadius = 35;

    function updateJoystick(clientX, clientY) {
        const rect = base.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        let dx = clientX - centerX;
        let dy = clientY - centerY;
        const distance = Math.hypot(dx, dy);

        if (distance > maxRadius) {
            dx = (dx / distance) * maxRadius;
            dy = (dy / distance) * maxRadius;
        }

        knob.style.transform = `translate(${dx}px, ${dy}px)`;
        joyVector.x = dx / maxRadius;
        joyVector.y = dy / maxRadius;
    }

    function resetJoystick() {
        joyActive = false;
        joyVector = { x: 0, y: 0 };
        knob.style.transform = `translate(0px, 0px)`;
    }

    // Mouse Events
    base.addEventListener("mousedown", e => {
        e.stopPropagation();
        joyActive = true;
        updateJoystick(e.clientX, e.clientY);
    });
    window.addEventListener("mousemove", e => {
        if (joyActive) updateJoystick(e.clientX, e.clientY);
    });
    window.addEventListener("mouseup", () => {
        if (joyActive) resetJoystick();
    });

    // Touch Events
    base.addEventListener("touchstart", e => {
        e.stopPropagation();
        joyActive = true;
        const t = e.touches[0];
        updateJoystick(t.clientX, t.clientY);
    }, { passive: false });

    base.addEventListener("touchmove", e => {
        e.preventDefault();
        e.stopPropagation();
        if (joyActive) {
            const t = e.touches[0];
            updateJoystick(t.clientX, t.clientY);
        }
    }, { passive: false });

    base.addEventListener("touchend", resetJoystick);
    base.addEventListener("touchcancel", resetJoystick);
}

// Walk Mode Keyboard & 360° Camera Look (Mouse + Touch)
function setupWalkInputs() {
    const canvas = document.getElementById("canvas-container");

    window.addEventListener("keydown", e => { keys[e.key.toLowerCase()] = true; });
    window.addEventListener("keyup", e => { keys[e.key.toLowerCase()] = false; });

    // Mouse Drag Look
    canvas.addEventListener("mousedown", e => {
        isLooking = true;
        prevPointer = { x: e.clientX, y: e.clientY };
    });
    window.addEventListener("mouseup", () => { isLooking = false; });
    window.addEventListener("mousemove", e => {
        if (!isLooking || currentMode !== "walk" || joyActive) return;
        walkYaw -= (e.clientX - prevPointer.x) * 0.0045;
        walkPitch = Math.max(-0.65, Math.min(0.65, walkPitch - (e.clientY - prevPointer.y) * 0.0045));
        prevPointer = { x: e.clientX, y: e.clientY };
    });

    // Touch Drag Look
    canvas.addEventListener("touchstart", e => {
        if (currentMode !== "walk") return;
        isLooking = true;
        prevPointer = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }, { passive: true });

    canvas.addEventListener("touchmove", e => {
        if (!isLooking || currentMode !== "walk" || joyActive) return;
        const t = e.touches[0];
        walkYaw -= (t.clientX - prevPointer.x) * 0.0055;
        walkPitch = Math.max(-0.65, Math.min(0.65, walkPitch - (t.clientY - prevPointer.y) * 0.0055));
        prevPointer = { x: t.clientX, y: t.clientY };
    }, { passive: true });

    canvas.addEventListener("touchend", () => { isLooking = false; });

    // Scroll Wheel Zoom
    window.addEventListener("wheel", e => {
        if (currentMode === "walk") adjustWalkZoom(e.deltaY * 0.03);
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

        // Keyboard movement
        if (keys["w"] || keys["arrowup"]) camera.position.addScaledVector(forward, speed);
        if (keys["s"] || keys["arrowdown"]) camera.position.addScaledVector(forward, -speed);
        if (keys["a"] || keys["arrowleft"]) camera.position.addScaledVector(right, -speed);
        if (keys["d"] || keys["arrowright"]) camera.position.addScaledVector(right, speed);

        // 360° Joystick movement
        if (Math.abs(joyVector.x) > 0.05 || Math.abs(joyVector.y) > 0.05) {
            camera.position.addScaledVector(forward, -joyVector.y * speed);
            camera.position.addScaledVector(right, joyVector.x * speed);
        }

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
        const camOffset = new THREE.Vector3(0, 3.1, 0.5).applyAxisAngle(new THREE.Vector3(0, 1, 0), -trainAngle);
        camera.position.copy(trainGroup.position).add(camOffset);

        const nextAngle = trainAngle + 0.25;
        camera.lookAt(Math.cos(nextAngle) * trackR, 2.5, Math.sin(nextAngle) * trackR);
    } else if (currentMode === "santa") {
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
