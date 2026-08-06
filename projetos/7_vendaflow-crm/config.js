(function () {
  const source = document.currentScript?.src || '';
  const parts = new URL(source, location.href).pathname.split('/').filter(Boolean);
  const folder = decodeURIComponent(parts.at(-2) || '');
  const config = window.BUSINESS_PROJECTS?.[folder];
  window.PORTFOLIO_PROJECT_CONFIGS = window.PORTFOLIO_PROJECT_CONFIGS || [];
  if (config && !window.PORTFOLIO_PROJECT_CONFIGS.some(item => item.folder === folder)) {
    window.PORTFOLIO_PROJECT_CONFIGS.push(config);
  }
})();
