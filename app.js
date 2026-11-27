// Демонстрационный интерфейс. Здесь намеренно нет настоящего пароля квартиры
// и нет выдачи доступа в Keenetic: для этого нужен защищённый сервер/RADIUS.
const STORAGE_KEY = "wyndra-demo-residents";
const readRecords = () => { try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); } catch { return []; } };
const saveRecords = rows => localStorage.setItem(STORAGE_KEY, JSON.stringify(rows));

const residentForm = document.querySelector("#resident-form");
if (residentForm) {
  residentForm.addEventListener("submit", event => {
    event.preventDefault();
    const data = new FormData(residentForm);
    const resident = {
      firstName: String(data.get("firstName") || "").trim(),
      lastName: String(data.get("lastName") || "").trim(),
      apartment: String(data.get("apartment") || "").trim(),
      entrance: String(data.get("entrance") || "1"),
      createdAt: new Date().toISOString()
    };
    if (!resident.firstName || !resident.lastName || !resident.apartment) return;
    sessionStorage.setItem("wyndra-pending-resident", JSON.stringify(resident));
    if (resident.apartment === "46") location.href = "apartment46.html";
    else {
      saveRecords([resident, ...readRecords()]);
      alert("Демо: заявка сохранена в этом браузере. Реальное подключение ещё не настроено.");
    }
  });
}

const passwordForm = document.querySelector("#apartment-password-form");
if (passwordForm) {
  passwordForm.addEventListener("submit", event => {
    event.preventDefault();
    // Пароль нельзя проверять в статическом JS: добавьте серверный endpoint.
    const error = document.querySelector("#password-error");
    error.hidden = false;
    error.textContent = "Проверка пока не подключена. Не вводите настоящий пароль на GitHub Pages до настройки сервера.";
  });
}

const recordsBody = document.querySelector("#records");
if (recordsBody) {
  const rows = readRecords();
  document.querySelector("#total-count").textContent = rows.length;
  document.querySelector("#special-count").textContent = rows.filter(r => r.apartment === "46").length;
  recordsBody.innerHTML = rows.length ? rows.map(r => `<tr>
    <td>${escapeHtml(r.firstName)} ${escapeHtml(r.lastName)}</td>
    <td>${escapeHtml(r.apartment)}</td><td>${escapeHtml(r.entrance)}</td>
    <td>${new Date(r.createdAt).toLocaleString("ru-RU")}</td><td><span class="status">Заявка</span></td>
  </tr>`).join("") : '<tr><td colspan="5" class="empty">Пока нет заявок</td></tr>';
  document.querySelector("#clear-records").addEventListener("click", () => {
    if (confirm("Очистить демонстрационные записи в этом браузере?")) {
      saveRecords([]); location.reload();
    }
  });
}
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
}