import { createInitialState } from "./core/state.js";
import { runGitCommand } from "./core/gitEngine.js";
import { createTerminal } from "./ui/terminal.js";
import { renderVisualizer } from "./ui/visualizer.js";
import { renderMissionPanel, setFeedback } from "./ui/missionPanel.js";
import { scenario } from "./data/scenario.js";

const elements = {
  progressBadge: document.querySelector("#progressBadge"),
  missionTitle: document.querySelector("#missionTitle"),
  missionContext: document.querySelector("#missionContext"),
  feedbackCard: document.querySelector("#feedbackCard"),
  feedbackText: document.querySelector("#feedbackText"),
  visualizer: document.querySelector("#visualizer"),
  terminalOutput: document.querySelector("#terminalOutput"),
  commandForm: document.querySelector("#commandForm"),
  commandInput: document.querySelector("#commandInput"),
  resetBtn: document.querySelector("#resetBtn"),
  helpBtn: document.querySelector("#helpBtn"),
  helpModal: document.querySelector("#helpModal"),
  helpCloseBtn: document.querySelector("#helpCloseBtn"),
  helpModalTitle: document.querySelector("#helpModalTitle"),
  helpSuggestedCommand: document.querySelector("#helpSuggestedCommand"),
  helpCommandExplanation: document.querySelector("#helpCommandExplanation")
};

let state = createInitialState();
const terminal = createTerminal(elements.terminalOutput);

function getCurrentStep() {
  return scenario.steps[state.stepIndex];
}

function getStepIndexById(stepId) {
  return scenario.steps.findIndex((step) => step.id === stepId);
}

function render() {
  renderMissionPanel(elements, state);
  renderVisualizer(elements.visualizer, state);
  renderConflictEditor();
}

function boot() {
  terminal.clear();
  terminal.welcome();

  setFeedback(
    elements,
    "Lee la misión y escribe el comando en la terminal. Si necesitas una pista, abre la ayuda del comando.",
    "info"
  );

  render();
  elements.commandInput.focus();
}

/* =========================================================
   MODAL PARA CONTINUAR AL CASO 2
   ========================================================= */

function openCaseTwoConfirmModal() {
  const existingModal = document.querySelector("#caseTwoConfirmModal");

  if (existingModal) {
    return;
  }

  const modal = document.createElement("div");
  modal.className = "modal-backdrop";
  modal.id = "caseTwoConfirmModal";

  modal.innerHTML = `
    <div class="modal-card confirm-modal" role="dialog" aria-modal="true" aria-labelledby="caseTwoConfirmTitle">
      <div class="modal-header">
        <h2 id="caseTwoConfirmTitle">¿Continuar al segundo caso?</h2>
        <button class="modal-close" type="button" data-close-case-modal>
          Cerrar
        </button>
      </div>

      <div class="confirm-modal-body">
        <p>
          Estás a punto de iniciar el <strong>Caso 2: tarea con pull y conflicto</strong>.
        </p>

        <p>
          En este caso trabajarás sobre una nueva tarea asignada por KonradTech Solution.
          Otro desarrollador habrá realizado cambios sobre la rama <code>develop</code>,
          por lo que deberás actualizar tu trabajo, enfrentar un conflicto y resolverlo.
        </p>

        <div class="confirm-warning">
          Antes de continuar, verifica que ya completaste el caso 1 y publicaste la rama
          <code>feature/actualizar-bienvenida</code>.
        </div>
      </div>

      <div class="confirm-modal-actions">
        <button class="ghost-btn" type="button" data-close-case-modal>
          Cancelar
        </button>

        <button class="case-action-btn" type="button" data-confirm-case-two>
          Sí, continuar al caso 2
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  const confirmButton = modal.querySelector("[data-confirm-case-two]");
  if (confirmButton) {
    confirmButton.focus();
  }
}

function closeCaseTwoConfirmModal() {
  const modal = document.querySelector("#caseTwoConfirmModal");

  if (modal) {
    modal.remove();
  }
}

function goToCaseTwo() {
  const nextIndex = getStepIndexById("case-two-start");

  if (nextIndex === -1) {
    closeCaseTwoConfirmModal();

    setFeedback(
      elements,
      "No se encontró el paso case-two-start en scenario.js. Primero agrega el inicio del caso 2 en el escenario.",
      "error"
    );

    return;
  }

  state.stepIndex = nextIndex;

  closeCaseTwoConfirmModal();
  render();

  setFeedback(
    elements,
    "Iniciaste el caso 2. Lee la nueva misión y continúa el flujo desde la rama develop.",
    "info"
  );

  elements.commandInput.focus();
}

/* =========================================================
   EDITOR DE CONFLICTO TIPO VS CODE
   ========================================================= */

function renderConflictEditor() {
  const step = getCurrentStep();
  const host = document.querySelector("#conflictEditorHost");

  if (!host || step.id !== "case-two-resolve-conflict" || !state.conflictActive) {
    return;
  }

  const currentChange =
    "<p>Bienvenido de nuevo. Ingresa tus credenciales para continuar.</p>";

  const incomingChange =
    "<p>Accede con tu cuenta institucional para continuar.</p>";

  const conflictContent =
    state.conflictDraft ||
    `<<<<<<< HEAD
${currentChange}
=======
${incomingChange}
>>>>>>> origin/develop`;

  host.innerHTML = `
    <div class="conflict-vscode">
      <div class="conflict-toolbar">
        <button type="button" data-conflict-choice="current">
          Aceptar cambio actual
        </button>

        <button type="button" data-conflict-choice="incoming">
          Aceptar cambio entrante
        </button>

        <button type="button" data-conflict-choice="both">
          Aceptar ambos cambios
        </button>
      </div>

      <div class="conflict-file-label">
        src/components/LoginMessage.jsx
      </div>

      <textarea id="conflictManualText" class="conflict-textarea" spellcheck="false">${conflictContent}</textarea>

      <div class="conflict-actions">
        <button type="button" class="ghost-btn" data-conflict-reset>
          Restaurar conflicto
        </button>

        <button type="button" class="case-action-btn" data-save-conflict>
          Guardar resolución
        </button>
      </div>
    </div>
  `;
}

function hasConflictMarkers(value) {
  return (
    value.includes("<<<<<<<") ||
    value.includes("=======") ||
    value.includes(">>>>>>>")
  );
}

function saveConflictResolution() {
  const textarea = document.querySelector("#conflictManualText");

  if (!textarea) {
    return;
  }

  const value = textarea.value.trim();

  if (!value) {
    setFeedback(elements, "La resolución no puede quedar vacía.", "error");
    return;
  }

  if (hasConflictMarkers(value)) {
    setFeedback(
      elements,
      "Aún existen marcas de conflicto en el archivo. Elimina <<<<<<<, ======= y >>>>>>> antes de continuar.",
      "error"
    );
    return;
  }

  state.conflictDraft = value;
  state.conflictResolved = true;
  state.modifiedFiles = ["src/components/LoginMessage.jsx"];
  state.stagedFiles = [];

  const nextIndex = getStepIndexById("case-two-status-conflict");

  if (nextIndex !== -1) {
    state.stepIndex = nextIndex;
  }

  render();

  setFeedback(
    elements,
    "Conflicto resuelto en el editor. Ahora verifica el estado del repositorio con git status.",
    "info"
  );

  elements.commandInput.focus();
}

/* =========================================================
   ENVÍO DE COMANDOS
   ========================================================= */

elements.commandForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const command = elements.commandInput.value.trim();

  if (!command) {
    return;
  }

  terminal.printCommand(command);

  const result = runGitCommand(command, state);

  if (result.type === "clear") {
    terminal.clear();
  } else {
    terminal.printResponse(result);

    if (result.pedagogicalNote) {
      setFeedback(elements, result.pedagogicalNote, result.type);
    }
  }

  elements.commandInput.value = "";
  render();
});

/* =========================================================
   REINICIO DEL SIMULADOR
   ========================================================= */

elements.resetBtn.addEventListener("click", () => {
  state = createInitialState();
  closeCaseTwoConfirmModal();
  boot();
});

/* =========================================================
   MODAL DE AYUDA DEL COMANDO
   ========================================================= */

function openHelpModal() {
  elements.helpModal.classList.remove("is-hidden");
  elements.helpModal.setAttribute("aria-hidden", "false");
  elements.helpCloseBtn.focus();
}

function closeHelpModal() {
  elements.helpModal.classList.add("is-hidden");
  elements.helpModal.setAttribute("aria-hidden", "true");
  elements.helpBtn.focus();
}

elements.helpBtn.addEventListener("click", openHelpModal);
elements.helpCloseBtn.addEventListener("click", closeHelpModal);

elements.helpModal.addEventListener("click", (event) => {
  if (event.target === elements.helpModal) {
    closeHelpModal();
  }
});

/* =========================================================
   EVENTOS GLOBALES
   Aquí se manejan los botones dinámicos
   ========================================================= */

document.addEventListener("click", (event) => {
  const target = event.target;

  if (!(target instanceof Element)) {
    return;
  }

  const continueCaseTwoButton = target.closest("#continueCaseTwoBtn");
  const closeCaseModalButton = target.closest("[data-close-case-modal]");
  const confirmCaseTwoButton = target.closest("[data-confirm-case-two]");
  const caseTwoBackdrop = target.id === "caseTwoConfirmModal";

  const conflictChoice = target.closest("[data-conflict-choice]");
  const saveConflictButton = target.closest("[data-save-conflict]");
  const resetConflictButton = target.closest("[data-conflict-reset]");

  /* Botón continuar al caso 2 */
  if (continueCaseTwoButton) {
    openCaseTwoConfirmModal();
    return;
  }

  /* Cerrar modal del caso 2 */
  if (closeCaseModalButton || caseTwoBackdrop) {
    closeCaseTwoConfirmModal();
    elements.commandInput.focus();
    return;
  }

  /* Confirmar paso al caso 2 */
  if (confirmCaseTwoButton) {
    goToCaseTwo();
    return;
  }

  /* Botones del editor de conflicto */
  if (conflictChoice) {
    const textarea = document.querySelector("#conflictManualText");

    if (!textarea) {
      return;
    }

    const choice = conflictChoice.dataset.conflictChoice;

    if (choice === "current") {
      textarea.value =
        "<p>Bienvenido de nuevo. Ingresa tus credenciales para continuar.</p>";
    }

    if (choice === "incoming") {
      textarea.value =
        "<p>Accede con tu cuenta institucional para continuar.</p>";
    }

    if (choice === "both") {
      textarea.value =
        "<p>Bienvenido de nuevo. Ingresa con tu cuenta institucional para continuar.</p>";
    }

    state.conflictDraft = textarea.value;

    setFeedback(
      elements,
      "Selección aplicada en el editor. Revisa el resultado y guarda la resolución.",
      "info"
    );

    return;
  }

  /* Restaurar conflicto */
  if (resetConflictButton) {
    state.conflictDraft = "";
    renderConflictEditor();

    setFeedback(
      elements,
      "Se restauró el contenido original del conflicto.",
      "info"
    );

    return;
  }

  /* Guardar resolución */
  if (saveConflictButton) {
    saveConflictResolution();
    return;
  }
});

/* =========================================================
   TECLADO
   ========================================================= */

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") {
    return;
  }

  const caseTwoModal = document.querySelector("#caseTwoConfirmModal");

  if (caseTwoModal) {
    closeCaseTwoConfirmModal();
    elements.commandInput.focus();
    return;
  }

  if (!elements.helpModal.classList.contains("is-hidden")) {
    closeHelpModal();
  }
});

boot();