(function () {
  function updateClock() {
    const now = new Date();
    const hours = now.getHours();
    const minutes = now.getMinutes();
    const seconds = now.getSeconds();

    const remainingHours = 23 - hours;
    const remainingMinutes = (23 - hours) * 60 + (59 - minutes);
    const remainingSeconds = remainingMinutes * 60 + (59 - seconds);

    // Percentuali di tempo rimanente
    const hoursPercent = (remainingHours / 24) * 100;
    const minutesPercent = (remainingMinutes / 1440) * 100;
    const secondsPercent = (remainingSeconds / 86400) * 100;

    // Aggiorna altezze
    document.getElementById("hours").style.height = `${hoursPercent}%`;
    document.getElementById("minutes").style.height = `${minutesPercent}%`;
    document.getElementById("seconds").style.height = `${secondsPercent}%`;

    // Formattazione numeri con rimozione zeri iniziali
    document.getElementById("hours-number").textContent = remainingHours.toString().padStart(2, '0');
    
    // Minuti: rimuovi zeri se < 1000
    const minutesText = remainingMinutes < 1000 
      ? remainingMinutes.toString() 
      : remainingMinutes.toString().padStart(4, '0');
    document.getElementById("minutes-number").textContent = minutesText;
    
    // Secondi: rimuovi zeri se < 10000  
    const secondsText = remainingSeconds < 10000 
      ? remainingSeconds.toString() 
      : remainingSeconds.toString().padStart(5, '0');
    document.getElementById("seconds-number").textContent = secondsText;
  }

  window.addEventListener("cpuLoadUpdate", (e) => {
    const data = e.detail;
    const wrap = document.querySelector(".wrap");
    const dataValue = mapRange(data.currentLoad, 0, 50, 35, 50); 
    wrap.style.gap = `${dataValue}px`;
    
    const lines = document.querySelectorAll(".line");
    if (data.currentLoad > 20) {
      const intensity = mapRange(data.currentLoad, 20, 50, 3, 15);
      lines.forEach(line => {
        line.style.filter = `blur(${intensity * 0.10}px)`;
        line.style.transform = 'translateX(-50%)';
      });
    } else {
      lines.forEach(line => {
        line.style.filter = 'none';
        line.style.transform = 'translateX(-50%)';
      });
    }
  });

  function mapRange(value, min, max, minOut, maxOut) {
    return ((value - min) / (max - min)) * (maxOut - minOut) + minOut;
  }

  updateClock();
  setInterval(updateClock, 1000);
})();
