const timer = document.querySelector("[data-event-date]");
const guestCountInput = document.querySelector("[data-guest-count]");
const guestList = document.querySelector("[data-guest-list]");
const rsvpForm = document.querySelector("[data-rsvp-form]");
const formMessage = document.querySelector("[data-form-message]");
const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxm1zCk7IGyU1p3DGGnBJs30ggLlNaAKxzrLslKszBdhP5AK_XXi9rvZwfUfcCcasBmpQ/exec";
const SUBMIT_FRAME_NAME = "google-sheets-submit-frame";

function pad(value) {
  return String(value).padStart(2, "0");
}

function updateCountdown() {
  if (!timer) return;

  const target = new Date(timer.dataset.eventDate).getTime();
  const distance = Math.max(target - Date.now(), 0);
  const days = Math.floor(distance / 86400000);
  const hours = Math.floor((distance % 86400000) / 3600000);
  const minutes = Math.floor((distance % 3600000) / 60000);
  const seconds = Math.floor((distance % 60000) / 1000);

  timer.querySelector("[data-days]").textContent = pad(days);
  timer.querySelector("[data-hours]").textContent = pad(hours);
  timer.querySelector("[data-minutes]").textContent = pad(minutes);
  timer.querySelector("[data-seconds]").textContent = pad(seconds);
}

function getGuestCount() {
  const parsed = Number.parseInt(guestCountInput.value, 10);
  if (Number.isNaN(parsed)) return 1;
  return Math.min(Math.max(parsed, 1), 8);
}

function createGuestCard(index) {
  const fieldset = document.createElement("fieldset");
  fieldset.className = "guest-card";

  const legend = document.createElement("legend");
  legend.textContent = `Invitado ${index + 1}`;

  const fields = document.createElement("div");
  fields.className = "guest-fields";

  const firstNameLabel = document.createElement("label");
  firstNameLabel.className = "field";
  firstNameLabel.innerHTML = `
    <span>Nombre</span>
    <input type="text" name="guest_${index}_name" autocomplete="given-name" required />
  `;

  const lastNameLabel = document.createElement("label");
  lastNameLabel.className = "field";
  lastNameLabel.innerHTML = `
    <span>Apellido</span>
    <input type="text" name="guest_${index}_lastname" autocomplete="family-name" required />
  `;

  const mealLabel = document.createElement("label");
  mealLabel.className = "field meal-field";
  mealLabel.innerHTML = `
    <span>Requerimiento o alergia en la alimentacion</span>
    <textarea
      name="guest_${index}_food"
      rows="3"
      placeholder="Sin restricciones, alergia, vegetariano, celiaco u otra indicacion."
    ></textarea>
  `;

  fields.append(firstNameLabel, lastNameLabel, mealLabel);
  fieldset.append(legend, fields);

  return fieldset;
}

function renderGuestFields() {
  if (!guestCountInput || !guestList) return;

  const count = getGuestCount();
  guestCountInput.value = count;
  guestList.replaceChildren();

  for (let index = 0; index < count; index += 1) {
    guestList.append(createGuestCard(index));
  }
}

function submitToGoogleSheets(payload) {
  let frame = document.querySelector(`[name="${SUBMIT_FRAME_NAME}"]`);

  if (!frame) {
    frame = document.createElement("iframe");
    frame.name = SUBMIT_FRAME_NAME;
    frame.hidden = true;
    document.body.append(frame);
  }

  const payloadParam = encodeURIComponent(JSON.stringify(payload));
  const submitUrl = `${GOOGLE_SCRIPT_URL}?payload=${payloadParam}`;
  const beacon = new Image();

  beacon.src = submitUrl;
  frame.src = submitUrl;

  return submitUrl;
}

if (timer) {
  updateCountdown();
  setInterval(updateCountdown, 1000);
}

if (guestCountInput) {
  renderGuestFields();
  guestCountInput.addEventListener("input", renderGuestFields);
}

if (rsvpForm) {
  rsvpForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const count = getGuestCount();
    const label = count === 1 ? "persona" : "personas";
    const formData = new FormData(rsvpForm);
    const guests = Array.from({ length: count }, (_, index) => ({
      name: formData.get(`guest_${index}_name`),
      lastname: formData.get(`guest_${index}_lastname`),
      food: formData.get(`guest_${index}_food`) || "Sin restricciones",
    }));

    const payload = {
      couple: "Lola y Juan",
      guestCount: count,
      guests,
      submittedAt: new Date().toISOString(),
    };

    if (!GOOGLE_SCRIPT_URL) {
      console.table(guests);
      formMessage.textContent = `Modo prueba: confirmacion lista para ${count} ${label}.`;
      return;
    }

    formMessage.textContent = "Enviando confirmacion...";

    const submitUrl = submitToGoogleSheets(payload);
    rsvpForm.reset();
    renderGuestFields();
    formMessage.innerHTML = `
      Gracias, enviamos la confirmacion para ${count} ${label}.
      <a href="${submitUrl}" target="_blank" rel="noreferrer">Reintentar envio</a>
    `;
  });
}
