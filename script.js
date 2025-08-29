// ======================
// Questões (20 itens) - base
// ======================
const QUESTIONS = [
  { q: "Qual é 10% de 200?", a: ["10","20","30","40"], correct: 1 },
  { q: "25% de 80 é:", a: ["10","15","20","25"], correct: 2 },
  { q: "50% de 146 vale:", a: ["70","72","73","75"], correct: 2 },
  { q: "5% de 300 corresponde a:", a: ["10","12","15","20"], correct: 2 },
  { q: "Um produto custa R$60 e tem desconto de 20%. Preço final:", a: ["R$42","R$48","R$50","R$52"], correct: 1 },
  { q: "Um tênis de R$150 sofre aumento de 10%. Novo preço:", a: ["R$155","R$160","R$165","R$175"], correct: 2 },
  { q: "Numa turma de 90 alunos, 30% usam óculos. Quantos são?", a: ["18","27","30","33"], correct: 1 },
  { q: "Em uma caixa há 40 figurinhas e 12 são raras. Isso representa:", a: ["25%","30%","35%","40%"], correct: 1 },
  { q: "3/5 equivale a:", a: ["50%","55%","60%","65%"], correct: 2 },
  { q: "75% de 64 é:", a: ["32","40","44","48"], correct: 3 },
  { q: "Qual fração representa 3 partes de um total de 8?", a: ["3/8","8/3","5/8","3/5"], correct: 0 },
  { q: "Uma fração equivalente a 2/3 é:", a: ["4/6","6/10","8/15","12/20"], correct: 0 },
  { q: "A forma mais simples de 12/20 é:", a: ["6/10","3/5","2/4","4/3"], correct: 1 },
  { q: "Qual é maior: 5/8 ou 1/2?", a: ["5/8","1/2","São iguais","Não dá para saber"], correct: 0 },
  { q: "Calcule: 2/7 + 3/7 =", a: ["4/7","5/7","5/14","1"], correct: 1 },
  { q: "Calcule: 9/10 − 2/10 =", a: ["1/10","7/10","7/20","17/10"], correct: 1 },
  { q: "Em uma caixa com 12 bolinhas, 3 são vermelhas. Na forma mais simples, a fração é:", a: ["1/3","1/4","3/12","4/12"], correct: 1 },
  { q: "0,25 escrito como fração na forma mais simples é:", a: ["1/2","1/4","2/5","25/100"], correct: 1 },
  { q: "50% como fração na forma mais simples é:", a: ["1/4","1/2","2/3","5/10"], correct: 1 },
  { q: "Uma pizza foi dividida em 8 fatias. Pedro comeu 3. Isso corresponde a:", a: ["3/8 e 25%","5/8 e 62,5%","3/8 e 37,5%","1/4 e 25%"], correct: 2 },
];

// ======================
// Utilitários
// ======================
const shuffle = (arr) => {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// Gera dados do quiz com alternativas embaralhadas e marca a correta
function buildQuizData() {
  return QUESTIONS.map(({ q, a, correct }) => {
    const options = a.map((text, idx) => ({ text, isCorrect: idx === correct }));
    const shuffled = shuffle(options);
    return { q, options: shuffled };
  });
}

// ======================
// Elementos do DOM
// ======================
const startScreen = document.getElementById("start-screen");
const quizScreen = document.getElementById("quiz-screen");
const resultScreen = document.getElementById("result-screen");

const startForm = document.getElementById("start-form");

const infoName = document.getElementById("infoName");
const infoSubject = document.getElementById("infoSubject");
const infoTeacher = document.getElementById("infoTeacher");

const questionText = document.getElementById("question-text");
const optionsForm = document.getElementById("options");

const progressBar = document.getElementById("progress-bar");
const progressText = document.getElementById("progress-text");

const timeEl = document.getElementById("time");
const confirmBtn = document.getElementById("confirmBtn");
const backBtn = document.getElementById("backBtn");
const nextBtn = document.getElementById("nextBtn");

const resName = document.getElementById("resName");
const resSubject = document.getElementById("resSubject");
const resTeacher = document.getElementById("resTeacher");
const resScore = document.getElementById("resScore");
const resTotal = document.getElementById("resTotal");
const resPercent = document.getElementById("resPercent");
const resMessage = document.getElementById("resMessage");
const rankingBox = document.getElementById("rankingBox");
const retryBtn = document.getElementById("retryBtn");
const printBtn = document.getElementById("printBtn");
const clearRankBtn = document.getElementById("clearRankBtn");

// ======================
// Estado do app
// ======================
const PER_QUESTION_SECONDS = 5 * 60; // 5 min por questão
let student = { name: "", subject: "", teacher: "" };

let quizData = [];               // [{ q, options: [{text,isCorrect}] }]
let currentIndex = 0;
let selectedIndex = null;        // índice marcado na tela atual
let score = 0;

let timeLeft = [];               // segundos restantes por questão
let answers = [];                // por questão: { selectedIdx, correctIdx, answered, timeUp }
let timerId = null;

// ======================
// Timer
// ======================
function fmtTime(s) {
  const m = Math.floor(s / 60).toString().padStart(2, "0");
  const sec = (s % 60).toString().padStart(2, "0");
  return `${m}:${sec}`;
}

function startTimerFor(i) {
  clearInterval(timerId);
  const ans = answers[i];

  if (ans.answered || ans.timeUp) {
    // Questão já finalizada: mostra status estático
    timeEl.textContent = ans.timeUp ? "Tempo esgotado" : "Respondida";
    return;
  }

  timerId = setInterval(() => {
    timeLeft[i]--;
    timeEl.textContent = fmtTime(Math.max(timeLeft[i], 0));
    if (timeLeft[i] <= 0) {
      clearInterval(timerId);
      handleTimeout(); // marca errada e libera avançar
    }
  }, 1000);

  timeEl.textContent = fmtTime(timeLeft[i]);
}

// ======================
// Progresso
// ======================
function updateProgress() {
  const total = quizData.length;
  const pct = ((currentIndex) / total) * 100;
  progressBar.style.width = `${pct}%`;
  progressText.textContent = `Questão ${currentIndex + 1}/${total}`;
}

function updateNavButtons() {
  backBtn.disabled = currentIndex === 0;
  const ans = answers[currentIndex];
  // Avançar só habilita se a atual já tiver sido respondida ou tiver estourado o tempo
  nextBtn.disabled = !(ans.answered || ans.timeUp);
  // Confirmar só habilita se houver seleção e a questão ainda não finalizou
  confirmBtn.disabled = (selectedIndex === null) || ans.answered || ans.timeUp;
}

// ======================
// Renderização da questão
// ======================
function renderQuestion() {
  clearInterval(timerId);
  const { q, options } = quizData[currentIndex];
  const ans = answers[currentIndex];

  questionText.textContent = q;
  optionsForm.innerHTML = "";
  selectedIndex = ans.selectedIdx; // restaura seleção (se houver)

  const correctIdx = options.findIndex(o => o.isCorrect);

  options.forEach((opt, idx) => {
    const id = `opt-${currentIndex}-${idx}`;
    const label = document.createElement("label");
    label.className = "option";
    label.setAttribute("for", id);

    const input = document.createElement("input");
    input.type = "radio";
    input.name = "option";
    input.id = id;
    input.value = String(idx);

    if (selectedIndex === idx) input.checked = true;

    input.addEventListener("change", () => {
      if (answers[currentIndex].answered || answers[currentIndex].timeUp) return;
      selectedIndex = idx;
      // marca visual
      document.querySelectorAll(".option").forEach(o => o.classList.remove("selected"));
      label.classList.add("selected");
      updateNavButtons();
    });

    const span = document.createElement("span");
    span.textContent = opt.text;

    label.appendChild(input);
    label.appendChild(span);
    optionsForm.appendChild(label);
  });

  // Se já finalizada, mostra gabarito visual e desabilita
  if (ans.answered || ans.timeUp) {
    lockOptions(correctIdx, ans.selectedIdx);
  }

  updateProgress();
  updateNavButtons();
  startTimerFor(currentIndex);
}

function lockOptions(correctIdx, selectedIdxNow) {
  const nodes = [...document.querySelectorAll(".option")];
  nodes.forEach((node, idx) => {
    node.classList.remove("selected");
    if (idx === correctIdx) node.classList.add("correct");
    if (selectedIdxNow !== null && idx === selectedIdxNow && selectedIdxNow !== correctIdx) {
      node.classList.add("wrong");
    }
    node.classList.add("disabled");
    const input = node.querySelector("input");
    if (input) input.disabled = true;
  });
}

// ======================
// Fluxo: confirmar / timeout / navegação
// ======================
function handleConfirm() {
  const ans = answers[currentIndex];
  if (ans.answered || ans.timeUp) return;
  if (selectedIndex === null) return;

  // Corrige e registra
  const correctIdx = quizData[currentIndex].options.findIndex(o => o.isCorrect);
  const isCorrect = selectedIndex === correctIdx;

  answers[currentIndex].answered = true;
  answers[currentIndex].selectedIdx = selectedIndex;
  answers[currentIndex].correctIdx = correctIdx;

  if (isCorrect) score++;

  clearInterval(timerId);
  lockOptions(correctIdx, selectedIndex);
  updateNavButtons(); // agora Avançar habilita
}

function handleTimeout() {
  const correctIdx = quizData[currentIndex].options.findIndex(o => o.isCorrect);
  answers[currentIndex].timeUp = true;
  answers[currentIndex].correctIdx = correctIdx;
  // selecionada fica null
  lockOptions(correctIdx, null);
  updateNavButtons();
}

function goNext() {
  // só permite avançar se a atual estiver finalizada (respondida ou tempo)
  const ans = answers[currentIndex];
  if (!(ans.answered || ans.timeUp)) return;
  saveCurrentTime();
  if (currentIndex >= quizData.length - 1) {
    showResult();
  } else {
    currentIndex++;
    renderQuestion();
  }
}

function goBack() {
  if (currentIndex === 0) return;
  saveCurrentTime();
  currentIndex--;
  renderQuestion();
}

function saveCurrentTime() {
  // mantém o restante do tempo da questão atual para caso o aluno retorne depois
  // (se já finalizou, o valor é apenas informativo)
  clearInterval(timerId);
  // nada mais a fazer: timeLeft[currentIndex] já foi decrementando no timer
}

// ======================
// Resultado + Ranking local
// ======================
function showResult() {
  clearInterval(timerId);
  quizScreen.classList.add("hidden");
  resultScreen.classList.remove("hidden");

  const total = quizData.length;
  const percent = Math.round((score / total) * 100);

  resName.textContent = student.name;
  resSubject.textContent = student.subject;
  resTeacher.textContent = student.teacher;

  resScore.textContent = String(score);
  resTotal.textContent = String(total);
  resPercent.textContent = `${percent}%`;

  let msg = "";
  if (percent >= 90) msg = "Parabéns! Desempenho excelente! 🎉";
  else if (percent >= 70) msg = "Parabéns! Muito bom, continue assim! 👏";
  else if (percent >= 50) msg = "Bom trabalho! Você está no caminho. 💪";
  else msg = "Você pode melhorar! Que tal revisar e tentar de novo? 📚";
  resMessage.textContent = msg;

  // Salva no ranking local
  saveRanking({
    name: student.name,
    subject: student.subject,
    teacher: student.teacher,
    score,
    total,
    percent,
    date: new Date().toISOString()
  });

  renderRanking();
}

function loadRanking() {
  try {
    return JSON.parse(localStorage.getItem("quizRanking") || "[]");
  } catch {
    return [];
  }
}

function saveRanking(entry) {
  const data = loadRanking();
  data.push(entry);
  localStorage.setItem("quizRanking", JSON.stringify(data));
}

function clearRanking() {
  localStorage.removeItem("quizRanking");
  renderRanking();
}

function renderRanking() {
  const data = loadRanking()
    .sort((a,b) => b.percent - a.percent || new Date(b.date) - new Date(a.date))
    .slice(0, 10);

  if (data.length === 0) {
    rankingBox.innerHTML = "<p class='subtitle'>Sem registros ainda.</p>";
    return;
  }

  const rows = data.map((r, i) => {
    const dt = new Date(r.date);
    const dstr = dt.toLocaleString();
    return `
      <tr>
        <td>${i+1}º</td>
        <td>${r.name}</td>
        <td>${r.subject}</td>
        <td>${r.teacher}</td>
        <td>${r.score}/${r.total}</td>
        <td>${r.percent}%</td>
        <td>${dstr}</td>
      </tr>
    `;
  }).join("");

  rankingBox.innerHTML = `
    <div style="overflow:auto">
      <table>
        <thead>
          <tr>
            <th>#</th><th>Aluno</th><th>Disciplina</th><th>Professor(a)</th>
            <th>Acertos</th><th>%</th><th>Data/Hora</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  `;
}

// ======================
// Reset
// ======================
function resetAll() {
  quizData = buildQuizData();
  currentIndex = 0;
  selectedIndex = null;
  score = 0;

  timeLeft = Array.from({ length: quizData.length }, () => PER_QUESTION_SECONDS);
  answers = Array.from({ length: quizData.length }, () => ({
    selectedIdx: null,
    correctIdx: null,
    answered: false,
    timeUp: false
  }));

  clearInterval(timerId);
  timeEl.textContent = fmtTime(PER_QUESTION_SECONDS);
  updateProgress();
  updateNavButtons();
}

// ======================
// Eventos
// ======================
startForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("studentName").value.trim();
  const subject = document.getElementById("subject").value.trim();
  const teacher = document.getElementById("teacher").value.trim();
  if (!name || !subject || !teacher) return;

  student = { name, subject, teacher };
  infoName.textContent = name;
  infoSubject.textContent = subject;
  infoTeacher.textContent = teacher;

  startScreen.classList.add("hidden");
  quizScreen.classList.remove("hidden");

  resetAll();
  renderQuestion();
});

confirmBtn.addEventListener("click", handleConfirm);
nextBtn.addEventListener("click", goNext);
backBtn.addEventListener("click", goBack);

retryBtn.addEventListener("click", () => {
  resultScreen.classList.add("hidden");
  startScreen.classList.remove("hidden");
});

printBtn.addEventListener("click", () => window.print());
clearRankBtn.addEventListener("click", () => {
  if (confirm("Tem certeza que deseja limpar o ranking local?")) {
    clearRanking();
  }
});
