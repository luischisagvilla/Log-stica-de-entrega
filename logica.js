const ciudades = [];     // Ejemplo: ["Cotopaxi", "Tungurahua"]
const conexiones = [];   // Ejemplo: [{ ciudad1: "Cotopaxi", ciudad2: "Tungurahua", distancia: 100 }]


/* ------------------------------------------------------------
   2. ELEMENTOS DE LA PÁGINA (los buscamos una sola vez)
   ------------------------------------------------------------ */
const inputCiudad = document.getElementById("inputCiudad");
const listaCiudades = document.getElementById("listaCiudades");
const datalistCiudades = document.getElementById("datalistCiudades");
const mensajeCiudad = document.getElementById("mensajeCiudad");

const inputCiudad1 = document.getElementById("inputCiudad1");
const inputCiudad2 = document.getElementById("inputCiudad2");
const inputDistancia = document.getElementById("inputDistancia");
const cuerpoTabla = document.getElementById("cuerpoTabla");
const mensajeConexion = document.getElementById("mensajeConexion");

const inputOrigen = document.getElementById("inputOrigen");
const inputDestino = document.getElementById("inputDestino");
const mensajeConsulta = document.getElementById("mensajeConsulta");
const resultadoDirecta = document.getElementById("resultadoDirecta");
const resultadoMejor = document.getElementById("resultadoMejor");


/* ------------------------------------------------------------
   3. FUNCIONES AUXILIARES
   ------------------------------------------------------------ */

// Muestra un mensaje de error u ok debajo de una sección
// tipo puede ser "error" o "ok"
function mostrarMensaje(elemento, texto, tipo) {
  elemento.textContent = texto;
  elemento.className = "mensaje " + tipo;
}

// Busca una ciudad ya guardada sin importar mayúsculas/minúsculas.
// Devuelve el nombre tal como se guardó, o undefined si no existe.
function buscarCiudad(nombre) {
  const buscado = nombre.trim().toLowerCase();
  return ciudades.find(function (c) {
    return c.toLowerCase() === buscado;
  });
}

// Busca la conexión directa entre dos ciudades (en cualquier sentido).
// Devuelve la conexión o undefined si no existe.
function buscarConexion(a, b) {
  return conexiones.find(function (con) {
    return (con.ciudad1 === a && con.ciudad2 === b) ||
           (con.ciudad1 === b && con.ciudad2 === a);
  });
}


/* ------------------------------------------------------------
   4. PASO 1: GUARDAR CIUDADES
   ------------------------------------------------------------ */
function guardarCiudad() {
  const nombre = inputCiudad.value.trim();

  if (nombre === "") {
    mostrarMensaje(mensajeCiudad, "Escribe el nombre de una ciudad.", "error");
    return;
  }
  if (buscarCiudad(nombre)) {
    mostrarMensaje(mensajeCiudad, "Esa ciudad ya está guardada.", "error");
    return;
  }

  ciudades.push(nombre);
  inputCiudad.value = "";
  mostrarMensaje(mensajeCiudad, "Ciudad guardada.", "ok");
  dibujarCiudades();
}

// Muestra la lista de ciudades y llena las sugerencias de los campos
function dibujarCiudades() {
  listaCiudades.innerHTML = "";
  datalistCiudades.innerHTML = "";

  ciudades.forEach(function (ciudad) {
    const li = document.createElement("li");
    li.textContent = ciudad;
    listaCiudades.appendChild(li);

    const opcion = document.createElement("option");
    opcion.value = ciudad;
    datalistCiudades.appendChild(opcion);
  });
}


/* ------------------------------------------------------------
   5. PASO 2: GUARDAR CONEXIONES DIRECTAS
   ------------------------------------------------------------ */
function guardarConexion() {
  const ciudad1 = buscarCiudad(inputCiudad1.value);
  const ciudad2 = buscarCiudad(inputCiudad2.value);
  const distancia = parseFloat(inputDistancia.value);

  // Validaciones
  if (!ciudad1 || !ciudad2) {
    mostrarMensaje(mensajeConexion, "Las dos ciudades deben estar guardadas en la lista.", "error");
    return;
  }
  if (ciudad1 === ciudad2) {
    mostrarMensaje(mensajeConexion, "Las ciudades deben ser diferentes.", "error");
    return;
  }
  if (isNaN(distancia) || distancia <= 0) {
    mostrarMensaje(mensajeConexion, "Escribe una distancia mayor que 0.", "error");
    return;
  }

  // Si la conexión ya existía, solo se actualiza la distancia
  const existente = buscarConexion(ciudad1, ciudad2);
  if (existente) {
    existente.distancia = distancia;
    mostrarMensaje(mensajeConexion, "Conexión actualizada con la nueva distancia.", "ok");
  } else {
    conexiones.push({ ciudad1: ciudad1, ciudad2: ciudad2, distancia: distancia });
    mostrarMensaje(mensajeConexion, "Conexión guardada.", "ok");
  }

  inputCiudad1.value = "";
  inputCiudad2.value = "";
  inputDistancia.value = "";
  dibujarTabla();
}

// Dibuja la tabla con todas las conexiones guardadas
function dibujarTabla() {
  cuerpoTabla.innerHTML = "";

  conexiones.forEach(function (con) {
    const fila = document.createElement("tr");
    fila.innerHTML =
      "<td>" + con.ciudad1 + "</td>" +
      "<td>" + con.ciudad2 + "</td>" +
      "<td>" + con.distancia + " km</td>";
    cuerpoTabla.appendChild(fila);
  });
}


/* ------------------------------------------------------------
   6. ALGORITMO DE DIJKSTRA (camino más corto)
   Devuelve { distancia, camino } o null si no hay ningún camino.
   ------------------------------------------------------------ */
function calcularCaminoMasCorto(origen, destino) {
  const distancias = {};    // Mejor distancia conocida desde el origen hasta cada ciudad
  const anterior = {};      // Para reconstruir el camino: de qué ciudad venimos
  const visitadas = {};     // Ciudades que ya terminamos de revisar

  // Al inicio no sabemos llegar a ninguna ciudad (infinito)...
  ciudades.forEach(function (c) {
    distancias[c] = Infinity;
  });
  // ...excepto al origen, que está a 0 km
  distancias[origen] = 0;

  while (true) {
    // a) Elegimos la ciudad NO visitada con menor distancia conocida
    let actual = null;
    ciudades.forEach(function (c) {
      if (!visitadas[c] && (actual === null || distancias[c] < distancias[actual])) {
        actual = c;
      }
    });

    // Si ya no quedan ciudades alcanzables, terminamos
    if (actual === null || distancias[actual] === Infinity) break;
    // Si llegamos al destino, ya tenemos la respuesta
    if (actual === destino) break;

    visitadas[actual] = true;

    // b) Revisamos los vecinos de la ciudad actual
    conexiones.forEach(function (con) {
      let vecino = null;
      if (con.ciudad1 === actual) vecino = con.ciudad2;
      if (con.ciudad2 === actual) vecino = con.ciudad1;
      if (vecino === null || visitadas[vecino]) return;

      // ¿Es más corto llegar al vecino pasando por "actual"?
      const nuevaDistancia = distancias[actual] + con.distancia;
      if (nuevaDistancia < distancias[vecino]) {
        distancias[vecino] = nuevaDistancia;
        anterior[vecino] = actual;
      }
    });
  }

  // Si el destino sigue en infinito, no hay camino
  if (distancias[destino] === Infinity) return null;

  // Reconstruimos el camino yendo hacia atrás desde el destino
  const camino = [];
  let paso = destino;
  while (paso !== undefined) {
    camino.unshift(paso);   // agrega al inicio
    paso = anterior[paso];
  }

  return { distancia: distancias[destino], camino: camino };
}


/* ------------------------------------------------------------
   7. PASO 3: CONSULTAR RUTAS
   ------------------------------------------------------------ */
function consultarRuta() {
  const origen = buscarCiudad(inputOrigen.value);
  const destino = buscarCiudad(inputDestino.value);

  resultadoDirecta.textContent = "—";
  resultadoMejor.textContent = "—";

  // Validaciones
  if (!origen || !destino) {
    mostrarMensaje(mensajeConsulta, "Las dos ciudades deben estar guardadas en la lista.", "error");
    return;
  }
  if (origen === destino) {
    mostrarMensaje(mensajeConsulta, "El origen y el destino deben ser diferentes.", "error");
    return;
  }
  mostrarMensaje(mensajeConsulta, "", "ok");

  // ---- Ruta directa ----
  const directa = buscarConexion(origen, destino);
  if (directa) {
    resultadoDirecta.textContent = origen + " → " + destino + "  " + directa.distancia + " km";
  } else {
    resultadoDirecta.textContent = "No existe ruta directa";
  }

  // ---- Mejor ruta ----
  const mejor = calcularCaminoMasCorto(origen, destino);

  if (mejor === null) {
    // No hay ningún camino entre las dos ciudades
    resultadoMejor.textContent = "No existe ninguna ruta entre estas ciudades";
  } else if (directa && mejor.distancia >= directa.distancia) {
    // La conexión directa ya es la más corta
    resultadoMejor.textContent = "No existe mejor ruta";
  } else {
    // Mostramos el camino: Cotopaxi → Los Ríos → Manabí  150 km
    resultadoMejor.textContent = mejor.camino.join(" → ") + "  " + mejor.distancia + " km";
  }
}


/* ------------------------------------------------------------
   8. CONECTAR LOS BOTONES CON SUS FUNCIONES
   ------------------------------------------------------------ */
document.getElementById("btnGuardarCiudad").addEventListener("click", guardarCiudad);
document.getElementById("btnGuardarConexion").addEventListener("click", guardarConexion);
document.getElementById("btnConsultar").addEventListener("click", consultarRuta);

// Permite guardar una ciudad presionando Enter
inputCiudad.addEventListener("keydown", function (evento) {
  if (evento.key === "Enter") guardarCiudad();
});
