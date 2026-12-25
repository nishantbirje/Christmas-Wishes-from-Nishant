let scene, camera, renderer, controls;
let trainGroup, santaGroup, ferrisWheel, carousel, starMesh;
let villagers = [];
let fireworks = [];
let snowParticles;
let ambientLight, sunLight, skyMesh;

function init3DVillage(recipientName) {
    const container = document.getElementById("canvas-container");

    // 1. Scene & Camera
    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0b162c, 0.0085);

    camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 500);
    camera.position.set(0, 26, 52);

    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    container.appendChild(renderer.domElement);

    // OrbitControls for "Look" mode
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.minDistance = 8;
    controls.maxDistance = 85;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.6;

    // 2. Lighting
    ambientLight = new THREE.AmbientLight(0x6b8cff, 0.55);
    scene.add(ambientLight);

    sunLight = new THREE.DirectionalLight(0xfff1d0, 0.9);
    sunLight.position.set(35, 55, 25);
    sunLight.castShadow = true;
    scene.add(sunLight);

    // 3. Circular Snowy Village Island
    const groundGeo = new THREE.CylinderGeometry(42, 38, 3, 64);
    const groundMat = new THREE.MeshStandardMaterial({ color: 0xf0f6ff, roughness: 0.8 });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.position.y = -1.5;
    ground.receiveShadow = true;
    scene.add(ground);

    // Central Cobblestone Plaza
    const plazaGeo = new THREE.CylinderGeometry(11, 11, 0.15, 32);
    const plazaMat = new THREE.MeshStandardMaterial({ color: 0x4a5568 });
    const plaza = new THREE.Mesh(plazaGeo, plazaMat);
    plaza.position.y = 0.05;
    scene.add(plaza);

    // 4. Build Village Landmarks
    buildGrandTree();
    buildEntranceBanner(recipientName);
    buildCottages();
    buildFunfairRides();
    buildTrainAndTrack();
    buildSantaSleigh();
    buildVillagers();
    buildSnowfall();

    window.addEventListener("resize", () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
}

// Giant Centerpiece Christmas Tree
function buildGrandTree() {
    const treeGroup = new THREE.Group();

    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.9, 1.3, 3, 12),
        new THREE.MeshStandardMaterial({ color: 0x4a2e1b })
    );
    trunk.position.y = 1.5;
    treeGroup.add(trunk);

    const levels = [
        { r: 5.5, h: 6, y: 5 },
        { r: 4.2, h: 5, y: 8.5 },
        { r: 2.8, h: 4, y: 11.5 }
    ];

    levels.forEach(lvl => {
        const cone = new THREE.Mesh(
            new THREE.ConeGeometry(lvl.r, lvl.h, 16),
            new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.7 })
        );
        cone.position.y = lvl.y;
        treeGroup.add(cone);
    });

    // Glowing Tree Ornaments
    const colors = [0xff2a2a, 0xffd700, 0x38bdf8, 0xf472b6];
    for (let i = 0; i < 36; i++) {
        const angle = (i / 36) * Math.PI * 6;
        const height = 3.2 + (i / 36) * 9.5;
        const radius = 5.2 * (1 - (height - 2.5) / 11.5);
        const bulb = new THREE.Mesh(
            new THREE.SphereGeometry(0.24, 8, 8),
            new THREE.MeshBasicMaterial({ color: colors[i % colors.length] })
        );
        bulb.position.set(Math.cos(angle) * radius, height, Math.sin(angle) * radius);
        treeGroup.add(bulb);
    }

    // Glowing Top Star
    starMesh = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.9, 0),
        new THREE.MeshBasicMaterial({ color: 0xffea00 })
    );
    starMesh.position.y = 14.2;
    treeGroup.add(starMesh);

    const treeGlow = new THREE.PointLight(0xffd700, 1.8, 22);
    treeGlow.position.set(0, 8, 0);
    treeGroup.add(treeGlow);

    scene.add(treeGroup);
}

// Big Village Entrance Archway & Custom Banner
function buildEntranceBanner(recipientName) {
    const archGroup = new THREE.Group();
    archGroup.position.set(0, 0, 32);

    // Candy-cane style pillars
    const pillarGeo = new THREE.CylinderGeometry(0.65, 0.75, 10, 16);
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0xd42426 });
    const leftPillar = new THREE.Mesh(pillarGeo, pillarMat);
    leftPillar.position.set(-7.5, 5, 0);
    const rightPillar = new THREE.Mesh(pillarGeo, pillarMat);
    rightPillar.position.set(7.5, 5, 0);
    archGroup.add(leftPillar, rightPillar);

    // Dynamic Canvas Texture for Banner Text
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 320;
    const ctx = canvas.getContext("2d");

    // Banner Background
    ctx.fillStyle = "#8b0000";
    ctx.fillRect(0, 0, 1024, 320);
    ctx.lineWidth = 14;
    ctx.strokeStyle = "#ffd700";
    ctx.strokeRect(10, 10, 1004, 300);

    // Text Lines
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffd700";
    ctx.font = "bold 36px Georgia";
    ctx.fillText("✨ GREETINGS FROM NISHANT BIRJE ✨", 512, 72);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 56px Georgia";
    ctx.fillText("MERRY CHRISTMAS", 512, 155);

    ctx.fillStyle = "#7dd3fc";
    ctx.font = "bold 68px Georgia";
    ctx.fillText(recipientName.toUpperCase(), 512, 250);

    const bannerTex = new THREE.CanvasTexture(canvas);
    const bannerBoard = new THREE.Mesh(
        new THREE.BoxGeometry(16.5, 5.2, 0.6),
        new THREE.MeshBasicMaterial({ map: bannerTex })
    );
    bannerBoard.position.set(0, 9.5, 0);
    archGroup.add(bannerBoard);

    scene.add(archGroup);
}

// Cozy Festive Houses Around the Circle
function buildCottages() {
    const houseAngles = [0.55, 1.15, 2.0, 2.65, 3.65, 4.3, 5.15, 5.75];
    const wallColors = [0xd97706, 0xb91c1c, 0x1d4ed8, 0x7c3aed, 0x047857];

    houseAngles.forEach((angle, idx) => {
        const house = new THREE.Group();
        const r = 21;
        house.position.set(Math.cos(angle) * r, 0, Math.sin(angle) * r);
        house.lookAt(0, 0, 0);

        const body = new THREE.Mesh(
            new THREE.BoxGeometry(4.5, 3.6, 4.2),
            new THREE.MeshStandardMaterial({ color: wallColors[idx % wallColors.length] })
        );
        body.position.y = 1.8;
        house.add(body);

        // Snow-covered Roof
        const roof = new THREE.Mesh(
            new THREE.ConeGeometry(3.8, 2.6, 4),
            new THREE.MeshStandardMaterial({ color: 0xffffff })
        );
        roof.position.y = 4.9;
        roof.rotation.y = Math.PI / 4;
        house.add(roof);

        // Glowing Warm Window
        const win = new THREE.Mesh(
            new THREE.PlaneGeometry(1.4, 1.4),
            new THREE.MeshBasicMaterial({ color: 0xfef08a })
        );
        win.position.set(0, 2.0, 2.12);
        house.add(win);

        scene.add(house);
    });
}

// Funfair Ferris Wheel & Merry-Go-Round
function buildFunfairRides() {
    // 1. Ferris Wheel
    const wheelBase = new THREE.Group();
    wheelBase.position.set(-15, 0, -14);
    wheelBase.rotation.y = Math.PI / 4;

    const stand = new THREE.Mesh(
        new THREE.ConeGeometry(3.5, 11, 4),
        new THREE.MeshStandardMaterial({ color: 0xe11d48, wireframe: true })
    );
    stand.position.y = 5.5;
    wheelBase.add(stand);

    ferrisWheel = new THREE.Group();
    ferrisWheel.position.y = 10.5;

    const rim = new THREE.Mesh(
        new THREE.TorusGeometry(6.5, 0.25, 10, 32),
        new THREE.MeshBasicMaterial({ color: 0xffd700 })
    );
    ferrisWheel.add(rim);

    for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const cabin = new THREE.Mesh(
            new THREE.BoxGeometry(1.1, 1.1, 1.1),
            new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0x38bdf8 : 0xf43f5e })
        );
        cabin.position.set(Math.cos(a) * 6.5, Math.sin(a) * 6.5, 0);
        ferrisWheel.add(cabin);
    }

    wheelBase.add(ferrisWheel);
    scene.add(wheelBase);

    // 2. Funfair Carousel
    carousel = new THREE.Group();
    carousel.position.set(16, 0, -13);

    const floor = new THREE.Mesh(
        new THREE.CylinderGeometry(4.5, 4.5, 0.4, 24),
        new THREE.MeshStandardMaterial({ color: 0xf59e0b })
    );
    floor.position.y = 0.2;
    carousel.add(floor);

    const canopy = new THREE.Mesh(
        new THREE.ConeGeometry(4.8, 2.6, 16),
        new THREE.MeshStandardMaterial({ color: 0xdc2626 })
    );
    canopy.position.y = 4.6;
    carousel.add(canopy);

    for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const pole = new THREE.Mesh(
            new THREE.CylinderGeometry(0.1, 0.1, 3.5),
            new THREE.MeshBasicMaterial({ color: 0xffd700 })
        );
        pole.position.set(Math.cos(a) * 3.2, 2.0, Math.sin(a) * 3.2);
        carousel.add(pole);
    }
    scene.add(carousel);
}

// Circular Train Track & Animated Locomotive
function buildTrainAndTrack() {
    const trackRadius = 27.5;
    const track = new THREE.Mesh(
        new THREE.RingGeometry(trackRadius - 0.7, trackRadius + 0.7, 64),
        new THREE.MeshStandardMaterial({ color: 0x334155, side: THREE.DoubleSide })
    );
    track.rotation.x = -Math.PI / 2;
    track.position.y = 0.08;
    scene.add(track);

    trainGroup = new THREE.Group();

    // Locomotive Engine
    const engine = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 2.0, 4.2),
        new THREE.MeshStandardMaterial({ color: 0xdc2626 })
    );
    engine.position.y = 1.2;
    trainGroup.add(engine);

    const chimney = new THREE.Mesh(
        new THREE.CylinderGeometry(0.35, 0.25, 1.2),
        new THREE.MeshStandardMaterial({ color: 0xffd700 })
    );
    chimney.position.set(0, 2.5, 1.2);
    trainGroup.add(chimney);

    // Passenger Coach
    const coach = new THREE.Mesh(
        new THREE.BoxGeometry(2.0, 1.8, 3.6),
        new THREE.MeshStandardMaterial({ color: 0x16a34a })
    );
    coach.position.set(0, 1.1, -4.4);
    trainGroup.add(coach);

    scene.add(trainGroup);
}

// Flying Santa Sleigh & Reindeer Above Village
function buildSantaSleigh() {
    santaGroup = new THREE.Group();

    // Sleigh Body
    const sleigh = new THREE.Mesh(
        new THREE.BoxGeometry(2.4, 1.2, 3.8),
        new THREE.MeshStandardMaterial({ color: 0xb91c1c })
    );
    santaGroup.add(sleigh);

    // Santa Figure
    const santaBody = new THREE.Mesh(
        new THREE.SphereGeometry(0.85, 12, 12),
        new THREE.MeshStandardMaterial({ color: 0xef4444 })
    );
    santaBody.position.set(0, 1.0, -0.3);
    santaGroup.add(santaBody);

    // Gift Sack
    const sack = new THREE.Mesh(
        new THREE.SphereGeometry(0.9, 10, 10),
        new THREE.MeshStandardMaterial({ color: 0xfbbf24 })
    );
    sack.position.set(0, 0.9, -1.2);
    santaGroup.add(sack);

    // Two Leading Reindeer with Glowing Red Nose
    for (let i = 0; i < 2; i++) {
        const deer = new THREE.Mesh(
            new THREE.BoxGeometry(0.7, 0.9, 1.8),
            new THREE.MeshStandardMaterial({ color: 0x78350f })
        );
        deer.position.set(i === 0 ? -0.8 : 0.8, 0.3, 4.2);
        santaGroup.add(deer);

        const nose = new THREE.Mesh(
            new THREE.SphereGeometry(0.18, 8, 8),
            new THREE.MeshBasicMaterial({ color: 0xff0000 })
        );
        nose.position.set(i === 0 ? -0.8 : 0.8, 0.6, 5.2);
        santaGroup.add(nose);
    }

    scene.add(santaGroup);
}

// 3D Walking Villagers Around the Village
function buildVillagers() {
    const coatColors = [0xef4444, 0x3b82f6, 0x10b981, 0xf59e0b, 0xa855f7, 0xec4899];

    for (let i = 0; i < 18; i++) {
        const person = new THREE.Group();

        const body = new THREE.Mesh(
            new THREE.CylinderGeometry(0.32, 0.45, 1.3, 10),
            new THREE.MeshStandardMaterial({ color: coatColors[i % coatColors.length] })
        );
        body.position.y = 0.65;
        person.add(body);

        const head = new THREE.Mesh(
            new THREE.SphereGeometry(0.28, 10, 10),
            new THREE.MeshStandardMaterial({ color: 0xfde68a })
        );
        head.position.y = 1.5;
        person.add(head);

        // Santa Hat
        const hat = new THREE.Mesh(
            new THREE.ConeGeometry(0.28, 0.55, 10),
            new THREE.MeshBasicMaterial({ color: 0xdc2626 })
        );
        hat.position.y = 1.9;
        person.add(hat);

        const orbitRadius = 12 + (i % 5) * 2.2;
        const startAngle = (i / 18) * Math.PI * 2;
        const speed = (i % 2 === 0 ? 1 : -1) * (0.18 + (i % 4) * 0.04);

        villagers.push({ mesh: person, radius: orbitRadius, angle: startAngle, speed, phase: i });
        scene.add(person);
    }
}

// Gentle Falling Snowflakes
function buildSnowfall() {
    const count = 1500;
    const positions = new Float32Array(count * 3);

    for (let i = 0; i < count * 3; i += 3) {
        positions[i] = (Math.random() - 0.5) * 110;
        positions[i + 1] = Math.random() * 55;
        positions[i + 2] = (Math.random() - 0.5) * 110;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.35, transparent: true, opacity: 0.85 });

    snowParticles = new THREE.Points(geo, mat);
    scene.add(snowParticles);
}

// Launch Colorful 3D Fireworks
function spawnFirework() {
    const colors = [0xff3b3b, 0xffd700, 0x00f2fe, 0x7cff6b, 0xff66c4];
    const color = colors[Math.floor(Math.random() * colors.length)];
    const origin = new THREE.Vector3(
        (Math.random() - 0.5) * 50,
        24 + Math.random() * 16,
        (Math.random() - 0.5) * 50
    );

    const count = 65;
    const positions = new Float32Array(count * 3);
    const velocities = [];

    for (let i = 0; i < count; i++) {
        positions[i * 3] = origin.x;
        positions[i * 3 + 1] = origin.y;
        positions[i * 3 + 2] = origin.z;

        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI;
        const spd = 0.25 + Math.random() * 0.35;
        velocities.push({
            x: Math.sin(phi) * Math.cos(theta) * spd,
            y: Math.cos(phi) * spd,
            z: Math.sin(phi) * Math.sin(theta) * spd
        });
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({ color, size: 0.55, transparent: true, opacity: 1 });
    const points = new THREE.Points(geo, mat);

    scene.add(points);
    fireworks.push({ points, velocities, life: 1.0 });
}
