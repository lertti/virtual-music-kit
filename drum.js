const drums = [
  { name: 'Snare', key: 'S', sound: 'snare.mp3', color: '#3498db' },
  { name: 'Kick', key: 'K', sound: 'kick.mp3', color: '#e74c3c' },
  { name: 'Hi-Hat', key: 'H', sound: 'hihat.mp3', color: '#f1c40f' },
  { name: 'Crash', key: 'C', sound: 'crash.mp3', color: '#1abc9c' },
  { name: 'Ride', key: 'R', sound: 'ride.mp3', color: '#e67e22' },
  { name: 'Tom', key: 'T', sound: 'tom.mp3', color: '#34495e' },
  { name: 'Clap', key: 'J', sound: 'clap.mp3', color: '#9b59b6' },
]

const body = document.body;
const title = document.createElement('h1');
title.textContent = 'Virtual Drum Kit';
body.appendChild(title);

drumKit = document.createElement('div');
drumKit.className = 'drum-kit';
body.appendChild(drumKit);

// Create drums
const drumElements = {};
const keyMap = {}; // key -> drum data

drums.forEach((drum, index) => {
  const drumDiv = document.createElement('div');
  drumDiv.className = 'drum';
  drumDiv.dataset.key = drum.key;

  const label = document.createElement('div');
  label.className = 'drum-label';
  label.textContent = drum.name;

  const keyLabel = document.createElement('div');
  keyLabel.className = 'key-label';
  keyLabel.textContent = drum.key;

  const editBtn = document.createElement('div');
  editBtn.className = 'edit-btn';
  editBtn.textContent = '✎';
  editBtn.title = 'Edit key';

  drumDiv.appendChild(label);
  drumDiv.appendChild(keyLabel);
  drumDiv.appendChild(editBtn);
  drumKit.appendChild(drumDiv);

  drumElements[drum.key] = {
    element: drumDiv,
    keyLabel,
    editBtn,
    name: drum.name,
    sound: drum.sound
  };

  keyMap[drum.key.toUpperCase()] = drum.key;

  editBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    openEditPanel(drum.key, keyLabel);
  });

});

// Edit panel
//   let currentEditingKey = null;
//   let currentKeyLabel = null;

const editPanel = document.createElement('div');
editPanel.className = 'edit-panel';

const editTitle = document.createElement('p');
editTitle.textContent = 'Press new key:';

const editInput = document.createElement('input');
editInput.type = 'text';
editInput.maxLength = 1;

editPanel.appendChild(editTitle);
editPanel.appendChild(editInput);
body.appendChild(editPanel);

// let activeKey = null;
// document.addEventListener('keydown', (e) => {
//   if (editPanel.classList.contains('active')) {
//     if (e.key === 'Enter') {
//         confirmEdit();
//     } else if (e.key === 'Escape') {
//         closeEditPanel();
//     } else if (/^[a-zA-Z]$/.test(e.key)) {
//         editInput.value = e.key.toUpperCase();
//     }
//   } return;
//  });

  function openEditPanel(key, keyLabelEl) {
    currentEditingKey = key;
    currentKeyLabel = keyLabelEl;
    editTitle.textContent = `Edit key for ${drumElements[key]}.name`;
    editInput.value = key;
    editInput.focus();
    editInput.select();
    editPanel.classList.add('active');
}

function closeEditPanel() {
    editPanel.classList.remove('active');
    currentEditingKey = null;
    currentKeyLabel = null;
    editInput.value = '';
}

function confirmEdit() {

}

editInput.addEventListener('click', (e) => {
  if (e.key === 'Enter') {
    confirmEdit();
  } else if (e.key === 'Escape') {
    closeEditPanel();
  }
});

document.addEventListener('click', (e) => {
  if (editPanel.classList.contains('active') && 
      !editPanel.contains(e.target) &&
      !e.target.classList.contains('edit-btn')) {
    closeEditPanel();
  }
});