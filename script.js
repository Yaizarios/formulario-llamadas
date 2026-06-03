// Objeto global para almacenar los intervalos de tiempo de cada llamada
const cronometros = {};

document.addEventListener("DOMContentLoaded", () => {
  // Al cargar la página se muestra vacío como solicitaste. 
  // Las pestañas se crean únicamente al pulsar el botón verde.

  // Escucha el evento click del botón verde +
  const btn = document.getElementById("nuevaLlamadaBtn");
  if (btn) {
    btn.addEventListener("click", createNewCallTab);
  }
});

function obtenerSiguienteNumeroLlamada() {
  const formularios = document.querySelectorAll(".formulario-bloque");
  const numerosActivos = [];

  formularios.forEach(form => {
    const num = parseInt(form.id.replace("llamada-", ""), 10);
    if (!isNaN(num)) {
      numerosActivos.push(num);
    }
  });

  let siguienteNumero = 1;
  while (numerosActivos.includes(siguienteNumero)) {
    siguienteNumero++;
  }
  
  return siguienteNumero;
}

function createNewCallTab() {
  const numeroLlamada = obtenerSiguienteNumeroLlamada();
  const tabId = `llamada-${numeroLlamada}`;
  
  const tabsBar = document.getElementById("pestanasBar");
  const formsContainer = document.getElementById("formulariosContenedor");

  if (!tabsBar || !formsContainer) return;

  // 1. Creamos la pestaña de la barra superior (Permite el cierre)
  const tabButton = document.createElement("div");
  tabButton.className = "pestana-tab";
  tabButton.id = `btn-${tabId}`;
  tabButton.innerHTML = `
    <span>Llamada ${numeroLlamada}</span>
    <span class="cerrar-pestana" onclick="closeTab(event, '${tabId}')">×</span>
  `;
  tabButton.addEventListener("click", () => switchTab(tabId));
  
  // Para que las pestañas se mantengan ordenadas numéricamente
  insertarPestanaOrdenada(tabsBar, tabButton, numeroLlamada);

  // 2. Creamos el bloque del formulario con la sección del cronómetro incorporada
  const formContent = document.createElement("div");
  formContent.className = "formulario-bloque";
  formContent.id = tabId;
  formContent.innerHTML = `
    <div class="cronometro-contenedor">
      <span class="cronometro-tiempo" id="tiempo-${tabId}">00:00:00</span>
      <button class="cronometro-btn" id="btn-cron-html-${tabId}" onclick="alternarCronometro('${tabId}')">Pausar</button>
    </div>

    <input type="text" class="input-nombre" placeholder="Nombre y Apellidos">
    <input type="text" class="input-entidad" placeholder="Entidad">
    <input type="tel" class="input-telefono" placeholder="Teléfono">
    <input type="email" class="input-correo" placeholder="Correo Electrónico">
    
    <div class="descripcion-div" contenteditable="true"></div>
    
    <div class="botones-acciones">
      <button class="copiarBtn" onclick="copyTabContent('${tabId}')">Copiar</button>
      <button class="limpiarBtn" onclick="limpiarFormulario('${tabId}')">Limpiar</button>
    </div>
  `;
  formsContainer.appendChild(formContent);

  // 3. Inicializar y arrancar el tiempo de esta llamada en particular
  iniciarCronometro(tabId);

  // 4. Activamos la nueva llamada creada
  switchTab(tabId);
}

function insertarPestanaOrdenada(tabsBar, nuevaTab, nuevoNumero) {
  const pestañasExistentes = tabsBar.querySelectorAll(".pestana-tab");
  let insertado = false;

  for (let tab of pestañasExistentes) {
    const numTab = parseInt(tab.id.replace("btn-llamada-", ""), 10);
    if (numTab > nuevoNumero) {
      tabsBar.insertBefore(nuevaTab, tab);
      insertado = true;
      break;
    }
  }

  if (!insertado) {
    tabsBar.appendChild(nuevaTab);
  }
}

function switchTab(tabId) {
  document.querySelectorAll(".pestana-tab").forEach(t => t.classList.remove("activa"));
  document.querySelectorAll(".formulario-bloque").forEach(f => f.classList.remove("activo"));

  const targetTab = document.getElementById(`btn-${tabId}`);
  const targetForm = document.getElementById(tabId);

  if (targetTab) {
    targetTab.classList.add("activa");
    targetTab.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
  }
  if (targetForm) targetForm.classList.add("activo");
}

function closeTab(event, tabId) {
  event.stopPropagation(); 
  
  const tabButton = document.getElementById(`btn-${tabId}`);
  const formContent = document.getElementById(tabId);

  if (tabButton && tabButton.classList.contains("activa")) {
    const remainingTabs = document.querySelectorAll(".pestana-tab");
    const currentIndex = Array.from(remainingTabs).indexOf(tabButton);
    const nextActiveTab = remainingTabs[currentIndex - 1] || remainingTabs[currentIndex + 1];
    
    if (nextActiveTab) {
      const nextId = nextActiveTab.id.replace("btn-", "");
      switchTab(nextId);
    }
  }

  // Limpiar el intervalo de tiempo en memoria para evitar consumo de recursos
  if (cronometros[tabId]) {
    clearInterval(cronometros[tabId].intervalo);
    delete cronometros[tabId];
  }

  if (tabButton) tabButton.remove();
  if (formContent) formContent.remove();
}

// --- FUNCIONES DEL CRONÓMETRO ---
function iniciarCronometro(tabId) {
  // Corregido el espacio que provocaba el fallo de ejecución
  cronometros[tabId] = {
    segundosTotales: 0,
    activo: true,
    intervalo: setInterval(() => {
      cronometros[tabId].segundosTotales++;
      actualizarPantallaTiempo(tabId);
    }, 1000)
  };
}

function actualizarPantallaTiempo(tabId) {
  const elementoTiempo = document.getElementById(`tiempo-${tabId}`);
  if (!elementoTiempo) return;

  const totales = cronometros[tabId].segundosTotales;
  const horas = Math.floor(totales / 3600).toString().padStart(2, '0');
  const minutos = Math.floor((totales % 3600) / 60).toString().padStart(2, '0');
  const segundos = (totales % 60).toString().padStart(2, '0');

  elementoTiempo.textContent = `${horas}:${minutos}:${segundos}`;
}

function alternarCronometro(tabId) {
  const crono = cronometros[tabId];
  const botonHtml = document.getElementById(`btn-cron-html-${tabId}`);
  if (!crono || !botonHtml) return;

  if (crono.activo) {
    // Pausar
    clearInterval(crono.intervalo);
    crono.activo = false;
    botonHtml.textContent = "Reanudar";
    botonHtml.classList.add("pausado");
  } else {
    // Reanudar
    crono.activo = true;
    botonHtml.textContent = "Pausar";
    botonHtml.classList.remove("pausado");
    crono.intervalo = setInterval(() => {
      crono.segundosTotales++;
      actualizarPantallaTiempo(tabId);
    }, 1000);
  }
}

function copyTabContent(tabId) {
  const container = document.getElementById(tabId);
  if (!container) return;
  
  const descripcionEspecifica = container.querySelector(".descripcion-div");

  try {
    const range = document.createRange();
    range.selectNodeContents(descripcionEspecifica);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);

    const exito = document.execCommand('copy');

    if (exito) {
      alert('¡Texto e imágenes copiadas correctamente!');
    } else {
      alert('No se pudo copiar');
    }

    sel.removeAllRanges();
  } catch (err) {
    console.error(err);
    alert('Error al copiar');
  }
}

function limpiarFormulario(tabId) {
  const formulario = document.getElementById(tabId);
  if (!formulario) return;

  const confirmacion = confirm("¿Desea limpiar todos los campos? SE BORRARA TODA LA INFORMACIÓN REGISTRADA");

  if (confirmacion) {
    formulario.querySelector(".input-nombre").value = "";
    formulario.querySelector(".input-entidad").value = "";
    formulario.querySelector(".input-telefono").value = "";
    formulario.querySelector(".input-correo").value = "";
    formulario.querySelector(".descripcion-div").innerHTML = "";
    
    if (cronometros[tabId]) {
      cronometros[tabId].segundosTotales = 0;
      actualizarPantallaTiempo(tabId);
    }
  }
}