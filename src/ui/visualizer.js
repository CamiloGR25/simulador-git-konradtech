export function renderVisualizer(element, state) {
  const clonedClass = state.projectCloned ? "active" : "";
  const flowClass = state.projectCloned ? "active" : "";

  const featureWelcomeVisible = state.branches.includes(
    "feature/actualizar-bienvenida"
  );

  const featureLoginVisible = state.branches.includes(
    "feature/actualizar-login"
  );

  const mainHead =
    state.currentBranch === "main"
      ? `<span class="head-chip">HEAD</span>`
      : "";

  const developHead =
    state.currentBranch === "develop"
      ? `<span class="head-chip">HEAD</span>`
      : "";

  const featureWelcomeHead =
    state.currentBranch === "feature/actualizar-bienvenida"
      ? `<span class="head-chip">HEAD</span>`
      : "";

  const featureLoginHead =
    state.currentBranch === "feature/actualizar-login"
      ? `<span class="head-chip">HEAD</span>`
      : "";

  element.innerHTML = `
    <div class="repo-card remote">
      <div class="repo-title">GitHub remoto</div>
      <div class="repo-meta">konradtech/konrad-campus-app</div>
    </div>

    <div class="flow-line ${flowClass}"></div>

    <div class="repo-card local ${clonedClass}">
      <div class="repo-title">Repositorio local</div>
      <div class="repo-meta">
        ${state.projectCloned ? "Clonado en tu equipo" : "Pendiente por clonar"}
      </div>
    </div>

    <div class="branch-board">
      <div class="branch-row">
        <span class="branch-name">main</span>
        <span class="commit"></span>
        <span class="commit"></span>
        <span class="commit-spacer"></span>
        ${mainHead}
      </div>

      <div class="branch-row">
        <span class="branch-name">develop</span>
        <span class="commit"></span>
        <span class="commit ${state.caseTwoRemoteChangesAvailable ? "new" : ""
    }"></span>
        <span class="commit-spacer"></span>
        ${developHead}
      </div>

      <div class="branch-row ${featureWelcomeVisible ? "feature-active" : "branch-muted"
    }">
        <span class="branch-name">
          ${featureWelcomeVisible
      ? "feature/actualizar-bienvenida"
      : "feature/bienvenida"
    }
        </span>

        ${featureWelcomeVisible
      ? `
              <span class="commit"></span>
              <span class="commit new"></span>
              <span class="commit-spacer"></span>
              ${featureWelcomeHead}
            `
      : `
              <span class="branch-placeholder">Se activará en el caso 1</span>
            `
    }
      </div>

      <div class="branch-row ${featureLoginVisible ? "feature-active" : "branch-muted"
    }">
        <span class="branch-name">
          ${featureLoginVisible
      ? "feature/actualizar-login"
      : "feature/login"
    }
        </span>

        ${featureLoginVisible
      ? `
              <span class="commit"></span>
              <span class="commit ${state.conflictActive ? "conflict" : "new"
      }"></span>
              <span class="commit-spacer"></span>
              ${featureLoginHead}
            `
      : `
              <span class="branch-placeholder">Se activará en el caso 2</span>
            `
    }
      </div>
    </div>
  `;
}