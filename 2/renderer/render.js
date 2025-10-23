if (Notification.permission !== "granted") {
  Notification.requestPermission().then((permission) => {
    if (permission === "granted") {
      console.log("Notifiche abilitate");
    }
  });
}

function formatTime(seconds) {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  return `${hrs.toString().padStart(2, "0")}:${mins
    .toString()
    .padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
}

// Font variabile
let fontWeight = 32,
  fontSlant = 0,
  fontWidth = 100;

async function updateStats() {
  try {
    const battery = await window.API.getBattery();
    const cpuLoad = await window.API.getCpuLoad();
    const mem = await window.API.getMemory();
    const timeInfo = await window.API.getTimeInfo();

    // Eventi per aggiornamenti
    window.dispatchEvent(new CustomEvent("batteryUpdate", { detail: battery }));
    window.dispatchEvent(new CustomEvent("cpuLoadUpdate", { detail: cpuLoad }));

    // CPU
    const cpuPercent = cpuLoad.currentLoad.toFixed(1);
    document.getElementById("cpu").innerText = cpuPercent;
    
    // Mappa il valore CPU per ridurre il gap visivo
    fontSlant = mapRange(parseFloat(cpuPercent), 0, 100, -15, 15);
    fontWidth = mapRange(parseFloat(cpuPercent), 0, 100, 75, 125);

    // Orario corrente - mostrare l'orario reale, non secondi totali
    let timeNow = new Date();
    const currentTimeString = `${timeNow.getHours().toString().padStart(2, "0")}:${timeNow.getMinutes().toString().padStart(2, "0")}:${timeNow.getSeconds().toString().padStart(2, "0")}`;
    document.getElementById("time").innerText = currentTimeString;
  } catch (err) {
    console.error("Errore nel caricamento statistiche:", err);
  }
}

async function showMouseCoords() {
  const pos = await window.API.getMousePosition();
  document.getElementById("mouse-coords").innerText = `X: ${pos.x}, Y: ${pos.y}`;
  // Usa una scala più graduale per ridurre il gap
  fontWeight = mapRange(pos.x, 0, 1500, 200, 900);
}

function mapRange(value, a, b, c, d) {
  value = (value - a) / (b - a);
  return c + value * (d - c);
}

setInterval(showMouseCoords, 10);
setInterval(updateStats, 500);
updateStats();
