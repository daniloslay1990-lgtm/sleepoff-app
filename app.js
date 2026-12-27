// Navegación entre vistas
document.querySelectorAll(".nav-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(`view-${btn.dataset.view}`).classList.add("active");
  });
});

// Alarma inversa
let entradaMin = 7 * 60;
const fmt = (mins) => {
  const m = ((mins % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};

const calcAlarma = () => {
  const meta = parseFloat(document.getElementById("meta-sueno").value);
  const traslado = parseInt(document.getElementById("traslado").value, 10);
  const despertar = entradaMin - traslado;
  const limite = despertar - meta * 60;
  const aviso = limite - 45;

  document.getElementById("entrada-display").textContent = fmt(entradaMin);
  document.getElementById("hora-entrada-res").textContent = fmt(entradaMin);
  document.getElementById("meta-display").textContent = `${meta} h`;
  document.getElementById("hora-despertar").textContent = fmt(despertar);
  document.getElementById("hora-limite").textContent = fmt(limite);
  document.getElementById("aviso-texto").innerHTML =
    `Te avisaremos a las <strong>${fmt(aviso)}</strong> (45 min antes).`;
};

document.getElementById("btn-minus").onclick = () => { entradaMin -= 60; calcAlarma(); };
document.getElementById("btn-plus").onclick = () => { entradaMin += 60; calcAlarma(); };
document.getElementById("meta-sueno").oninput = calcAlarma;
document.getElementById("traslado").onchange = calcAlarma;
calcAlarma();

// Nota rápida de cierre (localStorage)
const NOTA_KEY = "sleepoff_nota_cierre";
const notaEl = document.getElementById("nota-cierre");
const btnNota = document.getElementById("btn-guardar-nota");
const msgNota = document.getElementById("nota-guardada-msg");

const cargarNotaCierre = () => {
  const guardada = localStorage.getItem(NOTA_KEY);
  if (guardada) {
    notaEl.value = guardada;
    msgNota.textContent = "Última nota guardada en este navegador.";
  }
};

const guardarNotaCierre = () => {
  localStorage.setItem(NOTA_KEY, notaEl.value.trim());
  msgNota.textContent = "Nota guardada.";
};

btnNota.onclick = guardarNotaCierre;
cargarNotaCierre();

// Cierre por voz (simulación + prioridades en localStorage)
let timerId = null;
let restante = 30;
document.getElementById("btn-grabar").onclick = () => {
  const estado = document.getElementById("estado-grabacion");
  const timerEl = document.getElementById("timer");
  if (timerId) {
    clearInterval(timerId);
    timerId = null;
    restante = 30;
    timerEl.textContent = "0:30";
    estado.textContent = "Simulación detenida.";
    return;
  }
  estado.textContent = "Grabando cierre (simulación)...";
  timerId = setInterval(() => {
    restante -= 1;
    timerEl.textContent = `0:${String(restante).padStart(2, "0")}`;
    if (restante <= 0) {
      clearInterval(timerId);
      timerId = null;
      restante = 30;
      guardarNotaCierre();
      estado.textContent = "Cierre guardado. Revisa tus prioridades.";
    }
  }, 1000);
};

const STORAGE_KEY = "sleepoff_prioridades";
let prioridades = JSON.parse(localStorage.getItem(STORAGE_KEY) || '["Informe de Estadística","Repasar capítulo 4"]');

const renderPrio = () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(prioridades));
  const ul = document.getElementById("lista-prio");
  ul.innerHTML = "";
  prioridades.forEach((txt, i) => {
    const li = document.createElement("li");
    li.className = "prio-item";
    li.innerHTML = `<span>${i + 1}. ${txt}</span><button title="Eliminar">✕</button>`;
    li.querySelector("button").onclick = () => {
      prioridades.splice(i, 1);
      renderPrio();
    };
    ul.appendChild(li);
  });
  document.getElementById("contador-prio").textContent = `${prioridades.length} / 3`;
};

document.getElementById("btn-add-prio").onclick = () => {
  const input = document.getElementById("input-prio");
  const val = input.value.trim();
  if (!val || prioridades.length >= 3) return;
  prioridades.push(val);
  input.value = "";
  renderPrio();
};
renderPrio();

// Panel semanal
const datos = [
  { d: "Lun", h: 6.5 }, { d: "Mar", h: 5 }, { d: "Mié", h: 7.5 },
  { d: "Jue", h: 4.5 }, { d: "Vie", h: 6 }, { d: "Sáb", h: 8.5 }, { d: "Dom", h: 7 }
];
const bars = document.getElementById("bars");
datos.forEach(({ d, h }) => {
  const col = document.createElement("div");
  col.className = "bar-col";
  const pct = Math.min(100, (h / 9) * 100);
  col.innerHTML = `<small>${h}</small><div class="bar ${h >= 7 ? "ok" : ""}" style="height:${pct}%"></div><span>${d}</span>`;
  bars.appendChild(col);
});

// Chips de pausa visual
document.querySelectorAll(".chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    document.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
    chip.classList.add("active");
  });
});
