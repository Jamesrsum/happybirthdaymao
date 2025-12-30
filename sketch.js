/* Pokemon Center Desktop — 3 probabilistic apps
   p5.js single-file sketch

   Controls:
   - Click an app icon to open
   - ESC or Back button to return to desktop
*/

let bgImg, snorlaxImg, fluteImg, pathBgImg, nurseImg, nurseModImg;
let desktopBgIcon, icon1, icon2, icon3, accountIcon;
let loginInput, loginButton;
let loginMessage = "Enter Password";
let loginHint = "[birthday girl's name]_[birthday girl's age + funneh number]"; // change this
let cnv;
let loginDialog;
// Which desktop app is currently allowed to open
let allowedApp = null; // null = allow all (optional), otherwise one of APP.STOCHASTIC / APP.MONTE_CARLO / APP.BAYES

// ---- Dialog system (GLOBAL) ----
let activeDialog = null;      // currently shown DialogBox or null
let pendingDialogKey = null;  // optional (not strictly needed)

// EDIT ONLY THESE LINES:
const DIALOGS = {

  LoginIntro: [
    "Hey! You must be Mao, our newest addition to the Pokémon Center staff! Thanks for coming in on your birthday.", 
        "Shota, the slacker you'll be filling in for, couldn't make it today. He mentioned something about getting...a buzzcut? Not sure.",
        "Why don't you go ahead and log into your Pokémon Center Staff account. You remember your password don't you?"
  ],
   afterLogin: [
    "Great! Let's see...what's the first thing on our to-do list?",
    "Professor Oak wants us to look into pidove migration patterns. Let's use the pidove migration simulator developed by none other than our (highly charismatic) resident programmer James Sum!",
  ],
  afterMigrationDense: [
    "Woah...those are some weird migration patterns. Hold on what's that pattern they're making??",
    "What the simga",
    "Anyways...",
    "Why don't you go ahead and close this window so we can move on.",
  ],
  afterCloseMigration: [
    "*phone rings*",
    "Who could that possibly be?? Huh, call from Ash Ketchum...never heard of him.",
    "*picks up phone*",
    "Uh huh. Okay. Got it. Likewise.",
    "Ok Mao, looks like there's a Snorlax blocking route 12. We need to wake him up! Go ahead and open the route 12 CCTV stream.",
  ],
  afterNote10s: [
    "What a weird note to leave under a snorlax...I wonder who it could be. Let's move onto our next task. Go ahead and close the window again.",
  ],
  afterCloseSnorlax: [
    "Would you look at that, it's already almost the end of our shift! You know what that means right?",
    "...",
    "Right?",
    "Oh come on it means it's time to do our daily check for lunatone in the night sky. Are you sure you're the right Mao? This hot, handsome, charismatic guy told me you were super smart. Oh well.",
    "Why don't you check out our lunatone telescope."
  ],
  afterStarDone3s: [
    "...",
    "I have a confession to make.",
    "While people know me as nurse Joy, not many people know my true identity.",
    "I'm actually...",
    "!!!",
    "Lebron James Sum",
    "...",
    "Mao, I'm so so so happy to have you in my life.",
    "I really meant it when I said you were one of the greatest things that has happened to me.",
    "You deserve it all.",
    "Happy Birthday, Mao :)"
  ],
};

let activeDialogKey = null;

// helper: start a dialog by key
function startDialog(key) {
  const lines = DIALOGS[key];
  if (!lines || lines.length === 0) return;
  activeDialogKey = key;
  activeDialog = new DialogBox(lines);
}

// helper: is dialog currently blocking input?
function dialogActive() {
  return activeDialog && activeDialog.active;
}

function preload() {
  bgImg = loadImage("assets/background.jpg");
  snorlaxImg = loadImage("assets/snorlax.png");
  fluteImg = loadImage("assets/poke_flute.png");
  pathBgImg = loadImage("assets/pathway_background.png");
  icon1 = loadImage("assets/icon_1.png");
    icon2 = loadImage("assets/icon_2.png");
    icon3 = loadImage("assets/icon_3.png");
    desktopBgIcon = loadImage("assets/desktop_background_icon.png");
    accountIcon = loadImage("assets/account_icon.png");
    nurseImg = loadImage("assets/nurse.png");
    nurseModImg = loadImage("assets/nurse_modified.png");
}

class DialogBox {
  constructor(lines) {
    this.lines = lines;
    this.lineIdx = 0;

    this.charIdx = 0;
    this.speed = 1; // chars per frame
    this.doneLine = false;

    this.active = true;
  }

  currentLine() {
    return this.lines[this.lineIdx] || "";
  }

  update() {
    if (!this.active) return;

    const line = this.currentLine();
    if (!this.doneLine) {
      this.charIdx = Math.min(line.length, this.charIdx + this.speed);
      if (this.charIdx >= line.length) this.doneLine = true;
    }
  }

  clickAdvance() {
    if (!this.active) return;

    const line = this.currentLine();

    // if still typing, finish instantly
    if (!this.doneLine) {
      this.charIdx = line.length;
      this.doneLine = true;
      return;
    }

    // go to next line
    this.lineIdx++;
    if (this.lineIdx >= this.lines.length) {
      this.active = false;
      return;
    }
    this.charIdx = 0;
    this.doneLine = false;
  }

  draw(r) {
    if (!this.active) return;

    // Nurse position (bottom-left inside content rect)
    const nurseW = 500;
    const nurseH = 300;
    const nx = r.x - 100;
    const ny = r.y + r.h - nurseH - 10;

    const useMod = 
        (activeDialogKey === "afterStarDone3s" && this.lineIdx >= 5); // 0-based: "Lebron James Sum" is line 5
    const portrait = useMod ? nurseModImg : nurseImg;


    if (portrait && portrait.width > 0) {
    image(portrait, nx, ny, nurseW, nurseH);
    } else {
    fill(255, 180);
    rect(nx, ny, nurseW, nurseH, 16);
    }

    // Text box spanning bottom
    const boxMargin = 16;
    const boxX = r.x + boxMargin;
    const boxY = r.y + r.h - 118;
    const boxW = r.w - 2 * boxMargin;
    const boxH = 108;

    // box
    noStroke();
    fill(255, 245);
    rect(boxX, boxY, boxW, boxH, 14);

    // typed text
    fill(0, 0, 0, 210);
    textAlign(LEFT, TOP);
    textSize(18);
    textLeading(26);

    const line = this.currentLine();
    const shown = line.slice(0, this.charIdx);

    const arrow = this.doneLine ? " ▼" : "";
    text(shown + arrow, boxX + 14, boxY + 14, boxW - 28, boxH - 28);
  }
}

function drawLogin() {
  // translucent center card
  const cardW = 420;
  const cardH = 320;
  const x = width / 2 - cardW / 2;
  const y = height / 2 - cardH / 2;

  noStroke();
  fill(0, 0, 0, 30);
  rect(x + 10, y + 12, cardW, cardH, 18);

  fill(245, 245, 250, 230);
  rect(x, y, cardW, cardH, 18);

  // account icon
  if (accountIcon && accountIcon.width > 0) {
    imageMode(CENTER);
    image(accountIcon, width / 2, y + 110, 92, 92);
    imageMode(CORNER);
  } else {
    fill(60, 90, 170, 170);
    rect(width / 2 - 46, y + 64, 92, 92, 18);
  }

  // "Enter Password" / error message
  fill(40, 60, 120);
  textAlign(CENTER, TOP);
  textSize(16);
  text(loginMessage, width / 2, y + 170);

  // Hint
  fill(0, 0, 0, 120);
  textSize(13);
  text(`Hint: ${loginHint}`, width / 2, y + 260);

  // dialog overlay
  if (dialogActive()) {
    const r = { x: 0, y: 0, w: width, h: height };
    activeDialog.update();
    activeDialog.draw(r);
  }
}

function setupLoginUI() {
  // password input
  loginInput = createInput("", "password");
  loginInput.attribute("placeholder", "");
  loginInput.style("font-size", "14px");
  loginInput.style("padding", "8px 10px");
  loginInput.style("width", "220px");
  loginInput.style("border", "1px solid rgba(0,0,0,0.25)");
  loginInput.style("border-radius", "10px");
  loginInput.style("outline", "none");

  // allow pressing Enter
  loginInput.elt.addEventListener("keydown", (e) => {
    if (e.key === "Enter") attemptLogin();
  });

  // enter button
  loginButton = createButton("Enter");
  loginButton.style("font-size", "13px");
  loginButton.style("padding", "9px 14px");
  loginButton.style("border", "0");
  loginButton.style("border-radius", "10px");
  loginButton.style("background", "rgba(255,255,255,0.85)");
  loginButton.style("cursor", "pointer");
  loginButton.mousePressed(attemptLogin);

  // start visible (since we start at login)
  showLoginUI(true);
  positionLoginUI();
}

function positionLoginUI() {
  if (!loginInput || !loginButton || !cnv) return;

  // card dimensions (must match drawLogin)
  const cardW = 420;
  const cardH = 320;

  const cardX = width / 2 - cardW / 2;
  const cardY = height / 2 - cardH / 2;

  // layout inside card
  const inputW = 220;
  const btnW = 70;
  const gap = 10;
  const totalW = inputW + gap + btnW;

  const localX = cardX + cardW / 2 - totalW / 2;
  const localY = cardY + 210;

  // canvas offset in page coordinates
  const rect = cnv.elt.getBoundingClientRect();

  // FINAL positions (page space)
  loginInput.position(rect.left + localX, rect.top + localY);
  loginButton.position(rect.left + localX + inputW + gap, rect.top + localY);

  loginButton.size(btnW, loginInput.size().height);
}

function showLoginUI(show) {
  if (!loginInput || !loginButton) return;
  if (show) {
    loginInput.show();
    loginButton.show();
    loginInput.value("");
    // focus after showing
    setTimeout(() => loginInput.elt.focus(), 0);
  } else {
    loginInput.hide();
    loginButton.hide();
  }
}

function attemptLogin() {
  const pw = loginInput.value();
  if (pw === "mao_83" || pw === "Mao_83" || pw === "MAO_83") {
    loginMessage = "Enter Password";
    showLoginUI(false);

    state = APP.DESKTOP;
    allowedApp = APP.STOCHASTIC; // first task: migration sim

    // TRIGGER 1: right after login
    startDialog("afterLogin");
  } else {
    loginMessage = "Incorrect password, try again";
    loginInput.value("");
    loginInput.elt.focus();
  }
}

function windowResized() {
  // if you ever make canvas responsive
  // resizeCanvas(W, H);
  positionLoginUI();
}


function maskAt(bundle, x, y) {
  if (!bundle || !bundle.g || !bundle.g.pixels || !bundle.bbox) return false;
  if (x < 0 || x >= W || y < 0 || y >= H) return false;
  const idx = 4 * (y * W + x);
  return bundle.g.pixels[idx] > 10;
}

const APP = {
  LOGIN: "login",
  DESKTOP: "desktop",
  STOCHASTIC: "stochastic",
  MONTE_CARLO: "montecarlo",
  BAYES: "bayes",
};

let state = APP.LOGIN;  // start at login
let prevState = null;

// === Customize your letter here ===
const MESSAGE_1 =
    "\n"+
  "Happy Birthday, Mao!!!\n" +
  "\n" +
  "So, you’re FINALLY 16 huh? Took you long enough.\n" +
  "Jokes aside, you are one of the kindest, smartest, and strongest people I have ever met. \n" +
  "The world is truly blessed to have had you for the last 16 years.\n" +
  "Everything from your infectious smile to your contagious propensity for yapping can make anyone’s day.";

const MESSAGE_2 =
  "6 months ago, I gave a speech about the infinitesimally small\n" +
  "probability of being exactly where we are today.\n" +
  "\n"+
  "Since meeting you, I’ve refused to believe that our paths crossing was merely an accident of chance.\n" +
  "And if it was, then I must be the luckiest person alive.\n" +
  "I didn’t just win one lottery—I’ve won it a hundred times over.\n" +
  "\n" +
  "You’ve made me the richest man in the world."

const MESSAGE_3 =
    "\n"+
    "\n"+
    "\n"+
    "\n"+
    "\n"+
    "\n"+
  "Nurse Joy isn't who you think she is...\n";

// Visual layout
let W = 980;
let H = 620;

let bundles = {}
let maskReady = false;

// Desktop UI geometry
let icons = []; // clickable icons

// App instances
let appStochastic, appMonteCarlo, appBayes;

function setup() {
    cnv = createCanvas(windowWidth, windowHeight).parent("app");
    pixelDensity(1);
    textFont("sans-serif");

    buildDesktopIcons();
    buildMaskAndPoints();

    appStochastic = new StochasticApp();
    appMonteCarlo = new MonteCarloApp();
    appBayes = new BayesApp();
    setupLoginUI();
    startDialog("LoginIntro"); // optional if you want it immediately (but you said AFTER login)
}

function draw() {
  drawBackground();

  if (state === APP.LOGIN) {
    drawLogin();
    positionLoginUI();
  } else if (state === APP.DESKTOP) {
    drawDesktop();
  } else {
    drawWindowChrome();
    if (state === APP.STOCHASTIC) appStochastic.draw();
    if (state === APP.MONTE_CARLO) appMonteCarlo.draw();
    if (state === APP.BAYES) appBayes.draw();
  }

  // GLOBAL dialog overlay (on top of everything except login which already draws it)
  // If you want it to draw on login too, remove the dialog draw from drawLogin and keep only this.
  if (state !== APP.LOGIN && dialogActive()) {
    const r = { x: 0, y: 0, w: width, h: height };
    activeDialog.update();
    activeDialog.draw(r);
  }
}

function keyPressed() {
  if (keyCode === ESCAPE && state !== APP.DESKTOP) {
    goDesktop();
  }
}

function mousePressed() {
  // dialog always consumes click first
  if (dialogActive()) {
    activeDialog.clickAdvance();
    return;
  }

  // LOGIN
  if (state === APP.LOGIN) return;

   // DESKTOP (locked by current task)
    if (state === APP.DESKTOP) {
        for (const ic of icons) {
        if (ic.hit(mouseX, mouseY)) {
            // only allow the current task app
            if (allowedApp && ic.app !== allowedApp) return;
            openApp(ic.app);
            return;
        }
        }
        return;
    }

    // IN-APP: back button (matches drawWindowChrome)
    const wx = 60, wy = 60;
    const bx = wx + 18, by = wy + 10, bw = 90, bh = 30;

    if (hitRect(mouseX, mouseY, bx, by, bw, bh)) {
        goDesktop();
        return;
    }

  // app-specific clicks
  if (state === APP.MONTE_CARLO) {
    appMonteCarlo.onClick(mouseX, mouseY);
  }
}

function openApp(appName) {
  prevState = state;
  state = appName;

  if (state === APP.STOCHASTIC) appStochastic.reset();
  if (state === APP.MONTE_CARLO) appMonteCarlo.reset();
  if (state === APP.BAYES) appBayes.reset();
}

function goDesktop() {
  const from = state;
  prevState = state;
  state = APP.DESKTOP;

  // advance task lock + dialogs
  if (from === APP.STOCHASTIC) {
    startDialog("afterCloseMigration");
    allowedApp = APP.MONTE_CARLO;
  }

  if (from === APP.MONTE_CARLO) {
    startDialog("afterCloseSnorlax");
    allowedApp = APP.BAYES;
  }

  if (from === APP.BAYES) {
    // final state: unlock everything (or lock if you prefer)
    allowedApp = null;
  }
}

function buildDesktopIcons() {
  const w = 70;   // icon button size (small)
  const h = 70;
  const gap = 34; // space between buttons
  const y = height / 2 - h / 2; // centered vertically

  const totalW = 3 * w + 2 * gap;
  const x0 = width / 2 - totalW / 2; // centered horizontally

  icons = [
    new DesktopIcon(x0 + 0 * (w + gap), y, w, h, "Pidove Migration Sim.", APP.STOCHASTIC, () => icon1),
    new DesktopIcon(x0 + 1 * (w + gap), y, w, h, "Route 12 CCTV", APP.MONTE_CARLO, () => icon2),
    new DesktopIcon(x0 + 2 * (w + gap), y, w, h, "Lunatone Telescope", APP.BAYES, () => icon3),
  ];
}

function makeBundle(message) {
  const g = createGraphics(W, H);
  g.pixelDensity(1);
  g.background(0);
  g.fill(255);
  g.noStroke();

  const bodySize = 26;
  g.textAlign(LEFT, TOP);
  g.textSize(bodySize);
  g.textLeading(34);

  const x0 = 210;
  const y0 = 130;

  g.text(message, x0, y0, W - x0 - 120, H - y0 - 120);
  g.loadPixels();

  // bbox
  let minX = W, minY = H, maxX = 0, maxY = 0;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const idx = 4 * (y * W + x);
      const v = g.pixels[idx];
      if (v > 10) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }
  const bbox = { minX, minY, maxX, maxY };

  // points
  const points = [];
  const desired = 22000;
  const attempts = desired * 12;

  for (let i = 0; i < attempts && points.length < desired; i++) {
    const x = floor(random(bbox.minX, bbox.maxX + 1));
    const y = floor(random(bbox.minY, bbox.maxY + 1));
    const idx = 4 * (y * W + x);
    if (g.pixels[idx] > 10) points.push({ x, y });
  }

  return { message, g, bbox, points };
}

function buildMaskAndPoints() {
  bundles = {
    stochastic: makeBundle(MESSAGE_1),
    montecarlo: makeBundle(MESSAGE_2),
    bayes: makeBundle(MESSAGE_3),
  };
  maskReady = true;
}

function drawBackground() {
  // Cute “desktop” gradient with subtle noise dots
  noStroke();
  for (let y = 0; y < height; y += 2) {
    const t = y / height;
    const r = lerp(18, 20, t);
    const g = lerp(32, 55, t);
    const b = lerp(60, 110, t);
    fill(r, g, b);
    rect(0, y, width, 2);
  }
  // stars
  stroke(255, 30);
  for (let i = 0; i < 80; i++) {
    point((i * 97) % width, (i * 53) % height);
  }
}

function formatTime() {
  const d = new Date();
  let h = d.getHours();
  const m = d.getMinutes();

  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12;
  if (h === 0) h = 12;

  const mm = m < 10 ? "0" + m : m;
  return `${h}:${mm} ${ampm}`;
}

function drawDesktop() {
  // top bar
  noStroke();
  fill(255, 16);
  rect(0, 0, width, 56);

  fill(255, 220);
  textSize(15);
  textAlign(LEFT, CENTER);
  text("Poké Center Computer System (Yōga Branch)", 12, 28);

  fill(255, 160);
  textSize(13);
    text("  File   Edit   View   Go   Window   Help", 330, 28);

// realtime clock (top right)
fill(255, 160);
textSize(13);
textAlign(RIGHT, CENTER);
text(formatTime(), width - 14, 28);


    // centered background icon
    if (desktopBgIcon && desktopBgIcon.width > 0) {
    push();
    imageMode(CENTER);

    // high opacity but not fully solid
    tint(255, 120);

    const size = Math.min(width, height) * 0.45; // scale relative to screen
    image(desktopBgIcon, width / 2, height / 2 + 30, size, size);

    noTint();
    imageMode(CORNER);
    pop();
    }
  // icons
  for (const ic of icons) ic.draw();
}

function drawDesktopPreview() {
  const x = 240, y = 90, w = 700, h = 460;

  noStroke();
  fill(0, 0, 0, 26);
  rect(x + 8, y + 10, w, h, 18);

  fill(255, 235);
  rect(x, y, w, h, 18);

  // header strip
  fill(60, 90, 170);
  rect(x, y, w, 44, 18, 18, 0, 0);

  fill(255);
  textSize(16);
  textAlign(LEFT, CENTER);
  text("Birthday Letter", x + 16, y + 22);

  // faint text placeholder
  fill(0, 0, 0, 40);
  textSize(20);
  textAlign(LEFT, TOP);
  textLeading(28);
  text("Open an app to generate the letter.\nEach starts from randomness and becomes readable.", x + 18, y + 70, w - 36, h - 90);
}

function drawWindowChrome() {
  // window panel
  const x = 60, y = 60, w = width - 120, h = height - 120;

  noStroke();
  fill(0, 0, 0, 30);
  rect(x + 10, y + 12, w, h, 18);

  fill(245, 245, 250);
  rect(x, y, w, h, 18);

  // title bar
  fill(60, 90, 170);
  rect(x, y, w, 44, 18, 18, 0, 0);

  fill(255);
  textSize(16);
  textAlign(LEFT, CENTER);
  text(appTitle(state), x + 120, y + 22);

  // back button
  fill(255, 230);
  rect(x + 18, y + 10, 90, 30, 10);
  fill(40, 60, 120);
  textSize(14);
  textAlign(CENTER, CENTER);
  text("x", x + 18 + 45, y + 10 + 15);
}

function shuffleArray(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = floor(random(i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
}


function appTitle(s) {
  if (s === APP.STOCHASTIC) return "Pidove Migration Simulator";
  if (s === APP.MONTE_CARLO) return "Route 12 CCTV";
  if (s === APP.BAYES) return "Mt. Silver Observatory Live Footage";
  return "";
}

function contentRect() {
  // inside window chrome
  return { x: 60 + 18, y: 60 + 58, w: width - 120 - 36, h: height - 120 - 76 };
}

function hitRect(px, py, x, y, w, h) {
  return px >= x && px <= x + w && py >= y && py <= y + h;
}

// ===================== Desktop Icon =====================

class DesktopIcon {
  constructor(x, y, w, h, label, app, getImg) {
    this.x = x;
    this.y = y;
    this.w = w;
    this.h = h;
    this.label = label;
    this.app = app;
    this.getImg = getImg; // function returning image (so preload order is fine)
  }

  hit(mx, my) {
    // clickable area includes label below
    return hitRect(mx, my, this.x, this.y, this.w, this.h + 22);
  }

  draw() {
    // subtle hover effect
    const hovering = this.hit(mouseX, mouseY);

    noStroke();
    fill(255, hovering ? 22 : 14);
    rect(this.x, this.y, this.w, this.h, 14);

    // draw the icon image
    const img = this.getImg ? this.getImg() : null;
    if (img && img.width > 0) {
      imageMode(CENTER);
      image(img, this.x + this.w / 2, this.y + this.h / 2, this.w * 0.72, this.h * 0.72);
      imageMode(CORNER);
    } else {
      // fallback placeholder
      fill(255, 200);
      rect(this.x + this.w * 0.22, this.y + this.h * 0.22, this.w * 0.56, this.h * 0.56, 10);
    }

    // small label underneath
    fill(255, 220);
    textSize(12);
    textAlign(CENTER, TOP);
    text(this.label, this.x + this.w / 2, this.y + this.h + 6);
  }
}

// ===================== App 1: Stochastic Convergence =====================

class StochasticApp {
  reset() {
    this.dialogFiredDense = false;
    if (!maskReady) return;

    this.t = 0;
    this.done = false;

    this.r = contentRect();

    // Agents are spawned by dragging
    this.agents = [];

   this.bundle = bundles.stochastic;
    const pts = this.bundle.points;

    // Build a shuffled target queue so "enough drag" == "fully formed text"
    this.targetQueue = [];
    for (let i = 0; i < pts.length; i++) this.targetQueue.push(i);
    shuffleArray(this.targetQueue);

    this.targetPtr = 0;

    // Tunables
    this.spawnPerFrameWhileDragging = 28;
    this.maxAgents = pts.length;
    this.captureRadius = 10;
  }

  spawnAtCursor(n) {
    const r = this.r || contentRect();

    // Only spawn if cursor is over the content window
    if (!hitRect(mouseX, mouseY, r.x, r.y, r.w, r.h)) return;

    for (let k = 0; k < n; k++) {
      if (this.agents.length >= this.maxAgents) return;
      if (this.targetPtr >= this.targetQueue.length) return; // all targets covered

      const targetIdx = this.targetQueue[this.targetPtr++];
      const target = this.bundle.points[targetIdx];

      // spawn near cursor (slightly randomized)
      const sx = mouseX + random(-this.captureRadius, this.captureRadius);
      const sy = mouseY + random(-this.captureRadius, this.captureRadius);

      this.agents.push({
        x: sx,
        y: sy,
        tx: target.x,
        ty: target.y,
        theta: random(TWO_PI), // for correlated random walk
        omega: 0,
      });
    }
  }

  draw() {
    const r = this.r || contentRect();

    // panel background image (safe)
    noStroke();

    if (bgImg && bgImg.width > 0) {
    tint(255, 150);
    image(bgImg, r.x, r.y, r.w, r.h);
    noTint();
    } else {
    // fallback if image isn't loaded
    fill(255);
    rect(r.x, r.y, r.w, r.h, 14);
    }

    // optional: soft overlay to keep text readable
    fill(255, 255, 255, 40);
    rect(r.x, r.y, r.w, r.h, 14);



    // If dragging, spawn more agents
    if (mouseIsPressed) {
      this.spawnAtCursor(this.spawnPerFrameWhileDragging);
    }

    // "migration" dynamics: biased random walk + slowly strengthening drift to target
    const maxStep = 1.5; // overall step size
    const wander = 5.0 * Math.exp(-this.t / 1000.0); // decays slowly
    const drift = 0.10 + 0.70 * (1 - Math.exp(-this.t / 520.0)); // increases slowly

    // correlated heading noise (smooth meander)
    const turnNoise = 0.35;
    const headingInertia = 0.88;

    noStroke();
    fill(40, 60, 120, 190);

    for (const a of this.agents) {
      // meander (correlated random walk)
      a.omega = headingInertia * a.omega + randomGaussian() * turnNoise;
      a.theta += a.omega;

      const wx = Math.cos(a.theta);
      const wy = Math.sin(a.theta);

      // drift direction toward target (unit vector)
      const dx = a.tx - a.x;
      const dy = a.ty - a.y;
      const d = Math.sqrt(dx * dx + dy * dy) + 1e-6;
      const ux = dx / d;
      const uy = dy / d;

      // slower near target
      const stepScale = maxStep * (0.35 + 0.65 * Math.tanh(d / 40.0));

      const vx = stepScale * (wander * wx + drift * ux);
      const vy = stepScale * (wander * wy + drift * uy);

      a.x += vx;
      a.y += vy;

      // soft boundaries within window
      if (a.x < r.x) a.x = r.x + (r.x - a.x) * 0.6;
      if (a.x > r.x + r.w) a.x = r.x + r.w - (a.x - (r.x + r.w)) * 0.6;
      if (a.y < r.y) a.y = r.y + (r.y - a.y) * 0.6;
      if (a.y > r.y + r.h) a.y = r.y + r.h - (a.y - (r.y + r.h)) * 0.6;

      rect(a.x, a.y, 2.2, 2.2);
    }

    this.t++;

    // UI hint + progress
    fill(0, 150);        // white, high opacity
    textSize(20);          // bigger text
    textAlign(LEFT, TOP);

    const assigned = this.targetPtr;
    const total = this.targetQueue.length;
    const pct = total > 0 ? floor((assigned / total) * 100) : 0;

    text("Press, hold, and drag to spawn pidoves!", r.x + 12, r.y + 10);
    text(`Spawned: ${assigned}/${total} pidoves (${pct}%)`, r.x + 12, r.y + 30);

    if (this.targetPtr >= this.targetQueue.length) this.done = true;
    // if (this.done) drawFinishedOverlay(r);
    if (this.done && !this.dialogFiredDense) {
    this.dialogFiredDense = true;
    // TRIGGER 2: after the text becomes dense/readable
    startDialog("afterMigrationDense");
}

  }
}

// ===================== App 2: Poke Flute → Wake Snorlax =====================

class MonteCarloApp {
  reset() {
    this.noteOpenedMs = null;
    this.noteDialogFired = false;

    this.r = contentRect();

    this.score = 0;           // 0..50
    this.goal = 30;

    this.lastClickMs = -1;
    this.lastDecayMs = millis();

    this.snorlaxAlpha = 255;  // fades to 0 after goal reached

    this.phase = "charging";  // "charging" -> "fading" -> "note" -> "letter"
  }

  onClick(mx, my) {
    const r = this.r || contentRect();
    if (!hitRect(mx, my, r.x, r.y, r.w, r.h)) return;

    if (this.phase === "charging") {
      this.score = Math.min(this.goal, this.score + 0.5);
      this.lastClickMs = millis();

      if (this.score >= this.goal) {
        this.phase = "fading";
      }
      return;
    }

    if (this.phase === "note") {
      const note = this.noteRect();
      if (hitRect(mx, my, note.x, note.y, note.w, note.h)) {
        this.phase = "letter";
        this.noteOpenedMs = millis();     // note opened NOW
        this.noteDialogFired = false;
      }
    }
  }

  noteRect() {
    const r = this.r || contentRect();
    const w = Math.min(420, r.w * 0.55);
    const h = 110;
    return {
      x: r.x + r.w / 2 - w / 2,
      y: r.y + r.h / 2 - h / 2 + 80,
      w,
      h
    };
  }

  draw() {
    const r = this.r || contentRect();

    // Background
    noStroke();
    if (pathBgImg && pathBgImg.width > 0) {
      tint(255, 255);
      image(pathBgImg, r.x, r.y, r.w, r.h);
      noTint();
      // light wash so UI stays readable
      fill(255, 255, 255, 35);
      rect(r.x, r.y, r.w, r.h, 14);
    } else {
      fill(255);
      rect(r.x, r.y, r.w, r.h, 14);
    }

    // Decay meter if not clicking: -1 per 0.5 sec
    const now = millis();
    const recentlyClicked = (this.lastClickMs >= 0) && (now - this.lastClickMs < 50);
    if (!recentlyClicked && this.phase === "charging") {
      if (now - this.lastDecayMs >= 200) {
        if (this.score >= 0) this.score -= 3;
        this.lastDecayMs = now;
      }
    } else {
      // keep decay timer from “catching up” while clicking
      this.lastDecayMs = now;
    }

    // Layout anchors
    const fluteW = 120;
    const fluteH = 120;
    // center horizontally in the window
    const fluteX = r.x + r.w / 2 - fluteW / 2;
    const fluteY = r.y + (r.h*5)/ 6 - fluteH / 2;

    const barX = r.x + 24;
    const barY = r.y + 30;
    const barW = 26;
    const barH = r.h - 60;

    // Meter background
    fill(0, 0, 0, 70);
    rect(barX, barY, barW, barH, 8);

    // Meter fill (red)
    const frac = this.score / this.goal;
    const fillH = barH * frac;
    fill(220, 60, 60, 200);
    rect(barX, barY + (barH - fillH), barW, fillH, 8);

    // Meter label
    fill(0, 0, 0, 110);
    textSize(14);
    textAlign(LEFT, TOP);
    text(`${this.score}/${this.goal}`, barX + 40, barY + 4);

    // Poke flute sprite
    if (fluteImg && fluteImg.width > 0) {
      image(fluteImg, fluteX, fluteY, fluteW, fluteH);
    } else {
      // fallback
      fill(60, 90, 170, 160);
      rect(fluteX, fluteY, fluteW, fluteH, 14);
      fill(255);
      textAlign(CENTER, CENTER);
      text("Flute", fluteX + fluteW / 2, fluteY + fluteH / 2);
    }

    fill(255, 240);        // white, high opacity
    textSize(20);          // bigger text
    textAlign(LEFT, TOP);
    text("Click to play the Poké Flute. Build the meter to wake Snorlax.", r.x + 170, r.y + 16);


    // Snorlax (center)
    const snW = Math.min(360, r.w * 0.45);
    const snH = snW;
    const snX = r.x + r.w / 2 - snW / 2;
    const snY = r.y + r.h / 2 - snH / 2 - 10;

    if (this.phase === "fading") {
      this.snorlaxAlpha = Math.max(0, this.snorlaxAlpha - 3.2); // fade speed
      if (this.snorlaxAlpha === 0) this.phase = "note";
    }

    if (this.phase !== "letter") {
      if (snorlaxImg && snorlaxImg.width > 0) {
        tint(255, this.snorlaxAlpha);
        image(snorlaxImg, snX, snY, snW, snH);
        noTint();
      } else {
        fill(30, 30, 30, this.snorlaxAlpha);
        rect(snX, snY, snW, snH, 18);
      }
    }

    // Note + Letter
    if (this.phase === "note") {
      const note = this.noteRect();

      fill(255, 245);
      rect(note.x, note.y, note.w, note.h, 14);

      fill(40, 60, 120);
      textSize(16);
      textAlign(CENTER, TOP);
      text("A note was under Snorlax…", note.x + note.w / 2, note.y + 14);

      textSize(14);
      fill(0, 0, 0, 140);
      text("Click to open", note.x + note.w / 2, note.y + 52);
    }

    if (this.phase === "letter") {
      // draw a clean card and show FINAL_MESSAGE
      const pad = 28;
      const cardX = r.x + pad;
      const cardY = r.y + pad;
      const cardW = r.w - 2 * pad;
      const cardH = r.h - 2 * pad;

      fill(255, 245);
      rect(cardX, cardY, cardW, cardH, 14);

      fill(0, 0, 0, 200);
      textAlign(LEFT, TOP);
      textSize(35);
      textLeading(32);

      text(MESSAGE_2, cardX + 22, cardY + 18, cardW - 44, cardH - 36);
    }
    // TRIGGER 4: 10 seconds after you open the note under snorlax
    if (this.phase === "letter" && this.noteOpenedMs !== null && !this.noteDialogFired) {
    if (millis() - this.noteOpenedMs >= 10000) {
        this.noteDialogFired = true;
        startDialog("afterNote10s");
    }
    }
  }
}
// ===================== App 3: Starfield → Monte Carlo Writing =====================

class BayesApp {
  reset() {
    this.bundle = bundles.bayes;
    if (!this.bundle) return;

    this.goalAccepted = 14000;
    this.completedMs = null;
    this.postDialogFired = false;

    this.r = contentRect();
    this.startMs = millis();

    // star particles
    this.stars = [];
    this.maxStars = 700;

    // Monte Carlo writing
    this.samples = [];
    this.accepted = 0;
    this.total = 0;

    this.perFrameAfter = 80;
    this.maxAccepted = 14000;
  }

  spawnStars(n) {
    const r = this.r;
    for (let i = 0; i < n; i++) {
      if (this.stars.length >= this.maxStars) break;
      this.stars.push({
        x: random(r.x, r.x + r.w),
        y: random(r.y, r.y + r.h),
        a: random(120, 255),
        da: random(2.0, 6.0),
      });
    }
  }

  updateAndDrawStars() {
    noStroke();
    for (let i = this.stars.length - 1; i >= 0; i--) {
      const s = this.stars[i];
      s.a -= s.da;
      if (s.a <= 0) {
        this.stars.splice(i, 1);
        continue;
      }
      fill(255, 220, 90, s.a);
      rect(s.x, s.y, 2, 2);
    }
  }

  draw() {
    if (!this.bundle) return;

    const r = this.r;
    const elapsed = (millis() - this.startMs) / 1000;

    // black background
    noStroke();
    fill(0);
    rect(r.x, r.y, r.w, r.h, 14);

    const after = elapsed >= 10.0;

    // stars always active
    this.spawnStars(after ? 4 : 18);
    this.updateAndDrawStars();

    if (!after) {
      fill(255, 180);
      textSize(14);
      textAlign(LEFT, TOP);
      text("STREAM MH67420, Telescope 76", r.x + 12, r.y + 10);
      return;
    }

    // draw accepted samples
    noStroke();
    for (const p of this.samples) {
      fill(255, 220, 90, 210);
      rect(p.x, p.y, 2, 2);
    }

    // Monte Carlo accept–reject
    const bb = this.bundle.bbox;

    for (let i = 0; i < this.perFrameAfter; i++) {
      const x = floor(random(bb.minX, bb.maxX + 1));
      const y = floor(random(bb.minY, bb.maxY + 1));
      this.total++;

      if (maskAt(this.bundle, x, y)) {
        this.accepted++;
        this.samples.push({ x, y });
        if (this.samples.length > this.maxAccepted) this.samples.shift();
      }
    }

    // UI label
    fill(255, 180);
    textSize(14);
    textAlign(LEFT, TOP);
    text("Star Alignment Detected", r.x + 12, r.y + 10);

    // completion trigger
    if (this.completedMs === null && this.accepted >= this.goalAccepted) {
      this.completedMs = millis();
    }

    // dialog trigger
    if (this.completedMs !== null && !this.postDialogFired) {
      if (millis() - this.completedMs >= 3000) {
        this.postDialogFired = true;
        startDialog("afterStarDone3s");
      }
    }
  }
}

// ===================== Shared “finished” overlay =====================

function drawFinishedOverlay(r) {
  // draw final crisp text on top (like “converged”)
  fill(255, 235);
  rect(r.x + 12, r.y + r.h - 64, r.w - 24, 52, 12);

  fill(40, 60, 120);
  textSize(14);
  textAlign(LEFT, CENTER);
  text("Converged. (Press ESC or Back)", r.x + 24, r.y + r.h - 38);

  // crisp overlay: draw actual message lightly on top
  // to guarantee legibility at end
  push();
  tint(255, 235);
  image(maskG, 0, 0);
  pop();
}