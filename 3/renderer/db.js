(function () {
  let yourID = 2;
  let friendID = 1;
  let table = "students";

  // Variabili personali
  let personalCpuLoad = 0;

  // Variabili amico
  let friendCpuLoad = 0;

  // Variabili per la fine partita
  let gameEnded = false;
  let gameFrozen = false;
  let gameOverTimeout = null;
  const CPU_LIMIT = 75;
  const FREEZE_DURATION = 2000;

  const svgSymbols = [
    '../assets/SVG/symbol-1.svg',
    '../assets/SVG/symbol-2.svg', 
    '../assets/SVG/symbol-3.svg',
    '../assets/SVG/symbol-4.svg',
    '../assets/SVG/symbol-5.svg',
    '../assets/SVG/symbol-6.svg',
    '../assets/SVG/symbol-7.svg',
    '../assets/SVG/symbol-8.svg'
  ];

  // SVG per la fine partita
  const endGameSvgs = {
    win: [
      '../assets/SVG-win/win-1.svg',
      '../assets/SVG-win/win-2.svg', 
      '../assets/SVG-win/win-3.svg',
      '../assets/SVG-win/win-4.svg',
      '../assets/SVG-win/win-5.svg',
      '../assets/SVG-win/win-6.svg',
      '../assets/SVG-win/win-7.svg',
      '../assets/SVG-win/win-8.svg'
    ],
    lose: [
      '../assets/SVG-lose/lose-1.svg',
      '../assets/SVG-lose/lose-2.svg',
      '../assets/SVG-lose/lose-3.svg',
      '../assets/SVG-lose/lose-4.svg',
      '../assets/SVG-lose/lose-5.svg',
      '../assets/SVG-lose/lose-6.svg',
      '../assets/SVG-lose/lose-7.svg',
      '../assets/SVG-lose/lose-8.svg'
    ]
  };

  let svgTimeouts = [];
  const TOTAL_CELLS = 700;
  window.addEventListener("cpuLoadUpdate", (e) => {
    personalCpuLoad = e.detail.currentLoad.toFixed(1);
    if (!gameEnded && !gameFrozen) {
      checkGameEnd();
      draw();
    }
  });

  function checkGameEnd() {
    if (gameEnded || gameFrozen) return;

    const youCpu = parseFloat(personalCpuLoad);

    if (youCpu >= CPU_LIMIT) {
      startGameFreeze(false);
    }
  }

  function startGameFreeze(youWin) {
    gameFrozen = true;
    sendGameOverSignal();
    
    setTimeout(() => {
      endGame(youWin);
    }, FREEZE_DURATION);
  }

  function endGame(youWin) {
    gameEnded = true;
    startGameBreakingEffect(youWin);
  }
  async function sendGameOverSignal() {
    const input = {
      id: yourID,
      data: {
        cpuLoad: personalCpuLoad,
        heartbeat: Date.now(),
        gameOver: true,
      },
      updated_at: new Date(),
    };

    await supabase.from(table).upsert([input]);
  }
  function startGameBreakingEffect(youWin) {
    document.body.classList.add('game-breaking');
    
    const wrapAbsolute = document.querySelector('.wrap-absolute');
    if (wrapAbsolute) {
      wrapAbsolute.style.opacity = '0';
    }

    startFallingAnimation();

    setTimeout(() => {
      startGameOverTransition(youWin);
    }, 3000);
  }
  function startFallingAnimation() {
    const allCells = document.querySelectorAll('.you-cell, .friend-cell');

    allCells.forEach(cell => {
      const svg = cell.querySelector('img');
      if (svg) {
        const randomDelay = Math.random() * 300;
        
        setTimeout(() => {
          svg.classList.add('falling-svg');
        }, randomDelay);
      }
    });
  }
  function startGameOverTransition(youWin) {
    const overlay = document.getElementById('game-over-overlay');
    const container = document.getElementById('end-screen-container');

    container.innerHTML = '';
    overlay.classList.add('active');
    
    const svgSequence = youWin ? endGameSvgs.win : endGameSvgs.lose;
    
    startCompleteSequence(svgSequence, container);
  }
  function startCompleteSequence(svgPaths, container) {
    svgPaths.forEach((svgPath, index) => {
      const img = document.createElement('img');
      img.src = svgPath;
      img.classList.add('end-screen-svg');
      img.style.zIndex = svgPaths.length - index;
      container.appendChild(img);
    });

    const svgElements = container.querySelectorAll('.end-screen-svg');
    
    // Sequenza 1→8
    svgPaths.forEach((svgPath, index) => {
      const timeout = setTimeout(() => {
        svgElements.forEach(svg => svg.classList.remove('show'));
        if (svgElements[index]) {
          svgElements[index].classList.add('show');
        }
      }, index * 300);
      svgTimeouts.push(timeout);
    });

    // Sequenza 8→1
    for (let i = svgPaths.length - 1; i >= 0; i--) {
      const timeout = setTimeout(() => {
        svgElements.forEach(svg => svg.classList.remove('show'));
        if (svgElements[i]) {
          svgElements[i].classList.add('show');
        }
      }, 2400 + (svgPaths.length - 1 - i) * 300);
      svgTimeouts.push(timeout);
    }

    const blackScreenTimeout = setTimeout(() => {
      svgElements.forEach(svg => svg.classList.remove('show'));
    }, 4800);
    svgTimeouts.push(blackScreenTimeout);

    gameOverTimeout = setTimeout(restartGame, 5800);
  }

  function restartGame() {
    gameEnded = false;
    gameFrozen = false;
    personalCpuLoad = 0;
    friendCpuLoad = 0;
    
    svgTimeouts.forEach(timeout => clearTimeout(timeout));
    svgTimeouts = [];
    
    document.body.classList.remove('game-breaking');
    
    const overlay = document.getElementById('game-over-overlay');
    const container = document.getElementById('end-screen-container');
    
    const allSvgs = container.querySelectorAll('.end-screen-svg');
    allSvgs.forEach(svg => svg.classList.remove('show'));
    
    setTimeout(() => {
      container.innerHTML = '';
      overlay.classList.remove('active');
    }, 300);
    
    const wrapAbsolute = document.querySelector('.wrap-absolute');
    if (wrapAbsolute) {
      wrapAbsolute.style.opacity = '1';
    }
    
    const gameElements = document.querySelectorAll('.wrap, .wrap-absolute');
    gameElements.forEach(element => {
      element.classList.remove('fade-out');
    });
    
    clearGridsAndAnimations();
    subscribeRealtime();
    
    if (gameOverTimeout) {
      clearTimeout(gameOverTimeout);
      gameOverTimeout = null;
    }
    
    const youText = document.getElementById("you-coords");
    const friendText = document.getElementById("friend-coords");
    
    if (youText) youText.innerText = "00.0%;";
    if (friendText) friendText.innerText = "00.0%;";
  }



  function clearGridsAndAnimations() {
    const youGrid = document.getElementById("you-grid");
    const friendGrid = document.getElementById("friend-grid");
    
    if (youGrid) youGrid.innerHTML = '';
    if (friendGrid) friendGrid.innerHTML = '';
    
    const fallingSvgs = document.querySelectorAll('.falling-svg');
    fallingSvgs.forEach(svg => svg.remove());
    
    youCellsPopulated.length = 0;
    friendCellsPopulated.length = 0;
  }  // Connessione Supabase
  const SUPABASE_URL = "https://ukaxvfohnynqjvgzxtkk.supabase.co";
  const SUPABASE_ANON_KEY =
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVrYXh2Zm9obnlucWp2Z3p4dGtrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA0MzU5NzgsImV4cCI6MjA3NjAxMTk3OH0.dZIYwmU-DYSgZFqmpEGXnwb8mm1pYGTU7As9ZrlFWL4";

  const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

  let channel; // 👈 definita qui, visibile ovunque

  // Funzione per inviare i propri dati
  async function saveData() {
    if (gameEnded) return;
    
    const input = {
      id: yourID,
      data: {
        cpuLoad: personalCpuLoad,
        heartbeat: Date.now(),
        gameOver: false,
      },
      updated_at: new Date(),
    };

    await supabase.from(table).upsert([input]);
  }

  // Funzione per gestire il canale Realtime
  function subscribeRealtime() {
    if (channel) {
      supabase.removeChannel(channel);
    }

    channel = supabase
      .channel("public:" + table)
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: table },
        (payload) => {
          const data = payload.new;
          if (data.id === friendID) {
            friendCpuLoad = data.data.cpuLoad;
            
            if (data.data.gameOver && !gameEnded && !gameFrozen) {
              startGameFreeze(true);
              return;
            }
            
            if (!gameEnded && !gameFrozen) {
              checkGameEnd();
              draw();
            }
          }
        }
      )
      .subscribe((status) => {
        if (status === "CLOSED" || status === "CHANNEL_ERROR") {
          setTimeout(subscribeRealtime, 3000);
        }
      });
  }

  // Inizializza Realtime
  subscribeRealtime();

  // Ping periodico per tenere vivo il canale
  setInterval(() => {
    if (channel && channel.state === "joined") {
      channel.send({
        type: "broadcast",
        event: "ping",
        payload: { t: Date.now() },
      });
    }
  }, 20000);

  // Aggiorna griglia
  function updateGrid(gridElement, cpuValue, cellClass) {
    const cells = gridElement.querySelectorAll("." + cellClass);
    const cellsToFill = Math.round((cpuValue / 75) * TOTAL_CELLS);
    
    // Rimuovi tutti gli SVG esistenti
    cells.forEach(cell => {
      const existingSvg = cell.querySelector('img');
      if (existingSvg) {
        cell.removeChild(existingSvg);
      }
    });
    
    // Riempi le celle dal basso verso l'alto
    for (let i = 0; i < cellsToFill; i++) {
      // Calcola posizione dal basso: ultima riga prima, poi risali
      const totalIndex = TOTAL_CELLS - 1 - i;
      const cell = cells[totalIndex];
      
      if (cell) {
        // Scegli SVG casuale
        const randomSvg = svgSymbols[Math.floor(Math.random() * svgSymbols.length)];
        
        // Crea elemento img per SVG
        const img = document.createElement('img');
        img.src = randomSvg;
        img.style.width = '6px';
        img.style.height = '6px';
        img.style.position = 'absolute';
        img.style.top = '50%';
        img.style.left = '50%';
        img.style.transform = 'translate(-50%, -50%)';
        
        cell.appendChild(img);
      }
    }
  }

  // Disegno dati sullo schermo
  function draw() {
    if (gameEnded || gameFrozen) return;

    // Aggiorna testo CPU
    const youText = document.getElementById("you-coords");
    const friendText = document.getElementById("friend-coords");

    if (youText) {
      if (personalCpuLoad === 0 || !personalCpuLoad) {
        youText.innerText = `00.0%;`;
      } else if (personalCpuLoad < 10) {
        youText.innerText = `0${personalCpuLoad}%;`;
      } else {
        youText.innerText = `${personalCpuLoad}%;`;
      }
    }
    if (friendText) {
      if (friendCpuLoad === 0 || !friendCpuLoad) {
        friendText.innerText = `00.0%;`;
      } else if (friendCpuLoad < 10) {
        friendText.innerText = `0${friendCpuLoad}%;`;
      } else {
        friendText.innerText = `${friendCpuLoad}%;`;
      }
    }
    
    // Aggiorna le griglie
    const youGrid = document.getElementById("you-grid");
    const friendGrid = document.getElementById("friend-grid");
    
    if (youGrid && personalCpuLoad !== undefined) {
      updateGrid(youGrid, parseFloat(personalCpuLoad), "you-cell");
    }
    
    if (friendGrid && friendCpuLoad !== undefined) {
      updateGrid(friendGrid, parseFloat(friendCpuLoad), "friend-cell");
    }
  }

  // Salva dati periodicamente
  setInterval(saveData, 250);
  
  // Inizializza le griglie
  createGrid();
  createFriendGrid();
})();

function createGrid() {
  const grid = document.getElementById("you-grid");
  const cellWidth = 180 / 20; // 9px
  const cellHeight = 315 / 35; // 9px
  
  for (let y = 0; y < 35; y++) {
    for (let x = 0; x < 20; x++) {
      const cell = document.createElement("div");
      cell.classList.add("you-cell");
      cell.style.left = `${x * cellWidth}px`;
      cell.style.top = `${y * cellHeight}px`;
      cell.style.width = `${cellWidth}px`;
      cell.style.height = `${cellHeight}px`;
      grid.appendChild(cell);
    }
  }
}

function createFriendGrid() {
  const grid = document.getElementById("friend-grid");
  const cellWidth = 180 / 20; // 9px
  const cellHeight = 315 / 35; // 9px
  
  for (let y = 0; y < 35; y++) {
    for (let x = 0; x < 20; x++) {
      const cell = document.createElement("div");
      cell.classList.add("friend-cell");
      cell.style.left = `${x * cellWidth}px`;
      cell.style.top = `${y * cellHeight}px`;
      cell.style.width = `${cellWidth}px`;
      cell.style.height = `${cellHeight}px`;
      grid.appendChild(cell);
    }
  }
}
