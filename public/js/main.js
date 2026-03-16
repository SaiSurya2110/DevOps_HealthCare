// HHC Dashboard — main.js

// Auto-dismiss flash messages
document.querySelectorAll('.flash').forEach(el => {
  setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity 0.5s'; setTimeout(() => el.remove(), 500); }, 5000);
});

// Animate KPI values on load
document.querySelectorAll('.kpi-value').forEach(el => {
  const raw = el.textContent.trim();
  const num = parseFloat(raw.replace(/[^0-9.]/g, ''));
  if (!isNaN(num) && num > 0 && num < 100000) {
    let start = 0;
    const duration = 800;
    const suffix = raw.replace(/[0-9.]/g, '').trim();
    const step = num / (duration / 16);
    const timer = setInterval(() => {
      start = Math.min(start + step, num);
      el.textContent = Number.isInteger(num) ? Math.round(start) + (suffix ? ' ' + suffix : '') : start.toFixed(2) + (suffix ? ' ' + suffix : '');
      if (start >= num) clearInterval(timer);
    }, 16);
  }
});
