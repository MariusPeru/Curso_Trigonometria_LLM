console.log("Trigonometry App Loaded");

// --- Global Constants & State ---
const TARGET_BUILDING_HEIGHT_MIRROR = 8; // The "secret" height for Lab 1
const TARGET_BUILDING_HEIGHT_SHADOW = 15; // The "secret" height for Lab 2
const PIXELS_PER_METER = 20; // Scale factor

// --- Lab 1: Mirror Method State ---
const mirrorState = {
    obsDist: 2.0,    // 's'
    mirrorDist: 10.0, // 's\''
    obsHeight: 1.60  // 'h\''
};

// --- Lab 2: Shadow Method State ---
const shadowState = {
    sunAngle: 45,    // Degrees
    refHeight: 2.0   // 'h' of pole
};

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    initMirrorLab();
    initShadowLab();
    initNavigation();

    // Initial Draw
    drawMirrorScene();
    drawShadowScene();
});

// ==========================================
// NAVIGATION LOGIC (SPA)
// ==========================================
// ==========================================
// NAVIGATION LOGIC (Hub & SPA)
// ==========================================
// ==========================================
// NAVIGATION LOGIC (Hub & SPA)
// ==========================================
function initNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('section');

    // Check Lock Status on Load
    checkSessionStatus();

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            // Allow default for non-navigation links if any, but here we employ SPA logic
            if (link.getAttribute('href') === '#') e.preventDefault();

            const targetId = link.getAttribute('data-target');
            if (!targetId) return;

            // Handle "Back to Hub" or "Home"
            if (targetId === 'course-hub') {
                goToHub();
                return;
            }

            // Standard Navigation
            showSection(targetId);
        });
    });
}

function highlightNavbarItem(targetId) {
    // Only update the MAIN navbar links
    const mainNav = document.getElementById('main-navbar');
    if (!mainNav) return;

    // Remove active class from all main navbar links
    mainNav.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active-link'));

    // Find the link that points to this target and activate it
    const activeLink = mainNav.querySelector(`.nav-link[data-target="${targetId}"]`);
    if (activeLink) {
        activeLink.classList.add('active-link');
    }
}

function showSection(targetId) {
    // Hide all sections
    document.querySelectorAll('section').forEach(sec => sec.classList.remove('active-section'));
    // Show target
    const target = document.getElementById(targetId);
    if (target) {
        target.classList.add('active-section');

        // Sync Navbar
        highlightNavbarItem(targetId);

        // Canvas Resize Hints
        if (targetId === 'lab-mirror') {
            resizeCanvas(document.getElementById('mirrorCanvas'));
            drawMirrorScene();
        } else if (targetId === 'lab-shadow') {
            resizeCanvas(document.getElementById('shadowCanvas'));
            drawShadowScene();
        }
    }
}

// Hub Actions
function startSession(sessionId) {
    if (sessionId === 1) {
        document.getElementById('course-hub').classList.remove('active-section');
        document.getElementById('main-navbar').style.display = 'flex';
        showSection('session1-intro');
    } else if (sessionId === 2) {
        if (localStorage.getItem('session2_unlocked') === 'true') {
            alert("¡Sesión 2 en construcción! Pronto aprenderás sobre Coseno y Ley de Senos.");
        } else {
            // Locked feedback
            const card = document.getElementById('session-2-card');
            card.style.animation = 'shake 0.5s';
            setTimeout(() => card.style.animation = '', 500);
        }
    }
}

function goToHub() {
    document.getElementById('main-navbar').style.display = 'none';
    showSection('course-hub');
}

function checkSessionStatus() {
    const isUnlocked = localStorage.getItem('session2_unlocked') === 'true';
    const card2 = document.getElementById('session-2-card');

    if (isUnlocked && card2) {
        card2.classList.remove('locked');
        card2.classList.add('unlocked');
        card2.querySelector('.status-badge').textContent = "Disponible";
        card2.querySelector('.status-badge').style.background = "rgba(34, 197, 94, 0.2)";
        card2.querySelector('.status-badge').style.color = "#4ade80";
        card2.querySelector('.card-icon').innerHTML = '<i class="fa-solid fa-lock-open"></i>';
    }
}

function unlockSession2() {
    localStorage.setItem('session2_unlocked', 'true');
    checkSessionStatus();

    // Add visual flare
    const card2 = document.getElementById('session-2-card');
    if (card2) card2.classList.add('just-unlocked');

    // Notification
    const notif = document.createElement('div');
    notif.className = 'glass-card';
    notif.style.position = 'fixed';
    notif.style.top = '20px';
    notif.style.right = '20px';
    notif.style.zIndex = '2000';
    notif.style.background = 'rgba(34, 197, 94, 0.9)';
    notif.innerHTML = '<h4>¡Sesión 2 Desbloqueada! 🔓</h4><p>Nuevo contenido disponible en el menú principal.</p>';
    document.body.appendChild(notif);
    setTimeout(() => notif.remove(), 5000);
}

// ==========================================
// LAB 1: MIRROR METHOD
// ==========================================

function initMirrorLab() {
    const canvas = document.getElementById('mirrorCanvas');
    const ctx = canvas.getContext('2d');

    // Resize handling
    resizeCanvas(canvas);
    window.addEventListener('resize', () => { resizeCanvas(canvas); drawMirrorScene(); });

    // Inputs
    document.getElementById('observerDist').addEventListener('input', (e) => {
        mirrorState.obsDist = parseFloat(e.target.value);
        document.getElementById('val-obs-dist').textContent = mirrorState.obsDist.toFixed(1);
        drawMirrorScene();
    });

    document.getElementById('mirrorDist').addEventListener('input', (e) => {
        mirrorState.mirrorDist = parseFloat(e.target.value);
        document.getElementById('val-mirror-dist').textContent = mirrorState.mirrorDist.toFixed(1);
        drawMirrorScene();
    });

    document.getElementById('observerHeight').addEventListener('input', (e) => {
        mirrorState.obsHeight = parseFloat(e.target.value);
        document.getElementById('val-obs-height').textContent = mirrorState.obsHeight.toFixed(2);
        drawMirrorScene();
    });
}

function drawMirrorScene() {
    const canvas = document.getElementById('mirrorCanvas');
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    // Clear
    ctx.clearRect(0, 0, width, height);

    // Ground
    ctx.fillStyle = "#475569";
    ctx.fillRect(0, height - 50, width, 50);

    const groundY = height - 50;
    const scale = Math.min(width / 25, 30); // Dynamic scale based on screen width (approx 25m wide scene)

    // Positions (Relative to right side for building)
    const buildingX = width - 50;
    const mirrorX = buildingX - (mirrorState.mirrorDist * scale);
    const observerX = mirrorX - (mirrorState.obsDist * scale);

    // 1. Draw Building (Target)
    const buildingPixelHeight = TARGET_BUILDING_HEIGHT_MIRROR * scale;
    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2;
    ctx.fillRect(buildingX - 60, groundY - buildingPixelHeight, 80, buildingPixelHeight);
    ctx.strokeRect(buildingX - 60, groundY - buildingPixelHeight, 80, buildingPixelHeight);

    // Windows detail
    ctx.fillStyle = "#38bdf8";
    for (let i = 0; i < 4; i++) {
        ctx.fillRect(buildingX - 50, groundY - buildingPixelHeight + 20 + (i * 40), 20, 30);
        ctx.fillRect(buildingX - 20, groundY - buildingPixelHeight + 20 + (i * 40), 20, 30);
    }

    // 2. Draw Mirror
    ctx.fillStyle = "#a855f7"; // Secondary color
    ctx.fillRect(mirrorX - 10, groundY - 2, 20, 4);

    // 3. Draw Observer
    const obsPixelHeight = mirrorState.obsHeight * scale;
    // Body
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(observerX, groundY);
    ctx.lineTo(observerX, groundY - (obsPixelHeight * 0.7)); // Legs/Body
    ctx.lineTo(observerX, groundY - obsPixelHeight + 10); // Neck
    ctx.stroke();
    // Head
    ctx.beginPath();
    ctx.arc(observerX, groundY - obsPixelHeight + 5, 5, 0, Math.PI * 2);
    ctx.stroke();

    // 4. Calculate "Sight Line" Geometry
    // We calculate where the ray hits the building based on current inputs.
    // Logic: h/s = H/S' => H = (h * S') / s
    const calculatedHeight = (mirrorState.obsHeight * mirrorState.mirrorDist) / mirrorState.obsDist;
    const hitY = groundY - (calculatedHeight * scale); // Pixel Y coordinate on building line

    // Update Result UI
    const resultEl = document.getElementById('mirrorResult');
    resultEl.textContent = calculatedHeight.toFixed(2) + " m";

    // Ray Tracing Visuals
    ctx.beginPath();
    ctx.moveTo(observerX, groundY - obsPixelHeight + 5); // Eye
    ctx.lineTo(mirrorX, groundY); // Mirror Center
    ctx.lineTo(buildingX - 60, hitY); // Target on building plane

    // Check if "Aligned" (approx equal to target height)
    const error = Math.abs(calculatedHeight - TARGET_BUILDING_HEIGHT_MIRROR);
    if (error < 0.5) {
        ctx.strokeStyle = "#22c55e"; // Success Green
        ctx.setLineDash([]);
        resultEl.style.color = "#22c55e";
    } else {
        ctx.strokeStyle = "#ef4444"; // Fail Red
        ctx.setLineDash([5, 5]);
        resultEl.style.color = "#ef4444";
    }
    ctx.stroke();
    ctx.setLineDash([]); // Reset

    // If ray goes above building, draw "miss" marker
    if (calculatedHeight > TARGET_BUILDING_HEIGHT_MIRROR) {
        ctx.fillStyle = "rgba(239, 68, 68, 0.5)";
        ctx.fillText("¡Muy alto!", buildingX + 30, hitY);
    }

    // 5. Draw Labels
    ctx.fillStyle = "#cbd5e1"; // Text color
    ctx.font = "14px Arial";
    ctx.textAlign = "center";

    // h (Observer Height)
    ctx.fillText("h", observerX - 15, groundY - (obsPixelHeight / 2));

    // s (Observer Dist)
    ctx.fillText("s", (observerX + mirrorX) / 2, groundY + 20);

    // s' (Mirror Dist)
    ctx.fillText("s'", (mirrorX + buildingX - 60) / 2, groundY + 20);

    // H (Building Height)
    ctx.fillStyle = "#38bdf8"; // Highlight Target
    ctx.font = "bold 16px Arial";
    ctx.fillText("H = ?", buildingX + 30, groundY - (buildingPixelHeight / 2));
}


// ==========================================
// LAB 2: SHADOW METHOD
// ==========================================

function initShadowLab() {
    const canvas = document.getElementById('shadowCanvas');
    resizeCanvas(canvas);
    window.addEventListener('resize', () => { resizeCanvas(canvas); drawShadowScene(); });

    document.getElementById('sunAngle').addEventListener('input', (e) => {
        shadowState.sunAngle = parseInt(e.target.value);
        document.getElementById('val-sun-angle').textContent = shadowState.sunAngle;
        drawShadowScene();
    });

    document.getElementById('refHeight').addEventListener('input', (e) => {
        shadowState.refHeight = parseFloat(e.target.value);
        drawShadowScene();
    });
}

function drawShadowScene() {
    const canvas = document.getElementById('shadowCanvas');
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    const scale = Math.min(width / 40, 20); // Scale for shadow scene (wider view)
    const groundY = height - 50;

    ctx.clearRect(0, 0, width, height);

    // 0. Sky/Sun
    // Simple Sun position logic (just for visuals)
    const radians = shadowState.sunAngle * (Math.PI / 180);
    const sunX = width * 0.1;
    const sunY = height * 0.2;
    ctx.fillStyle = "#facc15"; // Yellow
    ctx.globalAlpha = 0.8;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1.0;

    // Ground
    ctx.fillStyle = "#475569";
    ctx.fillRect(0, groundY, width, 50);

    // Calculate Shadows
    // tan(a) = h / shadow => shadow = h / tan(a)
    const shadowLenRef = shadowState.refHeight / Math.tan(radians);
    const shadowLenBuild = TARGET_BUILDING_HEIGHT_SHADOW / Math.tan(radians);

    // Update Text Data
    document.getElementById('val-shadow-ref').textContent = shadowLenRef.toFixed(2);
    document.getElementById('val-shadow-build').textContent = shadowLenBuild.toFixed(2);

    // Calculate Predicted Height (The math the student would do)
    // H = (h * S) / s
    // In our sim, this will be exact, but let's show it
    const calcH = (shadowState.refHeight * shadowLenBuild) / shadowLenRef;
    document.getElementById('shadowResult').textContent = isNaN(calcH) ? "--" : calcH.toFixed(2) + " m";


    // 1. Draw Pole (Reference)
    const poleX = width * 0.3;
    const polePixelH = shadowState.refHeight * scale;
    const poleShadowPixelW = shadowLenRef * scale;

    // Shadow (Draw first so it's behind)
    ctx.fillStyle = "rgba(0,0,0,0.3)";
    ctx.beginPath();
    ctx.moveTo(poleX, groundY);
    ctx.lineTo(poleX + poleShadowPixelW, groundY);
    ctx.lineTo(poleX, groundY); // Close shape (line)
    ctx.stroke(); // Actually a thick line might be better
    ctx.lineWidth = 4;
    ctx.strokeStyle = "rgba(0,0,0,0.5)";
    ctx.beginPath();
    ctx.moveTo(poleX, groundY);
    ctx.lineTo(poleX + poleShadowPixelW, groundY);
    ctx.stroke();

    // Pole Object
    ctx.fillStyle = "#ef4444";
    ctx.fillRect(poleX - 2, groundY - polePixelH, 4, polePixelH);

    // 2. Draw Building
    const buildX = width * 0.7;
    const buildPixelH = TARGET_BUILDING_HEIGHT_SHADOW * scale;
    const buildShadowPixelW = shadowLenBuild * scale;

    // Shadow
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(buildX, groundY);
    ctx.lineTo(buildX + buildShadowPixelW, groundY);
    ctx.stroke();

    // Building Object
    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2;
    ctx.fillRect(buildX, groundY - buildPixelH, 60, buildPixelH);
    ctx.strokeRect(buildX, groundY - buildPixelH, 60, buildPixelH);

    // 3. Draw "Sun Rays" (Hypotenuse)
    ctx.strokeStyle = "#facc15"; // Sun color
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 5]);

    // Ray for Pole
    ctx.beginPath();
    ctx.moveTo(poleX, groundY - polePixelH);
    ctx.lineTo(poleX + poleShadowPixelW, groundY);
    ctx.stroke();

    // Ray for Building
    ctx.beginPath();
    ctx.moveTo(buildX, groundY - buildPixelH);
    ctx.lineTo(buildX + buildShadowPixelW, groundY);
    ctx.stroke();

    ctx.stroke();

    ctx.setLineDash([]);

    // 4. Draw Labels
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "14px Arial";
    ctx.textAlign = "center";

    // Pole
    ctx.fillText("h", poleX - 15, groundY - (polePixelH / 2));
    ctx.fillText("s (sombra)", poleX + (poleShadowPixelW / 2), groundY + 20);

    // Building
    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 16px Arial";
    ctx.fillText("H = ?", buildX + 40, groundY - (buildPixelH / 2));

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "14px Arial";
    ctx.fillText("S (sombra)", buildX + (buildShadowPixelW / 2), groundY + 20);

    // Sun Angle
    ctx.fillStyle = "#facc15";
    ctx.fillText("α = " + shadowState.sunAngle + "°", poleX + poleShadowPixelW + 20, groundY - 10);
}

// Utility
function resizeCanvas(canvas) {
    // Make canvas independent of CSS pixels for crisp rendering
    const displayWidth = canvas.clientWidth;
    const displayHeight = canvas.clientHeight;

    if (canvas.width !== displayWidth || canvas.height !== displayHeight) {
        canvas.width = displayWidth;
        canvas.height = displayHeight;
    }
}

// ==========================================
// CHALLENGE: TRIGONOMETRIC SNIPER
// ==========================================

function checkStep2() {
    const checkHyp = document.getElementById('check-hyp').checked;
    const checkOpp = document.getElementById('check-opp').checked;
    const checkAdj = document.getElementById('check-adj').checked;
    const msg = document.getElementById('msg-step-2');

    if (checkHyp && checkOpp && !checkAdj) {
        msg.textContent = "¡Correcto! Tenemos la Hipotenusa y buscamos el Cateto Opuesto.";
        msg.style.color = "#4ade80";
        setTimeout(() => nextStep(3), 1500);
    } else {
        msg.textContent = "Inténtalo de nuevo. ¿Qué lado mide 10m? ¿Qué lado es la altura?";
        msg.style.color = "#ef4444";
    }
}

function checkWeapon(weapon) {
    const msg = document.getElementById('msg-step-3');
    if (weapon === 'SOH') {
        msg.textContent = "¡Excelente! Seno = Opuesto / Hipotenusa.";
        msg.style.color = "#4ade80";
        setTimeout(() => nextStep(4), 1500);
    } else {
        msg.textContent = "No exactamente. Recuerda: SOH CAH TOA.";
        msg.style.color = "#ef4444";
    }
}

function checkFinalAnswer() {
    const input = document.getElementById('final-answer').value;
    const answer = parseFloat(input);
    const msg = document.getElementById('msg-step-4');

    // Exact answer is ~8.66. Allow range 8.6 - 8.7
    if (answer >= 8.6 && answer <= 8.7) {
        msg.textContent = "";
        document.getElementById('final-success').classList.remove('hidden');
        triggerConfetti();

        // Unlock next session
        if (localStorage.getItem('session2_unlocked') !== 'true') {
            unlockSession2();
        }
    } else {
        msg.textContent = "Cerca, pero no. 10 * 0.866 = ?";
        msg.style.color = "#ef4444";
    }
}

function nextStep(stepNum) {
    // Hide all steps
    document.querySelectorAll('.game-step').forEach(el => el.classList.remove('active-step'));
    // Show target
    document.getElementById(`step-${stepNum}`).classList.add('active-step');
}

function triggerConfetti() {
    const colors = ['#38bdf8', '#a855f7', '#facc15', '#22c55e'];
    const container = document.getElementById('challenge');

    for (let i = 0; i < 50; i++) {
        const conf = document.createElement('div');
        conf.style.position = 'fixed'; // Fixed relative to viewport
        conf.style.left = Math.random() * 100 + 'vw';
        conf.style.top = '-10px';
        conf.style.width = '10px';
        conf.style.height = '10px';
        conf.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        conf.style.zIndex = '9999';
        conf.style.transition = 'top 2s ease-in, transform 2s linear';

        document.body.appendChild(conf);

        setTimeout(() => {
            conf.style.top = '110vh';
            conf.style.transform = `rotate(${Math.random() * 360}deg)`;
        }, 100);

        setTimeout(() => conf.remove(), 2100);
    }
}

// ==========================================
// CALCULATOR
// ==========================================
let calcValue = '0';

// Init Draggable
document.addEventListener('DOMContentLoaded', () => {
    makeElementDraggable(document.getElementById("calculator"));
});

function toggleCalculator() {
    document.getElementById('calculator').classList.toggle('hidden');
}

function makeElementDraggable(elmnt) {
    let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;
    // Move from header
    const header = elmnt.querySelector('.calc-header');
    if (header) {
        header.onmousedown = dragMouseDown;
    } else {
        elmnt.onmousedown = dragMouseDown;
    }

    function dragMouseDown(e) {
        e = e || window.event;
        e.preventDefault();
        // Get mouse cursor position at startup:
        pos3 = e.clientX;
        pos4 = e.clientY;
        document.onmouseup = closeDragElement;
        document.onmousemove = elementDrag;
    }

    function elementDrag(e) {
        e = e || window.event;
        e.preventDefault();
        // Calculate the new cursor position:
        pos1 = pos3 - e.clientX;
        pos2 = pos4 - e.clientY;
        pos3 = e.clientX;
        pos4 = e.clientY;
        // Set the element's new position:
        elmnt.style.top = (elmnt.offsetTop - pos2) + "px";
        elmnt.style.left = (elmnt.offsetLeft - pos1) + "px";
        elmnt.style.bottom = "auto"; // Override bottom
        elmnt.style.right = "auto"; // Override right
    }

    function closeDragElement() {
        // Stop moving when mouse button is released:
        document.onmouseup = null;
        document.onmousemove = null;
    }
}

function appendCalc(char) {
    if (calcValue === '0' && char !== '.') {
        calcValue = char;
    } else {
        calcValue += char;
    }
    updateDisplay();
}

function clearCalc() {
    calcValue = '0';
    updateDisplay();
}

function deleteCalcChar() {
    calcValue = calcValue.slice(0, -1);
    if (calcValue === '') calcValue = '0';
    updateDisplay();
}

function calculate() {
    try {
        // Use Function constructor for safer evaluation than eval, strictly for math
        // eslint-disable-next-line no-new-func
        const result = new Function('return ' + calcValue)();
        calcValue = result.toString();
    } catch (e) {
        calcValue = 'Error';
    }
    updateDisplay();
}

function updateDisplay() {
    const display = document.getElementById('calc-display');
    if (display) {
        display.textContent = calcValue;
    }
}

// ==========================================
// GEOGEBRA WIZARD
// ==========================================

function nextGgbStep(stepNum) {
    // Hide all steps
    document.querySelectorAll('.wizard-step').forEach(el => el.classList.remove('active-step'));
    // Show target
    const target = document.getElementById(`ggb-step-${stepNum}`);
    if (target) target.classList.add('active-step');

    // Toggle Iframes based on step
    const frame1 = document.getElementById('ggb-frame-1');
    const frame2 = document.getElementById('ggb-frame-2');
    const frame3 = document.getElementById('ggb-frame-3'); // New Frame

    if (stepNum === 1 || stepNum === 2) {
        frame1.style.display = 'block';
        frame2.style.display = 'none';
        if (frame3) frame3.style.display = 'none';
    } else if (stepNum === 3 || stepNum === 4) {
        frame1.style.display = 'none';
        frame2.style.display = 'block';
        if (frame3) frame3.style.display = 'none';
    } else {
        // Step 5
        frame1.style.display = 'none';
        frame2.style.display = 'none';
        if (frame3) frame3.style.display = 'block';
    }

    // Clear messages
    document.querySelectorAll('.feedback-msg').forEach(el => el.textContent = '');
    // Reset success box in Step 5
    const finalSuccess = document.getElementById('ggb-success-final');
    if (finalSuccess) finalSuccess.classList.add('hidden');
}

function feedbackGgb(step, isCorrect) {
    const msg = document.getElementById(`ggb-msg-${step}`);
    if (isCorrect) {
        // Logic handled by nextGgbStep call...
    } else {
        if (step === 2) {
            msg.textContent = "Observa bien. Los ángulos siguen siendo 30°, 60° y 90°. La forma es idéntica.";
            msg.style.color = "#ef4444";
        } else if (step === 3) {
            msg.textContent = "¡Míralo de nuevo! Tanto el 0.5 (Seno) como el 0.58 (Tangente) se mantienen CONGELADOS.";
            msg.style.color = "#ef4444";
        }
    }
}

function finishGgbWizard() {
    // triggerConfetti(); // Confetti moved to Step 5
    nextGgbStep(4);
}

function checkGgbChallenge() {
    const sinInput = parseFloat(document.getElementById('input-sin60').value);
    const tanInput = parseFloat(document.getElementById('input-tan60').value);
    const msg = document.getElementById('ggb-msg-5');
    const successBox = document.getElementById('ggb-success-final');

    // Expected: Sin60 ~ 0.87, Tan60 ~ 1.73
    const sinExpected = 0.866;
    const tanExpected = 1.732;
    const tolerance = 0.05; // Allow slight padding

    if (isNaN(sinInput) || isNaN(tanInput)) {
        msg.textContent = "Por favor ingresa ambos valores.";
        msg.style.color = "#eab308";
        return;
    }

    const sinOk = Math.abs(sinInput - sinExpected) < tolerance;
    const tanOk = Math.abs(tanInput - tanExpected) < tolerance;

    if (sinOk && tanOk) {
        triggerConfetti();
        successBox.classList.remove('hidden');
        msg.textContent = "";
    } else {
        msg.textContent = "¡Casi! Revisa tus cálculos. Recuerda usar el cateto OPUESTO al ángulo de 60°.";
        msg.style.color = "#ef4444";
    }
}

// Keyboard Support for Calculator
document.addEventListener('keydown', (e) => {
    const key = e.key;
    const calculator = document.getElementById('calculator');

    // Only capture if calculator is visible
    if (calculator.classList.contains('hidden')) return;

    if (/[0-9]/.test(key)) {
        appendCalc(key);
    } else if (['+', '-', '*', '/'].includes(key)) {
        appendCalc(key);
    } else if (key === '.') {
        appendCalc('.');
    } else if (key === 'Enter' || key === '=') {
        e.preventDefault();
        calculate();
    } else if (key === 'Backspace' || key === 'Delete') {
        deleteCalcChar();
    } else if (key === 'Escape' || key === 'c' || key === 'C') {
        clearCalc();
    }
});
