import { LEVELS, ACHIEVEMENTS, MODULES_DATA } from './data.js';
import { auth, loginWithGoogle, logoutUser, saveUserProgress, getUserProgress, getTopUsers } from './firebase.js';

// --- ESTADO GLOBAL DE LA APLICACIÓN ---
const DEFAULT_STATE = {
  xp: 0,
  streak: 0,
  lastActiveDate: null,
  lives: 5,
  completedModules: [],
  unlockedAchievements: [],
  currentScreen: 'dashboard', // 'dashboard' | 'map' | 'profile'
  user: null,
  hasCompletedOnboarding: false,
  
  // Estado del juego activo
  currentModuleId: null,
  currentExerciseIndex: 0,
  selectedAnswer: null, // Para F/V y Selección Múltiple
  matchPairsSelected: { left: null, right: null }, // Para Unir con Flechas
  matchPairsMatched: [], // Pares correctos unidos
  crosswordInputState: {}, // Para Crucigrama: { "row_col": "char" }
  definitionInputText: '', // Para Definición
  isAnalyzingDefinition: false,
  exerciseIsChecked: false,
  exerciseIsCorrect: null,
  
  // Estado del chat con la IA
  activeChat: null, // { title, context, messages: [{ sender, text }] }
  
  // Estado de medalla seleccionada para modal
  selectedMedal: null,

  // Métricas auxiliares para logros
  consecutiveCorrectAnswers: 0, // Para racha de respuestas correctas
  creditMistakesCount: 0, // Para Deudor en el Veraz
  savingsXPDecreaseCount: 0, // Para Víctima del Corralito
  totalMistakes: 0 // Para Patrón del Default
};

let state = { ...DEFAULT_STATE };

// --- VARIABLES DE RANKING REAL Y AVATARES ---
let realRanking = [];

function getLevelNameForUser(completedModulesCount) {
  if (completedModulesCount >= 6) return 'Normal';
  if (completedModulesCount >= 2) return 'Fácil';
  return 'Muy Fácil';
}

function getRandomAvatarForName(name) {
  const avatars = ['🧑‍💻', '👩‍💼', '🦁', '🦉', '🦊', '🐼', '🐨', '🦄', '🧉', '⚽', '🎨', '🚀'];
  let sum = 0;
  for (let i = 0; i < name.length; i++) {
    sum += name.charCodeAt(i);
  }
  return avatars[sum % avatars.length];
}

async function loadRealRanking() {
  try {
    const topUsers = await getTopUsers(10);
    const realPlayers = topUsers.map(u => ({
      name: u.displayName || (u.email ? u.email.split('@')[0] : 'Usuario Anónimo'),
      xp: u.xp || 0,
      level: getLevelNameForUser(u.completedModules?.length || 0),
      avatar: u.uid === state.user?.uid ? '🦊' : getRandomAvatarForName(u.displayName || u.email || 'A'),
      isUser: state.user ? (u.uid === state.user.uid) : false,
      uid: u.uid
    }));

    const userAlreadyInList = state.user ? realPlayers.some(p => p.uid === state.user.uid) : false;
    let combinedPlayers = [...realPlayers];
    if (state.user && !userAlreadyInList) {
      combinedPlayers.push({
        name: state.user.displayName || state.user.email.split('@')[0],
        xp: state.xp,
        level: getCurrentLevelName(),
        avatar: '🦊',
        isUser: true,
        uid: state.user.uid
      });
    } else if (!state.user) {
      combinedPlayers.push({
        name: 'Tú (Inversor Inicial)',
        xp: state.xp,
        level: getCurrentLevelName(),
        avatar: '🦊',
        isUser: true,
        uid: 'local_guest'
      });
    } else {
      const localUserInList = combinedPlayers.find(p => p.isUser);
      if (localUserInList && state.xp > localUserInList.xp) {
        localUserInList.xp = state.xp;
        localUserInList.level = getCurrentLevelName();
      }
    }

    combinedPlayers.sort((a, b) => b.xp - a.xp);
    realRanking = combinedPlayers;
    renderApp();
  } catch (error) {
    console.error("Error al cargar ranking real:", error);
  }
}

// --- PERSISTENCIA LOCAL ---
function loadState() {
  let saved = localStorage.getItem('mango_state');
  if (!saved) {
    saved = localStorage.getItem('duolingo_financiero_state');
    if (saved) {
      localStorage.setItem('mango_state', saved);
      localStorage.removeItem('duolingo_financiero_state');
    }
  }
  if (saved) {
    try {
      state = { ...DEFAULT_STATE, ...JSON.parse(saved) };
      state.user = null;
      updateRankingXP();
    } catch (e) {
      state = { ...DEFAULT_STATE };
    }
  } else {
    state = { ...DEFAULT_STATE };
  }

  // Si no está logueado y no completó onboarding, forzar pantalla de onboarding
  if (!state.user && !state.hasCompletedOnboarding) {
    state.currentScreen = 'onboarding';
  }
}

function saveState() {
  localStorage.setItem('mango_state', JSON.stringify(state));
  if (state.user) {
    saveUserProgress(state.user.uid, state);
  }
}

function updateRankingXP() {
  loadRealRanking();
}

function getCurrentLevelName() {
  if (state.completedModules.length >= 6) return 'Normal';
  if (state.completedModules.length >= 2) return 'Fácil';
  return 'Muy Fácil';
}

// --- MANEJO DE PANTALLAS ---
function changeScreen(screenName) {
  state.currentScreen = screenName;
  saveState();
  renderApp();
}

// --- LOGICA DE LOGROS Y MEDALLAS ---
function checkAchievements() {
  let unlockedNow = [];

  // 1. Pionero del Peso: completar el primer módulo de nivel Muy Fácil ('m1')
  if (state.completedModules.includes('m1') && !state.unlockedAchievements.includes('pionero')) {
    unlockedNow.push('pionero');
  }

  // 2. Sarmiento del Presupuesto: terminar todos los de Muy Fácil ('m1', 'm2')
  const muyFacilCompleted = ['m1', 'm2'].every(m => state.completedModules.includes(m));
  if (muyFacilCompleted && !state.unlockedAchievements.includes('sarmiento')) {
    unlockedNow.push('sarmiento');
  }

  // 3. Alberdi del Ahorro: terminar todos los de Fácil ('m3', 'm4')
  const facilCompleted = ['m3', 'm4'].every(m => state.completedModules.includes(m));
  if (facilCompleted && !state.unlockedAchievements.includes('alberdi')) {
    unlockedNow.push('alberdi');
  }

  // 4. Mitre del Mercado: terminar todos los de Normal ('m5', 'm6', 'm7')
  const normalCompleted = ['m5', 'm6', 'm7'].every(m => state.completedModules.includes(m));
  if (normalCompleted && !state.unlockedAchievements.includes('mitre')) {
    unlockedNow.push('mitre');
  }

  // 5. Racha de Fuego: mantener racha >= 5
  if (state.streak >= 5 && !state.unlockedAchievements.includes('racha_fuego')) {
    unlockedNow.push('racha_fuego');
  }

  // 6. Especulador del Blue: responder 3 correctas seguidas sobre dólar/tipos de cambio
  // (mecanismo activado en checkExercise si el módulo es 'm7')
  
  // 7. Deudor en el Veraz: equivocarse 3 veces en preguntas sobre tarjetas de crédito/crédito ('m4')
  if (state.creditMistakesCount >= 3 && !state.unlockedAchievements.includes('veraz')) {
    unlockedNow.push('veraz');
  }

  // 8. El Patrón del Default: perder una racha o fallar todas las vidas de un módulo
  // (mecanismo activado cuando las vidas llegan a 0)
  
  // 9. Víctima del Corralito: perder más de 200 de XP debido a respuestas incorrectas
  if (state.savingsXPDecreaseCount >= 200 && !state.unlockedAchievements.includes('corralito')) {
    unlockedNow.push('corralito');
  }

  // Desbloquearlos y mostrar notificaciones
  unlockedNow.forEach(id => {
    state.unlockedAchievements.push(id);
    const ach = ACHIEVEMENTS.find(a => a.id === id);
    if (ach) {
      showToastAchievement(ach);
    }
  });

  if (unlockedNow.length > 0) {
    saveState();
  }
}

function showToastAchievement(achievement) {
  const root = document.getElementById('toast-root');
  if (!root) return;

  const toast = document.createElement('div');
  toast.className = `toast-achievement ${achievement.type === 'negative' ? 'toast-negative' : ''}`;
  toast.innerHTML = `
    <div class="toast-emoji">${achievement.icon}</div>
    <div class="toast-body">
      <div class="toast-tag">${achievement.type === 'negative' ? 'Medalla por Error' : '¡Logro Desbloqueado!'}</div>
      <div class="toast-title">${achievement.name}</div>
      <div class="toast-desc">${achievement.desc}</div>
    </div>
  `;
  root.appendChild(toast);

  // Reproducir sonido visualmente
  setTimeout(() => {
    toast.style.animation = 'slideDownToast 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) reverse forwards';
    setTimeout(() => {
      toast.remove();
    }, 450);
  }, 5000);
}

function showNotification(title, message, emoji = '🔔') {
  const root = document.getElementById('toast-root');
  if (!root) return;

  const toast = document.createElement('div');
  toast.className = 'toast-achievement';
  toast.style.borderColor = 'var(--accent-purple)';
  toast.innerHTML = `
    <div class="toast-emoji">${emoji}</div>
    <div class="toast-body">
      <div class="toast-tag" style="color: var(--accent-purple)">Configuración</div>
      <div class="toast-title">${title}</div>
      <div class="toast-desc">${message}</div>
    </div>
  `;
  root.appendChild(toast);
  setTimeout(() => {
    toast.remove();
  }, 3500);
}

// --- FLUJO DE MÓDULOS DE JUEGO ---
function startModule(moduleId) {
  const mod = MODULES_DATA.find(m => m.id === moduleId);
  if (!mod) return;

  // Si está bloqueado, no empezar (excepto si es el primer módulo, o el anterior está completo)
  if (moduleId !== 'm1') {
    const currentIndex = MODULES_DATA.findIndex(m => m.id === moduleId);
    const prevModule = MODULES_DATA[currentIndex - 1];
    if (!state.completedModules.includes(prevModule.id)) {
      alert('¡Tenés que completar el módulo anterior antes de desbloquear este!');
      return;
    }
  }

  state.currentModuleId = moduleId;
  state.currentExerciseIndex = 0;
  state.lives = 5;
  resetExerciseInputs();
  saveState();
  renderApp();
}

function resetExerciseInputs() {
  state.selectedAnswer = null;
  state.matchPairsSelected = { left: null, right: null };
  state.matchPairsMatched = [];
  state.crosswordInputState = {};
  state.definitionInputText = '';
  state.isAnalyzingDefinition = false;
  state.exerciseIsChecked = false;
  state.exerciseIsCorrect = null;
}

function quitModule() {
  if (confirm('¿Querés salir del módulo? Perderás el progreso de esta lección.')) {
    state.currentModuleId = null;
    saveState();
    renderApp();
  }
}

// --- ACCIONES DE COMPROBAR Y RESPONDER ---
function selectAnswer(ans) {
  if (state.exerciseIsChecked) return;
  state.selectedAnswer = ans;
  renderApp();
}

function selectMatchCard(side, index) {
  if (state.exerciseIsChecked) return;
  
  // Evitar seleccionar cartas ya unidas
  if (state.matchPairsMatched.some(m => m[side] === index)) return;

  state.matchPairsSelected[side] = index;
  
  // Si seleccionamos una de cada columna, evaluar correspondencia
  if (state.matchPairsSelected.left !== null && state.matchPairsSelected.right !== null) {
    const exercise = getCurrentExercise();
    const leftText = exercise.pairs[state.matchPairsSelected.left].left;
    const rightText = exercise.pairs[state.matchPairsSelected.right].right;
    
    // Buscar si ese par es correcto en los datos originales del ejercicio
    const isCorrectPair = exercise.pairs.some(p => p.left === leftText && p.right === rightText);
    
    if (isCorrectPair) {
      state.matchPairsMatched.push({ left: state.matchPairsSelected.left, right: state.matchPairsSelected.right });
    } else {
      // Vibra y resta una vida por el par incorrecto
      triggerMistakeEffect();
      state.lives--;
      state.totalMistakes++;
      
      // Comprobar medalla de corralito (ahorro m2) o deuda (m4)
      if (state.currentModuleId === 'm2') {
        state.savingsXPDecreaseCount += 10;
      }
      if (state.currentModuleId === 'm4') {
        state.creditMistakesCount++;
      }

      if (state.lives <= 0) {
        handleGameOver();
        return;
      }
    }
    
    // Limpiar selección activa
    state.matchPairsSelected.left = null;
    state.matchPairsSelected.right = null;
  }
  
  saveState();
  renderApp();
}

function fillBlankSelectWord(word) {
  if (state.exerciseIsChecked) return;
  state.selectedAnswer = word;
  renderApp();
}

function updateCrosswordInput(row, col, value) {
  if (state.exerciseIsChecked) return;
  const key = `${row}_${col}`;
  state.crosswordInputState[key] = value.toUpperCase();
  saveState();
}

function updateDefinitionText(text) {
  if (state.exerciseIsChecked) return;
  state.definitionInputText = text;
  saveState();
}

function triggerMistakeEffect() {
  const container = document.querySelector('.phone-container');
  if (container) {
    container.style.animation = 'none';
    // Forzar reflow
    void container.offsetWidth;
    container.style.animation = 'shake 0.3s ease';
  }
}

// Estilo CSS temporal para vibración
if (!document.getElementById('temp-shake-style')) {
  const style = document.createElement('style');
  style.id = 'temp-shake-style';
  style.innerHTML = `
    @keyframes shake {
      0%, 100% { transform: translateX(0); }
      20%, 60% { transform: translateX(-8px); }
      40%, 80% { transform: translateX(8px); }
    }
  `;
  document.head.appendChild(style);
}

function handleGameOver() {
  alert('¡Te quedaste sin vidas! El módulo se ha reiniciado.');
  
  // Desbloquear logro "El Patrón del Default" por perder todas las vidas
  if (!state.unlockedAchievements.includes('default')) {
    state.unlockedAchievements.push('default');
    const ach = ACHIEVEMENTS.find(a => a.id === 'default');
    if (ach) showToastAchievement(ach);
  }

  state.currentModuleId = null;
  saveState();
  renderApp();
}

// --- EVALUAR RESPUESTA COMPROBAR ---
function checkExercise() {
  const exercise = getCurrentExercise();
  let isCorrect = false;

  if (exercise.type === 'true_false' || exercise.type === 'multiple_choice') {
    if (state.selectedAnswer === null) {
      alert('Por favor, seleccioná una opción antes de comprobar.');
      return;
    }
    isCorrect = (state.selectedAnswer === exercise.correctAnswer);
  }
  
  else if (exercise.type === 'match_pairs') {
    // Para validar, tienen que haberse emparejado todas (4 pares)
    if (state.matchPairsMatched.length < exercise.pairs.length) {
      alert('Tenés que unir todos los pares antes de comprobar.');
      return;
    }
    isCorrect = true; // Si llegó aquí, los emparejó todos correctamente
  }
  
  else if (exercise.type === 'fill_blank') {
    if (!state.selectedAnswer) {
      alert('Por favor, seleccioná una palabra para completar la frase.');
      return;
    }
    isCorrect = (state.selectedAnswer === exercise.correctAnswer);
  }
  
  else if (exercise.type === 'crossword') {
    // Verificar si cada celda activa contiene el caracter correcto
    const { cellSolutions } = getCrosswordGridMetadata(exercise);
    let allMatches = true;
    let anyEmpty = false;
    
    for (const key in cellSolutions) {
      const userChar = state.crosswordInputState[key] || '';
      if (!userChar) {
        anyEmpty = true;
      }
      if (userChar !== cellSolutions[key]) {
        allMatches = false;
      }
    }
    
    if (anyEmpty) {
      alert('Por favor, completá todo el crucigrama antes de comprobar.');
      return;
    }
    
    isCorrect = allMatches;
  }
  
  else if (exercise.type === 'definition') {
    if (state.definitionInputText.trim().length < 15) {
      alert('Por favor, escribí una definición más completa (mínimo 15 caracteres).');
      return;
    }
    
    // Simular procesamiento del análisis de IA
    state.isAnalyzingDefinition = true;
    renderApp();
    
    const systemPrompt = `Sos un calificador de exámenes de educación financiera. Tu tarea es evaluar la respuesta del alumno para una pregunta/concepto.
Debes responder ÚNICAMENTE con un objeto JSON válido (sin markdown, sin bloques de código, solo el texto JSON limpio) que contenga dos claves:
- "correct": un valor booleano (true si la respuesta demuestra comprensión conceptual aceptable, false si es incorrecta o incoherente).
- "explanation": una explicación muy breve (1 o 2 oraciones) y didáctica sobre por qué es correcta o cómo mejorarla, usando modismos y referencias financieras de Argentina si aplica.

Criterios de evaluación:
- La pregunta original es: "${exercise.prompt}"
- La respuesta del alumno es: "${state.definitionInputText}"
- Palabras clave sugeridas (no obligatorias, pero útiles): ${exercise.keywords.join(', ')}
Evalúa con criterio pedagógico. Si la respuesta tiene sentido y demuestra el concepto, márcala como correcta (true) aunque le falte precisión técnica avanzada.`;

    fetch('/.netlify/functions/evaluate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        question: exercise.prompt,
        userDefinition: state.definitionInputText,
        keywords: exercise.keywords
      })
    })
    .then(async res => {
      if (!res.ok) {
        let errMsg = 'Error al conectar con la API de calificación.';
        try {
          const errData = await res.json();
          if (errData && errData.error) errMsg = errData.error;
        } catch (e) {}
        throw new Error(errMsg);
      }
      return res.json();
    })
    .then(data => {
      state.isAnalyzingDefinition = false;
      state.exerciseIsChecked = true;
      
      state.exerciseIsCorrect = data.correct;
      exercise.explanation = data.explanation;

      processAnswerResult(data.correct);
      saveState();
      renderApp();
    })
    .catch(err => {
      state.isAnalyzingDefinition = false;
      alert(`Error de IA: ${err.message}. Se usará la validación local de respaldo.`);
      
      // Respaldo local si falla la API
      const text = state.definitionInputText.toLowerCase();
      const matchedKeywords = exercise.keywords.filter(keyword => text.includes(keyword.toLowerCase()));
      const correct = matchedKeywords.length >= 2;
      
      state.exerciseIsChecked = true;
      state.exerciseIsCorrect = correct;
      
      processAnswerResult(correct);
      saveState();
      renderApp();
    });
    return;
  }

  state.exerciseIsChecked = true;
  state.exerciseIsCorrect = isCorrect;
  
  processAnswerResult(isCorrect);
  saveState();
  renderApp();
}

function processAnswerResult(isCorrect) {
  if (isCorrect) {
    // Sumar XP
    state.xp += 20;
    state.consecutiveCorrectAnswers++;
    
    // Logro Especulador del Blue: 3 correctas seguidas sobre tipo de cambio en 'm7'
    if (state.currentModuleId === 'm7' && state.consecutiveCorrectAnswers >= 3 && !state.unlockedAchievements.includes('especulador')) {
      state.unlockedAchievements.push('especulador');
      const ach = ACHIEVEMENTS.find(a => a.id === 'especulador');
      if (ach) showToastAchievement(ach);
    }
  } else {
    triggerMistakeEffect();
    state.lives--;
    state.consecutiveCorrectAnswers = 0;
    state.totalMistakes++;

    // Desbloquear Rey del Trueque si falla la definición
    const exercise = getCurrentExercise();
    if (exercise.type === 'definition' && !state.unlockedAchievements.includes('trueque')) {
      state.unlockedAchievements.push('trueque');
      const ach = ACHIEVEMENTS.find(a => a.id === 'trueque');
      if (ach) showToastAchievement(ach);
    }

    // Pérdidas de puntos XP simulada para el Corralito
    if (state.currentModuleId === 'm2') {
      state.savingsXPDecreaseCount += 30;
    }
    
    // Errores de crédito para Veraz
    if (state.currentModuleId === 'm4') {
      state.creditMistakesCount++;
    }

    if (state.lives <= 0) {
      handleGameOver();
    }
  }
  
  // Actualizar estadísticas del ranking global en vivo
  updateRankingXP();
  checkAchievements();
}

function nextExercise() {
  const mod = MODULES_DATA.find(m => m.id === state.currentModuleId);
  
  if (state.currentExerciseIndex + 1 < mod.exercises.length) {
    state.currentExerciseIndex++;
    resetExerciseInputs();
  } else {
    // Módulo completado
    if (!state.completedModules.includes(state.currentModuleId)) {
      state.completedModules.push(state.currentModuleId);
      state.xp += 100; // Bonus por completar
      updateRankingXP();
      
      // Si completó con 100% de vidas intactas (5), logro "Cazador de Ofertas"
      if (state.lives === 5 && !state.unlockedAchievements.includes('cazador')) {
        state.unlockedAchievements.push('cazador');
        const ach = ACHIEVEMENTS.find(a => a.id === 'cazador');
        if (ach) showToastAchievement(ach);
      }
    }
    
    alert('¡Felicitaciones! Completaste el módulo: ' + mod.title);
    state.currentModuleId = null;
    checkAchievements();
  }
  
  saveState();
  renderApp();
}



// --- OBTENER EJERCICIO ACTIVO ---
function getCurrentExercise() {
  if (!state.currentModuleId) return null;
  const mod = MODULES_DATA.find(m => m.id === state.currentModuleId);
  return mod.exercises[state.currentExerciseIndex];
}

// --- METADATOS DE CRUCIGRAMA ---
function getCrosswordGridMetadata(exercise) {
  const activeCells = {};
  const cellSolutions = {};
  const cellClues = {};
  
  exercise.clues.forEach(clue => {
    const isVert = (clue.direction === 'vertical');
    for (let i = 0; i < clue.answer.length; i++) {
      const r = clue.row + (isVert ? i : 0);
      const c = clue.col + (isVert ? 0 : i);
      const key = `${r}_${c}`;
      activeCells[key] = true;
      cellSolutions[key] = clue.answer[i];
      
      if (i === 0) {
        if (!cellClues[key]) cellClues[key] = [];
        cellClues[key].push(`${clue.number}${clue.direction === 'horizontal' ? 'H' : 'V'}`);
      }
    }
  });
  
  return { activeCells, cellSolutions, cellClues };
}

// --- MOCK CHAT CON LA IA ---
function openAIChat() {
  const exercise = getCurrentExercise();
  if (!exercise) return;

  const answerText = exercise.type === 'true_false' 
    ? (exercise.correctAnswer ? 'Verdadero' : 'Falso')
    : (exercise.type === 'multiple_choice' 
        ? exercise.options[exercise.correctAnswer]
        : (exercise.type === 'fill_blank' ? exercise.correctAnswer : ''));

  const contextInfo = `Tema del módulo: ${MODULES_DATA.find(m => m.id === state.currentModuleId).title}. Pregunta: "${exercise.question || exercise.prompt}". Contexto: ${exercise.aiContext}`;

  state.activeChat = {
    title: 'Explicación del Concepto',
    context: contextInfo,
    messages: [
      {
        sender: 'ai',
        text: `Estimado usuario. Analizando tu respuesta para la pregunta planteada sobre **${MODULES_DATA.find(m => m.id === state.currentModuleId).title}**. La respuesta correcta es: "${answerText || 'Verificada por palabra clave'}". \n\n¿En qué aspecto específico de este concepto técnico quisieras profundizar?`
      }
    ]
  };
  
  renderApp();
}

function sendChatMessage(text) {
  if (!state.activeChat || !text.trim()) return;

  // Mensaje del usuario
  state.activeChat.messages.push({ sender: 'user', text });
  renderApp();

  // Simular escritura de la IA (typing bubble)
  const typingBubble = document.createElement('div');
  typingBubble.className = 'chat-bubble ai';
  typingBubble.id = 'chat-typing-bubble';
  typingBubble.innerHTML = `
    <div class="typing-indicator">
      <div class="typing-dot"></div>
      <div class="typing-dot"></div>
      <div class="typing-dot"></div>
    </div>
  `;
  
  const chatMsgs = document.getElementById('chat-messages-container');
  if (chatMsgs) {
    chatMsgs.appendChild(typingBubble);
    chatMsgs.scrollTop = chatMsgs.scrollHeight;
  }

  const systemPrompt = {
    role: "system",
    content: "Sos un asistente de educación financiera experto en la economía de Argentina. Explicá de manera didáctica, formal e instructiva. Usá ejemplos cotidianos argentinos (plazos fijos, dólar MEP/blue, inflación, Mercado Pago, Veraz, etc.) y sé conciso pero claro."
  };

  const contextMessage = {
    role: "system",
    content: `Contexto del ejercicio actual: ${state.activeChat.context}`
  };

  const apiMessages = [
    systemPrompt,
    contextMessage,
    ...state.activeChat.messages.slice(1).map(msg => ({
      role: msg.sender === 'user' ? 'user' : 'assistant',
      content: msg.text
    }))
  ];

  fetch('/.netlify/functions/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      messages: apiMessages
    })
  })
  .then(async res => {
    if (!res.ok) {
      let errMsg = 'Error al conectar con la API del chat.';
      try {
        const errData = await res.json();
        if (errData && errData.error) errMsg = errData.error;
      } catch (e) {}
      throw new Error(errMsg);
    }
    return res.json();
  })
  .then(data => {
    const typing = document.getElementById('chat-typing-bubble');
    if (typing) typing.remove();

    state.activeChat.messages.push({ sender: 'ai', text: data.reply });
    saveState();
    renderApp();

    const chatContainer = document.getElementById('chat-messages-container');
    if (chatContainer) {
      chatContainer.scrollTop = chatContainer.scrollHeight;
    }
  })
  .catch(err => {
    const typing = document.getElementById('chat-typing-bubble');
    if (typing) typing.remove();

    state.activeChat.messages.push({ sender: 'ai', text: `Error: ${err.message}` });
    saveState();
    renderApp();
  });
}

function closeAIChat() {
  state.activeChat = null;
  renderApp();
}

// --- MODAL DETALLES MEDALLAS ---
function openMedalModal(medalId) {
  const medal = ACHIEVEMENTS.find(a => a.id === medalId);
  if (!medal) return;
  state.selectedMedal = medal;
  renderApp();
}

function closeMedalModal() {
  state.selectedMedal = null;
  renderApp();
}

// --- RENDERIZACIÓN DINÁMICA DE LA APP (DOM MANIPULATION) ---
function renderApp() {
  const app = document.getElementById('app');
  if (!app) return;

  // Si el usuario está en la pantalla de onboarding
  if (state.currentScreen === 'onboarding') {
    app.innerHTML = renderOnboardingScreenHtml();
    bindOnboardingEvents();
    return;
  }

  // Si el usuario está jugando un módulo
  if (state.currentModuleId) {
    renderExerciseRunner(app);
    return;
  }

  app.innerHTML = `
    <!-- Metric Header -->
    ${renderMetricHeaderHtml()}
    
    <!-- Screen Content -->
    <div class="screen-content" id="screen-content">
      ${renderActiveScreenHtml()}
    </div>
    
    <!-- Bottom Nav -->
    ${renderBottomNavHtml()}

    <!-- Modal de Medallas si aplica -->
    ${state.selectedMedal ? renderMedalModalHtml() : ''}
  `;

  // Asignar manejadores de eventos
  bindScreenEvents();
}

function renderMetricHeaderHtml() {
  return `
    <div class="metric-header">
      <div class="metric-group racha" title="Días de racha de estudio">
        <span class="pulse-icon">🔥</span>
        <span>${state.streak}</span>
      </div>
      <div class="metric-group xp" title="Puntos de experiencia acumulados">
        <span>⭐</span>
        <span>${state.xp} XP</span>
      </div>
      <div class="metric-group level">
        <span>${getCurrentLevelName()}</span>
      </div>
      <div class="metric-group lives" title="Vidas restantes">
        <span class="pulse-icon">❤️</span>
        <span>${state.lives}</span>
      </div>
    </div>
  `;
}

function renderBottomNavHtml() {
  const scr = state.currentScreen;
  return `
    <div class="bottom-nav">
      <button class="nav-item ${scr === 'dashboard' ? 'active' : ''}" data-screen="dashboard">
        <span class="nav-icon">📊</span>
        <span>Inicio</span>
      </button>
      <button class="nav-item ${scr === 'map' ? 'active' : ''}" data-screen="map">
        <span class="nav-icon">🗺️</span>
        <span>Aprender</span>
      </button>
      <button class="nav-item ${scr === 'profile' ? 'active' : ''}" data-screen="profile">
        <span class="nav-icon">🦊</span>
        <span>Perfil</span>
      </button>
    </div>
  `;
}

function renderActiveScreenHtml() {
  switch (state.currentScreen) {
    case 'onboarding':
      return renderOnboardingScreenHtml();
    case 'dashboard':
      return renderDashboardScreenHtml();
    case 'map':
      return renderMapScreenHtml();
    case 'profile':
      return renderProfileScreenHtml();
    default:
      return renderDashboardScreenHtml();
  }
}

// --- HTML PANTALLA: ONBOARDING ---
function renderOnboardingScreenHtml() {
  return `
    <div class="onboarding-screen">
      <div class="onboarding-header">
        <div class="onboarding-logo">🥭</div>
        <h1 class="onboarding-title">Mango</h1>
        <div class="onboarding-tagline">Aprende Finanzas Jugando 🇦🇷</div>
        <p class="onboarding-desc">
          Te damos la bienvenida a la plataforma gamificada diseñada para dominar tu economía personal. Aprendé sobre presupuestos, ahorro e inversiones adaptadas a la realidad de Argentina.
        </p>
      </div>

      <div class="onboarding-features">
        <div class="onboarding-feature-item">
          <span class="onboarding-feature-icon">📚</span>
          <div>
            <div class="onboarding-feature-title">Lecciones Cortas y Prácticas</div>
            <div class="onboarding-feature-desc">Módulos interactivos sobre inflación, plazos fijos, dólar y más.</div>
          </div>
        </div>
        <div class="onboarding-feature-item">
          <span class="onboarding-feature-icon">🤖</span>
          <div>
            <div class="onboarding-feature-title">Mentor de IA Integrado</div>
            <div class="onboarding-feature-desc">Un tutor inteligente que califica tus definiciones y responde tus dudas en tiempo real.</div>
          </div>
        </div>
        <div class="onboarding-feature-item">
          <span class="onboarding-feature-icon">🏆</span>
          <div>
            <div class="onboarding-feature-title">Compite en el Ranking</div>
            <div class="onboarding-feature-desc">Gana medallas por tus logros y sube en la Liga de Pesos Pesados del seminario.</div>
          </div>
        </div>
      </div>

      <div class="onboarding-actions">
        <button class="btn-google-login" id="btn-onboarding-login">
          <svg viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
          </svg>
          Ingresar con Google
        </button>
        <button class="btn-guest-start" id="btn-onboarding-guest">
          Aprender como Invitado
        </button>
      </div>
    </div>
  `;
}

function bindOnboardingEvents() {
  const loginBtn = document.getElementById('btn-onboarding-login');
  if (loginBtn) {
    loginBtn.addEventListener('click', () => {
      loginWithGoogle()
        .then(result => {
          console.log("Usuario autenticado con éxito:", result.user);
          state.hasCompletedOnboarding = true;
          state.currentScreen = 'dashboard';
          saveState();
          renderApp();
        })
        .catch(err => {
          console.error("Error al iniciar sesión:", err);
          alert(`Error de autenticación: ${err.message}`);
        });
    });
  }

  const guestBtn = document.getElementById('btn-onboarding-guest');
  if (guestBtn) {
    guestBtn.addEventListener('click', () => {
      state.hasCompletedOnboarding = true;
      state.currentScreen = 'dashboard';
      saveState();
      renderApp();
    });
  }
}

// --- HTML PANTALLA 1: DASHBOARD ---
function renderDashboardScreenHtml() {
  const today = new Date();
  const formatOptions = { weekday: 'long', day: 'numeric', month: 'long' };
  const dateStr = today.toLocaleDateString('es-AR', formatOptions);
  
  // Buscar siguiente módulo recomendado
  let nextMod = MODULES_DATA.find(m => !state.completedModules.includes(m.id));
  if (!nextMod) nextMod = MODULES_DATA[MODULES_DATA.length - 1]; // Repetir el último si están todos hechos

  // Progreso general
  const totalModules = MODULES_DATA.length;
  const completedCount = state.completedModules.length;
  const progressPercent = Math.round((completedCount / totalModules) * 100);

  // Cantidad de logros conseguidos
  const achCount = state.unlockedAchievements.length;
  const totalAch = ACHIEVEMENTS.length;

  // Encontrar puesto en el ranking real
  const displayRanking = realRanking.length > 0 ? realRanking : [{
    name: state.user ? (state.user.displayName || state.user.email.split('@')[0]) : 'Tú (Inversor Inicial)',
    xp: state.xp,
    level: getCurrentLevelName(),
    avatar: '🦊',
    isUser: true
  }];
  const userRankIndex = displayRanking.findIndex(r => r.isUser);
  const userRank = userRankIndex !== -1 ? userRankIndex + 1 : '10+';

  return `
    <div class="dashboard-date">${dateStr}</div>
    <h1 class="dashboard-title">¡Hola, Ahorrista!</h1>
    
    <!-- Tarjeta de Módulo Recomendado -->
    <div class="card-premium recommended-card">
      <div style="font-size: 0.7rem; text-transform: uppercase; font-weight: 800; color: var(--accent-purple); letter-spacing: 1px;">Siguiente Módulo Recomendado</div>
      <h2 style="font-size: 1.25rem; font-weight: 800; margin-top: 4px;">${nextMod.title}</h2>
      <p style="font-size: 0.75rem; color: var(--text-secondary); margin-top: 4px;">${nextMod.description}</p>
      
      <div class="progress-container">
        <div style="display: flex; justify-content: space-between; font-size: 0.75rem; font-weight: 700; margin-bottom: 4px;">
          <span>Progreso de Aprendizaje</span>
          <span>${progressPercent}%</span>
        </div>
        <div class="progress-bar-bg">
          <div class="progress-bar-fill" style="width: ${progressPercent}%"></div>
        </div>
      </div>
      
      <button class="btn-primary" id="btn-dashboard-start" data-modid="${nextMod.id}">Continuar Aprendiendo</button>
    </div>
    
    <!-- Grid de Estadísticas Rápidas -->
    <div class="stats-grid">
      <div class="stat-item">
        <div class="stat-emoji">🏆</div>
        <div class="stat-info">
          <div class="stat-value">${achCount}/${totalAch}</div>
          <div class="stat-label">Medallas</div>
        </div>
      </div>
      <div class="stat-item">
        <div class="stat-emoji">📈</div>
        <div class="stat-info">
          <div class="stat-value">#${userRank}</div>
          <div class="stat-label">Ranking Global</div>
        </div>
      </div>
    </div>
    
    <!-- Sección de Ranking Mini -->
    <div>
      <div class="ranking-section-title">
        <span>Ranking del Seminario</span>
        <span style="font-size: 0.7rem; color: var(--accent-green); font-weight: 800;">Liga Pesos Pesados</span>
      </div>
      
      <div class="ranking-list">
        ${displayRanking.slice(0, 5).map((player, idx) => `
          <div class="ranking-item ${player.isUser ? 'user-highlight' : ''}">
            <div class="rank-number">${idx + 1}</div>
            <div class="rank-avatar">${player.avatar}</div>
            <div class="rank-details">
              <div class="rank-name">${player.name} ${player.isUser ? '(Tú)' : ''}</div>
              <div class="rank-level">Nivel: ${player.level}</div>
            </div>
            <div class="rank-xp">${player.xp} XP</div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

// --- HTML PANTALLA 2: MAPA (ARBOL DUOLINGO) ---
function renderMapScreenHtml() {
  let html = '';
  
  // Agrupar módulos por nivel
  LEVELS.forEach(level => {
    html += `
      <div class="map-level-header">
        <div class="map-level-title-badge">${level.name}</div>
        <div class="map-level-name">${level.desc}</div>
      </div>
      <div class="map-nodes-container">
    `;

    const levelModules = MODULES_DATA.filter(m => m.level === level.id);
    
    levelModules.forEach((mod, index) => {
      // Determinar estado del módulo: 'locked' | 'completed' | 'active-now'
      let status = 'locked';
      if (state.completedModules.includes(mod.id)) {
        status = 'completed';
      } else {
        // Es activo si es 'm1', o si el anterior está completado
        const modIdx = MODULES_DATA.findIndex(m => m.id === mod.id);
        if (modIdx === 0 || state.completedModules.includes(MODULES_DATA[modIdx - 1].id)) {
          status = 'active-now';
        }
      }

      // Conector hacia el siguiente nodo
      let connectorHtml = '';
      if (index < levelModules.length - 1) {
        let nextMod = levelModules[index + 1];
        let connStatus = 'locked';
        if (state.completedModules.includes(mod.id)) {
          connStatus = state.completedModules.includes(nextMod.id) ? 'completed' : 'active';
        }
        connectorHtml = `<div class="map-node-connector ${connStatus}"></div>`;
      }

      // Emojis de los nodos basados en el tema
      let emoji = '🔒';
      if (status !== 'locked') {
        if (mod.id === 'm1') emoji = '💵';
        else if (mod.id === 'm2') emoji = '🧦';
        else if (mod.id === 'm3') emoji = '🏦';
        else if (mod.id === 'm4') emoji = '💳';
        else if (mod.id === 'm5') emoji = '📈';
        else if (mod.id === 'm6') emoji = '🐷';
        else if (mod.id === 'm7') emoji = '🦅';
      }

      html += `
        <div class="map-node-wrapper">
          <button class="map-node ${status}" data-modid="${mod.id}" title="${mod.title}">
            ${emoji}
          </button>
          <div class="map-node-title">${mod.title}</div>
          ${connectorHtml}
        </div>
      `;
    });

    html += `</div>`; // Cerrar map-nodes-container
  });

  return html;
}

// --- HTML PANTALLA 3: PERFIL ---
function renderProfileScreenHtml() {
  const achCount = state.unlockedAchievements.length;
  const totalAch = ACHIEVEMENTS.length;

  let userSectionHtml = '';
  if (state.user) {
    userSectionHtml = `
      <div class="card-premium profile-card">
        <div class="profile-avatar-wrapper">
          <img src="${state.user.photoURL || 'https://www.gstatic.com/images/branding/product/2x/avatar_square_blue_120dp.png'}" class="profile-avatar-img" style="width: 48px; height: 48px; border-radius: 50%; object-fit: cover;">
        </div>
        <div class="profile-info">
          <div class="profile-username">${state.user.displayName}</div>
          <div class="profile-meta">Rango: ${getCurrentLevelName()}</div>
          <div style="font-size: 0.75rem; color: var(--accent-purple); font-weight: 700; margin-top: 4px;">XP acumulada: ${state.xp}</div>
          <button class="btn-primary" id="btn-firebase-logout" style="margin-top: 10px; font-size: 0.7rem; padding: 6px 12px; background: var(--accent-red); width: auto;">Cerrar Sesión</button>
        </div>
      </div>
    `;
  } else {
    userSectionHtml = `
      <div class="card-premium profile-card">
        <div class="profile-avatar-wrapper">
          <div class="profile-avatar">🦊</div>
        </div>
        <div class="profile-info">
          <div class="profile-username">Inversor Inicial</div>
          <div class="profile-meta">Rango: ${getCurrentLevelName()}</div>
          <div style="font-size: 0.75rem; color: var(--accent-purple); font-weight: 700; margin-top: 4px;">XP acumulada: ${state.xp}</div>
          <button class="btn-primary" id="btn-firebase-login" style="margin-top: 10px; font-size: 0.7rem; padding: 6px 12px; background: #4285F4; display: flex; align-items: center; gap: 8px; border: none; width: auto;">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="white" style="margin-right: 4px;"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/></svg>
            Ingresar con Google
          </button>
        </div>
      </div>
    `;
  }

  return `
    ${userSectionHtml}
    
    <div>
      <div class="medals-title">
        <span>Rack de Medallas</span>
        <span style="font-size: 0.75rem; color: var(--accent-gold); font-weight: 700;">${achCount}/${totalAch} Conseguidas</span>
      </div>
      <p style="font-size: 0.7rem; color: var(--text-muted); margin-bottom: 12px;">Tocá una medalla para conocer su origen histórico o requisito de desbloqueo.</p>
      
      <div class="medals-grid">
        ${ACHIEVEMENTS.map(ach => {
          const isUnlocked = state.unlockedAchievements.includes(ach.id);
          return `
            <div class="medal-item ${isUnlocked ? 'unlocked' : 'locked'} type-${ach.type}" data-medal-id="${ach.id}">
              <div class="medal-icon">${ach.icon}</div>
              <div class="medal-name">${ach.name}</div>
            </div>
          `;
        }).join('')}
      </div>
    </div>

  `;
}

// --- HTML MODAL DE MEDALLA ---
function renderMedalModalHtml() {
  const medal = state.selectedMedal;
  const isUnlocked = state.unlockedAchievements.includes(medal.id);
  
  return `
    <div class="modal-overlay" id="medal-modal-overlay">
      <div class="modal-content">
        <div class="modal-emoji">${medal.icon}</div>
        <h3 class="modal-title">${medal.name}</h3>
        <p style="font-size: 0.75rem; color: ${medal.type === 'negative' ? 'var(--accent-red)' : 'var(--accent-gold)'}; font-weight: 800; text-transform: uppercase;">
          ${medal.type === 'negative' ? 'Medalla por Error / Tropezón' : 'Logro Académico'}
        </p>
        <p class="modal-desc">"${medal.desc}"</p>
        
        <div class="modal-ref">
          <strong>Inspiración Argentina:</strong><br>
          ${medal.ref}
        </div>
        
        <div style="font-size: 0.8rem; font-weight: 700; color: ${isUnlocked ? 'var(--accent-green)' : 'var(--text-muted)'};">
          Estado: ${isUnlocked ? '✅ Desbloqueado' : '🔒 Bloqueado'}
        </div>
        
        <button class="btn-primary" id="btn-close-medal-modal" style="margin-top: 10px; padding: 10px; font-size: 0.85rem;">Cerrar Detalle</button>
      </div>
    </div>
  `;
}

// --- HTML EJERCICIOS (RUNNER) ---
function renderExerciseRunner(app) {
  const mod = MODULES_DATA.find(m => m.id === state.currentModuleId);
  const exercise = mod.exercises[state.currentExerciseIndex];
  
  // Calcular porcentaje de progreso del módulo
  const progressPercent = Math.round((state.currentExerciseIndex / mod.exercises.length) * 100);

  app.innerHTML = `
    <div class="runner-container">
      <!-- Cabecera del Juego -->
      <div class="runner-header">
        <button class="runner-close-btn" id="btn-quit-runner" title="Salir del ejercicio">✕</button>
        <div class="runner-progress-container">
          <div class="progress-bar-bg">
            <div class="progress-bar-fill" style="width: ${progressPercent}%"></div>
          </div>
        </div>
        <div class="metric-group lives" style="padding: 0;">
          <span>❤️</span>
          <span style="font-size: 1.1rem;">${state.lives}</span>
        </div>
      </div>
      
      <!-- Contenido del Ejercicio -->
      <div class="runner-content">
        <div style="font-size: 0.7rem; color: var(--accent-purple); font-weight: 800; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 6px;">
          Actividad ${state.currentExerciseIndex + 1} de ${mod.exercises.length} — Modalidad: ${getModalidadName(exercise.type)}
        </div>
        <div class="exercise-prompt">
          ${exercise.question || exercise.prompt}
        </div>
        
        <div id="exercise-body-root" style="flex: 1; display: flex; flex-direction: column;">
          ${renderExerciseBodyHtml(exercise)}
        </div>
      </div>
      
      <!-- Panel Inferior de Verificación / Siguiente -->
      ${renderFeedbackPanelHtml(exercise)}
    </div>

    <!-- Popup de Chat con la IA si está abierto -->
    ${state.activeChat ? renderChatPopupHtml() : ''}
  `;

  // Asignar manejadores de eventos específicos del Runner
  bindRunnerEvents();
}

function getModalidadName(type) {
  switch (type) {
    case 'true_false': return 'Verdadero o Falso';
    case 'multiple_choice': return 'Pregunta y Respuesta';
    case 'match_pairs': return 'Unir con Flechas';
    case 'fill_blank': return 'Completar Palabra';
    case 'crossword': return 'Mini Crucigrama';
    case 'definition': return 'Escribir Definición';
    default: return 'Cuestionario';
  }
}

function renderExerciseBodyHtml(exercise) {
  switch (exercise.type) {
    case 'true_false':
      return `
        <div class="tf-container">
          <button class="btn-tf true-btn ${state.selectedAnswer === true ? 'selected' : ''}" data-tf="true">
            <span>✓</span> Verdadero
          </button>
          <button class="btn-tf false-btn ${state.selectedAnswer === false ? 'selected' : ''}" data-tf="false">
            <span>✗</span> Falso
          </button>
        </div>
      `;
      
    case 'multiple_choice':
      return `
        <div class="mc-container">
          ${exercise.options.map((option, idx) => {
            const letter = String.fromCharCode(65 + idx);
            const isSelected = state.selectedAnswer === idx;
            return `
              <button class="mc-option ${isSelected ? 'selected' : ''}" data-optidx="${idx}">
                <div class="mc-letter">${letter}</div>
                <div class="mc-text">${option}</div>
              </button>
            `;
          }).join('')}
        </div>
      `;
      
    case 'match_pairs':
      // Para mostrar mezcladas las dos columnas, barajamos solo para presentación visual
      // pero manteniendo referencia a sus índices originales.
      // Generamos las columnas a partir de los datos.
      const leftItems = exercise.pairs.map((p, idx) => ({ text: p.left, index: idx }));
      const rightItems = exercise.pairs.map((p, idx) => ({ text: p.right, index: idx }));
      
      // Barajado determinista o simple para no confundir al renderizar en cada click.
      // (Para evitar que salten al azar cada vez que tocas una carta, usamos orden fijo mezclado una sola vez)
      // Mapeamos el orden:
      const leftOrder = [0, 2, 1, 3];
      const rightOrder = [2, 0, 3, 1];

      return `
        <p style="font-size: 0.7rem; color: var(--text-muted); text-align: center; margin-bottom: 12px;">Seleccioná un elemento de la izquierda y luego su correspondiente de la derecha.</p>
        <div class="match-container">
          <div class="match-column">
            ${leftOrder.map(idx => {
              const item = leftItems[idx];
              const isSelected = state.matchPairsSelected.left === item.index;
              const isMatched = state.matchPairsMatched.some(m => m.left === item.index);
              return `
                <div class="match-card ${isSelected ? 'selected' : ''} ${isMatched ? 'matched' : ''}" data-side="left" data-cardidx="${item.index}">
                  ${item.text}
                </div>
              `;
            }).join('')}
          </div>
          
          <div class="match-column">
            ${rightOrder.map(idx => {
              const item = rightItems[idx];
              const isSelected = state.matchPairsSelected.right === item.index;
              const isMatched = state.matchPairsMatched.some(m => m.right === item.index);
              return `
                <div class="match-card ${isSelected ? 'selected' : ''} ${isMatched ? 'matched' : ''}" data-side="right" data-cardidx="${item.index}">
                  ${item.text}
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
      
    case 'fill_blank':
      // Remplazar el guion bajo en la oración por un espacio interactivo
      const displaySentence = exercise.sentence.replace('________', `<span class="fb-blank-space ${state.selectedAnswer ? 'filled' : ''}">${state.selectedAnswer || '________'}</span>`);
      
      return `
        <div class="fb-sentence">${displaySentence}</div>
        
        <div class="fb-options">
          ${exercise.options.map(word => {
            const isSelected = state.selectedAnswer === word;
            return `
              <button class="fb-chip ${isSelected ? 'selected' : ''}" data-word="${word}">
                ${word}
              </button>
            `;
          }).join('')}
        </div>
      `;
      
    case 'crossword':
      const { activeCells, cellClues } = getCrosswordGridMetadata(exercise);
      const size = exercise.gridSize;
      
      let gridHtml = `<div class="crossword-grid" style="grid-template-columns: repeat(${size}, 1fr)">`;
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          const key = `${r}_${c}`;
          if (activeCells[key]) {
            const val = state.crosswordInputState[key] || '';
            const isClueStart = cellClues[key];
            const clueNumStr = isClueStart ? `<span class="cw-number">${isClueStart.join('/')}</span>` : '';
            
            gridHtml += `
              <div class="cw-cell active" data-cell="${key}">
                ${clueNumStr}
                <input type="text" class="cw-input" maxlength="1" data-row="${r}" data-col="${c}" value="${val}">
              </div>
            `;
          } else {
            gridHtml += `<div class="cw-cell"></div>`; // Celda negra
          }
        }
      }
      gridHtml += `</div>`;

      return `
        <div class="crossword-container">
          ${gridHtml}
          
          <div class="cw-clues-list">
            <div style="font-size: 0.65rem; font-weight: 800; color: var(--accent-purple); text-transform: uppercase;">Pistas del Tablero:</div>
            ${exercise.clues.map(cl => `
              <div class="cw-clue-item">
                <strong>${cl.number} [${cl.direction === 'horizontal' ? 'Horiz.' : 'Vert.'}]</strong>: ${cl.clue}
              </div>
            `).join('')}
          </div>
        </div>
      `;
      
    case 'definition':
      if (state.isAnalyzingDefinition) {
        return `
          <div class="def-analyzing">
            <div class="spinner"></div>
            <div style="font-size: 0.85rem; font-weight: 700; color: var(--accent-purple);">La Inteligencia Artificial está evaluando tu respuesta...</div>
            <div style="font-size: 0.7rem; color: var(--text-muted); text-align: center;">Buscando rigor conceptual y coincidencia con la teoría financiera básica.</div>
          </div>
        `;
      }
      
      const charCount = state.definitionInputText.length;
      return `
        <div class="def-container">
          <textarea class="def-textarea" placeholder="Escribí aquí tu definición técnica..." id="def-textarea">${state.definitionInputText}</textarea>
          <div class="def-char-count">${charCount} caracteres (mínimo 15 sugeridos)</div>
          
          <div class="def-keywords-tip">
            <strong>Pistas de palabras sugeridas a incluir:</strong><br>
            <div style="margin-top: 6px;">
              ${exercise.keywords.map(kw => `<span class="keyword-tag">${kw}</span>`).join('')}
            </div>
          </div>
        </div>
      `;
      
    default:
      return `<p>Tipo de ejercicio desconocido</p>`;
  }
}

function renderFeedbackPanelHtml(exercise) {
  // Si el ejercicio aún no ha sido verificado por el usuario
  if (!state.exerciseIsChecked) {
    return `
      <div class="runner-feedback-panel">
        <button class="btn-primary" id="btn-exercise-check">Comprobar Respuesta</button>
      </div>
    `;
  }
  
  // Si ya fue verificado, mostrar estado correcto/incorrecto y explicaciones
  const isCorr = state.exerciseIsCorrect;
  
  // Buscar la explicación de la respuesta elegida (si es selección múltiple)
  let specificExplanation = exercise.explanation; // Por defecto
  if (exercise.type === 'multiple_choice' && state.selectedAnswer !== null) {
    specificExplanation = exercise.explanations[state.selectedAnswer];
  }

  return `
    <div class="runner-feedback-panel ${isCorr ? 'correct' : 'incorrect'}">
      <div class="feedback-status ${isCorr ? 'correct' : 'incorrect'}">
        <span>${isCorr ? '✓ ¡Excelente!' : '✗ Respuesta Incorrecta'}</span>
      </div>
      
      <div class="feedback-desc">
        ${specificExplanation}
      </div>
      
      <div class="feedback-actions">
        <button class="btn-ai-consult" id="btn-exercise-ai">
          🤖 Consultar Asistente IA
        </button>
        <button class="btn-primary" id="btn-exercise-next" style="flex: 1;">
          Continuar
        </button>
      </div>
    </div>
  `;
}

// --- HTML POPUP CHAT CON LA IA ---
function renderChatPopupHtml() {
  const chat = state.activeChat;
  return `
    <div class="chat-overlay" id="chat-overlay">
      <div class="chat-popup">
        <!-- Header -->
        <div class="chat-header">
          <div class="chat-title-group">
            <div class="chat-title">🤖 Asistente de Educación Financiera</div>
            <div class="chat-subtitle">Modelo de IA Académico y Formal</div>
          </div>
          <button class="sheet-close" id="btn-close-chat">✕</button>
        </div>
        
        <!-- Mensajes -->
        <div class="chat-messages" id="chat-messages-container">
          ${chat.messages.map(msg => `
            <div class="chat-bubble ${msg.sender}">
              ${msg.text.replace(/\n/g, '<br>')}
            </div>
          `).join('')}
        </div>
        
        <!-- Sugerencias de Inputs rápidos -->
        <div class="chat-quick-inputs">
          <button class="btn-quick-chat" data-msg="Explicámelo más simple y con peras y manzanas">🍎 Explicación simple</button>
          <button class="btn-quick-chat" data-msg="¿Cuáles son las alternativas en el mercado argentino?">🇦🇷 Alternativas locales</button>
          <button class="btn-quick-chat" data-msg="¿Cómo influyen las tasas en este caso particular?">📈 Detalle sobre tasas</button>
        </div>
        
        <!-- Input box -->
        <div class="chat-input-area">
          <input type="text" class="chat-input" id="chat-user-input" placeholder="Preguntá lo que quieras sobre el tema...">
          <button class="btn-send-chat" id="btn-send-chat">➔</button>
        </div>
      </div>
    </div>
  `;
}

// --- ASIGNACIÓN DE EVENTOS DE PANTALLA ---
function bindScreenEvents() {
  // Navegación Inferior
  document.querySelectorAll('.nav-item').forEach(button => {
    button.addEventListener('click', () => {
      const scr = button.getAttribute('data-screen');
      changeScreen(scr);
    });
  });

  // Botón empezar módulo recomendado (Dashboard)
  const startBtn = document.getElementById('btn-dashboard-start');
  if (startBtn) {
    startBtn.addEventListener('click', () => {
      const modId = startBtn.getAttribute('data-modid');
      startModule(modId);
    });
  }

  // Clicks en nodos del Mapa
  document.querySelectorAll('.map-node').forEach(node => {
    node.addEventListener('click', () => {
      const modId = node.getAttribute('data-modid');
      
      // Si está bloqueado, no hacer nada
      if (node.classList.contains('locked')) {
        alert('Este módulo está bloqueado. Tenés que completar los anteriores.');
        return;
      }
      
      // Mostrar Bottom Sheet para confirmación
      showBottomSheet(modId);
    });
  });

  // Clicks en medallas (Perfil)
  document.querySelectorAll('.medal-item').forEach(item => {
    item.addEventListener('click', () => {
      const medalId = item.getAttribute('data-medal-id');
      openMedalModal(medalId);
    });
  });



  // Botones de login/logout de Firebase
  const loginBtn = document.getElementById('btn-firebase-login');
  if (loginBtn) {
    loginBtn.addEventListener('click', () => {
      loginWithGoogle()
        .then(result => {
          console.log("Usuario autenticado con éxito:", result.user);
        })
        .catch(err => {
          console.error("Error al iniciar sesión:", err);
          alert(`Error de autenticación: ${err.message}`);
        });
    });
  }

  const logoutBtn = document.getElementById('btn-firebase-logout');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      logoutUser()
        .then(() => {
          console.log("Sesión cerrada.");
          state.user = null;
          state.hasCompletedOnboarding = false;
          state.currentScreen = 'onboarding';
          saveState();
          renderApp();
        })
        .catch(err => {
          console.error("Error al cerrar sesión:", err);
        });
    });
  }

  // Cerrar modal de medallas
  const closeMedalBtn = document.getElementById('btn-close-medal-modal');
  if (closeMedalBtn) {
    closeMedalBtn.addEventListener('click', closeMedalModal);
  }
  
  // Cerrar modal haciendo click fuera
  const modalOverlay = document.getElementById('medal-modal-overlay');
  if (modalOverlay) {
    modalOverlay.addEventListener('click', (e) => {
      if (e.target === modalOverlay) closeMedalModal();
    });
  }


}

// --- DESPLIEGUE DEL BOTTOM SHEET DE CONFIRMACIÓN EN EL MAPA ---
function showBottomSheet(modId) {
  const mod = MODULES_DATA.find(m => m.id === modId);
  const isCompleted = state.completedModules.includes(modId);
  
  const overlay = document.createElement('div');
  overlay.className = 'bottom-sheet-overlay';
  overlay.id = 'bottom-sheet-overlay';
  overlay.innerHTML = `
    <div class="bottom-sheet">
      <div class="sheet-header">
        <div class="sheet-title">${mod.title}</div>
        <button class="sheet-close" id="btn-close-sheet">✕</button>
      </div>
      <div class="sheet-desc">${mod.description}</div>
      <div class="sheet-stats">
        <span>Estado: ${isCompleted ? '✅ Completado' : '⏳ Pendiente'}</span>
        <span>Recompensa: +100 XP</span>
      </div>
      <button class="btn-primary" id="btn-sheet-start" style="background: var(--accent-purple); box-shadow: 0 4px 15px rgba(139,92,246,0.3)">
        ${isCompleted ? 'Repasar Módulo' : 'Empezar Lección'}
      </button>
    </div>
  `;
  
  document.getElementById('app').appendChild(overlay);
  
  // Asignar eventos del bottom sheet
  document.getElementById('btn-close-sheet').addEventListener('click', () => {
    overlay.remove();
  });
  
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) overlay.remove();
  });
  
  document.getElementById('btn-sheet-start').addEventListener('click', () => {
    overlay.remove();
    startModule(modId);
  });
}

// --- ASIGNACIÓN DE EVENTOS DEL RUNNER ---
function bindRunnerEventsBase() {
  // Botón salir (X)
  const quitBtn = document.getElementById('btn-quit-runner');
  if (quitBtn) {
    quitBtn.addEventListener('click', quitModule);
  }

  // Manejo de clicks en modalidades de juego
  const tfButtons = document.querySelectorAll('.btn-tf');
  tfButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const isTrue = btn.getAttribute('data-tf') === 'true';
      selectAnswer(isTrue);
    });
  });

  const mcOptions = document.querySelectorAll('.mc-option');
  mcOptions.forEach(opt => {
    opt.addEventListener('click', () => {
      const idx = parseInt(opt.getAttribute('data-optidx'));
      selectAnswer(idx);
    });
  });

  const matchCards = document.querySelectorAll('.match-card');
  matchCards.forEach(card => {
    card.addEventListener('click', () => {
      const side = card.getAttribute('data-side');
      const idx = parseInt(card.getAttribute('data-cardidx'));
      selectMatchCard(side, idx);
    });
  });

  const fbChips = document.querySelectorAll('.fb-chip');
  fbChips.forEach(chip => {
    chip.addEventListener('click', () => {
      if (chip.classList.contains('selected')) return;
      const word = chip.getAttribute('data-word');
      fillBlankSelectWord(word);
    });
  });

  // Teclado virtual e input de Crucigramas
  const cwInputs = document.querySelectorAll('.cw-input');
  cwInputs.forEach(input => {
    input.addEventListener('input', (e) => {
      const row = input.getAttribute('data-row');
      const col = input.getAttribute('data-col');
      const val = e.target.value.toUpperCase();
      
      updateCrosswordInput(row, col, val);
      
      // Auto tabulamiento al siguiente casillero
      if (val.length === 1) {
        const nextInput = findNextCrosswordInput(input);
        if (nextInput) nextInput.focus();
      }
    });
  });

  // Textarea de definición libre
  const defTextarea = document.getElementById('def-textarea');
  if (defTextarea) {
    defTextarea.addEventListener('input', (e) => {
      updateDefinitionText(e.target.value);
      
      // Actualizar contador en vivo
      const countEl = document.querySelector('.def-char-count');
      if (countEl) {
        countEl.textContent = `${e.target.value.length} caracteres (mínimo 15 sugeridos)`;
      }
    });
  }

  // Botón Comprobar
  const checkBtn = document.getElementById('btn-exercise-check');
  if (checkBtn) {
    checkBtn.addEventListener('click', checkExercise);
  }

  // Botón Continuar (siguiente ejercicio)
  const nextBtn = document.getElementById('btn-exercise-next');
  if (nextBtn) {
    nextBtn.addEventListener('click', nextExercise);
  }

  // Botón consultar IA
  const aiBtn = document.getElementById('btn-exercise-ai');
  if (aiBtn) {
    aiBtn.addEventListener('click', openAIChat);
  }
}

function findNextCrosswordInput(currentInput) {
  const inputs = Array.from(document.querySelectorAll('.cw-input'));
  const index = inputs.indexOf(currentInput);
  if (index !== -1 && index + 1 < inputs.length) {
    return inputs[index + 1];
  }
  return null;
}

// --- ASIGNACIÓN DE EVENTOS DEL CHAT IA ---
function bindChatEvents() {
  const closeChat = document.getElementById('btn-close-chat');
  if (closeChat) {
    closeChat.addEventListener('click', closeAIChat);
  }

  const chatOverlay = document.getElementById('chat-overlay');
  if (chatOverlay) {
    chatOverlay.addEventListener('click', (e) => {
      if (e.target === chatOverlay) closeAIChat();
    });
  }

  const sendBtn = document.getElementById('btn-send-chat');
  const inputEl = document.getElementById('chat-user-input');
  
  const triggerSend = () => {
    const text = inputEl.value;
    if (text.trim()) {
      sendChatMessage(text);
      inputEl.value = '';
    }
  };

  if (sendBtn) {
    sendBtn.addEventListener('click', triggerSend);
  }

  if (inputEl) {
    inputEl.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') triggerSend();
    });
  }

  // Clicks en preguntas rápidas
  document.querySelectorAll('.btn-quick-chat').forEach(btn => {
    btn.addEventListener('click', () => {
      const msg = btn.getAttribute('data-msg');
      sendChatMessage(msg);
    });
  });
}

// Interceptar renderizado para reasignar eventos del chat si se abre
function bindRunnerEvents() {
  bindRunnerEventsBase();
  if (state.activeChat) {
    bindChatEvents();
    // Scroll inicial al final del chat
    const chatContainer = document.getElementById('chat-messages-container');
    if (chatContainer) {
      chatContainer.scrollTop = chatContainer.scrollHeight;
    }
  }
}

// --- INICIALIZACIÓN ---
window.addEventListener('DOMContentLoaded', () => {
  loadState();
  
  // Establecer fecha de primer acceso
  if (!state.lastActiveDate) {
    state.lastActiveDate = new Date().toISOString().split('T')[0];
    saveState();
  } else {
    // Verificar si se perdió la racha (más de 48 horas sin actividad)
    const today = new Date();
    const lastActive = new Date(state.lastActiveDate);
    const diffTime = Math.abs(today - lastActive);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays > 2) {
      // Pérdida de racha
      const oldStreak = state.streak;
      if (oldStreak > 0) {
        state.streak = 0;
        
        // Logro "El Patrón del Default" por perder racha
        if (!state.unlockedAchievements.includes('default')) {
          state.unlockedAchievements.push('default');
          const ach = ACHIEVEMENTS.find(a => a.id === 'default');
          if (ach) showToastAchievement(ach);
        }
        
        saveState();
        alert('¡Uh! Pasó demasiado tiempo y se enfrió tu racha de días activos.');
      }
    }
  }
  
  // Escuchar cambios de autenticación de Firebase
  auth.onAuthStateChanged(async (firebaseUser) => {
    if (firebaseUser) {
      state.user = {
        uid: firebaseUser.uid,
        displayName: firebaseUser.displayName,
        email: firebaseUser.email,
        photoURL: firebaseUser.photoURL
      };
      
      state.hasCompletedOnboarding = true;
      if (state.currentScreen === 'onboarding') {
        state.currentScreen = 'dashboard';
      }
      
      // Intentar cargar el progreso guardado del usuario en Firebase
      const cloudData = await getUserProgress(firebaseUser.uid);
      if (cloudData) {
        state.xp = Math.max(state.xp, cloudData.xp || 0);
        state.streak = Math.max(state.streak, cloudData.streak || 0);
        state.lives = cloudData.lives !== undefined ? cloudData.lives : state.lives;
        
        const localModules = new Set(state.completedModules);
        (cloudData.completedModules || []).forEach(m => localModules.add(m));
        state.completedModules = Array.from(localModules);

        const localAchievements = new Set(state.unlockedAchievements);
        (cloudData.unlockedAchievements || []).forEach(a => localAchievements.add(a));
        state.unlockedAchievements = Array.from(localAchievements);

        state.lastActiveDate = cloudData.lastActiveDate || state.lastActiveDate;
        
        saveState();
      }
    } else {
      state.user = null;
      if (!state.hasCompletedOnboarding) {
        state.currentScreen = 'onboarding';
      }
    }
    await loadRealRanking();
    renderApp();
  });

  // Carga inicial del ranking
  loadRealRanking();
  renderApp();
});
