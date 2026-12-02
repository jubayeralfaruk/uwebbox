(function () {
  // Set your target launch date in ISO-8601 format (defaults to 30 days from first load).
  const STORAGE_KEY = "uwebbox_launch_target";
  const DEFAULT_DAYS_AHEAD = 30;

  function getLaunchDate() {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = new Date(saved);
        if (!Number.isNaN(parsed.getTime())) {
          return parsed;
        }
      }
      const target = new Date(Date.now() + DEFAULT_DAYS_AHEAD * 24 * 60 * 60 * 1000);
      window.localStorage.setItem(STORAGE_KEY, target.toISOString());
      return target;
    } catch {
      return new Date(Date.now() + DEFAULT_DAYS_AHEAD * 24 * 60 * 60 * 1000);
    }
  }

  const launchDate = getLaunchDate();
  const daysEl = document.getElementById("days");
  const hoursEl = document.getElementById("hours");
  const minutesEl = document.getElementById("minutes");
  const secondsEl = document.getElementById("seconds");
  const yearEl = document.getElementById("year");

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  function pad(value) {
    return String(Math.max(0, value)).padStart(2, "0");
  }

  function updateCountdown() {
    const diff = launchDate.getTime() - Date.now();
    if (diff <= 0) {
      daysEl.textContent = "00";
      hoursEl.textContent = "00";
      minutesEl.textContent = "00";
      secondsEl.textContent = "00";
      return;
    }

    const totalSeconds = Math.floor(diff / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    daysEl.textContent = pad(days);
    hoursEl.textContent = pad(hours);
    minutesEl.textContent = pad(minutes);
    secondsEl.textContent = pad(seconds);
  }

  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  const form = document.getElementById("notify-form");
  const emailInput = document.getElementById("email-input");
  const statusEl = document.getElementById("form-status");

  if (form && emailInput && statusEl) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const email = emailInput.value.trim();

      if (!email || !emailInput.checkValidity()) {
        statusEl.textContent = "Please enter a valid email address.";
        statusEl.className = "form-status form-status--error";
        emailInput.focus();
        return;
      }

      // Replace this client-side confirmation with a fetch() call to your backend or form endpoint.
      statusEl.textContent = `Thanks! ${email} is noted — we'll be in touch when we launch.`;
      statusEl.className = "form-status form-status--success";
      form.reset();
    });
  }
})();
