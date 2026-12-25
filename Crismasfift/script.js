const pages = [...document.querySelectorAll(".page")];
const answerMessage = document.querySelector(".answer-message");
const continueButton = document.querySelector(".continue-button");
const answerButtons = document.querySelector(".answer-buttons");
const musicToggle = document.querySelector(".music-toggle");
const musicLabel = document.querySelector(".music-label");
const snow = document.querySelector(".snow");

let hasSaidYes = false;
let audioContext;
let songTimer;

function showPage(pageId) {
  if (pageId === "note" && !hasSaidYes) return;

  for (const page of pages) {
    const isActive = page.id === pageId;
    page.hidden = !isActive;
    page.classList.toggle("active", isActive);
  }

  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll("[data-go]").forEach((button) => {
  button.addEventListener("click", () => showPage(button.dataset.go));
});

document.querySelector(".answer-yes").addEventListener("click", () => {
  hasSaidYes = true;
  answerMessage.textContent = "I miss you too, baby! Mwah 💋💏";
  answerButtons.hidden = true;
  continueButton.hidden = false;
});

document.querySelector(".answer-no").addEventListener("click", () => {
  answerMessage.textContent = "FUCK YOU KAKADA";
});

const melody = [
  ["E4", 1], ["E4", 1], ["E4", 2],
  ["E4", 1], ["E4", 1], ["E4", 2],
  ["E4", 1], ["G4", 1], ["C4", 1.5], ["D4", 0.5], ["E4", 4],
  ["F4", 1], ["F4", 1], ["F4", 1.5], ["F4", 0.5],
  ["F4", 1], ["E4", 1], ["E4", 1], ["E4", 0.5], ["E4", 0.5],
  ["E4", 1], ["D4", 1], ["D4", 1], ["E4", 1], ["D4", 2], ["G4", 2],
];

const notes = { C: 0, D: 2, E: 4, F: 5, G: 7 };
const beatSeconds = 60 / 116;
const phraseDuration = melody.reduce((total, [, beats]) => total + beats, 0) * beatSeconds;

function schedulePhrase(startTime) {
  let noteTime = startTime;

  for (const [note, beats] of melody) {
    const pitch = note[0];
    const octave = Number(note[1]);
    const midiNumber = 12 * (octave + 1) + notes[pitch];
    const frequency = 440 * 2 ** ((midiNumber - 69) / 12);
    const duration = beats * beatSeconds;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, noteTime);
    gain.gain.exponentialRampToValueAtTime(0.09, noteTime + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, noteTime + duration * 0.88);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start(noteTime);
    oscillator.stop(noteTime + duration);

    noteTime += duration;
  }
}

musicToggle.addEventListener("click", async () => {
  if (audioContext && audioContext.state !== "closed") {
    window.clearTimeout(songTimer);
    await audioContext.close();
    audioContext = undefined;
    musicToggle.setAttribute("aria-pressed", "false");
    musicLabel.textContent = "Play Jingle Bells";
    return;
  }

  const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextConstructor) {
    musicLabel.textContent = "Music isn't supported here";
    return;
  }

  try {
    audioContext = new AudioContextConstructor();
    await audioContext.resume();
    musicToggle.setAttribute("aria-pressed", "true");
    musicLabel.textContent = "Pause Jingle Bells";

    const playLoop = () => {
      if (!audioContext || audioContext.state !== "running") return;
      schedulePhrase(audioContext.currentTime + 0.05);
      songTimer = window.setTimeout(playLoop, phraseDuration * 1000);
    };

    playLoop();
  } catch (error) {
    musicLabel.textContent = "Couldn't start music";
    musicToggle.setAttribute("aria-pressed", "false");
    throw error;
  }
});

for (let index = 0; index < 32; index += 1) {
  const flake = document.createElement("span");
  flake.className = "snowflake";
  flake.style.left = `${Math.random() * 100}%`;
  flake.style.opacity = `${0.25 + Math.random() * 0.65}`;
  flake.style.animationDuration = `${7 + Math.random() * 11}s`;
  flake.style.animationDelay = `${Math.random() * -18}s`;
  flake.style.transform = `scale(${0.6 + Math.random() * 1.1})`;
  snow.append(flake);
}