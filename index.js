const titulo = document.querySelector('#titulo h1');
const sections = Array.from(document.querySelectorAll('#texto section'));

const playAudioBtn = document.getElementById('playAudioBtn');
const pauseAudioBtn = document.getElementById('pauseAudioBtn');
const speechRateSelector = document.getElementById('speechRateSelector');

const fontSelector = document.getElementById('fontSelector');
const zoomOutBtn = document.getElementById('zoomOut');
const zoomInBtn = document.getElementById('zoomIn');
const zoomValue = document.getElementById('zoomValue');

const wordSpacingSelector = document.getElementById('wordSpacingSelector');

const themeSelector = document.getElementById('themeSelector');
const languageSelector = document.getElementById('languageSelector');

const dropdowns = {
  texto: { icon: document.getElementById('textoIcon'), menu: document.getElementById('textoDropdown') },
  idioma: { icon: document.getElementById('idiomaIcon'), menu: document.getElementById('idiomaDropdown') },
  fundo: { icon: document.getElementById('fundoIcon'), menu: document.getElementById('backgroundDropdown') },
};

const audioDropdown = document.getElementById('audioDropdown');
const audioIcon = document.getElementById('audioIcon');

let synth = window.speechSynthesis;
let voices = [];
let utterance = null;
let currentSectionIndex = 0;
let isPaused = false;
let currentLang = 'en';
let currentZoom = 100;

/*Traduções */
const translations = {
  en: {
    audioLabel: "Reading",
    textoLabel: "Text preferences",
    idiomaLabel: "Language",
    fundoLabel: "Page colors",
    dropdowns: {
      mediaControlsLabel: "Sound controls",
      speedLabel: "Select the speed",
      fontLabel: "Select the font type",
      enlargeTextLabel: "Text size",
      wordSpacingLabel: "Word spacing",
      languageLabel: "Select the language",
      modeLabel: "Select the page colors",
      speedOptions: ["0.50x", "0.75x", "1x", "1.25x"],
      fontOptions: ["Arial", "Verdana", "Tahoma", "OpenDyslexic"],
      languageOptions: ["English", "Portuguese"],
      themeOptions: ["Default", "Focus"]
    },
    sections: [
      { h2: "Loves reading", p: "Carol loves reading, but lately her eyes don’t see so well. She tried audiobooks, but she didn’t enjoy them." },
      { h2: "Using the computer", p: "Carol started using a computer for her work. She likes it because it helps her do the same tasks she did before." },
      { h2: "Doing tasks online", p: "Carol likes getting emails from her family and friends. She also enjoys reading short online articles. Carol learned she can buy some things online for less money." },
      { h2: "Reading is hard", p: "The hardest part is reading small text. She can make letters bigger on some websites, but not all. Her hands are a bit shaky, so clicking small buttons can be tricky." },
      { h2: "Favorite devices", p: "Carol likes her old phone with big buttons. It is easy to use. As her eyes get weaker, she worries about using the computer. Light gray letters on a white screen are very hard to see." }
    ]
  },
  pt: {
    audioLabel: "Leitura",
    textoLabel: "Preferências de texto",
    idiomaLabel: "Idioma",
    fundoLabel: "Cores da página",
    dropdowns: {
      mediaControlsLabel: "Controlos de som",
      speedLabel: "Escolhe a velocidade",
      fontLabel: "Escolhe o tipo de fonte",
      enlargeTextLabel: "Tamanho do texto",
      wordSpacingLabel: "Espaçamento entre palavras",
      languageLabel: "Escolhe o idioma",
      modeLabel: "Escolhe as cores da página",
      speedOptions: ["0.50x", "0.75x", "1x", "1.25x"],
      fontOptions: ["Arial", "Verdana", "Tahoma"],
      languageOptions: ["Inglês", "Português"],
      themeOptions: ["Predefinido", "Foco"]
    },
    sections: [
      { h2: "Adora ler", p: "A Carol adora ler, mas ultimamente os olhos dela não veem tão bem. Ela tentou ouvir livros gravados, mas não gostou." },
      { h2: "Usar o computador", p: "A Carol começou a usar o computador para o seu trabalho. Ela gosta porque consegue fazer as mesmas tarefas de antes." },
      { h2: "Fazer tarefas online", p: "A Carol gosta de receber e-mails da família e amigos. Também gosta de ler artigos curtos na internet. Aprendeu que pode comprar algumas coisas online mais baratas." },
      { h2: "Ler é difícil", p: "O mais difícil é ler letras pequenas. Ela consegue aumentar o tamanho das letras em alguns websites, mas nem todos. As mãos dela tremem um pouco, por isso clicar em botões pequenos é difícil." },
      { h2: "Dispositivos favoritos", p: "A Carol gosta de usar o telemóvel antigo com teclas grandes. É fácil de usar. Como os olhos dela estão a piorar, preocupa-se em usar o computador. As letras cinza claro em fundo branco são muito difíceis de ver." }
    ]
  }
};


/* Zoom */
function updateZoom() {
  document.body.style.zoom = `${currentZoom}%`;
  zoomValue.textContent = `${currentZoom}%`;
}

zoomOutBtn.addEventListener('click', () => {
  if (currentZoom > 100) { currentZoom -= 10; updateZoom(); }
});

zoomInBtn.addEventListener('click', () => {
  if (currentZoom < 200) { currentZoom += 10; updateZoom(); }
});

updateZoom();

/* Funções de Dropdown */
function closeAllDropdowns(except = null) {
  Object.values(dropdowns).forEach(d => {
    if (d.menu !== except) {
      d.menu.classList.remove('active');
      d.icon.setAttribute('aria-expanded', 'false');
    }
  });
  if (audioDropdown !== except) {
    audioDropdown.classList.remove('active');
    audioIcon.setAttribute('aria-expanded', 'false');
  }
}

Object.values(dropdowns).forEach(d => {
  d.icon.addEventListener('click', e => {
    e.stopPropagation();
    const isActive = d.menu.classList.toggle('active');
    d.icon.setAttribute('aria-expanded', isActive);
    closeAllDropdowns(isActive ? d.menu : null);
  });
  d.menu.addEventListener('click', e => e.stopPropagation());
});

audioIcon.addEventListener('click', e => {
  e.stopPropagation();
  const isActive = audioDropdown.classList.toggle('active');
  audioIcon.setAttribute('aria-expanded', isActive);
  closeAllDropdowns(isActive ? audioDropdown : null);
});
audioDropdown.addEventListener('click', e => e.stopPropagation());

document.addEventListener('click', () => closeAllDropdowns());
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAllDropdowns(); });


fontSelector.addEventListener('change', e => {
  document.body.style.fontFamily = e.target.value;
});

wordSpacingSelector.addEventListener('change', e => {
  document.body.style.wordSpacing = e.target.value;
});

themeSelector.addEventListener('change', e => {
  const opt = e.target.selectedOptions[0];
  const bodyColor = opt.getAttribute('data-body');
  const menuColor = opt.getAttribute('data-menu');

  document.body.style.backgroundColor = bodyColor;
  document.querySelector('.top-menu').style.backgroundColor = menuColor;
  document.querySelector('.menu-icons-container').style.backgroundColor = menuColor;

  const icons = document.querySelectorAll('.menu-icon');

  if (opt.value === 'focus') {
    icons.forEach(icon => {
      icon.style.backgroundColor = '#cce5f9';
      icon.style.border = '2px solid #90c1e7';
    });
    document.body.classList.add('focus-theme');
  } else {
    icons.forEach(icon => {
      icon.style.backgroundColor = '#e9dbc7';
      icon.style.border = '2px solid #d8c4ad';
    });
    document.body.classList.remove('focus-theme');
  }

  Object.values(dropdowns).forEach(d => {
    d.menu.style.backgroundColor = menuColor;
    d.menu.classList.remove('active');
    d.icon.setAttribute('aria-expanded', 'false');
  });
  audioDropdown.style.backgroundColor = menuColor;

  if (opt.value === 'focus') {
    sections.forEach(sec => {
      sec.style.backgroundColor = '#eaf6feff';
      sec.style.borderLeft = '5px solid #1e90ff';
    });
  } else {
    sections.forEach(sec => {
      sec.style.backgroundColor = '#fff8e5';
      sec.style.borderLeft = '5px solid #f1c27d';
    });
  }
});

function applyLanguage(lang) {
  currentLang = lang;
  const t = translations[lang];
  document.documentElement.lang = lang;

  document.getElementById('audioLabel').textContent = t.audioLabel;
  document.getElementById('textoLabel').textContent = t.textoLabel;
  document.getElementById('idiomaLabel').textContent = t.idiomaLabel;
  document.getElementById('fundoLabel').textContent = t.fundoLabel;

  titulo.textContent = lang === 'pt' ? "Avó com problemas de visão" : "Grandmother with vision problems";

  sections.forEach((sec, i) => {
    sec.querySelector('h2').textContent = t.sections[i].h2;
    sec.querySelector('p').textContent = t.sections[i].p;
  });

  document.querySelector('label[for="speechRateSelector"]').textContent = t.dropdowns.speedLabel;
  document.querySelector('label[for="fontSelector"]').textContent = t.dropdowns.fontLabel;
  document.querySelector('label[for="zoomValue"]').textContent = t.dropdowns.enlargeTextLabel;
  document.querySelector('label[for="wordSpacingSelector"]').textContent = t.dropdowns.wordSpacingLabel;
  document.querySelector('label[for="languageSelector"]').textContent = t.dropdowns.languageLabel;
  document.querySelector('label[for="themeSelector"]').textContent = t.dropdowns.modeLabel;

  speechRateSelector.querySelectorAll('option').forEach((opt, i) => { opt.textContent = t.dropdowns.speedOptions[i]; });
  fontSelector.querySelectorAll('option').forEach((opt, i) => { opt.textContent = t.dropdowns.fontOptions[i]; });
  languageSelector.querySelectorAll('option').forEach((opt, i) => { opt.textContent = t.dropdowns.languageOptions[i]; });
  themeSelector.querySelectorAll('option').forEach((opt, i) => { opt.textContent = t.dropdowns.themeOptions[i]; });

  document.querySelector('.audio-label').textContent = t.dropdowns.mediaControlsLabel;
  playAudioBtn.setAttribute('aria-label', lang === 'pt' ? 'Iniciar leitura' : 'Play');
  pauseAudioBtn.setAttribute('aria-label', lang === 'pt' ? 'Pausar leitura' : 'Pause');

  if (synth.speaking) {
    synth.cancel();
    isPaused = false;
    speakSection(currentSectionIndex);
  }
}

languageSelector.addEventListener('change', e => applyLanguage(e.target.value));

/* Leitura */
function loadVoices(callback) {
  voices = synth.getVoices();
  if (voices.length) callback();
  else synth.onvoiceschanged = () => { voices = synth.getVoices(); callback(); };
}

function getFemalePTVoice() {
  if (!voices.length) return null;
  let voice = voices.find(v => v.name === "Google Português de Portugal") || voices.find(v => v.lang === "pt-PT");
  return voice || voices[0];
}

function getFemaleENVoice() {
  if (!voices.length) return null;
  let voice = voices.find(v => v.name === "Google UK English Female") || voices.find(v => v.lang.startsWith("en"));
  return voice || voices[0];
}

function getVoiceByLang(lang) {
  return lang === 'pt' ? getFemalePTVoice() : getFemaleENVoice();
}

function speakSection(index) {
  if (index > sections.length) return;

  let text = index === 0 ? titulo.innerText : sections[index - 1].innerText;

  utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = currentLang === 'pt' ? 'pt-PT' : 'en-US';
  utterance.rate = parseFloat(speechRateSelector.value) || 1;
  utterance.pitch = 1.1;
  utterance.volume = 1;
  utterance.voice = getVoiceByLang(currentLang);

  utterance.onend = () => {
    if (!isPaused) {
      currentSectionIndex++;
      speakSection(currentSectionIndex);
    }
  };

  synth.speak(utterance);
}

playAudioBtn.addEventListener("click", () => {
  if (!synth.speaking && !isPaused) speakSection(currentSectionIndex);
  else if (isPaused) { isPaused = false; synth.resume(); }
  else if (!synth.speaking && currentSectionIndex > sections.length) { currentSectionIndex = 0; speakSection(currentSectionIndex); }
});

pauseAudioBtn.addEventListener("click", () => {
  if (synth.speaking) { isPaused = true; synth.pause(); }
});

speechRateSelector.addEventListener("change", () => {
  if (synth.speaking || isPaused) {
    synth.cancel();
    isPaused = false;
    speakSection(currentSectionIndex);
  }
});

loadVoices(() => {
  utterance = new SpeechSynthesisUtterance();
  utterance.voice = getVoiceByLang(currentLang);
  applyLanguage(currentLang);
});

/* Atalhos de Teclado */
document.addEventListener("keydown", (e) => {
  const tag = document.activeElement.tagName.toLowerCase();
  if (tag === "input" || tag === "select" || tag === "textarea") return;

  // Tecla espaço: play/pause
  if (e.code === "Space") {
    e.preventDefault();
    if (!synth.speaking && !isPaused) speakSection(currentSectionIndex);
    else if (isPaused) { isPaused = false; synth.resume(); }
    else if (!synth.speaking && currentSectionIndex > sections.length) { currentSectionIndex = 0; speakSection(currentSectionIndex); }
    else if (synth.speaking && !isPaused) { isPaused = true; synth.pause(); }
  }

  // Scroll com setas
  const scrollAmount = 100;
  if (e.code === "ArrowDown") { e.preventDefault(); window.scrollBy({ top: scrollAmount, behavior: "smooth" }); }
  if (e.code === "ArrowUp") { e.preventDefault(); window.scrollBy({ top: -scrollAmount, behavior: "smooth" }); }

  // Alternar idioma (L)
  if (e.key.toLowerCase() === "l") {
    currentLang = currentLang === 'en' ? 'pt' : 'en';
    languageSelector.value = currentLang;
    applyLanguage(currentLang);
  }

  // Alternar tema da página (C)
  if (e.key.toLowerCase() === "c") {
    const options = Array.from(themeSelector.options);
    const nextIndex = (options.findIndex(opt => opt.selected) + 1) % options.length;
    themeSelector.selectedIndex = nextIndex;
    themeSelector.dispatchEvent(new Event('change'));
  }

  // Alternar velocidade de leitura (S)
  if (e.key.toLowerCase() === "s") {
    const options = Array.from(speechRateSelector.options);
    const nextIndex = (options.findIndex(opt => opt.selected) + 1) % options.length;
    speechRateSelector.selectedIndex = nextIndex;
    speechRateSelector.dispatchEvent(new Event('change'));
  }

  // Alternar fonte (T)
  if (e.key.toLowerCase() === "t") {
    const options = Array.from(fontSelector.options);
    const nextIndex = (options.findIndex(opt => opt.selected) + 1) % options.length;
    fontSelector.selectedIndex = nextIndex;
    fontSelector.dispatchEvent(new Event('change'));
  }

  // Zoom com + / -
  if (e.key === "+" || e.key === "=") { e.preventDefault(); if (currentZoom < 200) { currentZoom += 10; updateZoom(); } }
  if (e.key === "-") { e.preventDefault(); if (currentZoom > 100) { currentZoom -= 10; updateZoom(); } }

  // Espaçamento entre palavras (W)
  if (e.key.toLowerCase() === "w") {
    const options = Array.from(wordSpacingSelector.options);
    const currentIndex = options.findIndex(opt => opt.selected);
    const nextIndex = (currentIndex + 1) % options.length;
    wordSpacingSelector.selectedIndex = nextIndex;
    wordSpacingSelector.dispatchEvent(new Event("change"));
  }
});
