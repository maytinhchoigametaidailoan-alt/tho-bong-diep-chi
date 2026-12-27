// Main App Router, Home Hub (8 corners), Bedtime Timer & Góc Bố
(() => {
  const STORAGE_KEY = "tho_bong_diep_chi_v2";

  function todayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function defaultState() {
    return {
      childName: "Diệp Chi",
      bilingual: false,
      stars: 3,
      bedtimeMin: 15,
      unlockedAcc: ["bow"],
      equippedAcc: ["bow"],
      unlockedStickers: ["flower"],
      placedStickers: [{ id: "flower", x: 14, y: 14 }],
      stats: { date: todayStr(), seconds: 0, world: 0, colors: 0, numbers: 0, coloring: 0, piano: 0, puzzle: 0, stories: 0 },
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem("tho_bong_diep_chi_v1");
      if (!raw) return defaultState();
      const st = Object.assign(defaultState(), JSON.parse(raw));
      if (!st.stats || st.stats.date !== todayStr()) {
        st.stats = { date: todayStr(), seconds: 0, world: 0, colors: 0, numbers: 0, coloring: 0, piano: 0, puzzle: 0, stories: 0 };
      }
      return st;
    } catch (_) {
      return defaultState();
    }
  }

  const state = loadState();
  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  let currentScreen = "home";
  let sessionActive = false;
  let sessionElapsedSec = 0;
  let bedtimeTriggered = false;

  const welcomeScreen = document.getElementById("welcome-screen");
  const welcomeMascot = document.getElementById("welcome-mascot");
  const welcomeChildName = document.getElementById("welcome-child-name");
  const btnStartApp = document.getElementById("btn-start-app");
  const appShell = document.getElementById("app-shell");
  const btnHome = document.getElementById("btn-home");
  const screenBadge = document.getElementById("screen-badge");
  const starCountEl = document.getElementById("star-count");
  const starPill = document.getElementById("star-pill");
  const btnParent = document.getElementById("btn-parent");
  const mainStage = document.getElementById("main-stage");
  const confettiLayer = document.getElementById("confetti-layer");
  const bedtimeScreen = document.getElementById("bedtime-screen");
  const sleepMascot = document.getElementById("sleep-mascot");
  const bedtimeSub = document.getElementById("bedtime-sub");
  const btnWakeParent = document.getElementById("btn-wake-parent");
  const parentModal = document.getElementById("parent-modal");
  const parentModalContent = document.getElementById("parent-modal-content");

  function addStars(n) {
    state.stars += n;
    saveState();
    starCountEl.textContent = String(state.stars);
    starPill.classList.remove("pop");
    void starPill.offsetWidth;
    starPill.classList.add("pop");
  }

  function spawnConfetti() {
    const colors = ["#FF7B9C", "#FFD95E", "#6BD98D", "#5CC6FF", "#C8AEFF", "#FF9E5E"];
    for (let i = 0; i < 26; i++) {
      const el = document.createElement("div");
      el.className = "confetti-piece";
      el.style.left = `${15 + Math.random() * 70}%`;
      el.style.top = `${15 + Math.random() * 28}%`;
      el.style.background = colors[i % colors.length];
      el.style.animationDelay = `${Math.random() * 0.25}s`;
      confettiLayer.appendChild(el);
      setTimeout(() => el.remove(), 1500);
    }
  }

  function playWithLang(viKey, enKey) {
    if (state.bilingual && enKey) {
      ThoAudio.playClips([viKey, enKey]);
    } else {
      ThoAudio.playClips([viKey]);
    }
  }

  function renderHeader() {
    starCountEl.textContent = String(state.stars);
    const titles = {
      home: `Nhà của ${state.childName}`,
      world: "Thế Giới Quanh Bé",
      colors: "Màu Sắc, Hình & Cỡ",
      numbers: "Đếm Số 1 – 10",
      coloring: "Tô Màu Thần Kỳ",
      piano: "Đàn Piano Cầu Vồng",
      puzzle: "Ghép Hình 4 Mảnh",
      stories: "Truyện Cổ Tích Việt Nam",
      pet: "Nhà Thỏ Bông",
    };
    screenBadge.textContent = titles[currentScreen] || "Thỏ Bông";
    btnHome.classList.toggle("hidden", currentScreen === "home");
  }

  function navigate(screen) {
    ThoAudio.sfxTap();
    ThoAudio.stopVoice();
    currentScreen = screen;
    ThoGamesCore.resetOnEnter(screen);
    ThoGamesExtra.resetOnEnter(screen);
    render();
  }

  function renderHome() {
    mainStage.innerHTML = `
      <div class="home-layout">
        <section class="mascot-stage">
          <div class="speech-bubble" id="home-speech">Chào ${state.childName} ơi! Mình chơi gì nào?</div>
          <button class="mascot-btn" id="home-mascot-btn" type="button" aria-label="Chạm Thỏ Bông">
            ${ThoMascot.render({ mood: "happy", accessories: state.equippedAcc })}
          </button>
          <div class="mascot-hint">Chạm vào Thỏ Bông nhé!</div>
        </section>

        <section class="home-tiles-grid grid-8">
          <button class="hub-tile compact bg-mint tile-3d" data-nav="world" type="button">
            <div class="tile-3d-thumb">${ThoWorldData.renderArt(ThoWorldData.WORLD_CATEGORIES[0].items[0])}</div>
            <div class="tile-label sm">Thế Giới 3D</div>
            <div class="tile-sub sm">24 thú • 16 quả • 12 xe</div>
          </button>

          <button class="hub-tile compact bg-yellow tile-3d" data-nav="colors" type="button">
            <div class="tile-3d-thumb">${ThoWorldData.renderArt(ThoWorldData.WORLD_CATEGORIES[1].items[0])}</div>
            <div class="tile-label sm">Màu &amp; Hình</div>
            <div class="tile-sub sm">12 màu • 8 hình • To Nhỏ</div>
          </button>

          <button class="hub-tile compact bg-sky" data-nav="numbers" type="button">
            <div class="tile-icon-sm">
              <svg viewBox="0 0 100 100" width="66" height="66">
                <ellipse cx="42" cy="42" rx="22" ry="27" fill="#FF7B9C" stroke="#5C3D2E" stroke-width="4"/>
                <ellipse cx="66" cy="48" rx="20" ry="25" fill="#FFD95E" stroke="#5C3D2E" stroke-width="4"/>
                <text x="66" y="55" text-anchor="middle" font-size="22" font-weight="800" fill="#4A3728">123</text>
              </svg>
            </div>
            <div class="tile-label sm">Đếm 1–10</div>
            <div class="tile-sub sm">6 chủ đề • Đố đếm</div>
          </button>

          <button class="hub-tile compact bg-lavender" data-nav="coloring" type="button">
            <div class="tile-icon-sm">
              <svg viewBox="0 0 100 100" width="66" height="66">
                <rect x="24" y="16" width="52" height="68" rx="10" fill="#FFF" stroke="#5C3D2E" stroke-width="4"/>
                <circle cx="44" cy="40" r="10" fill="#FF9EBB"/><circle cx="60" cy="54" r="10" fill="#85CEFF"/>
                <rect x="64" y="34" width="14" height="46" rx="4" transform="rotate(24 64 34)" fill="#FFD95E" stroke="#5C3D2E" stroke-width="3.5"/>
              </svg>
            </div>
            <div class="tile-label sm">Tô Màu</div>
            <div class="tile-sub sm">16 tranh • 12 màu</div>
          </button>

          <button class="hub-tile compact bg-peach" data-nav="piano" type="button">
            <div class="tile-icon-sm">
              <svg viewBox="0 0 100 100" width="66" height="66">
                <rect x="14" y="28" width="16" height="52" rx="6" fill="#FF6B7D" stroke="#5C3D2E" stroke-width="3.5"/>
                <rect x="33" y="28" width="16" height="52" rx="6" fill="#FFD93D" stroke="#5C3D2E" stroke-width="3.5"/>
                <rect x="52" y="28" width="16" height="52" rx="6" fill="#52C46E" stroke="#5C3D2E" stroke-width="3.5"/>
                <rect x="71" y="28" width="16" height="52" rx="6" fill="#4DC9FF" stroke="#5C3D2E" stroke-width="3.5"/>
              </svg>
            </div>
            <div class="tile-label sm">Đàn Piano</div>
            <div class="tile-sub sm">8 phím • 7 bài hát</div>
          </button>

          <button class="hub-tile compact bg-aqua" data-nav="puzzle" type="button">
            <div class="tile-icon-sm">
              <svg viewBox="0 0 100 100" width="66" height="66">
                <rect x="16" y="16" width="32" height="32" rx="7" fill="#FF9EBB" stroke="#5C3D2E" stroke-width="3.5"/>
                <rect x="52" y="16" width="32" height="32" rx="7" fill="#FFE066" stroke="#5C3D2E" stroke-width="3.5"/>
                <rect x="16" y="52" width="32" height="32" rx="7" fill="#85CEFF" stroke="#5C3D2E" stroke-width="3.5"/>
                <rect x="52" y="52" width="32" height="32" rx="7" fill="#8BE8B5" stroke="#5C3D2E" stroke-width="3.5"/>
              </svg>
            </div>
            <div class="tile-label sm">Ghép Hình</div>
            <div class="tile-sub sm">10 tranh 4 mảnh</div>
          </button>

          <button class="hub-tile compact bg-cream-gold tile-3d" data-nav="stories" type="button">
            <div class="tile-3d-thumb">
              <img src="img/stories/ft1_p1.webp" alt="Truyện Cổ Tích" style="width:100%;height:100%;object-fit:cover" draggable="false" />
            </div>
            <div class="tile-label sm">Truyện Cổ Tích</div>
            <div class="tile-sub sm">6 truyện Việt Nam</div>
          </button>

          <button class="hub-tile compact bg-pink tile-3d" data-nav="pet" type="button">
            <div class="tile-3d-thumb">${ThoWorldData.renderArt(ThoWorldData.WORLD_CATEGORIES[1].items[6])}</div>
            <div class="tile-label sm">Nhà Thỏ Bông</div>
            <div class="tile-sub sm">10 món • 12 đồ • 12 dán</div>
          </button>
        </section>
      </div>
    `;

    document.getElementById("home-mascot-btn").onclick = () => {
      ThoAudio.sfxCheer();
      ThoAudio.playClips(["tho_cuoi"]);
      const bubble = document.getElementById("home-speech");
      const btn = document.getElementById("home-mascot-btn");
      bubble.textContent = `Hi hi! Thỏ Bông thương ${state.childName} lắm!`;
      btn.innerHTML = ThoMascot.render({ mood: "cheer", accessories: state.equippedAcc });
      setTimeout(() => {
        if (currentScreen === "home") {
          btn.innerHTML = ThoMascot.render({ mood: "happy", accessories: state.equippedAcc });
        }
      }, 1400);
    };

    mainStage.querySelectorAll("[data-nav]").forEach((el) => {
      el.onclick = () => navigate(el.getAttribute("data-nav"));
    });
  }

  function triggerBedtime() {
    bedtimeTriggered = true;
    sleepMascot.innerHTML = ThoMascot.render({ mood: "sleepy", accessories: state.equippedAcc });
    bedtimeSub.textContent = `${state.childName} ơi, mình nghỉ mắt một chút nhé!`;
    bedtimeScreen.classList.remove("hidden");
    ThoAudio.sfxLullaby();
    setTimeout(() => ThoAudio.playClips(["di_ngu"]), 600);
  }

  function openParentGate(onUnlocked) {
    const a = 4 + Math.floor(Math.random() * 5);
    const b = 3 + Math.floor(Math.random() * 6);
    const ans = a + b;
    parentModal.classList.remove("hidden");
    parentModalContent.innerHTML = `
      <h2 style="margin:0 0 8px">Góc Bố — Xác nhận người lớn</h2>
      <p style="margin:0 0 14px;color:var(--brown-soft)">Trả lời phép tính nhỏ để mở cài đặt cho bé:</p>
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:16px">
        <strong style="font-size:26px">${a} + ${b} =</strong>
        <input id="gate-ans" class="parent-input" type="number" inputmode="numeric" style="width:110px" placeholder="?" />
        <button id="btn-gate-ok" class="btn-p-action" type="button">Mở khóa</button>
      </div>
      <div id="gate-err" style="color:#D6455D;font-weight:700;min-height:22px"></div>
      <div style="text-align:right;margin-top:8px">
        <button id="btn-gate-close" class="btn-p-action secondary" type="button">Đóng</button>
      </div>
    `;
    document.getElementById("btn-gate-close").onclick = () => parentModal.classList.add("hidden");
    document.getElementById("btn-gate-ok").onclick = () => {
      if (Number(document.getElementById("gate-ans").value) === ans) onUnlocked();
      else document.getElementById("gate-err").textContent = "Chưa đúng rồi bố ơi, thử lại nhé!";
    };
  }

  let offlineStatusText = "Đang kiểm tra bộ nhớ offline...";
  let offlineReady = false;
  let swAutoTriggered = false;
  const offlinePill = document.getElementById("offline-status-pill");
  const isSecureHost = location.protocol === "https:" || location.hostname === "127.0.0.1" || location.hostname === "localhost";

  function updateOfflineUI(text, ready) {
    offlineStatusText = text;
    offlineReady = !!ready;
    if (offlinePill) {
      offlinePill.textContent = text;
      offlinePill.classList.remove("hidden");
      offlinePill.classList.toggle("ready", offlineReady);
    }
    const pOffline = document.getElementById("p-offline-status");
    if (pOffline) pOffline.textContent = text;
  }

  function renderParentSettings() {
    const minsToday = Math.max(1, Math.round(state.stats.seconds / 60));
    parentModalContent.innerHTML = `
      <h2 style="margin:0 0 12px">Cài đặt Góc Bố</h2>
      <div class="parent-row">
        <strong>Tên gọi của bé</strong>
        <input id="p-name" class="parent-input" type="text" value="${state.childName}" />
      </div>
      <div class="parent-row">
        <strong>Ngôn ngữ giọng đọc</strong>
        <select id="p-lang" class="parent-input">
          <option value="vi" ${!state.bilingual ? "selected" : ""}>Tiếng Việt</option>
          <option value="bi" ${state.bilingual ? "selected" : ""}>Song ngữ Việt – Anh</option>
        </select>
      </div>
      <div class="parent-row">
        <strong>Hẹn giờ Thỏ Bông đi ngủ</strong>
        <select id="p-timer" class="parent-input">
          <option value="0" ${state.bedtimeMin === 0 ? "selected" : ""}>Tắt</option>
          <option value="10" ${state.bedtimeMin === 10 ? "selected" : ""}>10 phút</option>
          <option value="15" ${state.bedtimeMin === 15 ? "selected" : ""}>15 phút</option>
          <option value="20" ${state.bedtimeMin === 20 ? "selected" : ""}>20 phút</option>
          <option value="30" ${state.bedtimeMin === 30 ? "selected" : ""}>30 phút</option>
        </select>
      </div>
      <div class="parent-row">
        <strong>Thống kê hôm nay</strong>
        <span style="font-size:14px">${minsToday}p • Thế giới: ${state.stats.world || 0} • Màu/Hình: ${state.stats.colors || 0} • Đếm: ${state.stats.numbers || 0} • Tô: ${state.stats.coloring || 0} • Đàn: ${state.stats.piano || 0} • Ghép: ${state.stats.puzzle || 0} • Truyện: ${state.stats.stories || 0}</span>
      </div>
      <div class="parent-row">
        <strong>Trạng thái Offline</strong>
        <span id="p-offline-status" style="font-size:13px;font-weight:700">${offlineStatusText}</span>
        <button id="p-offline-sync" class="btn-p-action secondary" type="button">Cập nhật dữ liệu offline</button>
      </div>
      <div style="background:#FFF6E8;border-radius:14px;padding:10px 14px;margin:12px 0;font-size:14px;line-height:1.5">
        <strong>Mẹo khóa iPad tránh bé thoát sang YouTube (Guided Access):</strong><br/>
        1. Vào <em>Cài đặt &gt; Trợ năng &gt; Truy cập được hướng dẫn</em> → Bật.<br/>
        2. Mở app <strong>Thỏ Bông</strong> từ Màn hình chính, bấm 3 lần nút Nguồn/Home để khóa cứng trong app.
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between;margin-top:14px">
        <button id="p-test-sleep" class="btn-p-action secondary" type="button">Test màn hình đi ngủ</button>
        <button id="p-reset" class="btn-p-action secondary" type="button">Đặt lại sao (3 ⭐)</button>
        <div style="display:flex;gap:10px">
          <button id="p-cancel" class="btn-p-action secondary" type="button">Đóng</button>
          <button id="p-save" class="btn-p-action" type="button">Lưu cài đặt</button>
        </div>
      </div>
    `;
    document.getElementById("p-cancel").onclick = () => parentModal.classList.add("hidden");
    document.getElementById("p-save").onclick = () => {
      const nm = document.getElementById("p-name").value.trim();
      if (nm) state.childName = nm;
      state.bilingual = document.getElementById("p-lang").value === "bi";
      state.bedtimeMin = Number(document.getElementById("p-timer").value);
      sessionElapsedSec = 0;
      bedtimeTriggered = false;
      saveState();
      parentModal.classList.add("hidden");
      render();
    };
    document.getElementById("p-test-sleep").onclick = () => {
      parentModal.classList.add("hidden");
      triggerBedtime();
    };
    document.getElementById("p-reset").onclick = () => {
      state.stars = 3;
      saveState();
      renderHeader();
    };
    const syncBtn = document.getElementById("p-offline-sync");
    if (syncBtn) {
      syncBtn.onclick = () => {
        if ("serviceWorker" in navigator) {
          navigator.serviceWorker.ready.then((reg) => {
            if (reg.active) reg.active.postMessage({ type: "PRECACHE_ALL" });
          });
          updateOfflineUI("⏳ Đang cập nhật dữ liệu offline...", false);
        }
      };
    }
  }

  const ctx = {
    state,
    saveState,
    addStars,
    spawnConfetti,
    playWithLang,
    render,
  };

  function render() {
    renderHeader();
    if (currentScreen === "home") renderHome();
    else if (currentScreen === "world") ThoGamesCore.renderWorld(mainStage, ctx);
    else if (currentScreen === "colors") ThoGamesCore.renderColors(mainStage, ctx);
    else if (currentScreen === "numbers") ThoGamesCore.renderNumbers(mainStage, ctx);
    else if (currentScreen === "coloring") ThoGamesCore.renderColoring(mainStage, ctx);
    else if (currentScreen === "piano") ThoGamesExtra.renderPiano(mainStage, ctx);
    else if (currentScreen === "puzzle") ThoGamesExtra.renderPuzzle(mainStage, ctx);
    else if (currentScreen === "stories") ThoGamesExtra.renderStories(mainStage, ctx);
    else if (currentScreen === "pet") ThoGamesExtra.renderPet(mainStage, ctx);
  }

  window.ThoApp = {
    getScreen: () => currentScreen,
    handleAndroidBack: () => {
      const worldModal = document.getElementById("world-3d-modal");
      if (worldModal && !worldModal.classList.contains("hidden")) {
        worldModal.classList.add("hidden");
        ThoAudio.stopVoice();
        return true;
      }
      if (parentModal && !parentModal.classList.contains("hidden")) {
        parentModal.classList.add("hidden");
        return true;
      }
      if (currentScreen !== "home") {
        navigate("home");
        return true;
      }
      return false;
    },
  };

  welcomeChildName.textContent = state.childName;
  welcomeMascot.innerHTML = ThoMascot.render({ mood: "cheer", accessories: state.equippedAcc });

  btnStartApp.onclick = () => {
    ThoAudio.unlock();
    ThoAudio.sfxCheer();
    ThoAudio.playClips(["chao_be"]);
    welcomeScreen.classList.add("hidden");
    appShell.classList.remove("hidden");
    sessionActive = true;
    render();
  };

  btnHome.onclick = () => navigate("home");
  btnParent.onclick = () => openParentGate(renderParentSettings);
  btnWakeParent.onclick = () => {
    openParentGate(() => {
      parentModal.classList.add("hidden");
      bedtimeScreen.classList.add("hidden");
      sessionElapsedSec = 0;
      bedtimeTriggered = false;
    });
  };

  setInterval(() => {
    if (!sessionActive || bedtimeTriggered) return;
    state.stats.seconds += 1;
    sessionElapsedSec += 1;
    if (state.stats.seconds % 10 === 0) saveState();
    if (state.bedtimeMin > 0 && sessionElapsedSec >= state.bedtimeMin * 60) {
      triggerBedtime();
    }
  }, 1000);

  const isNative = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  if (isNative) {
    offlineStatusText = "✅ App Android chạy 100% offline";
    offlineReady = true;
  } else if (!isSecureHost) {
    updateOfflineUI("📶 Đang chạy qua Wi-Fi nội bộ (chưa offline khi tắt máy tính)", false);
    if (offlinePill) {
      offlinePill.innerHTML = '<a href="https://maytinhchoigametaidailoan-alt.github.io/tho-bong-diep-chi/" target="_top" style="color:inherit;text-decoration:underline">🚀 Bấm vào đây để mở bản Offline 100% (HTTPS) cho iPad</a>';
    }
  } else if ("serviceWorker" in navigator) {
    if (navigator.storage && navigator.storage.persist) {
      navigator.storage.persist().catch(() => {});
    }
    updateOfflineUI("⏳ Đang chuẩn bị lưu offline...", false);
    navigator.serviceWorker.addEventListener("message", (event) => {
      const data = event.data || {};
      if (data.type === "OFFLINE_PROGRESS") {
        const cached = data.cached || 0;
        const total = data.total || 0;
        if (data.done || (total > 0 && cached >= total)) {
          updateOfflineUI(`✅ Đã lưu 100% offline (${total} tệp) — Tắt Wi-Fi vẫn chơi được!`, true);
        } else {
          updateOfflineUI(`⏳ Đang lưu dữ liệu offline (${cached}/${total})...`, false);
          if (!swAutoTriggered && total > 0 && cached < total) {
            swAutoTriggered = true;
            navigator.serviceWorker.ready.then((reg) => {
              if (reg.active) reg.active.postMessage({ type: "PRECACHE_ALL" });
            });
          }
        }
      }
    });
    navigator.serviceWorker
      .register("./sw.js")
      .then(() => navigator.serviceWorker.ready)
      .then((reg) => {
        if (reg.active) reg.active.postMessage({ type: "CHECK_OFFLINE_STATUS" });
      })
      .catch(() => {
        updateOfflineUI("⚠️ Chưa bật được chế độ offline, hãy tải lại trang.", false);
      });
  }
})();
