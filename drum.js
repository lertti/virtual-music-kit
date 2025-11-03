const drums = [
  { name: "Snare", key: "S", sound: "audio/snare.mp3", color: "#3498db" },
  { name: "Kick", key: "K", sound: "audio/kick.mp3", color: "#e74c3c" },
  { name: "Hi-Hat", key: "H", sound: "audio/hihat.mp3", color: "#f1c40f" },
  { name: "Crash", key: "C", sound: "audio/crash.mp3", color: "#1abc9c" },
  { name: "Ride", key: "R", sound: "audio/ride.mp3", color: "#e67e22" },
  { name: "Tom", key: "T", sound: "audio/tom.mp3", color: "#34495e" },
  { name: "Clap", key: "J", sound: "audio/clap.mp3", color: "#9b59b6" },
];

// Create audio context
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

// Preload sounds
const sounds = {};
drums.forEach((d) => {
  const audio = new Audio(d.sound);
  audio.preload = "auto";
  sounds[d.key] = { audio: audio.cloneNode(), name: d.name, element: null };
});

const body = document.body;
const title = document.createElement("h1");
title.textContent = "Virtual Drum Kit";
body.appendChild(title);

drumKit = document.createElement("div");
drumKit.className = "drum-kit";
body.appendChild(drumKit);

// Create drums
const drumElements = {};
const keyMap = {}; // key -> drum data

drums.forEach((drum, index) => {
  const drumDiv = document.createElement("div");
  drumDiv.className = "drum";
  drumDiv.dataset.key = drum.key;

  const label = document.createElement("div");
  label.className = "drum-label";
  label.textContent = drum.name;

  const keyLabel = document.createElement("div");
  keyLabel.className = "key-label";
  keyLabel.textContent = drum.key;

  const editBtn = document.createElement("div");
  editBtn.className = "edit-btn";
  editBtn.textContent = "✎";
  editBtn.title = "Edit key";

  drumDiv.appendChild(label);
  drumDiv.appendChild(keyLabel);
  drumDiv.appendChild(editBtn);
  drumKit.appendChild(drumDiv);

  drumElements[drum.key] = {
    element: drumDiv,
    keyLabel,
    editBtn,
    name: drum.name,
    sound: drum.sound,
  };

  keyMap[drum.key.toLowerCase()] = drum.key;
  keyMap[drum.key.toUpperCase()] = drum.key;

  // Load sound
  const audio = new Audio(drum.sound);
  audio.preload = "auto";
  sounds[drum.key].audio = audio;
  sounds[drum.key].element = drumDiv;

  // Preload all sounds
  window.addEventListener("load", () => {
    Object.values(sounds).forEach((s) => {
      s.audio.load();
    });
  });

  // Click handler
  drumDiv.addEventListener("mousedown", () => playSound(drum.key, drumDiv));
  drumDiv.addEventListener("touchstart", (e) => {
    e.preventDefault();
    playSound(drum.key, drumDiv);
  });

  editBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    openEditPanel(drum.key, keyLabel);
  });
});

// Controls
const controls = document.createElement("div");
controls.className = "controls";

const sequenceInput = document.createElement("input");
sequenceInput.type = "text";
sequenceInput.className = "sequence-input";
sequenceInput.placeholder = "TYPE SEQUENCE (for example: ASDFGHJ)";
sequenceInput.maxLength = drums.length * 2;

const playBtn = document.createElement("button");
playBtn.className = "play-btn";
playBtn.textContent = "PLAY SEQUENCE";

controls.appendChild(sequenceInput);
controls.appendChild(playBtn);
body.appendChild(controls);

// Edit panel
const editPanel = document.createElement("div");
editPanel.className = "edit-panel";

const editTitle = document.createElement("p");
editTitle.textContent = "Press new key:";

const editInput = document.createElement("input");
editInput.type = "text";
editInput.maxLength = 1;

editPanel.appendChild(editTitle);
editPanel.appendChild(editInput);
body.appendChild(editPanel);

let currentEditingKey = null;
let currentKeyLabel = null;

const layoutMap = {
  ф: "A",
  и: "B",
  с: "C",
  в: "D",
  у: "E",
  а: "F",
  п: "G",
  р: "H",
  ш: "I",
  о: "J",
  л: "K",
  д: "L",
  ь: "M",
  т: "N",
  щ: "O",
  з: "P",
  й: "Q",
  к: "R",
  ы: "S",
  е: "T",
  г: "U",
  м: "V",
  ц: "W",
  ч: "X",
  н: "Y",
  я: "Z",
};
// Change russian letters on latin
function toEnglishUpper(char) {
  const lower = char.toLowerCase();
  if (layoutMap[lower]) {
    return layoutMap[lower];
  }
  return lower.toUpperCase();
}

// Input validation for sequence
sequenceInput.addEventListener("input", () => {
  const validKeys = Object.keys(keyMap).join("");
  let value = sequenceInput.value;
  let filtered = "";
  for (let char of value) {
    const eng = toEnglishUpper(char);
    if (validKeys.includes(eng)) {
      filtered += eng;
    }
  }
  if (filtered.length > drums.length * 2) {
    filtered = filtered.slice(0, drums.length * 2);
  }
  sequenceInput.value = filtered;
});

// Play button
playBtn.addEventListener("click", () => {
  const sequence = sequenceInput.value.toUpperCase().trim();
  if (!sequence) return;

  // Disable interactions
  disableInteractions(true);

  let index = 0;
  const delay = 500; // ms between notes

  const playNext = () => {
    if (index >= sequence.length) {
      disableInteractions(false);
      return;
    }

    const key = sequence[index];
    const originalKey = keyMap[key];
    if (originalKey && sounds[originalKey]) {
      const drumEl = drumElements[originalKey].element;
      playSound(originalKey, drumEl, () => {
        setTimeout(playNext, delay);
      });
    } else {
      setTimeout(playNext, delay);
    }
    index++;
  };

  playNext();
});

//--------Keyboard handling--------
let activeKey = null;
document.addEventListener("keydown", (e) => {
  if (editPanel.classList.contains("active")) {
    if (e.key === "Enter") {
      confirmEdit();
    } else if (e.key === "Escape") {
      closeEditPanel();
    } else if (/^[a-zA-Z]$/.test(e.key)) {
      editInput.value = e.key.toUpperCase();
    }
    return;
  }

  const key = e.key.toUpperCase();
  if (keyMap[key] && !activeKey) {
    activeKey = keyMap[key];
    const drumEl = drumElements[activeKey].element;
    playSound(activeKey, drumEl);
  }
});

document.addEventListener("keyup", () => {
  if (activeKey) {
    const drumEl = drumElements[activeKey].element;
    drumEl.classList.remove("active");
    activeKey = null;
  }
});

// Mouse up global
document.addEventListener("mouseup", () => {
  document.querySelectorAll(".drum.active").forEach((el) => {
    el.classList.remove("active");
  });
});

// Touch end
document.addEventListener("touchend", () => {
  document.querySelectorAll(".drum.active").forEach((el) => {
    el.classList.remove("active");
  });
});

// Play sound function
function playSound(originalKey, element, callback) {
  if (!sounds[originalKey]) return;

  element.classList.add("active");

  const audio = sounds[originalKey].audio.cloneNode();
  audio.currentTime = 0;
  audio.play().catch(() => {});

  audio.onended = () => {
    element.classList.remove("active");
    if (callback) callback();
  };

  // Fallback timeout
  setTimeout(() => {
    element.classList.remove("active");
    if (callback) callback();
  }, 800);
}

function openEditPanel(key, keyLabelEl) {
  currentEditingKey = key;
  currentKeyLabel = keyLabelEl;
  editTitle.textContent = `Edit key for ${drumElements[key].name}`;
  editInput.value = key;
  editInput.focus();
  editInput.select();
  editPanel.classList.add("active");
}

function closeEditPanel() {
  editPanel.classList.remove("active");
  currentEditingKey = null;
  currentKeyLabel = null;
  editInput.value = "";
}

function confirmEdit() {
  const newKey = editInput.value.toUpperCase();
  if (!/^[A-Z]$/.test(newKey)) {
    newKey = newKey.replace();
    closeEditPanel();
    return;
  }
  // Check if key is already used
  if (keyMap[newKey] && keyMap[newKey] !== currentEditingKey) {
    alert(`Key ${newKey} is already assigned to another sound.`);
    closeEditPanel();
    return;
  }

  const oldKey = currentEditingKey;

  // ------Update mapping--------
  delete keyMap[oldKey.toLowerCase()];
  delete keyMap[oldKey.toUpperCase()];
  keyMap[newKey.toLowerCase()] = newKey;
  keyMap[newKey.toUpperCase()] = newKey;

  // Update UI
  currentKeyLabel.textContent = newKey;
  drumElements[oldKey].element.dataset.key = newKey;

  // Transfer data
  drumElements[newKey] = {
    ...drumElements[oldKey],
    keyLabel: currentKeyLabel,
    element: drumElements[oldKey].element,
  };
  delete drumElements[oldKey];

  // Update sounds mapping
  sounds[newKey] = sounds[oldKey];
  sounds[newKey].element = drumElements[newKey].element;
  delete sounds[oldKey];

  closeEditPanel();
}

editInput.addEventListener("click", (e) => {
  if (e.key === "Enter") {
    confirmEdit();
  } else if (e.key === "Escape") {
    closeEditPanel();
  }
});

// Disable interactions
function disableInteractions(disabled) {
  sequenceInput.disabled = disabled;
  playBtn.disabled = disabled;
  document.querySelectorAll(".drum").forEach((d) => {
    d.style.pointerEvents = disabled ? "none" : "auto";
  });
  if (!disabled) {
    sequenceInput.focus();
  }
}

// Close edit panel on click outside
document.addEventListener("click", (e) => {
  if (
    editPanel.classList.contains("active") &&
    !editPanel.contains(e.target) &&
    !e.target.classList.contains("edit-btn")
  ) {
    closeEditPanel();
  }
});
