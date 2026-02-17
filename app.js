const stylePresets = {
  grok: {
    styleLine: "surreal fur-to-metal morphing, hyper-detailed texture shifts",
    colorLine: "high-contrast neon cyan and ember orange",
    cameraBias: ["macro detail", "handheld push-in", "orbital reveal", "low-angle hero frame"]
  },
  cinematic: {
    styleLine: "grounded photorealism, filmic grain, dramatic practical lighting",
    colorLine: "teal shadows, warm key light, rain reflections",
    cameraBias: ["dolly-in", "whip pan", "slow arc", "steady close-up"]
  },
  anime: {
    styleLine: "kinetic anime frame bursts, speed lines, punchy silhouette transitions",
    colorLine: "electric magenta, cyan, and bright edge glows",
    cameraBias: ["snap zoom", "dynamic tilt", "speed-ramp sweep", "hero pose lock"]
  },
  mythic: {
    styleLine: "legendary fantasy metamorphosis, elemental particles and rune glow",
    colorLine: "gold embers, moonlit blues, ancient aura",
    cameraBias: ["slow crane", "circular reveal", "wide epic frame", "ascending final shot"]
  }
};

const emotionBeats = {
  Shock: ["uneasy quiet", "sudden distortion", "jolting reveal"],
  Awe: ["still anticipation", "glimmering transition", "epic full form"],
  Triumph: ["struggle beat", "surge of power", "dominant final stance"],
  Wholesome: ["gentle setup", "warm transformation", "protective ending"]
};

const form = document.getElementById("trend-form");
const hooksEl = document.getElementById("hooks");
const timelineEl = document.getElementById("timeline");
const captionsEl = document.getElementById("captions");
const hashtagsEl = document.getElementById("hashtags");
const jsonOutputEl = document.getElementById("jsonOutput");
const copyAllBtn = document.getElementById("copyAllBtn");
const downloadJsonBtn = document.getElementById("downloadJsonBtn");

function randomToken() {
  return `seed-${Math.random().toString(36).slice(2, 10)}`;
}

function cleanWord(word) {
  return word.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function unique(arr) {
  return [...new Set(arr)];
}

function buildHooks(input) {
  return [
    `POV: You watch a ${input.startForm} become ${input.endForm} in ${input.duration}s.`,
    `This ${input.emotion.toLowerCase()} transformation loop broke my algorithm.`,
    `If this morph sequence feels fake, wait for the final frame.`
  ];
}

function buildTimeline(input, continuityToken) {
  const shotCount = Number(input.shots);
  const style = stylePresets[input.stylePreset];
  const beats = emotionBeats[input.emotion] || emotionBeats.Shock;
  const shots = [];

  for (let i = 0; i < shotCount; i += 1) {
    const progress = shotCount === 1 ? 1 : i / (shotCount - 1);
    const phase = progress < 0.34 ? beats[0] : (progress < 0.72 ? beats[1] : beats[2]);
    const camera = style.cameraBias[i % style.cameraBias.length];
    const percent = Math.round(progress * 100);

    const prompt =
      `${input.setting}. ${input.stylePreset} style: ${style.styleLine}. ${style.colorLine}. ` +
      `Shot ${i + 1}/${shotCount}, ${camera}, ${phase}, transformation progress ${percent}%. ` +
      `Subject evolves from ${input.startForm} toward ${input.endForm}. ` +
      `Maintain continuity token ${continuityToken}, consistent silhouette markers and scene lighting.`;

    shots.push({
      shot: i + 1,
      progress: `${percent}%`,
      camera,
      beat: phase,
      prompt
    });
  }

  return shots;
}

function buildCaptions(input) {
  return [
    `From ${input.startForm} to ${input.endForm}. Blink and you miss the switch.`,
    `No cuts, same scene, pure morph energy.`,
    `Which frame made you replay this: 2, 4, or final?`
  ];
}

function buildHashtags(input) {
  const words = input.concept
    .split(/\s+/)
    .map(cleanWord)
    .filter((w) => w.length > 3)
    .slice(0, 3);

  return unique([
    "#aitransformation",
    "#aivideo",
    "#viralreels",
    input.platform.includes("X") ? "#xcreators" : "#reelstrend",
    ...words.map((w) => `#${w}`)
  ]);
}

function renderHooks(hooks) {
  hooksEl.innerHTML = `<h3>Hook Options</h3>${hooks.map((h) => `<div class="hook-item">${h}</div>`).join("")}`;
}

function renderTimeline(timeline, shotDuration) {
  timelineEl.innerHTML = `<h3>Shot Timeline</h3>${timeline.map((shot) => `
    <article class="timeline-item">
      <h4>Shot ${shot.shot} <span class="tiny">(${shotDuration}s target)</span></h4>
      <p><strong>Camera:</strong> ${shot.camera}</p>
      <p><strong>Beat:</strong> ${shot.beat}</p>
      <p class="tiny"><strong>Prompt:</strong> ${shot.prompt}</p>
    </article>
  `).join("")}`;
}

function renderCaptions(captions) {
  captionsEl.innerHTML = `<h3>Caption Candidates</h3>${captions.map((c) => `<div class="caption-item">${c}</div>`).join("")}`;
}

function renderHashtags(hashtags) {
  hashtagsEl.innerHTML = `<h3>Hashtag Pack</h3><div class="hook-item">${hashtags.join(" ")}</div>`;
}

function buildExportPack(input, continuityToken, hooks, timeline, captions, hashtags) {
  const shotDuration = Number((Number(input.duration) / Number(input.shots)).toFixed(2));
  return {
    generatedAt: new Date().toISOString(),
    trend: "AI transformation sequence clips",
    continuityToken,
    platform: input.platform,
    stylePreset: input.stylePreset,
    concept: input.concept,
    shotDurationSeconds: shotDuration,
    hooks,
    timeline,
    captions,
    hashtags,
    negativePrompt:
      "blurry faces, inconsistent limbs, extra heads, jittering background, warped text, duplicate body parts"
  };
}

async function copyText(text) {
  await navigator.clipboard.writeText(text);
}

function runGenerator() {
  const input = {
    concept: document.getElementById("concept").value.trim(),
    startForm: document.getElementById("startForm").value.trim(),
    endForm: document.getElementById("endForm").value.trim(),
    stylePreset: document.getElementById("stylePreset").value,
    emotion: document.getElementById("emotion").value,
    platform: document.getElementById("platform").value,
    shots: document.getElementById("shots").value,
    duration: document.getElementById("duration").value,
    seedToken: document.getElementById("seedToken").value.trim(),
    setting: document.getElementById("setting").value.trim()
  };

  const continuityToken = input.seedToken || randomToken();
  const hooks = buildHooks(input);
  const timeline = buildTimeline(input, continuityToken);
  const captions = buildCaptions(input);
  const hashtags = buildHashtags(input);
  const pack = buildExportPack(input, continuityToken, hooks, timeline, captions, hashtags);
  const shotDuration = Number((Number(input.duration) / Number(input.shots)).toFixed(2));

  renderHooks(hooks);
  renderTimeline(timeline, shotDuration);
  renderCaptions(captions);
  renderHashtags(hashtags);
  jsonOutputEl.value = JSON.stringify(pack, null, 2);
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  runGenerator();
});

copyAllBtn.addEventListener("click", async () => {
  if (!jsonOutputEl.value) {
    runGenerator();
  }
  await copyText(jsonOutputEl.value);
  copyAllBtn.textContent = "Copied";
  setTimeout(() => {
    copyAllBtn.textContent = "Copy All";
  }, 1200);
});

downloadJsonBtn.addEventListener("click", () => {
  if (!jsonOutputEl.value) {
    runGenerator();
  }
  const blob = new Blob([jsonOutputEl.value], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "transformation-sequence-pack.json";
  anchor.click();
  URL.revokeObjectURL(url);
});

runGenerator();
