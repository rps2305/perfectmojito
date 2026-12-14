document.getElementById('reset-consent').onclick = () => {
  const status = document.getElementById('reset-status');
  try {
    localStorage.removeItem('perfect-mojito-cookie-consent');
    status.textContent = 'Je kunt op de homepage opnieuw kiezen.';
  } catch {
    status.textContent = 'Je browser blokkeert lokale opslag.';
  }
};
