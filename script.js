const timer = typeof document === "undefined" ? null : document.querySelector("[data-event-date]");

function pad(value) {
  return String(value).padStart(2, "0");
}

function updateCountdown() {
  if (!timer) return;

  const target = new Date(timer.dataset.eventDate).getTime();
  const now = Date.now();
  const distance = Math.max(target - now, 0);

  const days = Math.floor(distance / 86400000);
  const hours = Math.floor((distance % 86400000) / 3600000);
  const minutes = Math.floor((distance % 3600000) / 60000);
  const seconds = Math.floor((distance % 60000) / 1000);

  timer.querySelector("[data-days]").textContent = pad(days);
  timer.querySelector("[data-hours]").textContent = pad(hours);
  timer.querySelector("[data-minutes]").textContent = pad(minutes);
  timer.querySelector("[data-seconds]").textContent = pad(seconds);
}

if (timer) {
  updateCountdown();
  setInterval(updateCountdown, 1000);
}
