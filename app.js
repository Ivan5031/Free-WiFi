const $ = id => document.getElementById(id);
const configured = Boolean(
  window.SUPABASE_URL &&
  window.SUPABASE_ANON_KEY &&
  !window.SUPABASE_URL.includes("ВСТАВЬТЕ") &&
  !window.SUPABASE_ANON_KEY.includes("ВСТАВЬТЕ")
);
const db = configured
  ? window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY)
  : null;

function show(which) {
  ["home", "resident", "guest"].forEach(id => $(id).classList.toggle("hidden", id !== which));
}
window.show = show;

$("apt").addEventListener("input", () => {
  const is46 = $("apt").value === "46";
  $("apt46").classList.toggle("hidden", !is46);
  $("aptPassword").required = is46;
});

function message(id, text, ok = false) {
  const el = $(id);
  el.textContent = text;
  el.className = "status " + (ok ? "ok" : "err");
}
function busy(id, on, normalText) {
  $(id).disabled = on;
  $(id).textContent = on ? "Отправка…" : normalText;
}

$("residentForm").addEventListener("submit", async event => {
  event.preventDefault();
  if (!db) {
    message("residentStatus", "Не настроено подключение к базе данных.");
    return;
  }

  const first_name = $("first").value.trim();
  const last_name = $("last").value.trim();
  const apartment_no = Number($("apt").value);
  const entrance_no = Number($("entrance").value);
  if (!first_name || !last_name || !Number.isInteger(apartment_no) ||
      apartment_no < 1 || apartment_no > 9999 || ![1, 2].includes(entrance_no)) {
    message("residentStatus", "Проверьте заполнение полей.");
    return;
  }

  busy("residentSubmit", true, "Зарегистрироваться");
  try {
    const { data, error } = await db.functions.invoke("submit-registration", {
      body: {
        kind: "resident",
        first_name,
        last_name,
        apartment_no,
        entrance_no,
        password: apartment_no === 46 ? $("aptPassword").value : undefined
      }
    });
    if (error) throw error;
    if (!data?.success) throw new Error(data?.error || "Не удалось отправить заявку.");
    message("residentStatus", "Регистрация завершена! Вы автоматически добавлены в список доступа.", true);
    $("residentForm").reset();
    $("apt46").classList.add("hidden");
    $("aptPassword").required = false;
  } catch (error) {
    message("residentStatus", error.message || "Не удалось отправить регистрацию. Попробуйте ещё раз.");
  } finally {
    busy("residentSubmit", false, "Зарегистрироваться");
  }
});

$("guestForm").addEventListener("submit", async event => {
  event.preventDefault();
  if (!db) {
    message("guestStatus", "Не настроено подключение к базе данных.");
    return;
  }
  const phone = $("phone").value.trim();
  if (phone.length < 7 || phone.length > 24) {
    message("guestStatus", "Введите корректный номер телефона.");
    return;
  }

  busy("guestSubmit", true, "Продолжить");
  try {
    const { data, error } = await db.functions.invoke("submit-registration", {
      body: { kind: "guest", phone }
    });
    if (error) throw error;
    if (!data?.success) throw new Error(data?.error || "Не удалось отправить заявку.");
    message("guestStatus", "Регистрация завершена! Вы автоматически добавлены в список гостей.", true);
    $("guestForm").reset();
  } catch (error) {
    message("guestStatus", error.message || "Не удалось отправить номер. Попробуйте ещё раз.");
  } finally {
    busy("guestSubmit", false, "Продолжить");
  }
});
