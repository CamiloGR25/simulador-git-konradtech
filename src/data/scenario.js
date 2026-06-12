export const scenario = {
  company: "KonradTech Solution",
  projectName: "konrad-campus-app",
  remoteUrl: "https://github.com/konradtech/konrad-campus-app.git",
  localFolder: "konrad-campus-app",

  steps: [
    {
      id: "welcome",
      mission: "Misión 0 · Acceso al proyecto",
      title: "Bienvenida a KonradTech Solution",
      context: `
        <p><strong>Bienvenido/a al equipo de desarrollo de KonradTech Solution.</strong></p>

        <p>
          Has ingresado como <strong>desarrollador junior</strong> al equipo de desarrollo web.
          Tu líder técnico te asignó acceso al proyecto <strong>konrad-campus-app</strong>,
          una aplicación interna que utiliza Git y GitHub para controlar versiones.
        </p>

        <div class="briefing-card">
          <h3>Datos entregados por el líder técnico</h3>

          <div class="briefing-grid">
            <div>
              <span>Proyecto</span>
              <code>konrad-campus-app</code>
            </div>

            <div>
              <span>Repositorio remoto</span>
              <code>https://github.com/konradtech/konrad-campus-app.git</code>
            </div>

            <div>
              <span>Carpeta local después de clonar</span>
              <code>konrad-campus-app</code>
            </div>

            <div>
              <span>Flujo de trabajo</span>
              <code>Gitflow con main, develop y ramas feature</code>
            </div>
          </div>
        </div>

        <p>
          Tu primera acción consiste en clonar el repositorio remoto en tu entorno local.
        </p>
      `,
      expectedCommand: "git clone https://github.com/konradtech/konrad-campus-app.git",
      helpTitle: "Ayuda: clonar el repositorio remoto",
      helpText: `
        <p>
          <code>git clone</code> crea una copia local de un repositorio remoto.
        </p>
        <p>
          En este caso debes usar la URL asignada por KonradTech Solution.
        </p>
      `
    },

    {
      id: "enter-project",
      mission: "Misión 0 · Acceso al proyecto",
      title: "Ingresa a la carpeta local del proyecto",
      context: `
        <p>El repositorio fue clonado correctamente.</p>

        <p>
          Git creó una carpeta local con el nombre del proyecto.
          Para ejecutar comandos Git dentro del repositorio, debes entrar a esa carpeta.
        </p>

        <div class="briefing-card compact">
          <h3>Carpeta creada</h3>
          <code>konrad-campus-app</code>
        </div>
      `,
      expectedCommand: "cd konrad-campus-app",
      helpTitle: "Ayuda: entrar a la carpeta del proyecto",
      helpText: `
        <p>
          El comando <code>cd</code> permite cambiar la ubicación actual de la terminal.
        </p>
        <p>
          Después de clonar, debes entrar a <code>konrad-campus-app</code>.
        </p>
      `
    },

    {
      id: "status-initial",
      mission: "Misión 0 · Revisión inicial",
      title: "Revisa el estado del repositorio",
      context: `
        <p>Ya estás dentro de la carpeta local del proyecto.</p>

        <p>
          Antes de iniciar cualquier tarea, revisa el estado del repositorio.
          Esto permite confirmar la rama actual y verificar si existen cambios pendientes.
        </p>
      `,
      expectedCommand: "git status",
      helpTitle: "Ayuda: consultar el estado",
      helpText: `
        <p>
          <code>git status</code> muestra la rama actual, los archivos modificados,
          los archivos preparados y si el árbol de trabajo está limpio.
        </p>
      `
    },

    {
      id: "branches-initial",
      mission: "Misión 0 · Revisión inicial",
      title: "Consulta las ramas disponibles",
      context: `
        <p>El repositorio está limpio. Ahora necesitas revisar las ramas disponibles.</p>

        <div class="briefing-card">
          <h3>Ramas esperadas en el proyecto</h3>

          <div class="briefing-grid">
            <div>
              <span>Rama estable</span>
              <code>main</code>
            </div>

            <div>
              <span>Rama de integración</span>
              <code>develop</code>
            </div>

            <div>
              <span>Referencia remota estable</span>
              <code>origin/main</code>
            </div>

            <div>
              <span>Referencia remota de integración</span>
              <code>origin/develop</code>
            </div>
          </div>
        </div>
      `,
      expectedCommand: "git branch -a",
      helpTitle: "Ayuda: listar ramas",
      helpText: `
        <p>
          <code>git branch -a</code> lista ramas locales y referencias remotas.
        </p>
      `
    },

    {
      id: "case-one-start",
      mission: "Caso 1 · Tarea sin conflicto",
      title: "Primera tarea: actualizar mensaje de bienvenida",
      context: `
        <p><strong>Tu líder técnico te asignó tu primera tarea.</strong></p>

        <p>
          Debes actualizar el mensaje de bienvenida de la aplicación.
          Para seguir el flujo de trabajo del equipo, no debes trabajar directamente sobre <code>main</code>.
          Primero debes ubicarte en la rama de integración <code>develop</code>.
        </p>

        <div class="briefing-card">
          <h3>Asignación de la tarea</h3>

          <div class="briefing-grid">
            <div>
              <span>Tarea</span>
              <code>Actualizar mensaje de bienvenida</code>
            </div>

            <div>
              <span>Rama base obligatoria</span>
              <code>develop</code>
            </div>

            <div>
              <span>Rama que crearás después</span>
              <code>feature/actualizar-bienvenida</code>
            </div>

            <div>
              <span>Archivo que se modificará</span>
              <code>src/components/WelcomeMessage.jsx</code>
            </div>
          </div>
        </div>
      `,
      expectedCommand: "git checkout develop",
      helpTitle: "Ayuda: cambiar a develop",
      helpText: `
        <p>
          <code>git checkout develop</code> cambia la rama activa a <code>develop</code>.
        </p>
      `
    },

    {
      id: "case-one-pull",
      mission: "Caso 1 · Tarea sin conflicto",
      title: "Actualiza la rama develop",
      context: `
        <p>Ya estás ubicado en <code>develop</code>.</p>

        <p>
          Antes de crear una rama de funcionalidad, es una buena práctica traer los cambios más recientes
          de la rama remota <code>origin/develop</code>.
        </p>
      `,
      expectedCommand: "git pull origin develop",
      helpTitle: "Ayuda: actualizar develop",
      helpText: `
        <p>
          <code>git pull origin develop</code> trae e integra los cambios más recientes de la rama remota.
        </p>
      `
    },

    {
      id: "case-one-create-feature",
      mission: "Caso 1 · Tarea sin conflicto",
      title: "Crea la rama de funcionalidad",
      context: `
        <p>La rama <code>develop</code> está actualizada.</p>

        <p>
          Ahora crea la rama de trabajo para la tarea asignada.
          La rama debe llamarse:
        </p>

        <div class="briefing-card compact">
          <h3>Rama de la tarea</h3>
          <code>feature/actualizar-bienvenida</code>
        </div>

        <p>
          Para crear la rama y cambiarte a ella en un solo paso, usa <code>git checkout -b</code>.
        </p>
      `,
      expectedCommand: "git checkout -b feature/actualizar-bienvenida",
      helpTitle: "Ayuda: crear y cambiar a una rama",
      helpText: `
        <p>
          <code>git checkout -b nombre-rama</code> crea una rama nueva y cambia inmediatamente hacia ella.
        </p>
        <p>
          Si usas solo <code>git branch nombre-rama</code>, Git crea la rama, pero no te cambia a ella.
        </p>
      `
    },

    {
      id: "case-one-status-changes",
      mission: "Caso 1 · Tarea sin conflicto",
      title: "Verifica los cambios realizados",
      context: `
        <p>
          El simulador aplicó el cambio solicitado sobre el archivo
          <code>src/components/WelcomeMessage.jsx</code>.
        </p>

        <p>
          Ahora revisa el estado del repositorio para confirmar que Git detecta el archivo modificado.
        </p>
      `,
      expectedCommand: "git status",
      helpTitle: "Ayuda: revisar archivos modificados",
      helpText: `
        <p>
          <code>git status</code> permite revisar qué archivos fueron modificados y si están preparados para commit.
        </p>
      `
    },

    {
      id: "case-one-diff",
      mission: "Caso 1 · Tarea sin conflicto",
      title: "Revisa la diferencia del archivo",
      context: `
        <p>
          Antes de preparar los cambios, revisa qué modificación se hizo sobre el archivo.
        </p>
      `,
      expectedCommand: "git diff",
      helpTitle: "Ayuda: revisar diferencias",
      helpText: `
        <p>
          <code>git diff</code> muestra las líneas agregadas, eliminadas o modificadas antes de prepararlas.
        </p>
      `
    },

    {
      id: "case-one-add",
      mission: "Caso 1 · Tarea sin conflicto",
      title: "Prepara los cambios",
      context: `
        <p>
          El cambio ya fue revisado. Ahora debes agregarlo al área de preparación.
        </p>
      `,
      expectedCommand: "git add .",
      helpTitle: "Ayuda: preparar cambios",
      helpText: `
        <p>
          <code>git add .</code> agrega los archivos modificados al área de preparación.
        </p>
      `
    },

    {
      id: "case-one-commit",
      mission: "Caso 1 · Tarea sin conflicto",
      title: "Crea el commit de la tarea",
      context: `
        <p>
          Los cambios están preparados. Ahora registra la modificación mediante un commit.
        </p>
      `,
      expectedCommand: "git commit -m \"Actualizar mensaje de bienvenida\"",
      helpTitle: "Ayuda: confirmar cambios",
      helpText: `
        <p>
          <code>git commit -m "mensaje"</code> registra una nueva confirmación con un mensaje descriptivo.
        </p>
      `
    },

    {
      id: "case-one-log",
      mission: "Caso 1 · Tarea sin conflicto",
      title: "Consulta el historial",
      context: `
        <p>
          El commit fue creado. Ahora revisa el historial resumido para confirmar que tu commit aparece en la rama.
        </p>
      `,
      expectedCommand: "git log --oneline",
      helpTitle: "Ayuda: consultar historial",
      helpText: `
        <p>
          <code>git log --oneline</code> muestra el historial de commits en formato resumido.
        </p>
      `
    },

    {
      id: "case-one-push",
      mission: "Caso 1 · Tarea sin conflicto",
      title: "Publica tu rama en el remoto",
      context: `
        <p>
          Ya tienes el commit de la tarea en tu rama local.
          Ahora debes publicar la rama en el repositorio remoto para que pueda ser revisada por el equipo.
        </p>

        <div class="briefing-card compact">
          <h3>Rama que debes publicar</h3>
          <code>feature/actualizar-bienvenida</code>
        </div>
      `,
      expectedCommand: "git push origin feature/actualizar-bienvenida",
      helpTitle: "Ayuda: publicar rama",
      helpText: `
        <p>
          <code>git push origin nombre-rama</code> sube una rama local al repositorio remoto.
        </p>
      `
    },

    {
      id: "case-one-complete",
      mission: "Caso 1 · Completado",
      title: "Caso 1 completado",
      context: `
  <p><strong>Excelente trabajo.</strong></p>

  <p>
    Completaste el primer flujo de trabajo sin conflictos:
    clonaste el proyecto, entraste a la carpeta, revisaste ramas, trabajaste desde <code>develop</code>,
    creaste una rama <code>feature</code>, preparaste cambios, creaste un commit y publicaste la rama.
  </p>

  <div class="briefing-card">
    <h3>Resumen del caso 1</h3>

    <div class="briefing-grid">
      <div>
        <span>Rama trabajada</span>
        <code>feature/actualizar-bienvenida</code>
      </div>

      <div>
        <span>Archivo modificado</span>
        <code>src/components/WelcomeMessage.jsx</code>
      </div>

      <div>
        <span>Resultado</span>
        <code>Rama publicada en remoto</code>
      </div>

      <div>
        <span>Siguiente reto</span>
        <code>Pull con conflicto</code>
      </div>
    </div>
  </div>

  <p>
    En el segundo caso trabajarás una nueva tarea colaborativa. Esta vez otro desarrollador habrá modificado
    el mismo archivo en <code>develop</code>, por lo que tendrás que hacer <code>pull</code>, resolver un conflicto
    y continuar el flujo.
  </p>

  <button id="continueCaseTwoBtn" class="case-action-btn" type="button">
    Continuar al caso 2
  </button>
`,
      expectedCommand: "git status",
      helpTitle: "Caso completado",
      helpText: `
        <p>
          Puedes seguir consultando comandos como <code>git status</code>, <code>git branch</code> o <code>git log --oneline</code>.
        </p>
      `
    },
    {
      id: "case-two-start",
      mission: "Caso 2 · Tarea con conflicto",
      title: "Segunda tarea: actualizar mensaje de login",
      context: `
    <p><strong>Tu líder técnico te asignó una segunda tarea.</strong></p>

    <p>
      Ahora debes actualizar el mensaje del componente de inicio de sesión.
      Sin embargo, mientras trabajabas en la tarea anterior, otro desarrollador del equipo realizó cambios
      sobre la rama <code>develop</code>.
    </p>

    <div class="briefing-card">
      <h3>Asignación de la tarea</h3>

      <div class="briefing-grid">
        <div>
          <span>Tarea</span>
          <code>Actualizar mensaje de login</code>
        </div>

        <div>
          <span>Rama base obligatoria</span>
          <code>develop</code>
        </div>

        <div>
          <span>Rama que crearás</span>
          <code>feature/actualizar-login</code>
        </div>

        <div>
          <span>Archivo que tendrá conflicto</span>
          <code>src/components/LoginMessage.jsx</code>
        </div>
      </div>
    </div>

    <p>
      Para iniciar correctamente, vuelve a la rama <code>develop</code>.
    </p>
  `,
      expectedCommand: "git checkout develop",
      helpTitle: "Ayuda: volver a develop",
      helpText: `
    <p>
      Antes de iniciar una nueva tarea, debes volver a la rama base del flujo de trabajo.
    </p>

    <p>
      En este proyecto, las ramas de funcionalidad nacen desde <code>develop</code>.
    </p>
  `
    },

    {
      id: "case-two-pull-develop",
      mission: "Caso 2 · Tarea con conflicto",
      title: "Actualiza develop antes de crear la nueva rama",
      context: `
    <p>Ya estás ubicado en <code>develop</code>.</p>

    <p>
      Antes de crear una nueva rama de trabajo, debes traer los cambios más recientes del remoto.
      En este caso, el simulador incorporará cambios realizados por otro desarrollador sobre
      <code>src/components/LoginMessage.jsx</code>.
    </p>

    <div class="briefing-card compact">
      <h3>Cambio remoto simulado</h3>
      <p>
        Otro desarrollador actualizó el mensaje de login en <code>origin/develop</code>.
      </p>
    </div>
  `,
      expectedCommand: "git pull origin develop",
      helpTitle: "Ayuda: actualizar develop",
      helpText: `
    <p>
      <code>git pull origin develop</code> trae e integra los cambios más recientes de la rama remota
      <code>origin/develop</code>.
    </p>
  `
    },

    {
      id: "case-two-create-feature",
      mission: "Caso 2 · Tarea con conflicto",
      title: "Crea la rama para actualizar login",
      context: `
    <p>
      La rama <code>develop</code> está actualizada. Ahora crea tu rama de trabajo para esta tarea.
    </p>

    <div class="briefing-card compact">
      <h3>Rama de la tarea</h3>
      <code>feature/actualizar-login</code>
    </div>

    <p>
      Recuerda: puedes crear la rama y cambiarte a ella en un solo paso.
    </p>
  `,
      expectedCommand: "git checkout -b feature/actualizar-login",
      helpTitle: "Ayuda: crear rama de login",
      helpText: `
    <p>
      <code>git checkout -b feature/actualizar-login</code> crea la rama y cambia inmediatamente hacia ella.
    </p>
  `
    },

    {
      id: "case-two-status-changes",
      mission: "Caso 2 · Tarea con conflicto",
      title: "Verifica el cambio local de login",
      context: `
    <p>
      El simulador aplicó el cambio solicitado sobre el archivo
      <code>src/components/LoginMessage.jsx</code>.
    </p>

    <p>
      Revisa el estado del repositorio para confirmar que Git detecta el archivo modificado.
    </p>
  `,
      expectedCommand: "git status",
      helpTitle: "Ayuda: revisar cambios",
      helpText: `
    <p>
      <code>git status</code> muestra los archivos modificados y si están preparados para commit.
    </p>
  `
    },

    {
      id: "case-two-diff",
      mission: "Caso 2 · Tarea con conflicto",
      title: "Revisa la diferencia del cambio local",
      context: `
    <p>
      Antes de preparar el cambio, puedes revisar qué modificación hiciste en el archivo.
      Este paso es recomendado, pero no bloqueará el flujo si decides continuar con <code>git add</code>.
    </p>
  `,
      expectedCommand: "git diff",
      helpTitle: "Ayuda: revisar diferencias",
      helpText: `
    <p>
      <code>git diff</code> muestra las líneas modificadas antes de agregarlas al área de preparación.
    </p>
  `
    },

    {
      id: "case-two-add",
      mission: "Caso 2 · Tarea con conflicto",
      title: "Prepara el cambio de login",
      context: `
    <p>
      Ahora agrega el archivo modificado al área de preparación.
    </p>
  `,
      expectedCommand: "git add .",
      helpTitle: "Ayuda: preparar cambios",
      helpText: `
    <p>
      <code>git add .</code> prepara los archivos modificados para el próximo commit.
    </p>
  `
    },

    {
      id: "case-two-commit",
      mission: "Caso 2 · Tarea con conflicto",
      title: "Crea el commit de la tarea de login",
      context: `
    <p>
      Los cambios están preparados. Ahora crea un commit con un mensaje descriptivo.
    </p>

    <p>
      El mensaje puede variar. Lo importante es usar la estructura
      <code>git commit -m "mensaje"</code>.
    </p>
  `,
      expectedCommand: "git commit -m \"Actualizar mensaje de login\"",
      helpTitle: "Ayuda: crear commit",
      helpText: `
    <p>
      <code>git commit -m "mensaje"</code> registra una confirmación con los cambios preparados.
    </p>
  `
    },

    {
      id: "case-two-pull-conflict",
      mission: "Caso 2 · Tarea con conflicto",
      title: "Actualiza tu rama con develop",
      context: `
    <p>
      Ya tienes un commit local en <code>feature/actualizar-login</code>.
      Antes de publicar la rama, tu líder técnico te pide traer los cambios más recientes de
      <code>develop</code>.
    </p>

    <div class="briefing-card compact">
      <h3>Situación colaborativa</h3>
      <p>
        Tu cambio local y el cambio remoto modificaron la misma parte de
        <code>src/components/LoginMessage.jsx</code>. Al hacer pull, Git detectará un conflicto.
      </p>
    </div>
  `,
      expectedCommand: "git pull origin develop",
      helpTitle: "Ayuda: traer cambios y enfrentar conflicto",
      helpText: `
    <p>
      <code>git pull origin develop</code> intenta traer e integrar los cambios de <code>develop</code>
      en tu rama actual.
    </p>

    <p>
      Si Git no puede combinar automáticamente los cambios, marcará un conflicto.
    </p>
  `
    },

    {
      id: "case-two-resolve-conflict",
      mission: "Caso 2 · Resolución de conflicto",
      title: "Resuelve el conflicto en el editor",
      context: `
    <p>
      Git detectó un conflicto en <code>src/components/LoginMessage.jsx</code>.
      Ahora debes resolverlo de forma similar a como se haría en Visual Studio Code.
    </p>

    <div class="briefing-card compact">
      <h3>Objetivo</h3>
      <p>
        Revisa el cambio actual, el cambio entrante y deja una versión final coherente,
        sin marcas de conflicto.
      </p>
    </div>

    <div id="conflictEditorHost"></div>
  `,
      expectedCommand: "resolver conflicto en editor",
      helpTitle: "Ayuda: resolver conflicto",
      helpText: `
    <p>
      En un conflicto debes decidir qué contenido conservar.
    </p>

    <p>
      Puedes aceptar tu cambio, aceptar el cambio entrante, combinar ambos o editar manualmente.
      El archivo final no debe contener marcas como <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt;</code>,
      <code>=======</code> o <code>&gt;&gt;&gt;&gt;&gt;&gt;&gt;</code>.
    </p>
  `
    },

    {
      id: "case-two-status-conflict",
      mission: "Caso 2 · Resolución de conflicto",
      title: "Verifica el estado después de resolver",
      context: `
    <p>
      Ya resolviste el contenido del archivo en el editor.
      Ahora revisa el estado del repositorio.
    </p>

    <p>
      Git debe indicar que el archivo está modificado y que debes prepararlo con <code>git add</code>.
    </p>
  `,
      expectedCommand: "git status",
      helpTitle: "Ayuda: verificar resolución",
      helpText: `
    <p>
      Después de editar un archivo en conflicto, usa <code>git status</code> para revisar qué falta.
    </p>
  `
    },

    {
      id: "case-two-add-resolution",
      mission: "Caso 2 · Resolución de conflicto",
      title: "Marca el conflicto como resuelto",
      context: `
    <p>
      Para indicar a Git que el conflicto ya fue resuelto, debes agregar el archivo corregido al área de preparación.
    </p>

    <div class="briefing-card compact">
      <h3>Archivo resuelto</h3>
      <code>src/components/LoginMessage.jsx</code>
    </div>
  `,
      expectedCommand: "git add src/components/LoginMessage.jsx",
      helpTitle: "Ayuda: marcar conflicto como resuelto",
      helpText: `
    <p>
      Cuando un conflicto está resuelto, <code>git add archivo</code> marca ese archivo como listo para continuar.
    </p>
  `
    },

    {
      id: "case-two-commit-resolution",
      mission: "Caso 2 · Resolución de conflicto",
      title: "Crea el commit de resolución",
      context: `
    <p>
      El archivo resuelto ya está preparado. Ahora crea el commit que registra la resolución del conflicto.
    </p>

    <p>
      Puedes usar cualquier mensaje descriptivo con <code>git commit -m "mensaje"</code>.
    </p>
  `,
      expectedCommand: "git commit -m \"Resolver conflicto en mensaje de login\"",
      helpTitle: "Ayuda: commit de resolución",
      helpText: `
    <p>
      Este commit registra la versión final del archivo después de resolver el conflicto.
    </p>
  `
    },

    {
      id: "case-two-push",
      mission: "Caso 2 · Publicación",
      title: "Publica la rama actualizada",
      context: `
    <p>
      Ya resolviste el conflicto y registraste la solución.
      Ahora publica tu rama para que el equipo pueda revisarla.
    </p>

    <div class="briefing-card compact">
      <h3>Rama que debes publicar</h3>
      <code>feature/actualizar-login</code>
    </div>
  `,
      expectedCommand: "git push origin feature/actualizar-login",
      helpTitle: "Ayuda: publicar rama",
      helpText: `
    <p>
      <code>git push origin feature/actualizar-login</code> sube tu rama local al repositorio remoto.
    </p>
  `
    },

    {
      id: "case-two-complete",
      mission: "Caso 2 · Completado",
      title: "Caso 2 completado",
      context: `
    <p><strong>Muy bien.</strong></p>

    <p>
      Completaste un flujo colaborativo más realista: trabajaste en una rama propia,
      trajiste cambios desde <code>develop</code>, resolviste un conflicto, confirmaste la solución
      y publicaste tu rama.
    </p>

    <div class="briefing-card">
      <h3>Resumen del caso 2</h3>

      <div class="briefing-grid">
        <div>
          <span>Rama trabajada</span>
          <code>feature/actualizar-login</code>
        </div>

        <div>
          <span>Archivo en conflicto</span>
          <code>src/components/LoginMessage.jsx</code>
        </div>

        <div>
          <span>Comando que generó conflicto</span>
          <code>git pull origin develop</code>
        </div>

        <div>
          <span>Resultado</span>
          <code>Conflicto resuelto y rama publicada</code>
        </div>
      </div>
    </div>
  `,
      expectedCommand: "git status",
      helpTitle: "Caso completado",
      helpText: `
    <p>
      Puedes seguir explorando comandos de consulta como <code>git status</code>,
      <code>git branch</code> o <code>git log --oneline</code>.
    </p>
  `
    }
  ]
};