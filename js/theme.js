// Runs before the page is drawn so a saved theme never flashes
document.documentElement.classList.add('js');
try {
  if (localStorage.getItem('theme') === 'dark') document.documentElement.dataset.theme = 'dark';
} catch (e) { /* storage blocked: stay with the light theme */ }
