(() => {
  const dataLayer = window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { dataLayer.push(arguments); };
  window.gtag('js', new Date());

  // Carga los dos contenedores compartidos en todas las páginas del sitio.
  ['GTM-MJTC49D4', 'GTM-TC8T4P2D'].forEach((containerId) => {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtm.js?id=${containerId}`;
    script.dataset.gtmContainer = containerId;
    document.head.appendChild(script);
  });

  // Si la página tiene el punto de inserción, carga también la cabecera común.
  const loadHeader = () => {
    const slot = document.getElementById('site-header-slot');
    if (!slot) return;
    fetch('/header.html')
      .then((response) => {
        if (!response.ok) throw new Error(`No se pudo cargar la cabecera: ${response.status}`);
        return response.text();
      })
      .then((html) => {
        slot.innerHTML = html;
        const pageLabel = slot.querySelector('[data-current-page]');
        if (pageLabel) pageLabel.textContent = slot.dataset.page || 'Sección';
        slot.querySelectorAll('[data-page-link]').forEach((link) => {
          if (link.dataset.pageLink === slot.dataset.page) link.setAttribute('aria-current', 'page');
        });
      })
      .catch((error) => console.error('Error al cargar la cabecera común:', error));
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadHeader, { once: true });
  } else {
    loadHeader();
  }
})();