async function updateStats() {
  try {
    const battery = await window.API.getBattery();
    const cpuLoad = await window.API.getCpuLoad();
    const mem = await window.API.getMemory();
    const timeInfo = await window.API.getTimeInfo();
    const cpuPercent = cpuLoad.currentLoad.toFixed(1);
    const ramPercent = ((mem.active / mem.total) * 100).toFixed(1);

    document.getElementById("battery").innerText = battery.percent.toFixed(0);
    document.getElementById("cpu").innerText = cpuPercent;
    document.getElementById("ram").innerText = ramPercent;
    document.getElementById("cpu-thermometer-label").innerText = cpuPercent + "%";
    document.getElementById("uptime").innerText = formatTime(timeInfo.uptime);
    
    updateUptimeBackground(timeInfo.uptime);
    updatePatterns("battery-container", "../assets/symbol/battery_symbol.svg", Math.round(battery.percent / 1));
    updatePatterns("cpu-container", "../assets/symbol/cpu_load_symbol.svg", Math.round(cpuPercent / 1));
    updatePatterns("ram-container", "../assets/symbol/ram_symbol.svg", Math.round(ramPercent / 1));
    updatePatterns("cpu-thermometer-container", "../assets/symbol/cpu_symbol.svg", Math.round(cpuPercent / 1));
  } catch (err) {
    console.error("Errore:", err);
  }
}

function updatePatterns(containerId, svgPath, copies) {
  const container = document.getElementById(containerId);
  const shapeId = containerId.replace('-container', '');
  container.innerHTML = `<img src="${svgPath}" id="shape-${shapeId}">`;
  
  // Posiziona le copie seguendo la griglia 25px
  for (let i = 0; i < copies; i++) {
    const img = document.createElement("img");
    img.src = svgPath;
    img.style.position = "absolute";
    
    // posizione sulla griglia 
    const gridSize = 25;
    const col = i % 5; // 5 colonne
    let row = Math.floor(i / 5);  // calcola la riga arrotondando per difetto
    img.style.left = `${col * gridSize}px`;
    img.style.top = `${row * gridSize}px`; 
    
    container.appendChild(img);
  }
}

function updateUptimeBackground(seconds) {
  const hours = seconds / 3600;
  const opacity = Math.min(0.4, 0.05 + (hours / 100) * 0.35);
  document.getElementById("uptime-background").style.backgroundColor = `rgba(162, 204, 64, ${opacity})`;
}

async function showMouseCoords() {
  const pos = await window.API.getMousePosition();
  document.getElementById("mouse-coords").innerText = `X: ${pos.x}, Y: ${pos.y}`;
  
  const pointer = document.getElementById("mouse-pointer");
  if (pointer) {
    pointer.style.left = `${Math.max(0, Math.min((pos.x / 1920) * 500, 500))}px`;
    pointer.style.top = `${Math.max(0, Math.min((pos.y / 1080) * 500, 500))}px`;
  }
}


function formatTime(seconds) {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  return `${hrs.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
}

function createGrid() {
  const grid = document.getElementById("grid");
  for (let y = 0; y < 20; y++) {
    for (let x = 0; x < 20; x++) {
      const cell = document.createElement("div");
      cell.classList.add("cell");
      cell.style.left = `${x * 25}px`;
      cell.style.top = `${y * 25}px`;
      grid.appendChild(cell);
    }
  }
}

setInterval(showMouseCoords, 500);
setInterval(updateStats, 1000);
createGrid();
showMouseCoords();
updateStats();