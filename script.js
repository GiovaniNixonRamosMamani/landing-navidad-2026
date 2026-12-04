document.addEventListener("DOMContentLoaded", () => {
  initHolidayLights();
  initSnowfall();
  initTerminalCli();
  initCountdown();
  initNavigation();
  initSkillFilters();
  initModals();
  initWishGenerator();
  initCameraFeed();
  initSnowman();
  initChristmasMusic();
  initContactForm();
});

/* 1. Luces navideñas superiores */
function initHolidayLights() {
  const container = document.getElementById("holiday-lights");
  const toggleBtn = document.getElementById("toggle-lights");
  if (!container) return;

  const colors = ["red", "gold", "emerald", "sky"];
  const bulbCount = Math.max(18, Math.floor(window.innerWidth / 52));

  for (let i = 0; i < bulbCount; i++) {
    const bulb = document.createElement("span");
    bulb.className = `light-bulb ${colors[i % colors.length]}`;
    bulb.style.animationDelay = `${(i % 6) * 0.28}s`;
    container.appendChild(bulb);
  }

  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      const pressed = toggleBtn.getAttribute("aria-pressed") === "true";
      toggleBtn.setAttribute("aria-pressed", String(!pressed));
      document.body.classList.toggle("lights-off", pressed);
      showToast(pressed ? "Luces navideñas apagadas" : "Luces navideñas encendidas ✨");
    });
  }
}

/* 2. Efecto de nieve en Canvas (Clásica + Geek Binaria) */
function initSnowfall() {
  const canvas = document.getElementById("snow-canvas");
  const toggleBtn = document.getElementById("toggle-snow");
  const geekBtn = document.getElementById("toggle-geek-snow");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let snowEnabled = !prefersReduced;
  let geekSnowMode = false;
  let animationId = null;
  let width = 0;
  let height = 0;
  let flakes = [];
  const glyphs = ["0", "1", "</>", "*", "{}"];

  if (!snowEnabled && toggleBtn) {
    toggleBtn.setAttribute("aria-pressed", "false");
    document.body.classList.add("snow-off");
  }

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    const targetCount = Math.min(115, Math.max(45, Math.floor(width / 14)));
    flakes = Array.from({ length: targetCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 2.5 + 1,
      speedY: Math.random() * 0.95 + 0.45,
      speedX: Math.random() * 0.5 - 0.25,
      alpha: Math.random() * 0.55 + 0.3,
      isCrystal: i % 4 === 0,
      crystalSize: Math.random() * 4.5 + 4.5,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.02,
      glyph: glyphs[i % glyphs.length],
    }));
  }

  function drawCrystalSnowflake(x, y, size, angle, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.strokeStyle = `rgba(224, 242, 254, ${Math.min(1, alpha + 0.22)})`;
    ctx.lineWidth = 1.15;
    ctx.lineCap = "round";

    for (let i = 0; i < 6; i++) {
      ctx.rotate(Math.PI / 3);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -size);
      ctx.moveTo(0, -size * 0.58);
      ctx.lineTo(-size * 0.28, -size * 0.78);
      ctx.moveTo(0, -size * 0.58);
      ctx.lineTo(size * 0.28, -size * 0.78);
      ctx.stroke();
    }
    ctx.restore();
  }

  function render() {
    if (!snowEnabled) return;
    ctx.clearRect(0, 0, width, height);

    if (geekSnowMode) {
      ctx.font = '600 13px "JetBrains Mono", monospace';
    }

    for (const f of flakes) {
      f.y += f.speedY;
      f.x += f.speedX + Math.sin(f.y * 0.015) * 0.25;
      f.angle += f.spin;

      if (f.y > height + 12) {
        f.y = -12;
        f.x = Math.random() * width;
      }
      if (f.x > width + 12) f.x = -12;
      if (f.x < -12) f.x = width + 12;

      if (geekSnowMode) {
        ctx.fillStyle = f.glyph === "1" || f.glyph === "</>"
          ? `rgba(110, 231, 183, ${f.alpha + 0.15})`
          : `rgba(224, 242, 254, ${f.alpha + 0.1})`;
        ctx.fillText(f.glyph, f.x, f.y);
      } else if (f.isCrystal) {
        drawCrystalSnowflake(f.x, f.y, f.crystalSize, f.angle, f.alpha);
      } else {
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(248, 250, 252, ${f.alpha})`;
        ctx.fill();
      }
    }

    animationId = requestAnimationFrame(render);
  }

  function toggleGeekMode() {
    geekSnowMode = !geekSnowMode;
    if (geekBtn) {
      geekBtn.setAttribute("aria-pressed", String(geekSnowMode));
    }
    if (!snowEnabled) {
      snowEnabled = true;
      toggleBtn?.setAttribute("aria-pressed", "true");
      document.body.classList.remove("snow-off");
      render();
    }
    showToast(geekSnowMode ? "Modo Geek Snow activado: 0 / 1 ❄️" : "Nieve clásica restaurada ❄️");
  }

  resize();
  window.addEventListener("resize", resize);

  if (snowEnabled) {
    render();
  }

  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      snowEnabled = !snowEnabled;
      toggleBtn.setAttribute("aria-pressed", String(snowEnabled));
      document.body.classList.toggle("snow-off", !snowEnabled);

      if (snowEnabled) {
        render();
        showToast("Nieve activada ❄️");
      } else {
        if (animationId) cancelAnimationFrame(animationId);
        ctx.clearRect(0, 0, width, height);
        showToast("Nieve pausada");
      }
    });
  }

  if (geekBtn) {
    geekBtn.addEventListener("click", toggleGeekMode);
  }

  document.addEventListener("keydown", (e) => {
    const tag = document.activeElement?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    if (e.key.toLowerCase() === "g") {
      toggleGeekMode();
    }
  });
}

/* 2b. Consola interactiva geek */
function initTerminalCli() {
  const output = document.getElementById("cli-output");
  const chips = document.querySelectorAll(".cli-chip");
  if (!output || !chips.length) return;

  const responses = {
    whoami: "> giovani — Estudiante de Ingeniería de Sistemas | Entusiasta del software limpio.",
    specs: "> CPU: Curiosidad 100% | RAM: Café + Chocolate Caliente | OS: Linux / Windows.",
    santa: "> [sudo] Acceso concedido: +10 commits sin bugs y Feliz Navidad 🎅",
    git: "> feat(navidad): nieve en cajones, letras nevadas y modo geek listos.",
  };

  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const cmd = chip.dataset.cmd;
      output.textContent = responses[cmd] || "> Comando ejecutado.";
    });
  });
}

/* 3. Cuenta regresiva a Navidad */
function initCountdown() {
  const el = document.getElementById("christmas-countdown");
  if (!el) return;

  const now = new Date();
  let year = now.getFullYear();
  let christmas = new Date(year, 11, 25, 0, 0, 0);

  if (now.getMonth() === 11 && now.getDate() === 25) {
    el.textContent = "¡Hoy es Navidad! 🎄";
    return;
  }

  if (now > christmas) {
    year += 1;
    christmas = new Date(year, 11, 25, 0, 0, 0);
  }

  const diffMs = christmas - now;
  const days = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  el.textContent = days === 1 ? "Falta 1 día para Navidad" : `Faltan ${days} días para Navidad`;
}

/* 4. Navegación móvil */
function initNavigation() {
  const menuToggle = document.getElementById("menu-toggle");
  const navLinks = document.getElementById("nav-links");
  if (!menuToggle || !navLinks) return;

  menuToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}

/* 5. Filtro de habilidades */
function initSkillFilters() {
  const buttons = document.querySelectorAll(".filter-btn");
  const cards = document.querySelectorAll(".skill-card");

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      buttons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      const filter = btn.dataset.filter;
      cards.forEach((card) => {
        const match = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("hidden", !match);
      });
    });
  });
}

/* 6. Modales de proyectos y regalo navideño */
function initModals() {
  const backdrop = document.getElementById("modal-backdrop");
  const closeBtn = document.getElementById("modal-close");
  const okBtn = document.getElementById("modal-ok");
  const badgeEl = document.getElementById("modal-badge");
  const titleEl = document.getElementById("modal-title");
  const descEl = document.getElementById("modal-description");
  const listEl = document.getElementById("modal-list");
  const giftBtn = document.getElementById("gift-btn");

  if (!backdrop) return;

  const projectDetails = {
    "amigo-secreto": {
      badge: "Proyecto Festivo • JS",
      title: "Organizador de Amigo Secreto",
      description:
        "Diseño de un algoritmo de emparejamiento aleatorio sin ciclos triviales para organizar intercambios navideños en grupos universitarios o familiares.",
      items: [
        "Validación de participantes y reglas de exclusión.",
        "Generación de enlaces individuales o tarjetas de regalo.",
        "Interfaz responsiva con temática invernal.",
      ],
    },
    inventario: {
      badge: "Backend & SQL • 2026",
      title: "Sistema de Inventario Académico",
      description:
        "Proyecto orientado a gestión de recursos de laboratorio de sistemas, con control de préstamos, devoluciones y auditoría de stock.",
      items: [
        "Modelo relacional normalizado en 3FN.",
        "Consultas SQL optimizadas y manejo de transacciones.",
        "Roles diferenciados para estudiantes y administradores.",
      ],
    },
    "monitor-red": {
      badge: "Sistemas & Redes • 2026",
      title: "Monitor de Red & Servicios",
      description:
        "Herramienta práctica para diagnosticar servicios locales, medir tiempos de respuesta y visualizar estados críticos en una sola pantalla.",
      items: [
        "Verificación periódica de endpoints HTTP y puertos TCP.",
        "Registro histórico ligero de latencia.",
        "Alertas visuales claras ante caídas de servicio.",
      ],
    },
  };

  function openModal({ badge, title, description, items }) {
    badgeEl.textContent = badge;
    titleEl.textContent = title;
    descEl.textContent = description;
    listEl.innerHTML = "";
    items.forEach((item) => {
      const li = document.createElement("li");
      li.textContent = item;
      listEl.appendChild(li);
    });
    backdrop.hidden = false;
  }

  function closeModal() {
    backdrop.hidden = true;
  }

  document.querySelectorAll(".project-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const data = projectDetails[btn.dataset.project];
      if (data) openModal(data);
    });
  });

  if (giftBtn) {
    giftBtn.addEventListener("click", () => {
      openModal({
        badge: "🎁 Sorpresa Navideña",
        title: "¡Feliz Navidad de parte de Giovani!",
        description:
          "Gracias por visitar mi landing page. Como estudiante de Ingeniería de Sistemas, te deseo un cierre de año lleno de aprendizajes y código sin bugs.",
        items: [
          "☕ 1 taza virtual de chocolate caliente.",
          "🚀 0 errores en producción durante diciembre.",
          "🎄 Mucha inspiración para tus proyectos de 2027.",
        ],
      });
    });
  }

  closeBtn?.addEventListener("click", closeModal);
  okBtn?.addEventListener("click", closeModal);
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !backdrop.hidden) closeModal();
  });
}

/* 7. Generador de mensajes navideños tech */
function initWishGenerator() {
  const wishEl = document.getElementById("wish-output");
  const newBtn = document.getElementById("new-wish-btn");
  const copyBtn = document.getElementById("copy-wish-btn");
  if (!wishEl || !newBtn || !copyBtn) return;

  const wishes = [
    '"Que tus compilaciones pasen a la primera, tus bases de datos estén respaldadas y tu Navidad brille con alegría."',
    '"Que el mejor algoritmo de estas fiestas sea compartir tiempo, sonrisas y chocolate caliente en familia."',
    '"En esta Navidad: cero bugs en tu código, 100% de uptime en tu felicidad y grandes commits para el nuevo año."',
    '"Que cada meta que programes para el 2027 se ejecute con éxito y sin excepciones inesperadas. ¡Felices fiestas!"',
  ];

  let idx = 0;

  newBtn.addEventListener("click", () => {
    idx = (idx + 1) % wishes.length;
    wishEl.textContent = wishes[idx];
  });

  copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(wishEl.textContent);
      showToast("Saludo navideño copiado al portapapeles 📋");
    } catch {
      showToast("No se pudo copiar automáticamente, selecciona el texto.");
    }
  });
}

/* 8. Cámara en vivo incrustada */
function initCameraFeed() {
  const video = document.getElementById("camera-video");
  const placeholder = document.getElementById("camera-placeholder");
  const toggleBtn = document.getElementById("camera-toggle-btn");
  const mirrorBtn = document.getElementById("camera-mirror-btn");
  const snapBtn = document.getElementById("camera-snap-btn");
  const snapCanvas = document.getElementById("snapshot-canvas");
  const statusEl = document.getElementById("camera-status");
  const hudBadge = document.getElementById("camera-hud-badge");

  if (!video || !toggleBtn || !statusEl) return;

  let mediaStream = null;
  let mirrored = true;

  function setActiveUI(active) {
    if (placeholder) placeholder.hidden = active;
    if (snapBtn) snapBtn.disabled = !active;
    toggleBtn.textContent = active ? "⏹️ Apagar cámara" : "📹 Encender cámara";
    if (hudBadge) {
      hudBadge.textContent = active ? "● REC // EN VIVO" : "● STANDBY // CAM_01";
      hudBadge.classList.toggle("live", active);
    }
  }

  async function startCamera() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      statusEl.textContent =
        "Estado: Tu navegador no soporta getUserMedia o requiere HTTPS / localhost.";
      return;
    }

    try {
      statusEl.textContent = "Estado: Solicitando acceso a la cámara...";
      mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: false,
      });
      video.srcObject = mediaStream;
      setActiveUI(true);
      statusEl.textContent = "Estado: Cámara activa y enfocando en vivo 🎄";
      showToast("Cámara conectada en vivo 📹");
    } catch (err) {
      setActiveUI(false);
      if (err.name === "NotAllowedError") {
        statusEl.textContent =
          "Estado: Permiso denegado. Habilita la cámara en el navegador y vuelve a intentar.";
      } else if (err.name === "NotFoundError") {
        statusEl.textContent = "Estado: No se detectó ninguna cámara conectada.";
      } else {
        statusEl.textContent =
          "Estado: No se pudo iniciar la cámara (usa http://localhost o HTTPS si abriste el archivo local).";
      }
    }
  }

  function stopCamera() {
    if (mediaStream) {
      mediaStream.getTracks().forEach((track) => track.stop());
      mediaStream = null;
    }
    video.srcObject = null;
    setActiveUI(false);
    statusEl.textContent = "Estado: Cámara apagada.";
  }

  toggleBtn.addEventListener("click", () => {
    if (mediaStream) {
      stopCamera();
    } else {
      startCamera();
    }
  });

  if (mirrorBtn) {
    mirrorBtn.addEventListener("click", () => {
      mirrored = !mirrored;
      video.classList.toggle("no-mirror", !mirrored);
      mirrorBtn.setAttribute("aria-pressed", String(mirrored));
    });
  }

  if (snapBtn && snapCanvas) {
    snapBtn.addEventListener("click", () => {
      if (!video.videoWidth || !video.videoHeight) return;

      snapCanvas.width = video.videoWidth;
      snapCanvas.height = video.videoHeight;
      const ctx = snapCanvas.getContext("2d");
      if (!ctx) return;

      ctx.save();
      if (mirrored) {
        ctx.translate(snapCanvas.width, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(video, 0, 0, snapCanvas.width, snapCanvas.height);
      ctx.restore();

      // Sello navideño en la foto
      ctx.strokeStyle = "#e11d48";
      ctx.lineWidth = 10;
      ctx.strokeRect(5, 5, snapCanvas.width - 10, snapCanvas.height - 10);
      ctx.fillStyle = "rgba(6, 16, 12, 0.72)";
      ctx.fillRect(18, snapCanvas.height - 54, 300, 36);
      ctx.fillStyle = "#fde68a";
      ctx.font = '600 18px "JetBrains Mono", monospace';
      ctx.fillText("❄️ Giovani • Navidad 2026", 30, snapCanvas.height - 30);

      const link = document.createElement("a");
      link.download = "giovani-navidad-cam.png";
      link.href = snapCanvas.toDataURL("image/png");
      link.click();
      showToast("Foto navideña descargada 📸");
    });
  }
}

/* 9. Muñeco de nieve lateral interactivo */
function initSnowman() {
  const btn = document.getElementById("snowman-btn");
  const bubble = document.getElementById("snowman-bubble");
  if (!btn || !bubble) return;

  const phrases = [
    "¡Hola Giovani! ❄️",
    "0 bugs para Navidad 🐛",
    "Bastones listos 🍬",
    "¡Abrígate y programa! ☕",
    "sudo feliz_navidad 🎄",
  ];
  let idx = 0;

  btn.addEventListener("click", () => {
    idx = (idx + 1) % phrases.length;
    bubble.textContent = phrases[idx];
  });
}

/* 10. Reproductor de músicas navideñas de fondo (Web Audio API) */
function initChristmasMusic() {
  const player = document.getElementById("music-player");
  const titleEl = document.getElementById("music-title");
  const playBtn = document.getElementById("music-play-btn");
  const nextBtn = document.getElementById("music-next-btn");
  const navToggleBtn = document.getElementById("toggle-music");
  const volumeSlider = document.getElementById("music-volume");

  if (!player || !titleEl || !playBtn || !nextBtn) return;

  const NOTES = {
    C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.0, A3: 220.0, B3: 246.94,
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0,
  };

  const playlist = [
    {
      title: "Mi Burrito Sabanero",
      beatMs: 360,
      notes: [
        // "Con mi burrito sabanero voy camino de Belén" (x2)
        ["G4", 0.5, "C3"], ["G4", 0.5],
        ["C5", 0.5, "C3"], ["C5", 0.5], ["C5", 0.5], ["C5", 0.5],
        ["D5", 0.5, "F3"], ["E5", 0.5], ["D5", 1],
        ["C5", 0.5, "G3"], ["B4", 0.5], ["C5", 0.5], ["D5", 0.5],
        ["B4", 0.5, "G3"], ["G4", 0.5], ["C5", 1.5, "C3"],

        ["G4", 0.5, "C3"], ["G4", 0.5],
        ["C5", 0.5, "C3"], ["C5", 0.5], ["C5", 0.5], ["C5", 0.5],
        ["D5", 0.5, "F3"], ["E5", 0.5], ["D5", 1],
        ["C5", 0.5, "G3"], ["B4", 0.5], ["C5", 0.5], ["D5", 0.5],
        ["B4", 0.5, "G3"], ["G4", 0.5], ["C5", 1.5, "C3"],

        // "Si me ven, si me ven, voy camino de Belén" (x2)
        ["E5", 0.5, "C3"], ["F5", 0.5], ["G5", 1, "C3"],
        ["E5", 0.5, "C3"], ["F5", 0.5], ["G5", 1, "C3"],
        ["G5", 0.5, "F3"], ["F5", 0.5], ["E5", 0.5], ["F5", 0.5],
        ["D5", 0.5, "G3"], ["B4", 0.5], ["D5", 1.5, "G3"],

        ["E5", 0.5, "C3"], ["F5", 0.5], ["G5", 1, "C3"],
        ["E5", 0.5, "C3"], ["F5", 0.5], ["G5", 1, "C3"],
        ["F5", 0.5, "F3"], ["E5", 0.5], ["D5", 0.5], ["E5", 0.5],
        ["C5", 0.5, "G3"], ["B4", 0.5], ["C5", 2, "C3"],

        // "Tuki tuki tuki tuki, tuki tuki tuki ta"
        ["G4", 0.5, "C3"], ["C5", 0.5], ["C5", 0.5], ["C5", 0.5],
        ["C5", 0.5, "F3"], ["C5", 0.5], ["D5", 0.5], ["E5", 1],
        ["E5", 0.5, "G3"], ["D5", 0.5], ["C5", 0.5], ["D5", 0.5],
        ["B4", 0.5, "G3"], ["G4", 0.5], ["C5", 2, "C3"],
      ],
    },
    {
      title: "Ven a mi casa esta Navidad",
      beatMs: 470,
      notes: [
        // "Tú que estás lejos de tus amigos, de tu tierra y de tu hogar"
        ["E4", 0.5, "C3"], ["F4", 0.5], ["G4", 1, "C3"], ["G4", 0.5], ["A4", 0.5], ["G4", 0.5], ["F4", 0.5], ["E4", 1.5, "C3"],
        ["D4", 0.5, "G3"], ["E4", 0.5], ["F4", 1, "G3"], ["F4", 0.5], ["E4", 0.5], ["D4", 1.5, "G3"],
        // "Y tienes pena, pena en el alma porque no dejas de pensar"
        ["C4", 0.5, "A3"], ["D4", 0.5], ["E4", 1, "A3"], ["E4", 0.5], ["F4", 0.5], ["E4", 0.5], ["D4", 1.5, "D3"],
        ["G4", 0.5, "G3"], ["G4", 0.5], ["A4", 0.5], ["G4", 0.5], ["F4", 0.5], ["E4", 0.5], ["D4", 1.5, "G3"],
        // "Ven a mi casa esta Navidad" (x2)
        ["C5", 1, "C3"], ["D5", 0.5], ["E5", 1, "C3"], ["E5", 0.5], ["E5", 0.5], ["F5", 0.5], ["E5", 0.5], ["D5", 2.5, "G3"],
        ["B4", 1, "G3"], ["C5", 0.5], ["D5", 1, "G3"], ["D5", 0.5], ["D5", 0.5], ["E5", 0.5], ["D5", 0.5], ["C5", 3, "C3"],
      ],
    },
    {
      title: "Jingle Bells",
      beatMs: 420,
      notes: [
        ["E5", 1, "C3"], ["E5", 1], ["E5", 2],
        ["E5", 1, "C3"], ["E5", 1], ["E5", 2],
        ["E5", 1, "C3"], ["G5", 1], ["C5", 1.5], ["D5", 0.5], ["E5", 4, "C3"],
        ["F5", 1, "F3"], ["F5", 1], ["F5", 1.5], ["F5", 0.5],
        ["F5", 1, "C3"], ["E5", 1], ["E5", 1], ["E5", 0.5], ["E5", 0.5],
        ["E5", 1, "G3"], ["D5", 1], ["D5", 1], ["E5", 1], ["D5", 2, "G3"], ["G5", 2],
        ["E5", 1, "C3"], ["E5", 1], ["E5", 2],
        ["E5", 1, "C3"], ["E5", 1], ["E5", 2],
        ["E5", 1, "C3"], ["G5", 1], ["C5", 1.5], ["D5", 0.5], ["E5", 4, "C3"],
        ["F5", 1, "F3"], ["F5", 1], ["F5", 1.5], ["F5", 0.5],
        ["F5", 1, "C3"], ["E5", 1], ["E5", 1], ["E5", 0.5], ["E5", 0.5],
        ["G5", 1, "G3"], ["G5", 1], ["F5", 1], ["D5", 1], ["C5", 4, "C3"],
      ],
    },
    {
      title: "Noche de Paz",
      beatMs: 620,
      notes: [
        ["G4", 1.5, "C3"], ["A4", 0.5], ["G4", 1], ["E4", 3, "C3"],
        ["G4", 1.5, "C3"], ["A4", 0.5], ["G4", 1], ["E4", 3, "C3"],
        ["D5", 2, "G3"], ["D5", 1], ["B4", 3, "G3"],
        ["C5", 2, "C3"], ["C5", 1], ["G4", 3, "C3"],
        ["A4", 2, "F3"], ["A4", 1], ["C5", 1.5, "F3"], ["B4", 0.5], ["A4", 1],
        ["G4", 1.5, "C3"], ["A4", 0.5], ["G4", 1], ["E4", 3, "C3"],
        ["A4", 2, "F3"], ["A4", 1], ["C5", 1.5, "F3"], ["B4", 0.5], ["A4", 1],
        ["G4", 1.5, "C3"], ["A4", 0.5], ["G4", 1], ["E4", 3, "C3"],
        ["D5", 2, "G3"], ["D5", 1], ["F5", 1.5, "G3"], ["D5", 0.5], ["B4", 1],
        ["C5", 3, "C3"], ["E5", 3, "C3"],
        ["C5", 1.5, "G3"], ["G4", 0.5], ["E4", 1], ["G4", 1.5, "G3"], ["F4", 0.5], ["D4", 1], ["C4", 4, "C3"],
      ],
    },
    {
      title: "Feliz Navidad (Clásico)",
      beatMs: 460,
      notes: [
        ["G4", 1, "C3"], ["C5", 1, "C3"], ["C5", 0.5], ["D5", 0.5], ["C5", 0.5], ["B4", 0.5],
        ["A4", 1, "F3"], ["A4", 1], ["A4", 1],
        ["D5", 1, "G3"], ["D5", 0.5], ["E5", 0.5], ["D5", 0.5], ["C5", 0.5],
        ["B4", 1, "E3"], ["G4", 1], ["G4", 1],
        ["E5", 1, "A3"], ["E5", 0.5], ["F5", 0.5], ["E5", 0.5], ["D5", 0.5],
        ["C5", 1, "F3"], ["A4", 1], ["G4", 0.5], ["G4", 0.5],
        ["A4", 1, "G3"], ["D5", 1], ["B4", 1], ["C5", 3, "C3"],
      ],
    },
  ];

  let audioCtx = null;
  let masterGain = null;
  let trackIndex = 0;
  let noteIndex = 0;
  let isPlaying = false;
  let userPaused = false;
  let stepTimer = null;

  function ensureAudio() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return false;
      audioCtx = new AudioContextClass();
      masterGain = audioCtx.createGain();
      const vol = volumeSlider ? Number(volumeSlider.value) / 100 : 0.45;
      masterGain.gain.setValueAtTime(vol * 0.28, audioCtx.currentTime);
      masterGain.connect(audioCtx.destination);
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    return true;
  }

  function playTone(freq, durationSec, isBass = false) {
    if (!audioCtx || !masterGain || !freq) return;
    const now = audioCtx.currentTime;

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = isBass ? "triangle" : "sine";
    osc.frequency.setValueAtTime(freq, now);

    const peak = isBass ? 0.28 : 0.55;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.18, durationSec));

    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(now);
    osc.stop(now + Math.max(0.22, durationSec + 0.04));

    if (!isBass) {
      const sparkle = audioCtx.createOscillator();
      const sparkleGain = audioCtx.createGain();
      sparkle.type = "triangle";
      sparkle.frequency.setValueAtTime(freq * 2, now);
      sparkleGain.gain.setValueAtTime(0.0001, now);
      sparkleGain.gain.linearRampToValueAtTime(0.09, now + 0.015);
      sparkleGain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.14, durationSec * 0.65));
      sparkle.connect(sparkleGain);
      sparkleGain.connect(masterGain);
      sparkle.start(now);
      sparkle.stop(now + Math.max(0.18, durationSec * 0.7));
    }
  }

  function updateUI() {
    const track = playlist[trackIndex];
    titleEl.textContent = track.title;
    playBtn.textContent = isPlaying ? "⏸" : "▶";
    player.classList.toggle("playing", isPlaying);
    if (navToggleBtn) {
      navToggleBtn.setAttribute("aria-pressed", String(isPlaying));
    }
  }

  function scheduleNext() {
    if (!isPlaying) return;
    const track = playlist[trackIndex];

    if (noteIndex >= track.notes.length) {
      trackIndex = (trackIndex + 1) % playlist.length;
      noteIndex = 0;
      updateUI();
      stepTimer = setTimeout(scheduleNext, 650);
      return;
    }

    const [noteName, beats, bassName] = track.notes[noteIndex];
    const durationMs = beats * track.beatMs;
    const durationSec = durationMs / 1000;

    playTone(NOTES[noteName], durationSec * 1.15, false);
    if (bassName && NOTES[bassName]) {
      playTone(NOTES[bassName], durationSec * 1.6, true);
    }

    noteIndex += 1;
    stepTimer = setTimeout(scheduleNext, durationMs);
  }

  function startMusic(silent = false) {
    if (!ensureAudio()) {
      showToast("Tu navegador no soporta audio Web Audio.");
      return;
    }
    if (isPlaying) return;
    isPlaying = true;
    userPaused = false;
    updateUI();
    scheduleNext();
    if (!silent) {
      showToast(`🎵 Sonando: ${playlist[trackIndex].title}`);
    }
  }

  function stopMusic() {
    isPlaying = false;
    userPaused = true;
    if (stepTimer) {
      clearTimeout(stepTimer);
      stepTimer = null;
    }
    updateUI();
    showToast("Música navideña pausada");
  }

  function toggleMusic() {
    if (isPlaying) {
      stopMusic();
    } else {
      startMusic(false);
    }
  }

  function nextTrack() {
    if (stepTimer) {
      clearTimeout(stepTimer);
      stepTimer = null;
    }
    trackIndex = (trackIndex + 1) % playlist.length;
    noteIndex = 0;
    updateUI();
    if (!isPlaying) {
      startMusic(false);
    } else {
      scheduleNext();
      showToast(`🎶 Siguiente: ${playlist[trackIndex].title}`);
    }
  }

  playBtn.addEventListener("click", toggleMusic);
  nextBtn.addEventListener("click", nextTrack);
  navToggleBtn?.addEventListener("click", toggleMusic);

  volumeSlider?.addEventListener("input", () => {
    if (masterGain && audioCtx) {
      const vol = Number(volumeSlider.value) / 100;
      masterGain.gain.setTargetAtTime(vol * 0.28, audioCtx.currentTime, 0.03);
    }
  });

  // Inicia suavemente en la primera interacción del usuario (requisito de navegadores)
  function unlockOnFirstGesture(e) {
    const target = e.target;
    if (
      target?.closest?.("#music-play-btn") ||
      target?.closest?.("#toggle-music") ||
      target?.closest?.("#music-next-btn")
    ) {
      document.removeEventListener("pointerdown", unlockOnFirstGesture);
      return;
    }
    document.removeEventListener("pointerdown", unlockOnFirstGesture);
    if (!isPlaying && !userPaused) {
      startMusic(false);
    }
  }

  document.addEventListener("pointerdown", unlockOnFirstGesture, { once: true });
  updateUI();
}

/* 11. Formulario de contacto */
function initContactForm() {
  const form = document.getElementById("contact-form");
  const feedback = document.getElementById("form-feedback");
  if (!form || !feedback) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = form.elements.name.value.trim();
    feedback.textContent = `¡Gracias, ${name || "amigo"}! Tu saludo navideño quedó registrado en la vista previa.`;
    showToast("Mensaje enviado en modo demo 🎅");
    form.reset();
  });
}

/* Utilidad: Toast */
let toastTimer = null;
function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add("show");

  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2600);
}
