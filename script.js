const API_URL = 'https://jsonplaceholder.typicode.com/users';

const statusEl = document.getElementById('status');
const usersGrid = document.getElementById('usersGrid');
const reloadBtn = document.getElementById('reload');
const searchInput = document.getElementById('search');

let usersCache = [];

async function fetchUsers() {
  try {
    setStatus('Yuklanmoqda…');
    usersGrid.innerHTML = '';
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error(`Server javobi: ${res.status}`);
    const data = await res.json();
    usersCache = data;
    renderUsers(data);
    setStatus(`Topildi: ${data.length} foydalanuvchi.`);
  } catch (err) {
    console.error(err);
    setStatus('Xatolik: ' + err.message);
    usersGrid.innerHTML = `
      <div style="grid-column: 1/-1; text-align:center;">
        Maʼlumotni olishda muammo 😢 
        <br>
        <button id="tryAgain">Qayta urinish</button>
      </div>`;
    document.getElementById('tryAgain').addEventListener('click', fetchUsers);
  }
}

function setStatus(text) {
  statusEl.textContent = text;
}

function renderUsers(users) {
  if (!users.length) {
    usersGrid.innerHTML = `<p style="grid-column:1/-1;">Foydalanuvchi topilmadi.</p>`;
    return;
  }
  usersGrid.innerHTML = users.map(u => {
    const addr = `${u.address.suite}, ${u.address.street}, ${u.address.city}`;
    return `
      <div class="user-card">
        <h3>${escapeHtml(u.name)}</h3>
        <small>${escapeHtml(u.company?.name ?? '')}</small>
        <p><b>Username:</b> ${escapeHtml(u.username)}</p>
        <p><b>Email:</b> <a href="mailto:${escapeHtml(u.email)}">${escapeHtml(u.email)}</a></p>
        <p><b>Manzil:</b> ${escapeHtml(addr)}</p>
        <p><b>Tel:</b> ${escapeHtml(u.phone)}</p>
      </div>
    `;
  }).join('');
}

function escapeHtml(str) {
  if (typeof str !== 'string') return '';
  return str.replace(/[&<>"'`]/g, m => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;', '`':'&#96;'
  }[m]));
}

function onSearch() {
  const q = searchInput.value.trim().toLowerCase();
  if (!q) {
    renderUsers(usersCache);
    setStatus(`Topildi: ${usersCache.length} foydalanuvchi.`);
    return;
  }
  const filtered = usersCache.filter(u =>
    u.name.toLowerCase().includes(q) ||
    u.username.toLowerCase().includes(q) ||
    u.email.toLowerCase().includes(q)
  );
  renderUsers(filtered);
  setStatus(`Qidiruv: ${filtered.length} ta topildi (soʻrov: "${q}")`);
}

reloadBtn.addEventListener('click', fetchUsers);
searchInput.addEventListener('input', debounce(onSearch, 300));

function debounce(fn, ms=200){
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(()=>fn(...args), ms);
  };
}

fetchUsers();
