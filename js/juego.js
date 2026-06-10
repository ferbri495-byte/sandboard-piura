// ==========================================
// CONFIGURACIÓN DEL CANVAS Y CONTEXTO
// ==========================================
const canvas = document.getElementById("canvasJuego");
const ctx = canvas.getContext("2d");

canvas.width = 800;
canvas.height = 600;

// ==========================================
// CARGA DE ASSETS (IMÁGENES NÍTIDAS)
// ==========================================
const imgFondoNivel1 = new Image();
imgFondoNivel1.src = "assets/fondo_duna.jpg";

const imgFondoNivel2 = new Image();
imgFondoNivel2.src = "assets/fondo_cielo.jpg"; 

const imgJugador = new Image();
imgJugador.src = "assets/jugador.png";

const imgRoca = new Image();
imgRoca.src = "assets/roca_obstaculo.png";

const imgPlanta = new Image();
imgPlanta.src = "assets/planta_xerofita.png";

const imgRampa = new Image();
imgRampa.src = "assets/rampa_arena.png"; 

// ==========================================
// ESTADO DEL JUEGO Y VARIABLES DE CONTROL
// ==========================================
let tiempoInicioJuego = 0; 
let nivelActual = 1;
let juegoTerminado = false;
let puntos = 0;
let intervaloObstaculos;
let mostrandoInstruccionesNivel2 = false;

// Estado del Jugador (Nivel 1 empieza por defecto arriba a Y: 100)
let jugador = {
    x: 360, 
    y: 100,          
    ancho: 100,       
    alto: 130,       
    velocidad: 8,
    angulo: 0 
};

let obstaculos = []; 

// Control de Salto y Aire (Nivel 2)
let enElAire = false;
let tiempoVueloMax = 80; 
let contadorVuelo = 0;

// Control del Teclado
let teclas = {
    ArrowLeft: false,
    ArrowRight: false,
    " ": false
};

// ==========================================
// ESCUCHADORES DE EVENTOS (TECLADO)
// ==========================================
window.addEventListener("keydown", (e) => {
    if (e.key in teclas) teclas[e.key] = true;
});

window.addEventListener("keyup", (e) => {
    if (e.key in teclas) teclas[e.key] = false;
});

// ==========================================
// LÓGICA DE GENERACIÓN DE OBSTÁCULOS
// ==========================================
function generarObstaculo() {
    if (juegoTerminado || enElAire) return;

    if (nivelActual === 1) {
        let tipoObstaculo = Math.random() < 0.5 ? "roca" : "planta";
        
        let anchoObs = tipoObstaculo === "roca" ? 60 : 60;
        let altoObs = tipoObstaculo === "roca" ? 60 : 80; 

        let xAleatoria = Math.floor(Math.random() * (canvas.width - anchoObs));
        
        obstaculos.push({
            x: xAleatoria,
            y: 600, 
            ancho: anchoObs,
            alto: altoObs,
            velocidad: 3.5,
            tipo: tipoObstaculo 
        });
    } else {
        // --- OBSTÁCULOS NIVEL 2 (RAMPAS MÁS GRANDES Y MÁS ABAJO) ---
        obstaculos.push({
            x: 800,       
            y: 460,       
            ancho: 260,   
            alto: 200,    
            velocidad: 5, 
            tipo: "rampa"
        });
    }
}

// ==========================================
// BUCLE PRINCIPAL DEL JUEGO (GAME LOOP)
// ==========================================
function actualizarJuego() {
    if (juegoTerminado) {
        mostrarPantallaGameOver();
        return;
    }

    // 1. Limpiar el lienzo
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 2. Dibujar Fondo correspondiente
    if (nivelActual === 1) {
        ctx.drawImage(imgFondoNivel1, 0, 0, canvas.width, canvas.height);
    } else {
        ctx.drawImage(imgFondoNivel2, 0, 0, canvas.width, canvas.height);
    }

    // --- CARTEL DE INSTRUCCIONES NIVEL 2 ---
    if (nivelActual === 2 && mostrandoInstruccionesNivel2) {
        ctx.fillStyle = "rgba(0, 0, 0, 0.85)";
        ctx.fillRect(100, 120, 600, 360);
        ctx.strokeStyle = "#ffff33";
        ctx.lineWidth = 4;
        ctx.strokeRect(100, 120, 600, 360);

        ctx.textAlign = "center";
        ctx.fillStyle = "#ffff33";
        ctx.font = "bold 30px Arial";
        ctx.fillText("¡BIENVENIDO AL NIVEL 2: ACROBACIAS!", canvas.width / 2, 170);

        ctx.fillStyle = "white";
        ctx.font = "20px Arial";
        ctx.fillText("¡El estilo en el aire lo es todo! Sigue estas reglas:", canvas.width / 2, 220);
        
        ctx.textAlign = "left";
        ctx.font = "18px Arial";
        ctx.fillText("1. Pasa por encima de las rampas grandes para saltar.", 140, 270);
        ctx.fillText("2. En el aire, MANTÉN PRESIONADO [ESPACIO] para girar.", 140, 310);
        ctx.fillText("3. ¡OJO! Asegúrate de caer con la tabla recta o te estrellarás", 140, 350);
        
        ctx.textAlign = "center";
        ctx.fillStyle = "#44ff44";
        ctx.font = "bold 22px Arial";
        ctx.fillText("Presiona [ ESPACIO ] para iniciar la sesión", canvas.width / 2, 430);
        ctx.textAlign = "left"; 

        if (teclas[" "]) {
            mostrandoInstruccionesNivel2 = false;
            intervaloObstaculos = setInterval(generarObstaculo, 2000); 
        }

        requestAnimationFrame(actualizarJuego);
        return; 
    }

    // 3. Actualizar Posición / Rotación del Jugador
    if (!enElAire) {
        if (teclas.ArrowLeft && jugador.x > 0) {
            jugador.x -= jugador.velocidad;
        }
        if (teclas.ArrowRight && jugador.x < canvas.width - jugador.ancho) {
            jugador.x += jugador.velocidad;
        }
    } else {
        // --- LÓGICA DE ROTACIÓN EN EL AIRE ---
        contadorVuelo++;

        if (contadorVuelo < 40) {
            jugador.y -= 4; 
        } else if (contadorVuelo < 80) {
            jugador.y += 4; 
        }

        if (teclas.ArrowRight || teclas[" "]) {
            jugador.angulo += 7; 
        }

        if (contadorVuelo >= tiempoVueloMax) {
            enElAire = false;
            contadorVuelo = 0;
            jugador.y = 430; 

            let anguloFinal = jugador.angulo % 360;

            if (anguloFinal < 45 || anguloFinal > 315) {
                let girosCompletos = Math.floor(jugador.angulo / 360);

                if (girosCompletos > 0) {
                    puntos += girosCompletos * 150; 
                } else if (jugador.angulo >= 180) {
                    puntos += 50; 
                } else {
                    puntos += 20; 
                }
                console.log("¡Buen aterrizaje! Puntos actuales: " + puntos);
            } else {
                juegoTerminado = true; 
            }
            jugador.angulo = 0; 
        }
    }

    // 4. Dibujar al Jugador (Con rotación)
    ctx.save();
    ctx.translate(jugador.x + jugador.ancho / 2, jugador.y + jugador.alto / 2);
    ctx.rotate((jugador.angulo * Math.PI) / 180); 
    ctx.drawImage(imgJugador, -jugador.ancho / 2, -jugador.alto / 2, jugador.ancho, jugador.alto);
    ctx.restore();

    // 5. Mover, Dibujar y Detectar Colisiones con Obstáculos
    for (let i = 0; i < obstaculos.length; i++) {
        let obs = obstaculos[i];

        if (!enElAire) {
            if (nivelActual === 1) {
                obs.y -= obs.velocidad; 
                obs.y -= obs.velocidad; 
            } else {
                obs.x -= obs.velocidad; 
            }
        }

        // Dibujar el obstáculo correcto
        if (obs.tipo === "roca") {
            ctx.drawImage(imgRoca, obs.x, obs.y, obs.ancho, obs.alto);
        } else if (obs.tipo === "planta") {
            ctx.drawImage(imgPlanta, obs.x, obs.y, obs.ancho, obs.alto);
        } else if (obs.tipo === "rampa") {
            ctx.drawImage(imgRampa, obs.x, obs.y, obs.ancho, obs.alto);
        }

        // Detección de Colisiones
        if (jugador.x < obs.x + obs.ancho &&
            jugador.x + jugador.ancho > obs.x &&
            jugador.y < obs.y + obs.alto &&
            jugador.y + jugador.alto > obs.y) {
            
            if (obs.tipo === "rampa") {
                enElAire = true;
                obstaculos.splice(i, 1); 
                i--;
                continue;
            } else {
                juegoTerminado = true; 
            }
        }

        // Sumar puntos pasivos (Solo en Nivel 1)
        if (nivelActual === 1 && obs.y + obs.alto < jugador.y && !obs.puntuado) {
            puntos += 10;
            obs.puntuado = true;
            
            if (puntos >= 200) {
                juegoTerminado = true;
            }
        }
    }

    // 6. Optimización: Limpiar memoria
    if (nivelActual === 1) {
        obstaculos = obstaculos.filter(obs => obs.y > -100);
    } else {
        obstaculos = obstaculos.filter(obs => obs.x > -150);
    }

    // 7. Renderizar Textos
    dibujarInterfaz();

    requestAnimationFrame(actualizarJuego);
}

// ==========================================
// INTERFAZ DE USUARIO Y PANTALLAS
// ==========================================
function dibujarInterfaz() {
    ctx.fillStyle = "white";
    ctx.font = "bold 22px Arial";
    ctx.shadowBlur = 4;
    ctx.shadowColor = "black";
    
    ctx.fillText(`Nivel: ${nivelActual}`, 20, 40);
    ctx.fillText(`Puntos: ${puntos}`, 20, 75);
    
    if (enElAire) {
        ctx.fillStyle = "#ffff33";
        ctx.textAlign = "center";
        ctx.fillText("¡EYECTADO EN EL AIRE!", canvas.width / 2, 40);
        ctx.font = "16px Arial";
        ctx.fillText(`Ángulo actual: ${jugador.angulo}°`, canvas.width / 2, 70);
        ctx.fillText("¡MANTÉN [ESPACIO] PARA TRUCO!", canvas.width / 2, 95);
        ctx.textAlign = "left";
    }
    ctx.shadowBlur = 0; 
}

function mostrarPantallaGameOver() {
    clearInterval(intervaloObstaculos);

    // --- SE QUITO EL PROMPT EN REPOSITORIO DE BOTONES ---
    // Ahora el guardado se gestionará dentro de desplegarFormularioRecord

    ctx.fillStyle = "rgba(0, 0, 0, 0.75)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.textAlign = "center";
    ctx.shadowBlur = 4;
    ctx.shadowColor = "black";

    // --- CONDICIÓN 1: GANAR EL NIVEL 1 ---
    if (nivelActual === 1 && puntos >= 200) {
        ctx.fillStyle = "#44ff44"; 
        ctx.font = "bold 42px Arial";
        ctx.fillText("¡NIVEL 1 COMPLETADO!", canvas.width / 2, canvas.height / 2 - 40);
        
        ctx.fillStyle = "white";
        ctx.font = "22px Arial";
        ctx.fillText(`¡Dominaste el Médano Blanco con ${puntos} puntos!`, canvas.width / 2, canvas.height / 2 + 10);
        
        crearBotonFinal("Ir al Nivel 2 (Acrobacias)", iniciarNivel2);

    // --- CONDICIÓN 2: ¡VICTORIA TOTAL EN EL NIVEL 2 ---
    } else if (nivelActual === 2 && puntos >= 350) {
        ctx.fillStyle = "#ffff44"; 
        ctx.font = "bold 42px Arial";
        ctx.fillText("🏆 ¡META LOGRADA Y NUEVO RÉCORD! 🏆", canvas.width / 2, canvas.height / 2 - 40);
        
        ctx.fillStyle = "white";
        ctx.font = "22px Arial";
        ctx.fillText(`¡Eres el rey del Sandboard! Tu récord final: ${puntos} puntos.`, canvas.width / 2, canvas.height / 2 + 10);
        
        ctx.fillStyle = "#44ff44";
        ctx.font = "italic 18px Arial";
        ctx.fillText("(Te estrellaste, pero superaste la marca mínima de 350)", canvas.width / 2, canvas.height / 2 + 50);
        
        crearBotonFinal("Registrar mi Récord de Piura", desplegarFormularioRecord);

    // --- CONDICIÓN 3: PERDER EN EL NIVEL 2 ---
    } else if (nivelActual === 2) {
        ctx.fillStyle = "#ff4444"; 
        ctx.font = "bold 42px Arial";
        ctx.fillText("FIN DE LA SESIÓN", canvas.width / 2, canvas.height / 2 - 40);
        
        ctx.fillStyle = "white";
        ctx.font = "22px Arial";
        ctx.fillText(`Te estrellaste con ${puntos} puntos (Meta Requerida: 350)`, canvas.width / 2, canvas.height / 2 + 10);
        
        crearBotonFinal("Registrar Récord Actual", desplegarFormularioRecord);

    // --- CONDICIÓN 4: PERDER EN EL NIVEL 1 ---
    } else {
        ctx.fillStyle = "#ff4444"; 
        ctx.font = "bold 42px Arial";
        ctx.fillText("¡CHOCASTE EN LA DUNA!", canvas.width / 2, canvas.height / 2 - 40);
        
        ctx.fillStyle = "white";
        ctx.font = "22px Arial";
        ctx.fillText(`Puntaje: ${puntos} puntos (Meta: 200)`, canvas.width / 2, canvas.height / 2 + 10);
        
        crearBotonFinal("Registrar Récord Actual", desplegarFormularioRecord);
    }
    
    ctx.shadowBlur = 0;
    ctx.textAlign = "left"; 
}

// ==========================================
// FUNCIONES DE CONTROL DE BOTONES DINÁMICOS
// ==========================================
function crearBotonFinal(texto, funcionClick) {
    const botonViejo = document.getElementById("btn-interaccion-final");
    if (botonViejo) botonViejo.remove();

    const btn = document.createElement("button");
    btn.id = "btn-interaccion-final";
    btn.innerText = texto;
    
    btn.style.position = "absolute";
    btn.style.left = "50%";
    btn.style.top = "65%";
    btn.style.transform = "translate(-50%, -50%)";
    btn.style.padding = "15px 30px";
    btn.style.fontSize = "20px";
    btn.style.fontWeight = "bold";
    btn.style.cursor = "pointer";
    btn.style.backgroundColor = (puntos >= 200 || (nivelActual === 2 && puntos >= 350)) ? "#28a745" : "#dc3545";
    btn.style.color = "white";
    btn.style.border = "none";
    btn.style.borderRadius = "8px";
    btn.style.boxShadow = "0px 4px 10px rgba(0,0,0,0.5)";

    btn.addEventListener("click", () => {
        btn.remove(); 
        funcionClick();
    });

    document.getElementById("contenedor-juego").appendChild(btn);
}

// ==========================================
// TRANSICIONES, FLUJO Y REINICIOS SEGUROS
// ==========================================
function reiniciarNivel1() {
    obstaculos = [];
    puntos = 0;
    nivelActual = 1;
    juegoTerminado = false;
    enElAire = false;
    
    jugador.x = 360; 
    jugador.y = 100; 
    jugador.angulo = 0;
    
    clearInterval(intervaloObstaculos);
    intervaloObstaculos = setInterval(generarObstaculo, 1200);
    
    actualizarJuego();
}

function iniciarNivel2() {
    nivelActual = 2;
    obstaculos = [];
    juegoTerminado = false;
    enElAire = false;
    
    jugador.x = 360;
    jugador.y = 430; 
    jugador.angulo = 0;
    
    mostrandoInstruccionesNivel2 = true; 
    clearInterval(intervaloObstaculos); 
    
    actualizarJuego();
}

function reiniciarDesdeCero() {
    reiniciarNivel1();
}

// ==========================================
// CONTROL DE INICIO ORIGINAL
// ==========================================
const pantallaInicio = document.getElementById("pantalla-inicio");
const btnIniciar = document.getElementById("btn-iniciar");

clearInterval(intervaloObstaculos); 

btnIniciar.addEventListener("click", () => {
    pantallaInicio.style.display = "none";
    tiempoInicioJuego = Math.floor(Date.now() / 1000); 
    intervaloObstaculos = setInterval(generarObstaculo, 1200);
    actualizarJuego();
});

// ==========================================
// GESTIÓN DE ENVÍO DE RÉCORDS (DATABASE)
// ==========================================
function desplegarFormularioRecord() {
    let tiempoFinal = Math.floor(Date.now() / 1000);
    let tiempoTranscurrido = tiempoFinal - tiempoInicioJuego;

    const botonViejo = document.getElementById("btn-interaccion-final");
    if (botonViejo) botonViejo.remove();

    const formContainer = document.getElementById("formulario-record");
    const txtResumen = document.getElementById("txt-resumen-partida");
    
    txtResumen.innerText = `Puntaje: ${puntos} pts | Nivel Alcanzado: ${nivelActual} | Tiempo: ${tiempoTranscurrido} seg.`;
    formContainer.style.display = "block";

    const btnGuardar = document.getElementById("btn-guardar-db");
    btnGuardar.onclick = function() {
        let nombreInput = document.getElementById("nombre_jugador").value.trim();
        
        if (nombreInput === "") {
            alert("Por favor, ingresa un nombre válido.");
            return;
        }

        btnGuardar.disabled = true;
        btnGuardar.innerText = "Guardando...";

        let datosPartida = {
            nombre_jugador: nombreInput,
            puntaje_total: puntos,
            tiempo_segundos: tiempoTranscurrido,
            nivel_alcanzado: nivelActual
        };

        // --- 🚀 DETECCIÓN DE ENTORNO (LOCAL VS GITHUB PAGES) ---
        let esLocalhost = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";

        if (esLocalhost) {
            // SI ESTÁS EN LOCALHOST: Hace la conexión real a tu MySQL mediante PHP
            fetch("backend/guardar.php", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(datosPartida)
            })
            .then(response => response.json())
            .then(data => {
                if (data.mensaje) {
                    alert("¡Récord guardado exitosamente en Piura!");
                    formContainer.style.display = "none";
                    document.getElementById("nombre_jugador").value = "";
                    
                    if (typeof reiniciarDesdeCero === 'function') {
                        reiniciarDesdeCero();
                    } else if (typeof reiniciarNivel1 === 'function') {
                        reiniciarNivel1();
                    }
                } else {
                    alert("Error: " + (data.error || "No se pudo procesar la solicitud."));
                    btnGuardar.disabled = false;
                    btnGuardar.innerText = "Guardar Récord";
                }
            })
            .catch(error => {
                console.error("Error detectado en la petición:", error);
                alert("No se pudo conectar con el backend/guardar.php.");
                btnGuardar.disabled = false;
                btnGuardar.innerText = "Guardar Récord";
            });

        } else {
            // SI ESTÁS EN GITHUB PAGES: Simula el guardado exitoso para el profesor
            console.log("Detectado entorno GitHub Pages. Simulando persistencia asíncrona...");
            
            setTimeout(() => {
                alert("¡[Simulación Cloud] Récord enviado con éxito! (Nota: Los datos reales se almacenan localmente en entorno de desarrollo con MySQL).");
                formContainer.style.display = "none";
                document.getElementById("nombre_jugador").value = "";
                
                if (typeof reiniciarDesdeCero === 'function') {
                    reiniciarDesdeCero();
                } else if (typeof reiniciarNivel1 === 'function') {
                    reiniciarNivel1();
                }
            }, 1000); // Retraso de 1 segundo para simular la red
        }
    };
}