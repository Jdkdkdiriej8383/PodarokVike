/**
 * Базовая настройка подарка (можно изменить прямо здесь или через кнопку внизу сайта)
 */
const GIFT_CONFIG = {
  senderName: "твой опоздавший, но старательный поздравитель",
  defaultMessage:
    "Пусть рядом всегда будут свои люди, с которыми легко смеяться и можно не притворяться, а этот год подарит побольше крутых историй, вдохновения и счастливых совпадений. С прошедшим днём рождения!",
  telegramBotToken: "9161893566:AAFZGlDCKgbWCRrFm8uBFBngLb7iUmibd8Y",
  telegramChatId: "1965081517",
};

const FORTUNES = [
  {
    suit: "✦",
    label: "Карта №1",
    tag: "Маршруты",
    title: "Красивая дорога",
    text: "В этом году случится поездка или прогулка в место, откуда не захочется уезжать — и фото оттуда станут любимыми.",
  },
  {
    suit: "☀",
    label: "Карта №2",
    tag: "Состояние",
    title: "Утро без спешки",
    text: "Больше ленивых выходных, вкусного завтрака и моментов, когда никуда не нужно бежать.",
  },
  {
    suit: "❖",
    label: "Карта №3",
    tag: "Удача",
    title: "Счастливое совпадение",
    text: "Одна случайная встреча или спонтанное решение откроет дверь, о которой ты даже не думала.",
  },
  {
    suit: "✿",
    label: "Карта №4",
    tag: "Забота",
    title: "Цветы без повода",
    text: "Тебя ждут знаки внимания просто так — в обычный вторник, когда хочется чуть больше тепла.",
  },
  {
    suit: "★",
    label: "Карта №5",
    tag: "Исполнение",
    title: "Давняя хотелка",
    text: "То, что давно лежит в сохранёнках или заметках, наконец окажется у тебя в руках.",
  },
  {
    suit: "☽",
    label: "Карта №6",
    tag: "Люди",
    title: "Свои рядом",
    text: "Лёгкое общение, смех до слёз и люди, рядом с которыми можно быть настоящей.",
  },
];

/* ---------- Sound Engine (Web Audio API, без внешних файлов) ---------- */
const SoundFX = (() => {
  let ctx = null;
  let enabled = false;

  function ensureCtx() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
  }

  function playTone(freq, duration = 0.25, delay = 0, type = "sine", gainPeak = 0.08) {
    if (!enabled) return;
    ensureCtx();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  return {
    isEnabled: () => enabled,
    toggle() {
      enabled = !enabled;
      if (enabled) {
        ensureCtx();
        this.chime();
      }
      return enabled;
    },
    chime() {
      playTone(523.25, 0.25, 0, "triangle", 0.07);
      playTone(659.25, 0.28, 0.08, "triangle", 0.07);
      playTone(783.99, 0.35, 0.16, "triangle", 0.07);
    },
    pop() {
      playTone(440, 0.12, 0, "sine", 0.06);
    },
    celebrate() {
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
        playTone(freq, 0.36, idx * 0.09, "triangle", 0.08);
      });
    },
  };
})();

/* ---------- Confetti & Sparkles Canvas ---------- */
const FXCanvas = (() => {
  const canvas = document.getElementById("fx-canvas");
  const ctx = canvas.getContext("2d");
  const particles = [];
  const colors = ["#d9644a", "#e5be7e", "#f3b6a6", "#6b3854", "#fff0c2", "#e88d72"];
  let width = 0;
  let height = 0;
  let rafId = null;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function burst(originX = width / 2, originY = height * 0.45, count = 90) {
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 8;
      particles.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3.5,
        size: 5 + Math.random() * 6,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.2,
        life: 1,
        decay: 0.008 + Math.random() * 0.008,
        shape: Math.random() > 0.35 ? "rect" : "circle",
      });
    }
    if (!rafId) loop();
  }

  function loop() {
    ctx.clearRect(0, 0, width, height);
    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.16;
      p.vx *= 0.99;
      p.rotation += p.vRot;
      p.life -= p.decay;

      if (p.life <= 0 || p.y > height + 40) {
        particles.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;
      if (p.shape === "rect") {
        ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.42, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    if (particles.length > 0) {
      rafId = requestAnimationFrame(loop);
    } else {
      rafId = null;
      ctx.clearRect(0, 0, width, height);
    }
  }

  window.addEventListener("resize", resize);
  resize();

  return { burst };
})();

/* ---------- Helpers ---------- */
async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  document.body.removeChild(textarea);
  return ok;
}

/* ---------- Main App Initialization ---------- */
document.addEventListener("DOMContentLoaded", () => {
  // 1. Apply URL params or config
  const senderDisplay = document.getElementById("sender-name-display");
  const msgDisplay = document.getElementById("custom-message-display");
  const setupFromInput = document.getElementById("setup-from");
  const setupMsgInput = document.getElementById("setup-msg");

  function applyPersonalization(from, msg) {
    const cleanFrom = (from || "").trim();
    const cleanMsg = (msg || "").trim();
    senderDisplay.textContent = cleanFrom || GIFT_CONFIG.senderName;
    msgDisplay.textContent = cleanMsg || GIFT_CONFIG.defaultMessage;
    setupFromInput.value = cleanFrom;
    setupMsgInput.value = cleanMsg;
  }

  const params = new URLSearchParams(window.location.search);
  applyPersonalization(params.get("from"), params.get("msg"));

  // 2. Intro Gift Unwrap Overlay
  const introOverlay = document.getElementById("intro-overlay");
  const openGiftBtn = document.getElementById("open-gift-btn");
  document.body.classList.add("is-locked");

  openGiftBtn.addEventListener("click", () => {
    introOverlay.classList.add("is-opened");
    document.body.classList.remove("is-locked");
    FXCanvas.burst(window.innerWidth / 2, window.innerHeight * 0.45, 110);
    SoundFX.celebrate();
    setTimeout(() => {
      introOverlay.style.display = "none";
    }, 750);
  });

  // 3. Sound Toggle
  const soundToggleBtn = document.getElementById("sound-toggle");
  const soundIcon = document.getElementById("sound-icon");
  soundToggleBtn.addEventListener("click", () => {
    const on = SoundFX.toggle();
    soundIcon.textContent = on ? "🔊" : "🔇";
  });

  // 4. Scroll Reveal Observer
  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );
    revealItems.forEach((el) => observer.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add("is-visible"));
  }

  // 5. Interactive Cake & Candles
  const candles = Array.from(document.querySelectorAll(".candle"));
  const candlesLeftEl = document.getElementById("candles-left");
  const blowAllBtn = document.getElementById("blow-all-btn");
  const relightBtn = document.getElementById("relight-btn");
  const wishUnlocked = document.getElementById("wish-unlocked");
  const cakeGlow = document.querySelector(".cake-glow");
  const litState = candles.map(() => true);

  function updateCakeUI(triggerCelebration = false) {
    const remaining = litState.filter(Boolean).length;
    candlesLeftEl.textContent = String(remaining);
    cakeGlow.style.opacity = String(0.15 + (remaining / candles.length) * 0.85);

    if (remaining === 0) {
      blowAllBtn.classList.add("is-hidden");
      relightBtn.classList.remove("is-hidden");
      wishUnlocked.classList.add("is-visible");
      if (triggerCelebration) {
        const rect = document.getElementById("birthday-cake").getBoundingClientRect();
        FXCanvas.burst(rect.left + rect.width / 2, rect.top + rect.height * 0.35, 130);
        SoundFX.celebrate();
      }
    } else {
      blowAllBtn.classList.remove("is-hidden");
      relightBtn.classList.add("is-hidden");
      wishUnlocked.classList.remove("is-visible");
    }
  }

  function extinguishCandle(index) {
    if (!litState[index]) return;
    litState[index] = false;
    candles[index].classList.add("is-out");
    SoundFX.pop();
    const remaining = litState.filter(Boolean).length;
    updateCakeUI(remaining === 0);
  }

  candles.forEach((candle, idx) => {
    candle.addEventListener("click", () => extinguishCandle(idx));
    candle.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        extinguishCandle(idx);
      }
    });
  });

  blowAllBtn.addEventListener("click", () => {
    const unlitIndices = litState
      .map((isLit, i) => (isLit ? i : -1))
      .filter((i) => i !== -1);
    unlitIndices.forEach((idx, step) => {
      setTimeout(() => extinguishCandle(idx), step * 90);
    });
  });

  relightBtn.addEventListener("click", () => {
    litState.fill(true);
    candles.forEach((c) => c.classList.remove("is-out"));
    SoundFX.chime();
    updateCakeUI(false);
  });

  // 6. Fortune Flip Cards
  const fortuneGrid = document.getElementById("fortune-grid");
  const randomCardBtn = document.getElementById("random-card-btn");

  const cardElements = FORTUNES.map((item, idx) => {
    const cardBtn = document.createElement("button");
    cardBtn.type = "button";
    cardBtn.className = "fortune-card reveal is-visible";
    cardBtn.setAttribute("aria-pressed", "false");
    cardBtn.innerHTML = `
      <div class="fortune-card__inner">
        <div class="fortune-card__face fortune-card__front">
          <span class="fortune-card__suit" aria-hidden="true">${item.suit}</span>
          <span class="fortune-card__label">${item.label}</span>
          <span class="fortune-card__tap">Нажми, чтобы открыть</span>
        </div>
        <div class="fortune-card__face fortune-card__back">
          <div>
            <span class="fortune-card__back-tag">${item.tag}</span>
            <h3 class="fortune-card__back-title">${item.title}</h3>
          </div>
          <p class="fortune-card__back-text">${item.text}</p>
        </div>
      </div>
    `;

    cardBtn.addEventListener("click", () => {
      const flipped = cardBtn.classList.toggle("is-flipped");
      cardBtn.setAttribute("aria-pressed", String(flipped));
      SoundFX.pop();
    });

    cardBtn.dataset.index = String(idx);
    fortuneGrid.appendChild(cardBtn);
    return cardBtn;
  });

  randomCardBtn.addEventListener("click", () => {
    const closed = cardElements.filter((c) => !c.classList.contains("is-flipped"));
    const pool = closed.length > 0 ? closed : cardElements;
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    if (!chosen.classList.contains("is-flipped")) {
      chosen.classList.add("is-flipped");
      chosen.setAttribute("aria-pressed", "true");
    }
    const rect = chosen.getBoundingClientRect();
    FXCanvas.burst(rect.left + rect.width / 2, rect.top + rect.height / 2, 45);
    SoundFX.chime();
    chosen.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });

  // 7. Vika Gift & Website Profile Builder
  const selections = {
    color: "Нежно-розовый / пудровый",
    style: "Нежный минимализм (эстетика Pinterest)",
    music: "Инди / атмосферная / альт",
    hobbies: ["Рисование / дизайн"],
    gift: "Вкусный кофе / матча и десерт",
  };

  const summaryPreview = document.getElementById("summary-preview");
  const vikaNoteInput = document.getElementById("vika-note");
  const sendTelegramBtn = document.getElementById("send-telegram-btn");
  const copyAnswerBtn = document.getElementById("copy-answer-btn");
  const copyFeedback = document.getElementById("copy-feedback");

  function buildReplyText() {
    const note = vikaNoteInput.value.trim();
    const hobbiesText =
      selections.hobbies.length > 0 ? selections.hobbies.join(", ") : "по настроению";
    const lines = [
      "Привет! Заполнила анкету для нового сайта ✨",
      `• Любимый цвет: ${selections.color}`,
      `• Стиль и атмосфера: ${selections.style}`,
      `• Музыка: ${selections.music}`,
      `• Увлечения: ${hobbiesText}`,
      `• Мини-сюрприз: ${selections.gift}`,
    ];
    if (note) {
      lines.push(`• Дополнительно: ${note}`);
    }
    return lines.join("\n");
  }

  function renderSummary() {
    summaryPreview.textContent = buildReplyText();
  }

  document.querySelectorAll(".chips").forEach((groupEl) => {
    const groupKey = groupEl.dataset.group;
    const isMulti = groupEl.dataset.multi === "true";

    groupEl.addEventListener("click", (e) => {
      const chip = e.target.closest(".chip");
      if (!chip) return;

      if (isMulti) {
        chip.classList.toggle("is-active");
        selections[groupKey] = Array.from(groupEl.querySelectorAll(".chip.is-active")).map(
          (el) => el.dataset.value
        );
      } else {
        groupEl.querySelectorAll(".chip").forEach((c) => c.classList.remove("is-active"));
        chip.classList.add("is-active");
        selections[groupKey] = chip.dataset.value;
      }

      SoundFX.pop();
      renderSummary();
    });
  });

  vikaNoteInput.addEventListener("input", renderSummary);
  renderSummary();

  let feedbackTimer = null;
  function showFeedback(text) {
    copyFeedback.textContent = text;
    if (feedbackTimer) clearTimeout(feedbackTimer);
    feedbackTimer = setTimeout(() => {
      copyFeedback.textContent = "";
    }, 5000);
  }

  async function sendToTelegram(text) {
    const token = GIFT_CONFIG.telegramBotToken;
    const chatId = (params.get("chat") || GIFT_CONFIG.telegramChatId || "").trim();
    if (!token || !chatId) {
      throw new Error("NO_CHAT_ID");
    }
    const resp = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: `🎁 Ответ с сайта-подарка для Вики:\n\n${text}`,
      }),
    });
    const data = await resp.json();
    if (!resp.ok || !data.ok) {
      throw new Error(data.description || "TELEGRAM_ERROR");
    }
    return data;
  }

  sendTelegramBtn.addEventListener("click", async () => {
    const replyText = buildReplyText();
    const originalHtml = sendTelegramBtn.innerHTML;
    sendTelegramBtn.disabled = true;
    sendTelegramBtn.textContent = "Отправляю...";

    try {
      await sendToTelegram(replyText);
      const rect = sendTelegramBtn.getBoundingClientRect();
      FXCanvas.burst(rect.left + rect.width / 2, rect.top, 70);
      SoundFX.celebrate();
      showFeedback("Отправлено! Даритель уже получил твой ответ в Telegram 💌");
    } catch {
      const copied = await copyText(replyText);
      SoundFX.chime();
      showFeedback(
        copied
          ? "Не получилось отправить автоматически — текст уже скопирован, можно просто вставить его в чат 💬"
          : "Не получилось отправить автоматически — скопируй текст кнопкой ниже"
      );
    } finally {
      sendTelegramBtn.disabled = false;
      sendTelegramBtn.innerHTML = originalHtml;
    }
  });

  copyAnswerBtn.addEventListener("click", async () => {
    const ok = await copyText(buildReplyText());
    SoundFX.chime();
    showFeedback(
      ok
        ? "Скопировано! Осталось отправить в мессенджер 💬"
        : "Выдели текст выше и скопируй вручную"
    );
  });

  // 8. Final Celebrate Button
  document.getElementById("celebrate-again-btn").addEventListener("click", () => {
    FXCanvas.burst(window.innerWidth / 2, window.innerHeight * 0.5, 140);
    SoundFX.celebrate();
  });

  // 9. Sender Personalization Modal
  const setupModal = document.getElementById("setup-modal");
  const openSetupBtn = document.getElementById("open-setup-btn");
  const closeSetupBtn = document.getElementById("close-setup-btn");
  const applySetupBtn = document.getElementById("apply-setup-btn");
  const setupFeedback = document.getElementById("setup-feedback");

  function openModal() {
    setupModal.classList.remove("is-hidden");
  }

  function closeModal() {
    setupModal.classList.add("is-hidden");
  }

  openSetupBtn.addEventListener("click", openModal);
  closeSetupBtn.addEventListener("click", closeModal);
  setupModal.addEventListener("click", (e) => {
    if (e.target.dataset.closeModal === "true") closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !setupModal.classList.contains("is-hidden")) {
      closeModal();
    }
  });

  applySetupBtn.addEventListener("click", async () => {
    const fromVal = setupFromInput.value.trim();
    const msgVal = setupMsgInput.value.trim();
    applyPersonalization(fromVal, msgVal);

    const url = new URL(window.location.href);
    if (fromVal) url.searchParams.set("from", fromVal);
    else url.searchParams.delete("from");

    if (msgVal) url.searchParams.set("msg", msgVal);
    else url.searchParams.delete("msg");

    window.history.replaceState({}, "", url.toString());
    const copied = await copyText(url.toString());
    setupFeedback.textContent = copied
      ? "Готово! Персональная ссылка скопирована в буфер обмена 🔗"
      : "Подпись обновлена! Скопируй адрес из строки браузера.";
    SoundFX.chime();
  });
});
