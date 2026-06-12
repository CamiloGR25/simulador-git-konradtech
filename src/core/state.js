export function createInitialState() {
  return {
    stepIndex: 0,

    projectCloned: false,
    insideProject: false,

    currentBranch: null,
    branches: ["main", "develop"],
    remoteBranches: ["origin/main", "origin/develop"],

    modifiedFiles: [],
    stagedFiles: [],

    commits: [
      { id: "a1b2c3d", branch: "main", message: "Versión inicial del proyecto" },
      { id: "d4e5f6a", branch: "develop", message: "Preparar entorno de desarrollo" }
    ],

    pushedBranches: [],
    activeFeatureBranch: null,

    conflictActive: false,
    conflictResolved: false,
    mergeInProgress: false,
    conflictDraft: "",

    caseTwoRemoteChangesAvailable: false,
    caseTwoLoginCommitCreated: false,
    caseTwoConflictCommitCreated: false,

    lastAction: "init"
  };
}