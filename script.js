// ============================
// CARGA DE DATOS DESDE data.json
// ============================
async function loadData() {
  try {
    const res = await fetch('data.json');
    if (!res.ok) throw new Error('No se pudo cargar data.json');
    const data = await res.json();
    renderData(data);
    setupCopy(data.contract);
    setupFadeIn();
  } catch (err) {
    console.error(err);
    // Fallback: si data.json falla, al menos activamos fade-in
    setupFadeIn();
  }
}

// ============================
// RELLENAR EL DOM CON LOS DATOS
// ============================
function renderData(d) {
  // CA
  document.querySelectorAll('[data-ca]').forEach(el => el.textContent = d.contract);
  document.querySelectorAll('[data-ca-short]').forEach(el => el.textContent = d.contractShort);

  // Estado actual
  document.querySelector('[data-holders]').textContent = d.holders;
  document.querySelector('[data-liq-sol]').textContent = d.liquiditySol;
  document.querySelector('[data-liq-usd]').textContent = d.liquidityUsd;
  document.querySelector('[data-pair]').textContent = d.pair;
  document.querySelector('[data-network]').textContent = d.network;
  document.querySelectorAll('[data-last-update]').forEach(el => el.textContent = d.lastUpdate);

  // Tokenomics
  document.querySelector('[data-total-supply]').textContent = d.totalSupply;
  document.querySelector('[data-circ-supply]').textContent = d.circulatingSupply;
  document.querySelector('[data-creator-alloc]').textContent = d.creatorAllocation;
  document.querySelector('[data-tax]').textContent = d.tax;
  document.querySelector('[data-mint-freeze]').textContent = d.mintFreeze;

  // Enlaces
  document.querySelectorAll('[data-link="solscan"]').forEach(a => a.href = d.links.solscan);
  document.querySelectorAll('[data-link="dexscreener"]').forEach(a => a.href = d.links.dexscreener);
  document.querySelectorAll('[data-link="x"]').forEach(a => a.href = d.links.x);
  document.querySelectorAll('[data-link="telegram"]').forEach(a => a.href = d.links.telegram);

  // Updates (changelog dinámico)
  const list = document.querySelector('[data-updates-list]');
  if (list && Array.isArray(d.updates)) {
    list.innerHTML = d.updates
      .map(u => `<li><time>${u.date}</time><span>${u.text}</span></li>`)
      .join('');
  }
}

// ============================
// COPIAR CONTRATO
// ============================
function setupCopy(CA) {
  function copy(btn) {
    const original = btn.textContent;
    const done = () => {
      btn.textContent = 'Copied!';
      setTimeout(() => { btn.textContent = original; }, 2000);
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(CA).then(done).catch(() => fallback(btn, done));
    } else {
      fallback(btn, done);
    }
  }
  function fallback(btn, done) {
    const ta = document.createElement('textarea');
    ta.value = CA;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); done(); } catch (e) {}
    document.body.removeChild(ta);
  }
  document.querySelectorAll('[data-copy-ca]').forEach(btn => {
    btn.addEventListener('click', () => copy(btn));
  });
}

// ============================
// FADE-IN AL SCROLL
// ============================
function setupFadeIn() {
  const fades = document.querySelectorAll('.fade');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    fades.forEach(el => io.observe(el));
  } else {
    fades.forEach(el => el.classList.add('visible'));
  }
}

// Arrancar
document.addEventListener('DOMContentLoaded', loadData);