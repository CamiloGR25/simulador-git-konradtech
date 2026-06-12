import { scenario } from "../data/scenario.js";

const normalize = (value) => value.trim().replace(/\s+/g, " ");

const FEATURE_WELCOME_BRANCH = "feature/actualizar-bienvenida";
const WELCOME_FILE = "src/components/WelcomeMessage.jsx";
const FEATURE_LOGIN_BRANCH = "feature/actualizar-login";
const LOGIN_FILE = "src/components/LoginMessage.jsx";

export function runGitCommand(rawCommand, state) {
  const command = normalize(rawCommand);
  const step = scenario.steps[state.stepIndex];

  if (!command) {
    return response("error", "", "No se ingresó ningún comando.");
  }

  if (command === "clear" || command === "cls") {
    return { type: "clear" };
  }

  if (command === "help" || command === "ayuda" || command === "git --help" || command === "git help") {
    return response("info", buildGitHelpOutput(), "También puedes usar el botón Ayuda del comando para ver la acción sugerida de la misión actual.");
  }

  if (command.startsWith("git help ")) {
    return response("info", buildGitHelpOutput(command.replace("git help ", "")), "Consulta de ayuda ejecutada.");
  }

  if (command === step.expectedCommand) {
    return runExpectedStep(step, state, command);
  }

  if (isFlexibleExpectedCommand(command, step)) {
    return runExpectedStep(step, state, command);
  }

  const freeCommandResult = runFreeCommand(command, state, step);
  if (freeCommandResult) {
    return freeCommandResult;
  }

  return buildContextualError(command, state);
}

function runExpectedStep(step, state, command = "") {
  switch (step.id) {
    case "welcome":
      state.projectCloned = true;
      state.currentBranch = "main";
      state.lastAction = "clone";
      advance(state);
      return response(
        "success",
        "Cloning into 'konrad-campus-app'...\nremote: Enumerating objects: 54, done.\nremote: Counting objects: 100% (54/54), done.\nremote: Compressing objects: 100% (31/31), done.\nReceiving objects: 100% (54/54), 42.30 KiB | 1.35 MiB/s, done.\nResolving deltas: 100% (18/18), done.",
        "El repositorio fue clonado. Ahora debes entrar a la carpeta local del proyecto."
      );

    case "enter-project":
      state.insideProject = true;
      state.lastAction = "cd";
      advance(state);
      return response("success", "", "Ahora estás dentro de la carpeta local del proyecto.");

    case "status-initial":
      state.lastAction = "status";
      advance(state);
      return response("success", buildStatusOutput(state), "El repositorio está limpio. Puedes continuar con la revisión de ramas.");

    case "branches-initial":
      state.lastAction = "branches";
      advance(state);
      return response("success", buildBranchOutput(state, true), "Ya identificaste las ramas disponibles. La primera tarea debe empezar desde develop.");

    case "case-one-start":
      state.currentBranch = "develop";
      state.lastAction = "checkout-develop";
      advance(state);
      return response(
        "success",
        "Switched to branch 'develop'\nYour branch is up to date with 'origin/develop'.",
        "HEAD ahora apunta a develop. Antes de crear tu rama, actualiza develop desde el remoto."
      );

    case "case-one-pull":
      state.lastAction = "pull-develop";
      advance(state);
      return response(
        "success",
        "From https://github.com/konradtech/konrad-campus-app\n * branch            develop    -> FETCH_HEAD\nAlready up to date.",
        "La rama develop está actualizada. Ahora puedes crear tu rama de funcionalidad."
      );

    case "case-one-create-feature":
      return createAndCheckoutFeatureBranch(state);

    case "case-one-status-changes":
      state.lastAction = "status";
      advance(state);
      return response("success", buildStatusOutput(state), "Git detecta el archivo modificado. Ahora revisa exactamente qué cambió.");

    case "case-one-diff":
      state.lastAction = "diff";
      advance(state);
      return response("success", buildDiffOutput(state), "La diferencia muestra el cambio realizado antes de prepararlo.");

    case "case-one-add":
      stageFiles(state);
      state.lastAction = "add";
      advance(state);
      return response("success", "", "Los cambios fueron agregados al área de preparación.");

    case "case-one-commit":
      return commitWelcomeChange(state, command);

    case "case-one-log":
      state.lastAction = "log";
      advance(state);
      return response("success", buildLogOutput(state), "El commit aparece en el historial resumido.");

    case "case-one-push":
      state.pushedBranches.push(FEATURE_WELCOME_BRANCH);
      if (!state.remoteBranches.includes(`origin/${FEATURE_WELCOME_BRANCH}`)) {
        state.remoteBranches.push(`origin/${FEATURE_WELCOME_BRANCH}`);
      }
      state.lastAction = "push";
      advance(state);
      return response(
        "success",
        "Enumerating objects: 6, done.\nCounting objects: 100% (6/6), done.\nDelta compression using up to 8 threads\nCompressing objects: 100% (3/3), done.\nWriting objects: 100% (4/4), 512 bytes | 512.00 KiB/s, done.\nTotal 4 (delta 1), reused 0 (delta 0), pack-reused 0\nremote:\nremote: Create a pull request for 'feature/actualizar-bienvenida' on GitHub by visiting:\nremote:      https://github.com/konradtech/konrad-campus-app/pull/new/feature/actualizar-bienvenida\nremote:\nTo https://github.com/konradtech/konrad-campus-app.git\n * [new branch]      feature/actualizar-bienvenida -> feature/actualizar-bienvenida",
        "La rama fue publicada correctamente. Completaste el primer caso."
      );

    case "case-two-start":
      state.currentBranch = "develop";
      state.lastAction = "case-two-checkout-develop";
      advance(state);

      return response(
        "success",
        "Switched to branch 'develop'\nYour branch is up to date with 'origin/develop'.",
        "Volviste a develop. Ahora actualiza la rama con los cambios remotos."
      );

    case "case-two-pull-develop":
      state.caseTwoRemoteChangesAvailable = true;

      state.commits.push({
        id: "b7c9a21",
        branch: "develop",
        message: "Actualizar copy institucional de login"
      });

      state.lastAction = "case-two-pull-develop";
      advance(state);

      return response(
        "success",
        "From https://github.com/konradtech/konrad-campus-app\n * branch            develop    -> FETCH_HEAD\nUpdating d4e5f6a..b7c9a21\nFast-forward\n src/components/LoginMessage.jsx | 2 +-\n 1 file changed, 1 insertion(+), 1 deletion(-)",
        "Develop fue actualizado con cambios remotos. Ahora crea tu rama de trabajo."
      );

    case "case-two-create-feature":
      return createAndCheckoutLoginFeatureBranch(state);

    case "case-two-status-changes":
      state.lastAction = "case-two-status";
      advance(state);

      return response(
        "success",
        buildStatusOutput(state),
        "Git detecta el archivo de login modificado. Puedes revisar diferencias o preparar el cambio."
      );

    case "case-two-diff":
      state.lastAction = "case-two-diff";
      advance(state);

      return response(
        "success",
        buildDiffOutput(state),
        "La diferencia muestra el cambio local realizado sobre el mensaje de login."
      );

    case "case-two-add":
      stageFiles(state);
      state.lastAction = "case-two-add";
      advance(state);

      return response(
        "success",
        "",
        "Cambios agregados al área de preparación. Ahora crea el commit."
      );

    case "case-two-commit":
      return commitLoginChange(state, command);

    case "case-two-pull-conflict":
      state.conflictActive = true;
      state.conflictResolved = false;
      state.mergeInProgress = true;
      state.conflictDraft = "";
      state.lastAction = "case-two-conflict";
      advance(state);

      return response(
        "error",
        "From https://github.com/konradtech/konrad-campus-app\n * branch            develop    -> FETCH_HEAD\nAuto-merging src/components/LoginMessage.jsx\nCONFLICT (content): Merge conflict in src/components/LoginMessage.jsx\nAutomatic merge failed; fix conflicts and then commit the result.",
        "Git detectó un conflicto. Resuélvelo en el editor antes de continuar."
      );

    case "case-two-status-conflict":
      state.lastAction = "case-two-status-after-resolution";
      advance(state);

      return response(
        "success",
        buildStatusOutput(state),
        "El archivo resuelto todavía debe agregarse al área de preparación."
      );

    case "case-two-add-resolution":
      if (!state.conflictResolved) {
        return response(
          "error",
          "error: Committing is not possible because you have unmerged files.",
          "Primero debes resolver el conflicto en el editor."
        );
      }

      state.stagedFiles = [LOGIN_FILE];
      state.modifiedFiles = [];
      state.conflictActive = false;
      state.lastAction = "case-two-add-resolution";
      advance(state);

      return response(
        "success",
        "",
        "El archivo resuelto fue agregado al área de preparación."
      );

    case "case-two-commit-resolution":
      return commitLoginConflictResolution(state, command);

    case "case-two-push":
      state.pushedBranches.push(FEATURE_LOGIN_BRANCH);

      if (!state.remoteBranches.includes(`origin/${FEATURE_LOGIN_BRANCH}`)) {
        state.remoteBranches.push(`origin/${FEATURE_LOGIN_BRANCH}`);
      }

      state.lastAction = "case-two-push";
      advance(state);

      return response(
        "success",
        "Enumerating objects: 8, done.\nCounting objects: 100% (8/8), done.\nDelta compression using up to 8 threads\nCompressing objects: 100% (4/4), done.\nWriting objects: 100% (5/5), 730 bytes | 730.00 KiB/s, done.\nTotal 5 (delta 2), reused 0 (delta 0), pack-reused 0\nTo https://github.com/konradtech/konrad-campus-app.git\n * [new branch]      feature/actualizar-login -> feature/actualizar-login",
        "La rama fue publicada correctamente. Completaste el segundo caso."
      );

    default:
      return response("info", "", "Este paso aún no tiene una acción principal configurada.");
  }
}
function isFlexibleExpectedCommand(command, step) {
  if (step.id === "case-one-commit") {
    return isCommitMessageCommand(command);
  }

  if (step.id === "case-one-log") {
    return command === "git log" || command === "git log --oneline";
  }

  return false;
}

function isCommitMessageCommand(command) {
  return /^git commit -m (["']).+\1$/.test(command);
}

function extractCommitMessage(command) {
  const match = command.match(/^git commit -m (["'])(.+)\1$/);
  return match ? match[2] : "";
}
function runFreeCommand(command, state, step) {
  if (command === "cd konrad-campus-app") {
    if (!state.projectCloned) {
      return response("error", "bash: cd: konrad-campus-app: No such file or directory", "Primero debes clonar el repositorio asignado.");
    }

    if (state.insideProject) {
      return response("success", "", "Ya estás dentro de la carpeta del proyecto.");
    }

    state.insideProject = true;
    state.lastAction = "cd";
    return response("success", "", "Ahora estás dentro de la carpeta local del proyecto.");
  }

  if (command === "git status") {
    if (!canRunGit(state)) return notARepositoryMessage(state);
    state.lastAction = "status";
    return response("success", buildStatusOutput(state), "Consulta realizada. Puedes usar git status varias veces durante el flujo.");
  }

  if (command === "git branch") {
    if (!canRunGit(state)) return notARepositoryMessage(state);
    state.lastAction = "branches-local";
    return response("success", buildBranchOutput(state, false), "Este comando muestra las ramas locales.");
  }

  if (command === "git branch -a") {
    if (!canRunGit(state)) return notARepositoryMessage(state);
    state.lastAction = "branches-all";
    return response("success", buildBranchOutput(state, true), "Este comando muestra ramas locales y referencias remotas.");
  }

  if (isCreateBranchCommand(command)) {
    if (!canRunGit(state)) return notARepositoryMessage(state);
    return createBranchOnly(command, state, step);
  }

  if (isCheckoutNewBranchCommand(command)) {
    if (!canRunGit(state)) return notARepositoryMessage(state);
    return createAndCheckoutBranchFromCommand(command, state, step);
  }

  if (command.startsWith("git checkout ") || command.startsWith("git switch ")) {
    if (!canRunGit(state)) return notARepositoryMessage(state);
    return checkoutExistingBranch(command, state, step);
  }

  if (command === "git pull origin develop") {
    if (!canRunGit(state)) return notARepositoryMessage(state);

    // Caso 2: actualización inicial de develop con cambios de otro desarrollador
    if (step.id === "case-two-pull-develop" && state.currentBranch === "develop") {
      state.caseTwoRemoteChangesAvailable = true;

      state.commits.push({
        id: "b7c9a21",
        branch: "develop",
        message: "Actualizar copy institucional de login"
      });

      goToStep(state, "case-two-create-feature");

      return response(
        "success",
        "From https://github.com/konradtech/konrad-campus-app\n * branch            develop    -> FETCH_HEAD\nUpdating d4e5f6a..b7c9a21\nFast-forward\n src/components/LoginMessage.jsx | 2 +-\n 1 file changed, 1 insertion(+), 1 deletion(-)",
        "Develop fue actualizado con cambios remotos. Ahora crea tu rama de trabajo."
      );
    }

    // Caso 2: pull desde la rama feature que genera conflicto
    if (
      step.id === "case-two-pull-conflict" &&
      state.currentBranch === FEATURE_LOGIN_BRANCH &&
      state.caseTwoLoginCommitCreated
    ) {
      state.conflictActive = true;
      state.conflictResolved = false;
      state.mergeInProgress = true;
      state.conflictDraft = "";

      goToStep(state, "case-two-resolve-conflict");

      return response(
        "error",
        "From https://github.com/konradtech/konrad-campus-app\n * branch            develop    -> FETCH_HEAD\nAuto-merging src/components/LoginMessage.jsx\nCONFLICT (content): Merge conflict in src/components/LoginMessage.jsx\nAutomatic merge failed; fix conflicts and then commit the result.",
        "Git detectó un conflicto. Resuélvelo en el editor antes de continuar."
      );
    }

    // Comportamiento general cuando estás en develop
    if (state.currentBranch === "develop") {
      return response(
        "success",
        "From https://github.com/konradtech/konrad-campus-app\n * branch            develop    -> FETCH_HEAD\nAlready up to date.",
        "La rama develop ya está actualizada."
      );
    }

    // Comportamiento general desde otra rama
    return response(
      "success",
      "From https://github.com/konradtech/konrad-campus-app\n * branch            develop    -> FETCH_HEAD\nAlready up to date.",
      "Trajiste los cambios de develop hacia la rama actual."
    );
  }

  if (command === "git diff") {
    if (!canRunGit(state)) return notARepositoryMessage(state);
    return response("success", buildDiffOutput(state), "Consulta realizada.");
  }

  if (command === "git add ." || command.startsWith("git add ")) {
    if (!canRunGit(state)) return notARepositoryMessage(state);

    stageFiles(state);

    // Caso 1: permite avanzar aunque el estudiante no haya hecho git diff
    if (shouldAdvanceAfterAdd(state, step)) {
      goToStep(state, "case-one-commit");
    }

    // Caso 2: permite avanzar aunque el estudiante no haya hecho git diff
    if (
      ["case-two-status-changes", "case-two-diff", "case-two-add"].includes(step.id) &&
      state.currentBranch === FEATURE_LOGIN_BRANCH
    ) {
      goToStep(state, "case-two-commit");
    }

    // Caso 2: después de resolver conflicto, git add marca el archivo como resuelto
    if (
      ["case-two-status-conflict", "case-two-add-resolution"].includes(step.id) &&
      state.currentBranch === FEATURE_LOGIN_BRANCH &&
      state.conflictResolved
    ) {
      state.stagedFiles = [LOGIN_FILE];
      state.modifiedFiles = [];
      state.conflictActive = false;
      goToStep(state, "case-two-commit-resolution");
    }

    return response(
      "success",
      "",
      "Cambios agregados al área de preparación. Ahora puedes crear el commit."
    );
  }

  if (command.startsWith("git commit -m ")) {
    if (!canRunGit(state)) return notARepositoryMessage(state);

    const commitResult = commitGeneric(state, command);

    // Caso 1: después del commit, avanzar aunque el mensaje no sea exacto
    if (commitResult.type === "success" && shouldAdvanceAfterCommit(state, step)) {
      goToStep(state, "case-one-log");
    }

    // Caso 2: commit normal de la tarea de login
    if (
      commitResult.type === "success" &&
      ["case-two-status-changes", "case-two-diff", "case-two-add", "case-two-commit"].includes(step.id) &&
      state.currentBranch === FEATURE_LOGIN_BRANCH &&
      !state.mergeInProgress
    ) {
      state.caseTwoLoginCommitCreated = true;
      goToStep(state, "case-two-pull-conflict");
    }

    // Caso 2: commit de resolución del conflicto
    if (
      commitResult.type === "success" &&
      ["case-two-add-resolution", "case-two-commit-resolution"].includes(step.id) &&
      state.currentBranch === FEATURE_LOGIN_BRANCH &&
      state.conflictResolved
    ) {
      state.caseTwoConflictCommitCreated = true;
      state.mergeInProgress = false;
      state.conflictActive = false;
      goToStep(state, "case-two-push");
    }

    return commitResult;
  }

  if (command === "git log --oneline") {
    if (!canRunGit(state)) return notARepositoryMessage(state);

    if (shouldAdvanceAfterLog(state, step)) {
      goToStep(state, "case-one-push");
    }

    return response(
      "success",
      buildLogOutput(state),
      "El historial muestra los commits registrados hasta este momento."
    );
  }

  if (command === "git log") {
    if (!canRunGit(state)) return notARepositoryMessage(state);

    if (shouldAdvanceAfterLog(state, step)) {
      goToStep(state, "case-one-push");
    }

    return response(
      "success",
      buildFullLogOutput(state),
      "git log también es válido. Muestra el historial con más detalle que git log --oneline."
    );
  }

  if (command.startsWith("git push origin ")) {
    if (!canRunGit(state)) return notARepositoryMessage(state);

    const pushResult = pushGeneric(state, command);

    // Caso 1: publicar rama de bienvenida
    if (pushResult.type === "success" && shouldAdvanceAfterPush(state, step)) {
      goToStep(state, "case-one-complete");
    }

    // Caso 2: publicar rama de login después del conflicto
    if (
      pushResult.type === "success" &&
      step.id === "case-two-push" &&
      command === "git push origin feature/actualizar-login"
    ) {
      goToStep(state, "case-two-complete");
    }

    return pushResult;
  }

  if (command.startsWith("git clone")) {
    if (state.projectCloned) {
      return response("error", "fatal: destination path 'konrad-campus-app' already exists and is not an empty directory.", "El repositorio ya fue clonado. Continúa trabajando dentro de la carpeta local.");
    }

    return response("error", "fatal: repository not found", "Revisa que la URL del repositorio sea exactamente la asignada por KonradTech Solution.");
  }

  return null;
}

function createAndCheckoutFeatureBranch(state) {
  if (state.currentBranch !== "develop") {
    return response(
      "error",
      "fatal: cannot create feature branch from the current simulated step",
      "Para esta tarea, primero debes estar ubicado en develop."
    );
  }

  if (!state.branches.includes(FEATURE_WELCOME_BRANCH)) {
    state.branches.push(FEATURE_WELCOME_BRANCH);
  }

  state.currentBranch = FEATURE_WELCOME_BRANCH;
  state.activeFeatureBranch = FEATURE_WELCOME_BRANCH;
  state.modifiedFiles = [WELCOME_FILE];
  state.stagedFiles = [];
  state.lastAction = "checkout-feature";
  advance(state);

  return response(
    "success",
    "Switched to a new branch 'feature/actualizar-bienvenida'",
    "La rama fue creada desde develop y ahora HEAD apunta a feature/actualizar-bienvenida. El simulador aplicó el cambio de la tarea."
  );
}

function createBranchOnly(command, state, step) {
  const branchName = command.replace("git branch ", "").trim();

  if (!branchName || branchName.startsWith("-")) {
    return response("error", "fatal: branch name required", "Debes indicar el nombre de la rama.");
  }

  if (state.branches.includes(branchName)) {
    return response("error", `fatal: a branch named '${branchName}' already exists`, "La rama indicada ya existe.");
  }

  state.branches.push(branchName);
  state.lastAction = "branch-create";

  if (step.id === "case-one-create-feature" && branchName === FEATURE_WELCOME_BRANCH) {
    return response(
      "success",
      "",
      "La rama fue creada, pero sigues ubicado en develop. En Git real, git branch crea la rama pero no cambia hacia ella. Ahora debes cambiarte a feature/actualizar-bienvenida."
    );
  }

  return response("success", "", "La rama fue creada, pero Git no cambió hacia ella.");
}

function createAndCheckoutBranchFromCommand(command, state, step) {
  const branchName = command
    .replace(/^git checkout -b /, "")
    .replace(/^git switch -c /, "")
    .trim();

  if (state.branches.includes(branchName)) {
    return response("error", `fatal: a branch named '${branchName}' already exists`, "La rama indicada ya existe.");
  }

  if (step.id === "case-one-create-feature" && branchName === FEATURE_WELCOME_BRANCH) {
    return createAndCheckoutFeatureBranch(state);
  }

  state.branches.push(branchName);
  state.currentBranch = branchName;
  state.activeFeatureBranch = branchName;
  state.lastAction = "checkout-new-branch";

  return response("success", `Switched to a new branch '${branchName}'`, "Rama creada y activada.");
}

function checkoutExistingBranch(command, state, step) {
  const branchName = command.replace(/^git (checkout|switch) /, "").trim();

  if (!state.branches.includes(branchName)) {
    return response("error", `error: pathspec '${branchName}' did not match any file(s) known to git`, "La rama indicada no existe en el repositorio local simulado.");
  }

  if (state.currentBranch === branchName) {
    return response("success", `Already on '${branchName}'`, "Ya te encuentras en esa rama.");
  }

  state.currentBranch = branchName;
  state.lastAction = `checkout-${branchName}`;

  if (step.id === "case-one-create-feature" && branchName === FEATURE_WELCOME_BRANCH) {
    state.activeFeatureBranch = FEATURE_WELCOME_BRANCH;
    state.modifiedFiles = [WELCOME_FILE];
    state.stagedFiles = [];
    advance(state);

    return response(
      "success",
      "Switched to branch 'feature/actualizar-bienvenida'",
      "Ahora HEAD apunta a la rama de la tarea. El simulador aplicó el cambio sobre el archivo asignado."
    );
  }

  return response(
    "success",
    `Switched to branch '${branchName}'\nYour branch is up to date with 'origin/${branchName}'.`,
    "Cambio de rama realizado."
  );
}

function stageFiles(state) {
  if (state.modifiedFiles.length === 0) return;

  state.stagedFiles = [...new Set([...state.stagedFiles, ...state.modifiedFiles])];
  state.modifiedFiles = [];
}

function commitWelcomeChange(state, command = "") {
  if (state.stagedFiles.length === 0) {
    return response(
      "error",
      "On branch feature/actualizar-bienvenida\nnothing to commit, working tree clean",
      "Antes de crear el commit debes preparar los cambios con git add."
    );
  }

  const message = extractCommitMessage(command) || "Actualizar mensaje de bienvenida";
  const commitId = Math.random().toString(16).slice(2, 9);

  state.commits.push({
    id: commitId,
    branch: FEATURE_WELCOME_BRANCH,
    message
  });

  state.stagedFiles = [];
  state.modifiedFiles = [];
  state.lastAction = "commit";
  advance(state);

  return response(
    "success",
    `[feature/actualizar-bienvenida ${commitId}] ${message}\n 1 file changed, 2 insertions(+), 1 deletion(-)`,
    "El commit fue creado correctamente. El mensaje puede variar, siempre que describa el cambio realizado."
  );
}
function commitGeneric(state, command) {
  if (state.stagedFiles.length === 0) {
    return response(
      "error",
      `On branch ${state.currentBranch}\nnothing to commit, working tree clean`,
      "No hay cambios preparados para confirmar. Primero debes modificar o preparar archivos."
    );
  }

  const message = extractCommitMessage(command);

  if (!message) {
    return response(
      "error",
      "error: switch `m' requires a value",
      "Usa el formato git commit -m \"mensaje del commit\"."
    );
  }

  const commitId = Math.random().toString(16).slice(2, 9);

  state.commits.push({
    id: commitId,
    branch: state.currentBranch,
    message
  });

  const changedFilesCount = state.stagedFiles.length;

  state.stagedFiles = [];
  state.modifiedFiles = [];
  state.lastAction = "commit";

  return response(
    "success",
    `[${state.currentBranch} ${commitId}] ${message}\n ${changedFilesCount} file changed, 1 insertion(+)`,
    "Commit creado correctamente."
  );
}

function pushGeneric(state, command) {
  const branchName = command.replace("git push origin ", "").trim();

  if (!state.branches.includes(branchName)) {
    return response("error", `error: src refspec ${branchName} does not match any`, "La rama indicada no existe localmente.");
  }

  if (!state.pushedBranches.includes(branchName)) {
    state.pushedBranches.push(branchName);
  }

  if (!state.remoteBranches.includes(`origin/${branchName}`)) {
    state.remoteBranches.push(`origin/${branchName}`);
  }

  return response(
    "success",
    `Enumerating objects: 6, done.
Counting objects: 100% (6/6), done.
Delta compression using up to 8 threads
Compressing objects: 100% (3/3), done.
Writing objects: 100% (4/4), 512 bytes | 512.00 KiB/s, done.
Total 4 (delta 1), reused 0 (delta 0), pack-reused 0
To https://github.com/konradtech/konrad-campus-app.git
 * [new branch]      ${branchName} -> ${branchName}`,
    "Rama publicada en el remoto."
  );
}

function createAndCheckoutLoginFeatureBranch(state) {
  if (state.currentBranch !== "develop") {
    return response(
      "error",
      "fatal: cannot create feature branch from the current simulated step",
      "Para esta tarea, primero debes estar ubicado en develop."
    );
  }

  if (!state.branches.includes(FEATURE_LOGIN_BRANCH)) {
    state.branches.push(FEATURE_LOGIN_BRANCH);
  }

  state.currentBranch = FEATURE_LOGIN_BRANCH;
  state.activeFeatureBranch = FEATURE_LOGIN_BRANCH;
  state.modifiedFiles = [LOGIN_FILE];
  state.stagedFiles = [];
  state.lastAction = "case-two-checkout-feature";

  advance(state);

  return response(
    "success",
    "Switched to a new branch 'feature/actualizar-login'",
    "La rama fue creada desde develop. El simulador aplicó el cambio local sobre LoginMessage.jsx."
  );
}

function commitLoginChange(state, command = "") {
  if (state.stagedFiles.length === 0) {
    return response(
      "error",
      `On branch ${FEATURE_LOGIN_BRANCH}\nnothing to commit, working tree clean`,
      "Antes de crear el commit debes preparar los cambios con git add."
    );
  }

  const message = extractCommitMessage(command) || "Actualizar mensaje de login";
  const commitId = Math.random().toString(16).slice(2, 9);

  state.commits.push({
    id: commitId,
    branch: FEATURE_LOGIN_BRANCH,
    message
  });

  state.stagedFiles = [];
  state.modifiedFiles = [];
  state.caseTwoLoginCommitCreated = true;
  state.lastAction = "case-two-commit";

  advance(state);

  return response(
    "success",
    `[feature/actualizar-login ${commitId}] ${message}\n 1 file changed, 1 insertion(+), 1 deletion(-)`,
    "Commit creado correctamente. Ahora trae los cambios de develop para simular el conflicto."
  );
}

function commitLoginConflictResolution(state, command = "") {
  if (!state.conflictResolved) {
    return response(
      "error",
      "error: Committing is not possible because you have unmerged files.",
      "Primero debes resolver el conflicto en el editor."
    );
  }

  if (state.stagedFiles.length === 0) {
    return response(
      "error",
      `On branch ${FEATURE_LOGIN_BRANCH}\nnothing to commit, working tree clean`,
      "Primero agrega el archivo resuelto con git add."
    );
  }

  const message = extractCommitMessage(command) || "Resolver conflicto en mensaje de login";
  const commitId = Math.random().toString(16).slice(2, 9);

  state.commits.push({
    id: commitId,
    branch: FEATURE_LOGIN_BRANCH,
    message
  });

  state.stagedFiles = [];
  state.modifiedFiles = [];
  state.mergeInProgress = false;
  state.conflictActive = false;
  state.caseTwoConflictCommitCreated = true;
  state.lastAction = "case-two-commit-resolution";

  advance(state);

  return response(
    "success",
    `[feature/actualizar-login ${commitId}] ${message}\n 1 file changed, 1 insertion(+), 1 deletion(-)`,
    "Commit de resolución creado correctamente. Ahora publica la rama."
  );
}

function buildStatusOutput(state) {
  const branch = state.currentBranch || "main";
  const upstream = state.remoteBranches.includes(`origin/${branch}`)
    ? `origin/${branch}`
    : null;

  const lines = [`On branch ${branch}`];

  if (upstream) {
    lines.push(`Your branch is up to date with '${upstream}'.`);
  }

  if (state.conflictActive) {
    lines.push(
      "",
      "You have unmerged paths.",
      "  (fix conflicts and run \"git commit\")",
      "  (use \"git merge --abort\" to abort the merge)",
      "",
      "Unmerged paths:",
      "        both modified:   src/components/LoginMessage.jsx",
      "",
      "no changes added to commit"
    );

    return lines.join("\n");
  }

  if (state.stagedFiles.length > 0) {
    lines.push(
      "",
      "Changes to be committed:",
      "  (use \"git restore --staged <file>...\" to unstage)",
      ""
    );

    state.stagedFiles.forEach((file) => {
      lines.push(`        modified:   ${file}`);
    });

    return lines.join("\n");
  }

  if (state.modifiedFiles.length > 0) {
    lines.push(
      "",
      "Changes not staged for commit:",
      "  (use \"git add <file>...\" to update what will be committed)",
      "  (use \"git restore <file>...\" to discard changes in working directory)",
      ""
    );

    state.modifiedFiles.forEach((file) => {
      lines.push(`        modified:   ${file}`);
    });

    lines.push("", "no changes added to commit");

    return lines.join("\n");
  }

  lines.push("", "nothing to commit, working tree clean");

  return lines.join("\n");
}

function buildBranchOutput(state, includeRemote) {
  const local = state.branches.map((branch) => `${branch === state.currentBranch ? "*" : " "} ${branch}`);
  if (!includeRemote) return local.join("\n");

  const remote = state.remoteBranches.map((branch) => `  remotes/${branch}`);
  return [...local, ...remote].join("\n");
}

function buildLogOutput(state) {
  return state.commits
    .slice()
    .reverse()
    .map((commit) => `${commit.id} ${commit.message}`)
    .join("\n");
}

function buildFullLogOutput(state) {
  return state.commits
    .slice()
    .reverse()
    .map((commit) => {
      return `commit ${commit.id}\nAuthor: Desarrollador Junior <junior@konradtech.com>\nDate:   Today\n\n    ${commit.message}`;
    })
    .join("\n\n");
}

function buildDiffOutput(state) {
  if (state.modifiedFiles.includes(WELCOME_FILE)) {
    return `diff --git a/src/components/WelcomeMessage.jsx b/src/components/WelcomeMessage.jsx
index 7c2a91d..a8f3b20 100644
--- a/src/components/WelcomeMessage.jsx
+++ b/src/components/WelcomeMessage.jsx
@@ -1,5 +1,6 @@
 export function WelcomeMessage() {
   return (
-    <h1>Bienvenido al campus</h1>
+    <h1>Bienvenido a Konrad Campus</h1>
+    <p>Tu espacio académico digital está listo para iniciar.</p>
   );
 }`;
  }

  if (state.modifiedFiles.includes(LOGIN_FILE)) {
    return `diff --git a/src/components/LoginMessage.jsx b/src/components/LoginMessage.jsx
index 91ab32f..f02ac77 100644
--- a/src/components/LoginMessage.jsx
+++ b/src/components/LoginMessage.jsx
@@ -1,5 +1,5 @@
 export function LoginMessage() {
   return (
-    <p>Ingresa tus credenciales para continuar.</p>
+    <p>Bienvenido de nuevo. Ingresa tus credenciales para continuar.</p>
   );
 }`;
  }

  return "";
}

function buildGitHelpOutput(topic = "") {
  if (topic) {
    return `usage: git ${topic} [<args>]

This is a simulated help entry for '${topic}'.

Common commands used in this simulator:
   clone      Clone a repository into a new directory
   status     Show the working tree status
   branch     List, create, or delete branches
   checkout   Switch branches or restore working tree files
   switch     Switch branches
   pull       Fetch from and integrate with another repository or branch
   diff       Show changes between commits, commit and working tree, etc
   add        Add file contents to the index
   commit     Record changes to the repository
   push       Update remote refs along with associated objects
   log        Show commit logs`;
  }

  return `usage: git <command> [<args>]

These are common Git commands used in various situations:

start a working area
   clone      Clone a repository into a new directory

work on the current change
   status     Show the working tree status
   diff       Show changes between commits, commit and working tree, etc
   add        Add file contents to the index
   commit     Record changes to the repository

work with branches
   branch     List, create, or delete branches
   checkout   Switch branches or restore working tree files
   switch     Switch branches
   merge      Join two or more development histories together

collaborate
   pull       Fetch from and integrate with another repository or branch
   push       Update remote refs along with associated objects

history
   log        Show commit logs`;
}

function canRunGit(state) {
  return state.projectCloned && state.insideProject;
}

function notARepositoryMessage(state) {
  if (!state.projectCloned) {
    return response("error", "fatal: not a git repository (or any of the parent directories): .git", "Antes de ejecutar comandos Git sobre el proyecto, debes clonar el repositorio.");
  }

  return response("error", "fatal: not a git repository (or any of the parent directories): .git", "El repositorio existe, pero aún no has ingresado a la carpeta del proyecto.");
}

function isCreateBranchCommand(command) {
  return /^git branch [^\s]+$/.test(command) && command !== "git branch -a";
}

function isCheckoutNewBranchCommand(command) {
  return command.startsWith("git checkout -b ") || command.startsWith("git switch -c ");
}

function goToStep(state, stepId) {
  const index = scenario.steps.findIndex((step) => step.id === stepId);

  if (index !== -1 && index > state.stepIndex) {
    state.stepIndex = index;
  }
}

function isCaseOneActive(state) {
  return state.branches.includes(FEATURE_WELCOME_BRANCH);
}

function hasWelcomeCommit(state) {
  return state.commits.some(
    (commit) => commit.branch === FEATURE_WELCOME_BRANCH
  );
}

function shouldAdvanceAfterAdd(state, step) {
  const validSteps = [
    "case-one-status-changes",
    "case-one-diff",
    "case-one-add"
  ];

  return (
    validSteps.includes(step.id) &&
    state.currentBranch === FEATURE_WELCOME_BRANCH
  );
}

function shouldAdvanceAfterCommit(state, step) {
  const validSteps = [
    "case-one-status-changes",
    "case-one-diff",
    "case-one-add",
    "case-one-commit"
  ];

  return (
    validSteps.includes(step.id) &&
    state.currentBranch === FEATURE_WELCOME_BRANCH
  );
}

function shouldAdvanceAfterLog(state, step) {
  return (
    step.id === "case-one-log" &&
    state.currentBranch === FEATURE_WELCOME_BRANCH &&
    hasWelcomeCommit(state)
  );
}

function shouldAdvanceAfterPush(state, step) {
  const validSteps = [
    "case-one-log",
    "case-one-push"
  ];

  return (
    validSteps.includes(step.id) &&
    state.currentBranch === FEATURE_WELCOME_BRANCH &&
    hasWelcomeCommit(state)
  );
}

function advance(state) {
  if (state.stepIndex < scenario.steps.length - 1) {
    state.stepIndex += 1;
  }
}

function response(type, terminalOutput, pedagogicalNote = "") {
  return { type, terminalOutput, pedagogicalNote };
}

function buildContextualError(command, state) {
  if (command.startsWith("cd ")) {
    return response("error", "bash: cd: No such file or directory", "El nombre de la carpeta debe coincidir con el proyecto clonado: konrad-campus-app.");
  }

  if (command.startsWith("git ") && !canRunGit(state)) {
    return notARepositoryMessage(state);
  }

  if (command.startsWith("git ")) {
    const subcommand = command.split(" ")[1] || "";
    return response(
      "error",
      `git: '${subcommand}' is not a git command. See 'git --help'.`,
      "El comando no corresponde a una acción Git reconocida por este simulador. Puedes ejecutar git --help o usar la ayuda de la misión."
    );
  }

  return response("error", `${command}: command not found`, "La terminal simulada interpreta comandos necesarios para esta práctica de Git.");
}