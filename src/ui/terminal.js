export function createTerminal(outputElement) {
  function printCommand(command) {
    const entry = document.createElement("div");
    entry.className = "terminal-entry terminal-command";
    entry.textContent = `$ ${command}`;
    outputElement.appendChild(entry);
    scrollToBottom();
  }

  function printResponse(result) {
    if (!result.terminalOutput) return;

    const entry = document.createElement("div");
    entry.className = `terminal-entry terminal-response ${result.type || "info"}`;
    entry.innerHTML = colorizeTerminalOutput(result.terminalOutput);
    outputElement.appendChild(entry);
    scrollToBottom();
  }

  function clear() {
    outputElement.innerHTML = "";
  }

  function welcome() {
    const entry = document.createElement("div");
    entry.className = "terminal-entry terminal-response info";
    entry.textContent =
      "Terminal Git simulada lista. Escribe los comandos como lo harías en una consola real.";
    outputElement.appendChild(entry);
  }

  function scrollToBottom() {
    outputElement.scrollTop = outputElement.scrollHeight;
  }

  function escapeHTML(value) {
    return value
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;");
  }

  function colorizeTerminalOutput(rawOutput) {
    const lines = rawOutput.split("\n");
    let statusMode = null;

    return lines
      .map((line) => {
        const escapedLine = escapeHTML(line);

        if (line.includes("Changes not staged for commit:")) {
          statusMode = "not-staged";
          return `<span class="git-status-title">${escapedLine}</span>`;
        }

        if (line.includes("Changes to be committed:")) {
          statusMode = "staged";
          return `<span class="git-status-title">${escapedLine}</span>`;
        }

        if (
          line.includes("Unmerged paths:") ||
          line.includes("You have unmerged paths.") ||
          line.includes("CONFLICT")
        ) {
          statusMode = "conflict";
          return `<span class="git-status-conflict">${escapedLine}</span>`;
        }

        if (
          line.trim().startsWith("modified:") ||
          line.trim().startsWith("both modified:")
        ) {
          if (statusMode === "not-staged") {
            return `<span class="git-status-red">${escapedLine}</span>`;
          }

          if (statusMode === "staged") {
            return `<span class="git-status-green">${escapedLine}</span>`;
          }

          if (statusMode === "conflict") {
            return `<span class="git-status-conflict">${escapedLine}</span>`;
          }
        }

        if (line.startsWith("+") && !line.startsWith("+++")) {
          return `<span class="git-diff-added">${escapedLine}</span>`;
        }

        if (line.startsWith("-") && !line.startsWith("---")) {
          return `<span class="git-diff-removed">${escapedLine}</span>`;
        }

        if (line.startsWith("@@")) {
          return `<span class="git-diff-hunk">${escapedLine}</span>`;
        }

        return escapedLine;
      })
      .join("\n");
  }

  return {
    printCommand,
    printResponse,
    clear,
    welcome
  };
}