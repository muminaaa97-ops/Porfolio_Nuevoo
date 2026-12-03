/* ============================================
   PORTFOLIO MORENA GILL — js/script.js
   ────────────────────────────────────────────
   1. Reloj de la barra superior
   2. Ventanas (abrir, cerrar, traer al frente)
   3. Dock (nombre del programa + rebote)
   4. Arrastrar ventanas
   5. Formulario de contacto
   6. QR para abrir proyectos en el celular
   ============================================ */

/* ---------- 1. RELOJ EN VIVO ---------- */
function updateClock() {
  const now = new Date();
  const days = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  const day = days[now.getDay()];
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  document.getElementById('clock').textContent = `${day} ${hours}:${minutes}`;
}
setInterval(updateClock, 1000);
updateClock();

/* ---------- 2. CONTROL DE VENTANAS ---------- */
let highestZ = 20;

function bringToFront(win) {
  highestZ++;
  win.style.zIndex = highestZ;
}

function openWindow(id) {
  const win = document.getElementById(id);
  win.classList.add('active');
  bringToFront(win);

  // La vista previa del CV se carga recién al abrir la ventana
  const lazyFrame = win.querySelector('iframe[data-src]');
  if (lazyFrame && !lazyFrame.getAttribute('src')) {
    lazyFrame.src = lazyFrame.dataset.src;
  }
}

function closeWindow(id) {
  document.getElementById(id).classList.remove('active');
}

// Si la ventana ya está abierta la cierra; si está cerrada la abre
function toggleWindow(id) {
  const win = document.getElementById(id);
  if (!win) return;
  if (win.classList.contains('active')) {
    closeWindow(id);
  } else {
    openWindow(id);
  }
}

// Al hacer clic en cualquier ventana, pasa adelante
document.querySelectorAll('.window').forEach(win => {
  win.addEventListener('mousedown', () => bringToFront(win));
});

// Maximizar / restaurar con el puntito verde (o doble clic en la barra)
function toggleMaximize(dot) {
  const win = dot && dot.closest('.window');
  if (!win) return;
  bringToFront(win);
  win.classList.toggle('maximized');
}

document.querySelectorAll('.window-header').forEach(header => {
  header.addEventListener('dblclick', () => {
    const dot = header.querySelector('.dot-max');
    if (dot) toggleMaximize(dot);
  });
});

/* ---------- 3. DOCK: NOMBRE DEL PROGRAMA + REBOTE ---------- */
function dockClick(item, windowId) {
  // Un clic abre la ventana; otro clic sobre el mismo ícono la cierra
  toggleWindow(windowId);

  // Rebote del ícono
  item.classList.remove('bounce');
  void item.offsetWidth; // reinicia la animación
  item.classList.add('bounce');

  // Mostrar el nombre del programa por un momento
  const label = item.querySelector('.dock-label');
  if (label) {
    label.classList.add('visible');
    clearTimeout(label._timeout);
    label._timeout = setTimeout(() => label.classList.remove('visible'), 1500);
  }
}

/* ---------- 4. ARRASTRAR VENTANAS ---------- */
let activeWin = null;
let offsetX = 0, offsetY = 0;

function dragStart(e, id) {
  activeWin = document.getElementById(id);
  if (!activeWin || activeWin.classList.contains('maximized')) {
    activeWin = null;
    return;
  }
  bringToFront(activeWin);
  offsetX = e.clientX - activeWin.offsetLeft;
  offsetY = e.clientY - activeWin.offsetTop;
}

document.addEventListener('mousemove', (e) => {
  if (!activeWin) return;
  activeWin.style.left = (e.clientX - offsetX) + 'px';
  activeWin.style.top = (e.clientY - offsetY) + 'px';
});

document.addEventListener('mouseup', () => {
  activeWin = null;
});

/* ---------- 5. FORMULARIO DE CONTACTO ---------- */
const CONTACT_EMAIL = 'gillmorena266@gmail.com';

// Completar con el número de WhatsApp en formato internacional (ej: '5491122334455')
const WHATSAPP_NUMBER = '5491131736942';

// El botón de WhatsApp se activa solo cuando hay número cargado
const waBtn = document.getElementById('wa-btn');
if (waBtn) {
  if (WHATSAPP_NUMBER) {
    const saludo = encodeURIComponent('Hola Morena! Te escribo desde tu portfolio.');
    waBtn.href = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + saludo;
  } else {
    waBtn.style.display = 'none';
  }
}

async function enviarMensaje(e) {
  e.preventDefault();

  const form = e.target;
  const feedback = document.getElementById('msg-feedback');
  const btn = form.querySelector('button[type="submit"]');
  const textoOriginal = btn.textContent;

  const payload = {
    name: form.nombre.value.trim(),
    email: form.correo.value.trim(),
    message: form.mensaje.value.trim(),
    _subject: 'Nuevo mensaje desde el portfolio de Morena',
    _template: 'table',
    _captcha: 'false'
  };

  btn.disabled = true;
  btn.textContent = 'Enviando...';
  feedback.style.display = 'none';

  try {
    const res = await fetch('https://formsubmit.co/ajax/' + CONTACT_EMAIL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!res.ok) throw new Error('HTTP ' + res.status);

    feedback.textContent = '¡Mensaje enviado! Gracias por contactarte 💌';
    feedback.style.color = '#198754';
    form.reset();
  } catch (err) {
    feedback.textContent = 'No se pudo enviar. Probá de nuevo o escribime a ' + CONTACT_EMAIL;
    feedback.style.color = '#B42318';
  } finally {
    feedback.style.display = 'block';
    btn.disabled = false;
    btn.textContent = textoOriginal;
  }
}

/* ---------- 6. QR PARA ABRIR PROYECTOS EN EL CELULAR ---------- */
function showQR(nombre, url) {
  const overlay = document.getElementById('qr-overlay');
  const box = document.getElementById('qr-canvas');

  document.getElementById('qr-project').textContent = nombre;
  document.getElementById('qr-url').textContent = url.replace(/^https?:\/\//, '').replace(/\/$/, '');
  document.getElementById('qr-link').href = url;

  // Limpio el QR anterior
  box.innerHTML = '';

  if (typeof QRCode !== 'undefined') {
    new QRCode(box, {
      text: url,
      width: 190,
      height: 190,
      colorDark: '#1E1E1E',
      colorLight: '#FFFFFF',
      correctLevel: QRCode.CorrectLevel.M
    });
  } else {
    // Respaldo por si la librería no cargó (necesita internet)
    const img = document.createElement('img');
    img.alt = 'QR de ' + nombre;
    img.src = 'https://api.qrserver.com/v1/create-qr-code/?size=190x190&data=' + encodeURIComponent(url);
    box.appendChild(img);
  }

  overlay.classList.add('open');
}

function closeQR() {
  document.getElementById('qr-overlay').classList.remove('open');
}

/* ---------- 7. CREDENCIALES DE PROYECTOS ---------- */
const CREDENTIALS = {
  rotiseria: {
    title: '🔐 Credenciales — Rotisería',
    accounts: [
      { role: 'Administrador', user: 'admin@rotiseria.com', pass: 'Admin2026' },
      { role: 'Cajero',        user: 'cajero@rotiseria.com', pass: 'Cajero2026' },
      { role: 'Cocina',        user: 'cocina@rotiseria.com', pass: 'Cocina2026' },
      { role: 'Pantalla TV',   user: 'tv@gmail.com',         pass: 'tv1234' }
    ],
    note: ''
  },
  bienestar: {
    title: '🔐 Credenciales — Bienestar Digital',
    accounts: [
      { role: 'Usuario de prueba', user: 'usuario1@gmail.com', pass: 'usuario1234', pin: '1234' }
    ],
    note: 'También podés crear una cuenta nueva libremente: no hacen falta credenciales exactas para ingresar.'
  }
};

function makeCredLine(label, value) {
  const line = document.createElement('div');
  line.className = 'cred-line';

  const key = document.createElement('span');
  key.className = 'cred-key';
  key.textContent = label;

  const val = document.createElement('code');
  val.className = 'cred-value';
  val.textContent = value;

  const copy = document.createElement('button');
  copy.type = 'button';
  copy.className = 'cred-copy';
  copy.textContent = '📋';
  copy.title = 'Copiar ' + label.toLowerCase();
  copy.addEventListener('click', () => copyCredential(value, copy));

  line.append(key, val, copy);
  return line;
}

async function copyCredential(value, btn) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(value);
    } else {
      const temp = document.createElement('textarea');
      temp.value = value;
      temp.style.position = 'fixed';
      temp.style.opacity = '0';
      document.body.appendChild(temp);
      temp.select();
      document.execCommand('copy');
      temp.remove();
    }
    btn.textContent = '✓';
    setTimeout(() => { btn.textContent = '📋'; }, 1200);
  } catch (err) {
    btn.textContent = '✕';
    setTimeout(() => { btn.textContent = '📋'; }, 1200);
  }
}

function showCredentials(key) {
  const data = CREDENTIALS[key];
  if (!data) return;

  document.getElementById('credentials-title').textContent = data.title;
  const list = document.getElementById('credentials-list');
  list.innerHTML = '';

  data.accounts.forEach(account => {
    const card = document.createElement('div');
    card.className = 'cred-card';

    const role = document.createElement('span');
    role.className = 'cred-role';
    role.textContent = account.role;
    card.appendChild(role);

    card.appendChild(makeCredLine('Email', account.user));
    card.appendChild(makeCredLine('Contraseña', account.pass));
    if (account.pin) card.appendChild(makeCredLine('PIN', account.pin));

    list.appendChild(card);
  });

  const note = document.getElementById('credentials-note');
  note.textContent = data.note;
  note.style.display = data.note ? 'block' : 'none';

  document.getElementById('credentials-overlay').classList.add('open');
}

function closeCredentials() {
  document.getElementById('credentials-overlay').classList.remove('open');
}

// Cerrar con la tecla Escape
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeQR();
    closeCredentials();
  }
});
