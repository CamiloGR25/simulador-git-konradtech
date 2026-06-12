import { scenario } from "../data/scenario.js";

export function renderMissionPanel(elements, state) {
  const step = scenario.steps[state.stepIndex];
  elements.progressBadge.textContent = step.mission;
  elements.missionTitle.textContent = step.title;
  elements.missionContext.innerHTML = step.context;
  elements.helpSuggestedCommand.textContent = step.expectedCommand;
  elements.helpModalTitle.textContent = step.helpTitle || "Ayuda del comando";
  elements.helpCommandExplanation.innerHTML = step.helpText || "";
}

export function setFeedback(elements, text, mode = "info") {
  elements.feedbackText.textContent = text;
  elements.feedbackCard.dataset.mode = mode;
}
