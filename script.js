// ================================
// THREE.JS SPACE MISSION CONTROL
// FINAL CINEMATIC VERSION
// ================================

// ================================
// SCENE
// ================================

window.addEventListener("load", () => {

    const loader = document.getElementById("loader");

    setTimeout(() => {

        loader.style.opacity = "0";
        loader.style.transition = "opacity 0.8s ease";

        setTimeout(() => {
            loader.style.display = "none";
        }, 800);

    }, 2500); // loader duration

});

// ================================
// CERTIFICATE CLICK HANDLER
// ================================
document.addEventListener("DOMContentLoaded", () => {
    const certificateCards = document.querySelectorAll(".certificate-card");
    
    certificateCards.forEach(card => {
        card.addEventListener("click", () => {
            const pdfPath = card.getAttribute("data-pdf");
            if (pdfPath) {
                window.open(pdfPath, "_blank");
            }
        });
    });
});

// 
// =
// ================================
// NASA FINAL MUSEUM SOLAR SYSTEM
// ================================

// ================================
// SCENE
// ================================
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x020409);
scene.fog = new THREE.Fog(0x020409, 80, 500);

// ================================
// CAMERA
// ================================
const camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    2000
);

camera.position.set(0, 60, 180);

// ================================
// RENDERER
// ================================
const renderer = new THREE.WebGLRenderer({
    canvas: document.getElementById("space"),
    antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);

// ================================
// LIGHTING
// ================================
const sunLight = new THREE.PointLight(0xffffff, 10, 1600);
sunLight.position.set(0, 0, 0);
scene.add(sunLight);

scene.add(new THREE.AmbientLight(0x0a0f1f, 0.15));

// ================================
// TEXTURES
// ================================
const loader = new THREE.TextureLoader();

const tex = {
    sun: loader.load("textures/sun.jpg"),
    earth: loader.load("textures/earth.jpg"),
    mars: loader.load("textures/mars.jpg"),
    jupiter: loader.load("textures/jupiter.jpg"),
    saturn: loader.load("textures/saturn.jpg"),
    moon: loader.load("textures/moon.jpg")
};

// ================================
// 🌞 SUN
// ================================
const sun = new THREE.Mesh(
    new THREE.SphereGeometry(18, 64, 64),
    new THREE.MeshBasicMaterial({
        map: tex.sun,
        color: 0xffe27a,
        emissive: 0xffcc55,
        emissiveIntensity: 1.2
    })
);

sun.position.set(0, 0, 0);
scene.add(sun);

const sunGlow = new THREE.Mesh(
    new THREE.SphereGeometry(22, 64, 64),
    new THREE.MeshBasicMaterial({
        color: 0xffd87a,
        transparent: true,
        opacity: 0.18,
        depthWrite: false
    })
);
scene.add(sunGlow);


// ================================
// PLANET FACTORY (ELLIPTICAL ORBIT)
// ================================
function createPlanet(size, texture, a, b, speed, rotationSpeed, color) {

    const material = texture
        ? new THREE.MeshStandardMaterial({ map: texture, roughness: 1 })
        : new THREE.MeshStandardMaterial({ color: color || 0xffffff, roughness: 1 });

    const planet = new THREE.Mesh(
        new THREE.SphereGeometry(size, 64, 64),
        material
    );

    planet.userData = {
        a, b,
        speed,
        angle: Math.random() * Math.PI * 2,
        rotationSpeed
    };

    scene.add(planet);
    return planet;
}

// ================================
// PLANETS
// ================================
const mercury = createPlanet(0.8, null, 25, 22, 0.04, 0.003, 0xaaaaaa);
const venus   = createPlanet(1.2, null, 40, 36, 0.03, 0.002, 0xffcc66);
const earth   = createPlanet(1.3, tex.earth, 55, 50, 0.02, 0.01);
const mars    = createPlanet(1.0, tex.mars,  75, 65, 0.015, 0.008);
const jupiter = createPlanet(4.0, tex.jupiter,110, 100, 0.008, 0.02);
const saturn  = createPlanet(3.5, tex.saturn, 150, 135, 0.006, 0.018);
const uranus  = createPlanet(2.2, null, 190, 175, 0.005, 0.007, 0x7dc7ff);

// ================================
// 🌍 EARTH ATMOSPHERE GLOW (FAKE SHADER)
// ================================
const earthGlow = new THREE.Mesh(
    new THREE.SphereGeometry(1.6, 64, 64),
    new THREE.MeshBasicMaterial({
        color: 0x3399ff,
        transparent: true,
        opacity: 0.15
    })
);

scene.add(earthGlow);

// ================================
// 🌙 MOON
// ================================
const moon = new THREE.Mesh(
    new THREE.SphereGeometry(0.4, 32, 32),
    new THREE.MeshStandardMaterial({ map: tex.moon })
);

scene.add(moon);

let moonAngle = 0;

// ================================
// ⭐ STARS
// ================================

const starGeo = new THREE.BufferGeometry();
const starCount = 8000;

const pos = [];

for (let i = 0; i < starCount; i++) {
    pos.push(
        (Math.random() - 0.5) * 1000,
        (Math.random() - 0.5) * 1000,
        (Math.random() - 0.5) * 1000
    );
}

starGeo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));

const stars = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({ color: 0xffffff, size: 0.15 })
);

scene.add(stars);

// ================================
// 🪐 ORBIT FUNCTION (ELLIPTICAL REALISM)
// ================================
function updatePlanet(p) {

    p.userData.angle += p.userData.speed;

    const x = Math.cos(p.userData.angle) * p.userData.a;
    const z = Math.sin(p.userData.angle) * p.userData.b;

    p.position.set(x, 0, z);

    p.rotation.y += p.userData.rotationSpeed;
}

// ================================
// 🎯 INFO HUD (simple DOM overlay hook)
// ================================
const hud = document.createElement("div");
hud.style.position = "fixed";
hud.style.bottom = "20px";
hud.style.left = "20px";
hud.style.padding = "12px 18px";
hud.style.background = "rgba(0,0,0,0.5)";
hud.style.color = "#42f5ff";
hud.style.fontFamily = "monospace";


document.body.appendChild(hud);

// ================================
// CLICK RAYCAST (PLANET FOCUS)
// ================================
let target = null;

window.addEventListener("click", (e) => {

    const mouse = new THREE.Vector2(
        (e.clientX / window.innerWidth) * 2 - 1,
        -(e.clientY / window.innerHeight) * 2 + 1
    );

    const ray = new THREE.Raycaster();
    ray.setFromCamera(mouse, camera);

    const hits = ray.intersectObjects([
        mercury, venus, earth, mars, jupiter, saturn
    ]);

    if (hits.length > 0) {
        target = hits[0].object;
        hud.innerHTML = `FOCUS: Planet Detected`;
    }
});

// ================================
// 🎬 ANIMATION LOOP
// ================================
function animate() {

    requestAnimationFrame(animate);

    // 🌞 sun pulse
    sun.scale.setScalar(1 + Math.sin(Date.now() * 0.001) * 0.02);

    // 🪐 planets
    [mercury, venus, earth, mars, jupiter, saturn, uranus]
        .forEach(updatePlanet);

    // 🌍 atmosphere follows earth
    earthGlow.position.copy(earth.position);

    // 🌙 moon orbit
    moonAngle += 0.03;

    moon.position.x = earth.position.x + Math.cos(moonAngle) * 3;
    moon.position.z = earth.position.z + Math.sin(moonAngle) * 3;

    // ⭐ stars
    stars.rotation.y += 0.00008;

    // 🎥 camera follow system
    if (target) {

        camera.position.x += (target.position.x + 20 - camera.position.x) * 0.05;
        camera.position.y += (10 - camera.position.y) * 0.05;
        camera.position.z += (target.position.z + 40 - camera.position.z) * 0.05;

    } else {

        camera.position.x = Math.sin(Date.now() * 0.00003) * 200;
        camera.position.z = Math.cos(Date.now() * 0.00003) * 200;
        camera.position.y = 80;
    }

    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
}

animate();

// ================================
// RESIZE
// ================================
window.addEventListener("resize", () => {

    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();

    renderer.setSize(window.innerWidth, window.innerHeight);
});

// ================================
// EDUCATION TIMELINE SCROLL
// ================================
(function() {
    const timeline = document.querySelector('.timeline');
    const progress = document.querySelector('.timeline-progress');
    const items = Array.from(document.querySelectorAll('.timeline-item'));

    if (!timeline || !progress || items.length === 0) return;

    function updateProgress() {
        const timelineRect = timeline.getBoundingClientRect();
        const activeItems = items.filter(item => item.classList.contains('active'));
        const lastItem = activeItems.length ? activeItems[activeItems.length - 1] : items[0];
        const itemRect = lastItem.getBoundingClientRect();
        const centerY = itemRect.top + itemRect.height / 2;
        const height = Math.max(20, Math.min(timelineRect.height, centerY - timelineRect.top));
        progress.style.height = `${height}px`;
    }

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            entry.target.classList.toggle('active', entry.intersectionRatio > 0.3);
        });
        updateProgress();
    }, {
        root: null,
        threshold: [0.15, 0.3, 0.6]
    });

    items.forEach(item => observer.observe(item));

    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);
    updateProgress();
})();

// ACHIEVEMENTS TIMELINE SCROLL
// ================================
(function() {
    const achievementSection = document.querySelector('#achievements');
    if (!achievementSection) return;

    const timeline = achievementSection.querySelector('.timeline');
    const progress = achievementSection.querySelector('.timeline-progress');
    const items = Array.from(achievementSection.querySelectorAll('.timeline-item'));

    if (!timeline || !progress || items.length === 0) return;

    function updateProgress() {
        const timelineRect = timeline.getBoundingClientRect();
        const activeItems = items.filter(item => item.classList.contains('active'));
        const lastItem = activeItems.length ? activeItems[activeItems.length - 1] : items[0];
        const itemRect = lastItem.getBoundingClientRect();
        const centerY = itemRect.top + itemRect.height / 2;
        const height = Math.max(20, Math.min(timelineRect.height, centerY - timelineRect.top));
        progress.style.height = `${height}px`;
    }

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            entry.target.classList.toggle('active', entry.intersectionRatio > 0.3);
        });
        updateProgress();
    }, {
        root: null,
        threshold: [0.15, 0.3, 0.6]
    });

    items.forEach(item => observer.observe(item));

    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);
    updateProgress();
})();

// CERTIFICATIONS TIMELINE SCROLL
// ================================
(function() {
    const certificationsSection = document.querySelector('#certifications');
    if (!certificationsSection) return;

    const timeline = certificationsSection.querySelector('.timeline');
    const progress = certificationsSection.querySelector('.timeline-progress');
    const items = Array.from(certificationsSection.querySelectorAll('.timeline-item'));

    if (!timeline || !progress || items.length === 0) return;

    function updateProgress() {
        const timelineRect = timeline.getBoundingClientRect();
        const activeItems = items.filter(item => item.classList.contains('active'));
        const lastItem = activeItems.length ? activeItems[activeItems.length - 1] : items[0];
        const itemRect = lastItem.getBoundingClientRect();
        const centerY = itemRect.top + itemRect.height / 2;
        const height = Math.max(20, Math.min(timelineRect.height, centerY - timelineRect.top));
        progress.style.height = `${height}px`;
    }

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            entry.target.classList.toggle('active', entry.intersectionRatio > 0.3);
        });
        updateProgress();
    }, {
        root: null,
        threshold: [0.15, 0.3, 0.6]
    });

    items.forEach(item => observer.observe(item));

    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);
    updateProgress();
})();

// ORGANIZATIONS TIMELINE SCROLL
// ================================
(function() {
    const organizationsSection = document.querySelector('#organizations');
    if (!organizationsSection) return;

    const timeline = organizationsSection.querySelector('.timeline');
    const progress = organizationsSection.querySelector('.timeline-progress');
    const items = Array.from(organizationsSection.querySelectorAll('.timeline-item'));

    if (!timeline || !progress || items.length === 0) return;

    function updateProgress() {
        const timelineRect = timeline.getBoundingClientRect();
        const activeItems = items.filter(item => item.classList.contains('active'));
        const lastItem = activeItems.length ? activeItems[activeItems.length - 1] : items[0];
        const itemRect = lastItem.getBoundingClientRect();
        const centerY = itemRect.top + itemRect.height / 2;
        const height = Math.max(20, Math.min(timelineRect.height, centerY - timelineRect.top));
        progress.style.height = `${height}px`;
    }

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            entry.target.classList.toggle('active', entry.intersectionRatio > 0.3);
        });
        updateProgress();
    }, {
        root: null,
        threshold: [0.15, 0.3, 0.6]
    });

    items.forEach(item => observer.observe(item));

    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);
    updateProgress();
})();

