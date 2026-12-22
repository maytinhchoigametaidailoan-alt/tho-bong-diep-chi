// Corners 1-4: Thế Giới (3D Living Cards + Interactive 3D Showcase Modal), Màu & Hình & Cỡ, Đếm 1-10, Tô Màu
window.ThoGamesCore = (() => {
  function pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  let worldCatId = "animals";
  let worldPage = 0;
  let worldMode = "explore";
  let worldTarget = null;
  let worldChoices = [];
  let worldWrong = 0;

  let colorMode = "colors";
  let colorTarget = null;
  let colorShown = [];
  let shapeTarget = null;
  let shapeOptions = [];
  let sizePair = null;
  let sizeAskBig = true;
  let sizeBigLeft = true;
  let colorWrong = 0;

  let numberMode = "pop";
  let numberTheme = "balloon";
  let numberMax = 5;
  let numberCurrent = 0;
  let countQuizTarget = 3;
  let countQuizChoices = [2, 3, 4];

  let coloringPageIdx = 0;
  let coloringListPage = 0;
  let coloringTool = "fill";
  let selectedCrayon = ThoColoringData.CRAYONS[0].hex;
  let rainbowMode = false;
  let regionFills = {};
  let coloringRewarded = false;

  const balloonColors = ["#FF7B9C", "#FFD54F", "#6BD98D", "#5CC6FF", "#C8AEFF", "#FF9852", "#FF85B3", "#7DE2D1", "#9BB8FF", "#FFE066"];

  function getWorldCat() {
    return ThoWorldData.WORLD_CATEGORIES.find((c) => c.id === worldCatId) || ThoWorldData.WORLD_CATEGORIES[0];
  }

  // ---------- INTERACTIVE 3D SHOWCASE MODAL ----------
  function openShowcase3D(cat, startIdx, ctx) {
    const modal = document.getElementById("world-3d-modal");
    if (!modal) return;
    let idx = startIdx;

    const particleSet = {
      animals: ["✨", "💛", "🐾", "🌸"],
      foods: ["✨", "🍓", "💛", "🌟"],
      vehicles: ["✨", "💨", "🌟", "🎶"],
      family: ["💛", "✨", "🌟", "🌸"],
    }[cat.id] || ["✨", "💛", "🌟"];

    function spawnShowcaseParticles(container) {
      for (let i = 0; i < 10; i++) {
        const p = document.createElement("span");
        p.className = "showcase-particle";
        p.textContent = particleSet[i % particleSet.length];
        const ang = (Math.PI * 2 * i) / 10 + (Math.random() - 0.5) * 0.4;
        const dist = 110 + Math.random() * 55;
        p.style.setProperty("--tx", `${Math.round(Math.cos(ang) * dist)}px`);
        p.style.setProperty("--ty", `${Math.round(Math.sin(ang) * dist)}px`);
        container.appendChild(p);
        setTimeout(() => p.remove(), 950);
      }
    }

    function renderModal() {
      const item = cat.items[idx];
      modal.classList.remove("hidden");
      modal.innerHTML = `
        <div class="showcase-card" style="background:${item.bg}">
          <div class="showcase-top">
            <div class="showcase-counter">${cat.label} • ${idx + 1}/${cat.items.length}</div>
            <button class="showcase-close" id="btn-sc-close" type="button" aria-label="Đóng">✕ Đóng</button>
          </div>

          <div class="showcase-stage">
            <button class="pager-btn showcase-arrow" id="btn-sc-prev" type="button">◀</button>
            <div class="showcase-3d-box" id="showcase-3d-box">
              <div class="showcase-3d-tilt" id="showcase-3d-tilt">
                <div class="showcase-glare" id="showcase-glare"></div>
                <img src="${item.img}" class="showcase-3d-img anim-${item.anim}" id="showcase-3d-img" alt="${item.vi}" draggable="false" />
              </div>
              <div class="showcase-particles" id="showcase-particles"></div>
            </div>
            <button class="pager-btn showcase-arrow" id="btn-sc-next" type="button">▶</button>
          </div>

          <div class="showcase-footer">
            <div>
              <div class="showcase-title">${item.vi}</div>
              ${ctx.state.bilingual ? `<div class="showcase-en">${item.en}</div>` : ""}
            </div>
            <button class="prompt-banner" id="btn-sc-speak" type="button">🔊 Nghe lại</button>
          </div>
          <div class="showcase-hint">Chạm hoặc nghiêng hình để xem 3D nhé!</div>
        </div>
      `;

      const tiltEl = document.getElementById("showcase-3d-tilt");
      const boxEl = document.getElementById("showcase-3d-box");
      const imgEl = document.getElementById("showcase-3d-img");
      const glareEl = document.getElementById("showcase-glare");
      const partEl = document.getElementById("showcase-particles");

      const triggerAction = () => {
        ThoAudio.sfxSparkle();
        ctx.playWithLang(`${cat.prefix}_${item.id}_vi`, `${cat.prefix}_${item.id}_en`);
        imgEl.classList.remove("action-burst");
        void imgEl.offsetWidth;
        imgEl.classList.add("action-burst");
        spawnShowcaseParticles(partEl);
      };

      // Interactive pointer/touch 3D tilt + specular sheen
      boxEl.onpointermove = (e) => {
        const rect = boxEl.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        const rx = (-ny * 26).toFixed(2);
        const ry = (nx * 26).toFixed(2);
        tiltEl.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) scale(1.04)`;
        glareEl.style.opacity = "0.75";
        glareEl.style.background = `radial-gradient(circle at ${((nx + 0.5) * 100).toFixed(0)}% ${((ny + 0.5) * 100).toFixed(0)}%, rgba(255,255,255,0.65), transparent 60%)`;
      };
      boxEl.onpointerleave = () => {
        tiltEl.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg) scale(1)";
        glareEl.style.opacity = "0";
      };
      boxEl.onclick = triggerAction;

      document.getElementById("btn-sc-speak").onclick = triggerAction;
      document.getElementById("btn-sc-prev").onclick = () => {
        ThoAudio.sfxTap();
        idx = (idx - 1 + cat.items.length) % cat.items.length;
        renderModal();
        ctx.playWithLang(`${cat.prefix}_${cat.items[idx].id}_vi`, `${cat.prefix}_${cat.items[idx].id}_en`);
      };
      document.getElementById("btn-sc-next").onclick = () => {
        ThoAudio.sfxTap();
        idx = (idx + 1) % cat.items.length;
        renderModal();
        ctx.playWithLang(`${cat.prefix}_${cat.items[idx].id}_vi`, `${cat.prefix}_${cat.items[idx].id}_en`);
      };
      document.getElementById("btn-sc-close").onclick = () => {
        ThoAudio.sfxTap();
        modal.classList.add("hidden");
        modal.innerHTML = "";
      };

      spawnShowcaseParticles(partEl);
    }

    renderModal();
  }

  // ---------- CORNER 1: THẾ GIỚI (3D LIVING CARDS + SHOWCASE) ----------
  function nextWorldQuiz() {
    const cat = getWorldCat();
    worldTarget = pickRandom(cat.items);
    const others = shuffle(cat.items.filter((x) => x.id !== worldTarget.id)).slice(0, 2);
    worldChoices = shuffle([worldTarget, ...others]);
    worldWrong = 0;
    setTimeout(() => {
      if (window.ThoApp.getScreen() === "world" && worldMode === "quiz") {
        ThoAudio.playClips([`${cat.prefix}_${worldTarget.id}_ask`]);
      }
    }, 180);
  }

  function renderWorld(mainStage, ctx) {
    const cat = getWorldCat();
    const totalPages = Math.ceil(cat.items.length / cat.perPage);
    if (worldPage >= totalPages) worldPage = 0;

    const catTabs = ThoWorldData.WORLD_CATEGORIES.map(
      (c) => `<button class="pill-tab compact ${c.id === worldCatId ? "active" : ""}" data-wcat="${c.id}" type="button">${c.label} (${c.items.length})</button>`
    ).join("");

    const modeTabs = `
      <div class="mode-bar">
        <div class="pill-tabs">${catTabs}</div>
        <div class="pill-tabs">
          <button class="pill-tab compact ${worldMode === "explore" ? "active" : ""}" id="tab-w-exp" type="button">Khám Phá 3D</button>
          <button class="pill-tab compact ${worldMode === "quiz" ? "active" : ""}" id="tab-w-quiz" type="button">Đố Vui</button>
        </div>
      </div>
    `;

    if (worldMode === "explore") {
      const start = worldPage * cat.perPage;
      const pageItems = cat.items.slice(start, start + cat.perPage);
      const cards = pageItems
        .map(
          (item) => `
          <button class="world-card card-3d-frame" style="background:${item.bg}" data-witem="${item.id}" type="button">
            <div class="world-3d-medallion">${ThoWorldData.renderArt(item)}</div>
            <div class="card-title-vi sm">${item.vi}</div>
            ${ctx.state.bilingual ? `<div class="card-title-en">${item.en}</div>` : ""}
          </button>
        `
        )
        .join("");

      mainStage.innerHTML = `
        <div class="corner-wrap">
          ${modeTabs}
          <div class="world-paged-shell">
            <button class="pager-btn" id="btn-w-prev" ${worldPage === 0 ? "disabled" : ""} type="button">◀</button>
            <div class="world-grid cols-${cat.cols} rows-2">${cards}</div>
            <button class="pager-btn" id="btn-w-next" ${worldPage >= totalPages - 1 ? "disabled" : ""} type="button">▶</button>
          </div>
          <div class="page-indicator">Trang ${worldPage + 1} / ${totalPages} • Chạm hình để xem 3D chuyển động!</div>
        </div>
      `;

      document.getElementById("btn-w-prev").onclick = () => {
        if (worldPage > 0) {
          ThoAudio.sfxTap();
          worldPage--;
          ctx.render();
        }
      };
      document.getElementById("btn-w-next").onclick = () => {
        if (worldPage < totalPages - 1) {
          ThoAudio.sfxTap();
          worldPage++;
          ctx.render();
        }
      };

      mainStage.querySelectorAll("[data-witem]").forEach((btn) => {
        btn.onclick = () => {
          const id = btn.getAttribute("data-witem");
          const itemIdx = cat.items.findIndex((x) => x.id === id);
          ThoAudio.sfxTap();
          ctx.playWithLang(`${cat.prefix}_${id}_vi`, `${cat.prefix}_${id}_en`);
          ctx.state.stats.world = (ctx.state.stats.world || 0) + 1;
          ctx.saveState();
          if (itemIdx >= 0) openShowcase3D(cat, itemIdx, ctx);
        };
      });
    } else {
      if (!worldTarget) nextWorldQuiz();
      const choicesHtml = worldChoices
        .map(
          (item) => `
          <button class="choice-card card-3d-frame" style="background:${item.bg}" data-wchoice="${item.id}" type="button">
            <div class="choice-3d-medallion">${ThoWorldData.renderArt(item)}</div>
            <div class="card-title-vi">${item.vi}</div>
          </button>
        `
        )
        .join("");

      mainStage.innerHTML = `
        <div class="corner-wrap">
          ${modeTabs}
          <div style="display:flex;justify-content:center">
            <button class="prompt-banner" id="btn-w-repeat" type="button">🔊 ${worldTarget.vi} đâu rồi ${ctx.state.childName} ơi?</button>
          </div>
          <div class="quiz-stage">
            <div class="mascot-stage">
              <div class="speech-bubble" id="w-mascot-msg">Tìm giúp Thỏ Bông nhé!</div>
              <div class="quiz-mascot-box" id="w-mascot-svg">${ThoMascot.render({ mood: "happy", accessories: ctx.state.equippedAcc })}</div>
            </div>
            <div class="quiz-choices">${choicesHtml}</div>
          </div>
        </div>
      `;

      document.getElementById("btn-w-repeat").onclick = () => ThoAudio.playClips([`${cat.prefix}_${worldTarget.id}_ask`]);
      let locked = false;
      mainStage.querySelectorAll("[data-wchoice]").forEach((btn) => {
        btn.onclick = () => {
          if (locked) return;
          if (btn.getAttribute("data-wchoice") === worldTarget.id) {
            locked = true;
            btn.classList.add("celebrate");
            ctx.addStars(1);
            ctx.state.stats.world = (ctx.state.stats.world || 0) + 1;
            ctx.saveState();
            ctx.spawnConfetti();
            ThoAudio.sfxCheer();
            document.getElementById("w-mascot-msg").textContent = pickRandom(ThoWorldData.PRAISE_TEXTS)(ctx.state.childName);
            document.getElementById("w-mascot-svg").innerHTML = ThoMascot.render({ mood: "cheer", accessories: ctx.state.equippedAcc });
            const pClip = pickRandom(ThoWorldData.PRAISE_CLIPS);
            ThoAudio.playClips(ctx.state.bilingual ? [pClip, `${cat.prefix}_${worldTarget.id}_en`] : [pClip]);
            setTimeout(() => {
              if (window.ThoApp.getScreen() === "world" && worldMode === "quiz") {
                nextWorldQuiz();
                ctx.render();
              }
            }, 1650);
          } else {
            worldWrong++;
            btn.classList.remove("wiggle");
            void btn.offsetWidth;
            btn.classList.add("wiggle");
            ThoAudio.sfxEncourage();
            document.getElementById("w-mascot-msg").textContent = `Thử lại lần nữa nhé ${ctx.state.childName}!`;
            document.getElementById("w-mascot-svg").innerHTML = ThoMascot.render({ mood: "encourage", accessories: ctx.state.equippedAcc });
            ThoAudio.playClips(["thu_lai"]);
            if (worldWrong >= 2) {
              const r = mainStage.querySelector(`[data-wchoice="${worldTarget.id}"]`);
              if (r) r.classList.add("hint-glow");
            }
          }
        };
      });
    }

    mainStage.querySelectorAll("[data-wcat]").forEach((b) => {
      b.onclick = () => {
        ThoAudio.sfxTap();
        worldCatId = b.getAttribute("data-wcat");
        worldPage = 0;
        if (worldMode === "quiz") nextWorldQuiz();
        ctx.render();
      };
    });
    document.getElementById("tab-w-exp").onclick = () => {
      ThoAudio.sfxTap();
      worldMode = "explore";
      ctx.render();
    };
    document.getElementById("tab-w-quiz").onclick = () => {
      ThoAudio.sfxTap();
      worldMode = "quiz";
      nextWorldQuiz();
      ctx.render();
    };
  }

  // ---------- CORNER 2: MÀU (12 3D), HÌNH (8), CỠ (12 3D) ----------
  function nextColorRound() {
    colorTarget = pickRandom(ThoWorldData.COLORS);
    const others = shuffle(ThoWorldData.COLORS.filter((c) => c.id !== colorTarget.id)).slice(0, 5);
    colorShown = shuffle([colorTarget, ...others]);
    colorWrong = 0;
    setTimeout(() => {
      if (window.ThoApp.getScreen() === "colors" && colorMode === "colors") {
        ThoAudio.playClips([`col_${colorTarget.id}_ask`]);
      }
    }, 180);
  }

  function nextShapeRound() {
    shapeTarget = pickRandom(ThoWorldData.SHAPES);
    const others = shuffle(ThoWorldData.SHAPES.filter((s) => s.id !== shapeTarget.id)).slice(0, 2);
    shapeOptions = shuffle([shapeTarget, ...others]);
    colorWrong = 0;
    setTimeout(() => {
      if (window.ThoApp.getScreen() === "colors" && colorMode === "shapes") {
        ThoAudio.playClips([`shp_${shapeTarget.id}_ask`]);
      }
    }, 180);
  }

  function nextSizeRound() {
    sizePair = pickRandom(ThoWorldData.SIZE_PAIRS);
    sizeAskBig = Math.random() < 0.5;
    sizeBigLeft = Math.random() < 0.5;
    colorWrong = 0;
    setTimeout(() => {
      if (window.ThoApp.getScreen() === "colors" && colorMode === "size") {
        ThoAudio.playClips([sizeAskBig ? "size_big_ask" : "size_small_ask"]);
      }
    }, 180);
  }

  function renderColors(mainStage, ctx) {
    if (colorMode === "colors" && (!colorTarget || colorShown.length === 0)) nextColorRound();
    if (colorMode === "shapes" && !shapeTarget) nextShapeRound();
    if (colorMode === "size" && !sizePair) nextSizeRound();

    const promptText =
      colorMode === "colors"
        ? `Tìm màu ${colorTarget.vi} nhé!`
        : colorMode === "shapes"
        ? `Tìm ${shapeTarget.vi} nhé!`
        : sizeAskBig
        ? `Bạn nào TO hơn nhỉ?`
        : `Bạn nào NHỎ hơn nhỉ?`;

    const modeTabs = `
      <div class="mode-bar">
        <div class="pill-tabs">
          <button class="pill-tab compact ${colorMode === "colors" ? "active" : ""}" id="tab-c-col" type="button">12 Màu Sắc</button>
          <button class="pill-tab compact ${colorMode === "shapes" ? "active" : ""}" id="tab-c-shp" type="button">8 Hình Khối</button>
          <button class="pill-tab compact ${colorMode === "size" ? "active" : ""}" id="tab-c-size" type="button">To – Nhỏ</button>
        </div>
        <button class="prompt-banner compact" id="btn-c-repeat" type="button">🔊 ${promptText}</button>
      </div>
    `;

    if (colorMode === "colors") {
      const fruitsHtml = colorShown
        .map(
          (c) => `
          <button class="choice-card compact card-3d-frame" data-fruit="${c.id}" type="button">
            <div class="fruit-3d-medallion"><img src="${c.img}" class="art-3d anim-glow" alt="${c.fruitVi}" draggable="false" /></div>
            <div class="card-title-vi sm">${c.fruitVi}</div>
            ${ctx.state.bilingual ? `<div class="card-title-en">${c.en}</div>` : ""}
          </button>
        `
        )
        .join("");

      mainStage.innerHTML = `
        <div class="corner-wrap">
          ${modeTabs}
          <div class="color-feed-stage">
            <div class="target-crate">
              <div class="color-swatch-pill" style="background:${colorTarget.hex}">Màu ${colorTarget.vi}</div>
              <div class="color-mascot-box" id="col-mascot-svg">${ThoMascot.render({ mood: "happy", accessories: ctx.state.equippedAcc })}</div>
              <div class="speech-bubble" id="col-msg" style="margin:0;font-size:16px">Thỏ Bông muốn màu ${colorTarget.vi}!</div>
            </div>
            <div class="fruits-grid cols-3">${fruitsHtml}</div>
          </div>
        </div>
      `;

      document.getElementById("btn-c-repeat").onclick = () => ThoAudio.playClips([`col_${colorTarget.id}_ask`]);
      let locked = false;
      mainStage.querySelectorAll("[data-fruit]").forEach((btn) => {
        btn.onclick = () => {
          if (locked) return;
          if (btn.getAttribute("data-fruit") === colorTarget.id) {
            locked = true;
            btn.classList.add("celebrate");
            ctx.addStars(1);
            ctx.state.stats.colors += 1;
            ctx.saveState();
            ctx.spawnConfetti();
            ThoAudio.sfxMunch();
            document.getElementById("col-msg").textContent = `Măm măm! Đúng màu ${colorTarget.vi} rồi!`;
            document.getElementById("col-mascot-svg").innerHTML = ThoMascot.render({ mood: "eat", accessories: ctx.state.equippedAcc });
            const clips = [`col_${colorTarget.id}_vi`];
            if (ctx.state.bilingual) clips.push(`col_${colorTarget.id}_en`);
            clips.push(pickRandom(ThoWorldData.PRAISE_CLIPS));
            ThoAudio.playClips(clips);
            setTimeout(() => {
              if (window.ThoApp.getScreen() === "colors" && colorMode === "colors") {
                nextColorRound();
                ctx.render();
              }
            }, 1800);
          } else {
            colorWrong++;
            btn.classList.remove("wiggle");
            void btn.offsetWidth;
            btn.classList.add("wiggle");
            ThoAudio.sfxEncourage();
            ThoAudio.playClips(["thu_lai"]);
            if (colorWrong >= 2) {
              const r = mainStage.querySelector(`[data-fruit="${colorTarget.id}"]`);
              if (r) r.classList.add("hint-glow");
            }
          }
        };
      });
    } else if (colorMode === "shapes") {
      const optsHtml = shapeOptions
        .map(
          (s) => `
          <button class="shape-option-btn" data-shp="${s.id}" type="button">
            <div class="shape-opt-svg">${s.svg(s.color, false)}</div>
            <div class="card-title-vi sm">${s.vi}</div>
          </button>
        `
        )
        .join("");

      mainStage.innerHTML = `
        <div class="corner-wrap">
          ${modeTabs}
          <div class="shape-match-stage">
            <div class="shape-silhouette-box" id="shape-slot">${shapeTarget.svg(shapeTarget.color, true)}</div>
            <div class="shape-options-row">${optsHtml}</div>
          </div>
        </div>
      `;

      document.getElementById("btn-c-repeat").onclick = () => ThoAudio.playClips([`shp_${shapeTarget.id}_ask`]);
      let locked = false;
      mainStage.querySelectorAll("[data-shp]").forEach((btn) => {
        btn.onclick = () => {
          if (locked) return;
          if (btn.getAttribute("data-shp") === shapeTarget.id) {
            locked = true;
            document.getElementById("shape-slot").innerHTML = shapeTarget.svg(shapeTarget.color, false);
            btn.classList.add("celebrate");
            ctx.addStars(1);
            ctx.state.stats.colors += 1;
            ctx.saveState();
            ctx.spawnConfetti();
            ThoAudio.sfxCheer();
            const clips = [`shp_${shapeTarget.id}_vi`];
            if (ctx.state.bilingual) clips.push(`shp_${shapeTarget.id}_en`);
            clips.push(pickRandom(ThoWorldData.PRAISE_CLIPS));
            ThoAudio.playClips(clips);
            setTimeout(() => {
              if (window.ThoApp.getScreen() === "colors" && colorMode === "shapes") {
                nextShapeRound();
                ctx.render();
              }
            }, 1800);
          } else {
            colorWrong++;
            btn.classList.remove("wiggle");
            void btn.offsetWidth;
            btn.classList.add("wiggle");
            ThoAudio.sfxEncourage();
            ThoAudio.playClips(["thu_lai"]);
            if (colorWrong >= 2) {
              const r = mainStage.querySelector(`[data-shp="${shapeTarget.id}"]`);
              if (r) r.classList.add("hint-glow");
            }
          }
        };
      });
    } else {
      const cat = ThoWorldData.WORLD_CATEGORIES.find((c) => c.id === sizePair.cat);
      const item = cat.items.find((x) => x.id === sizePair.id);
      const leftBig = sizeBigLeft;
      const rightBig = !sizeBigLeft;

      mainStage.innerHTML = `
        <div class="corner-wrap">
          ${modeTabs}
          <div class="size-compare-stage">
            <button class="size-card card-3d-frame" data-isbig="${leftBig}" type="button">
              <div class="size-3d-box ${leftBig ? "is-big" : "is-small"}">${ThoWorldData.renderArt(item)}</div>
              <div class="card-title-vi">${sizePair.name}</div>
            </button>
            <button class="size-card card-3d-frame" data-isbig="${rightBig}" type="button">
              <div class="size-3d-box ${rightBig ? "is-big" : "is-small"}">${ThoWorldData.renderArt(item)}</div>
              <div class="card-title-vi">${sizePair.name}</div>
            </button>
          </div>
        </div>
      `;

      document.getElementById("btn-c-repeat").onclick = () => ThoAudio.playClips([sizeAskBig ? "size_big_ask" : "size_small_ask"]);
      let locked = false;
      mainStage.querySelectorAll("[data-isbig]").forEach((btn) => {
        btn.onclick = () => {
          if (locked) return;
          if ((btn.getAttribute("data-isbig") === "true") === sizeAskBig) {
            locked = true;
            btn.classList.add("celebrate");
            ctx.addStars(1);
            ctx.state.stats.colors += 1;
            ctx.saveState();
            ctx.spawnConfetti();
            ThoAudio.sfxCheer();
            ThoAudio.playClips([sizeAskBig ? "size_big_ok" : "size_small_ok"]);
            setTimeout(() => {
              if (window.ThoApp.getScreen() === "colors" && colorMode === "size") {
                nextSizeRound();
                ctx.render();
              }
            }, 1700);
          } else {
            btn.classList.remove("wiggle");
            void btn.offsetWidth;
            btn.classList.add("wiggle");
            ThoAudio.sfxEncourage();
            ThoAudio.playClips(["thu_lai"]);
          }
        };
      });
    }

    document.getElementById("tab-c-col").onclick = () => {
      ThoAudio.sfxTap();
      colorMode = "colors";
      nextColorRound();
      ctx.render();
    };
    document.getElementById("tab-c-shp").onclick = () => {
      ThoAudio.sfxTap();
      colorMode = "shapes";
      nextShapeRound();
      ctx.render();
    };
    document.getElementById("tab-c-size").onclick = () => {
      ThoAudio.sfxTap();
      colorMode = "size";
      nextSizeRound();
      ctx.render();
    };
  }

  // ---------- CORNER 3: ĐẾM 1-10 (6 CHỦ ĐỀ 3D) ----------
  function nextCountQuiz() {
    countQuizTarget = 1 + Math.floor(Math.random() * 5);
    const pool = shuffle([1, 2, 3, 4, 5].filter((n) => n !== countQuizTarget)).slice(0, 2);
    countQuizChoices = shuffle([countQuizTarget, ...pool]);
    setTimeout(() => {
      if (window.ThoApp.getScreen() === "numbers" && numberMode === "quiz") {
        ThoAudio.playClips(["cnt_ask"]);
      }
    }, 180);
  }

  function itemSvgForTheme(idx) {
    if (numberTheme === "apple") return `<div class="count-3d-pill">${ThoWorldData.renderArt(ThoWorldData.WORLD_CATEGORIES[1].items[2])}</div>`;
    if (numberTheme === "strawberry") return `<div class="count-3d-pill">${ThoWorldData.renderArt(ThoWorldData.WORLD_CATEGORIES[1].items[0])}</div>`;
    if (numberTheme === "butterfly") return `<div class="count-3d-pill">${ThoWorldData.renderArt(ThoWorldData.WORLD_CATEGORIES[0].items[7])}</div>`;
    if (numberTheme === "duck") return `<div class="count-3d-pill">${ThoWorldData.renderArt(ThoWorldData.WORLD_CATEGORIES[0].items[3])}</div>`;
    if (numberTheme === "star") {
      return `<svg viewBox="0 0 110 110" width="98" height="98"><polygon points="55,10 67,38 98,42 74,63 80,94 55,78 30,94 36,63 12,42 43,38" fill="#FFD942" stroke="#5C3D2E" stroke-width="4" stroke-linejoin="round"/></svg>`;
    }
    const col = balloonColors[idx % balloonColors.length];
    return `<svg viewBox="0 0 110 135" width="98" height="118"><path d="M55 96 Q58 115 50 132" stroke="#5C3D2E" stroke-width="3" fill="none"/><polygon points="55,90 48,99 62,99" fill="${col}" stroke="#5C3D2E" stroke-width="2.5"/><ellipse cx="55" cy="48" rx="40" ry="44" fill="${col}" stroke="#5C3D2E" stroke-width="4"/><ellipse cx="38" cy="30" rx="9" ry="16" transform="rotate(-24 38 30)" fill="rgba(255,255,255,0.45)"/></svg>`;
  }

  function renderNumbers(mainStage, ctx) {
    const themes = [
      { id: "balloon", lbl: "Bóng Bay" },
      { id: "apple", lbl: "Táo 3D" },
      { id: "star", lbl: "Sao" },
      { id: "strawberry", lbl: "Dâu 3D" },
      { id: "butterfly", lbl: "Bướm 3D" },
      { id: "duck", lbl: "Vịt 3D" },
    ]
      .map((t) => `<button class="pill-tab compact ${numberTheme === t.id ? "active" : ""}" data-nth="${t.id}" type="button">${t.lbl}</button>`)
      .join("");

    const modeTabs = `
      <div class="mode-bar">
        <div class="pill-tabs">
          <button class="pill-tab compact ${numberMode === "pop" && numberMax === 5 ? "active" : ""}" id="tab-n-5" type="button">1–5</button>
          <button class="pill-tab compact ${numberMode === "pop" && numberMax === 10 ? "active" : ""}" id="tab-n-10" type="button">1–10</button>
          <button class="pill-tab compact ${numberMode === "quiz" ? "active" : ""}" id="tab-n-quiz" type="button">Đố Đếm</button>
        </div>
        <div class="pill-tabs">${themes}</div>
      </div>
    `;

    if (numberMode === "pop") {
      const itemsHtml = Array.from({ length: numberMax }, (_, i) => {
        const delay = (i * 0.16).toFixed(2);
        return `<button class="balloon-btn" data-bal="${i}" style="animation-delay:${delay}s" type="button">${itemSvgForTheme(i)}</button>`;
      }).join("");
      const dotsHtml = Array.from({ length: numberMax }, (_, i) => `<div class="count-dot" id="cdot-${i + 1}">${i + 1}</div>`).join("");

      mainStage.innerHTML = `
        <div class="corner-wrap">
          ${modeTabs}
          <div class="balloon-stage">
            <div class="balloon-sky">${itemsHtml}</div>
            <div class="count-strip">${dotsHtml}</div>
          </div>
        </div>
      `;

      mainStage.querySelectorAll("[data-bal]").forEach((btn) => {
        btn.onclick = () => {
          if (btn.classList.contains("popped")) return;
          btn.classList.add("popped");
          numberCurrent += 1;
          ThoAudio.sfxPop();
          const dot = document.getElementById(`cdot-${numberCurrent}`);
          if (dot) dot.classList.add("lit");
          if (numberCurrent >= numberMax) {
            ctx.addStars(2);
            ctx.state.stats.numbers += 1;
            ctx.saveState();
            ctx.spawnConfetti();
            setTimeout(() => ThoAudio.sfxCheer(), 180);
            ctx.playWithLang(`num_${numberCurrent}_vi`, `num_${numberCurrent}_en`);
            setTimeout(() => {
              if (window.ThoApp.getScreen() === "numbers") ThoAudio.playClips(["xong_dem"]);
            }, 900);
            setTimeout(() => {
              if (window.ThoApp.getScreen() === "numbers") {
                numberCurrent = 0;
                ctx.render();
              }
            }, 2500);
          } else {
            ctx.playWithLang(`num_${numberCurrent}_vi`, `num_${numberCurrent}_en`);
          }
        };
      });
    } else {
      const shownItems = Array.from({ length: countQuizTarget }, (_, i) => `<div class="count-quiz-item">${itemSvgForTheme(i)}</div>`).join("");
      const numBtns = countQuizChoices
        .map((n) => `<button class="choice-card count-num-choice" data-cnum="${n}" type="button"><div class="count-num-digit">${n}</div></button>`)
        .join("");

      mainStage.innerHTML = `
        <div class="corner-wrap">
          ${modeTabs}
          <div class="count-quiz-box">
            <button class="prompt-banner" id="btn-cnt-ask" type="button">🔊 Có mấy bạn ở đây nhỉ ${ctx.state.childName}?</button>
            <div class="count-quiz-items">${shownItems}</div>
            <div class="count-quiz-choices">${numBtns}</div>
          </div>
        </div>
      `;

      document.getElementById("btn-cnt-ask").onclick = () => ThoAudio.playClips(["cnt_ask"]);
      let locked = false;
      mainStage.querySelectorAll("[data-cnum]").forEach((btn) => {
        btn.onclick = () => {
          if (locked) return;
          if (Number(btn.getAttribute("data-cnum")) === countQuizTarget) {
            locked = true;
            btn.classList.add("celebrate");
            ctx.addStars(1);
            ctx.state.stats.numbers += 1;
            ctx.saveState();
            ctx.spawnConfetti();
            ThoAudio.sfxCheer();
            ThoAudio.playClips([`num_${countQuizTarget}_vi`, pickRandom(ThoWorldData.PRAISE_CLIPS)]);
            setTimeout(() => {
              if (window.ThoApp.getScreen() === "numbers" && numberMode === "quiz") {
                nextCountQuiz();
                ctx.render();
              }
            }, 1800);
          } else {
            btn.classList.remove("wiggle");
            void btn.offsetWidth;
            btn.classList.add("wiggle");
            ThoAudio.sfxEncourage();
            ThoAudio.playClips(["thu_lai"]);
          }
        };
      });
    }

    document.getElementById("tab-n-5").onclick = () => {
      ThoAudio.sfxTap();
      numberMode = "pop";
      numberMax = 5;
      numberCurrent = 0;
      ctx.render();
    };
    document.getElementById("tab-n-10").onclick = () => {
      ThoAudio.sfxTap();
      numberMode = "pop";
      numberMax = 10;
      numberCurrent = 0;
      ctx.render();
    };
    document.getElementById("tab-n-quiz").onclick = () => {
      ThoAudio.sfxTap();
      numberMode = "quiz";
      nextCountQuiz();
      ctx.render();
    };
    mainStage.querySelectorAll("[data-nth]").forEach((b) => {
      b.onclick = () => {
        ThoAudio.sfxTap();
        numberTheme = b.getAttribute("data-nth");
        numberCurrent = 0;
        ctx.render();
      };
    });
  }

  // ---------- CORNER 4: TÔ MÀU (16 TRANH PHÂN TRANG, 12 MÀU, ĐỔ MÀU + BÚT VẼ iPAD) ----------
  function renderColoring(mainStage, ctx) {
    const pages = ThoColoringData.COLORING_PAGES;
    const totalListPages = Math.ceil(pages.length / 8);
    if (coloringListPage >= totalListPages) coloringListPage = 0;
    const start = coloringListPage * 8;
    const visiblePages = pages.slice(start, start + 8);
    const activePage = pages[coloringPageIdx];

    const pagesHtml = visiblePages
      .map((p, i) => {
        const realIdx = start + i;
        return `<button class="template-btn compact ${realIdx === coloringPageIdx ? "active" : ""}" data-page="${realIdx}" type="button">${p.name}</button>`;
      })
      .join("");

    const crayonsHtml = ThoColoringData.CRAYONS.map(
      (c) => `<button class="crayon-btn compact ${!rainbowMode && selectedCrayon === c.hex ? "active" : ""}" style="background:${c.hex}" data-crayon="${c.hex}" title="${c.name}" aria-label="${c.name}" type="button"></button>`
    ).join("");

    mainStage.innerHTML = `
      <div class="coloring-layout wide">
        <div class="coloring-panel coloring-panel-templates">
          <div class="coloring-tpl-head">
            <button class="pill-tab compact" id="btn-cp-prev" ${coloringListPage === 0 ? "disabled" : ""} type="button">◀</button>
            <strong class="coloring-tpl-title">Tranh ${coloringListPage + 1}/${totalListPages}</strong>
            <button class="pill-tab compact" id="btn-cp-next" ${coloringListPage >= totalListPages - 1 ? "disabled" : ""} type="button">▶</button>
          </div>
          <div class="template-grid">${pagesHtml}</div>
          <button class="btn-reset-canvas" id="btn-reset-draw" type="button">Tô Lại</button>
        </div>

        <div class="canvas-board" id="coloring-board">
          <div class="coloring-stage-box" id="coloring-stage-box">
            <div class="coloring-svg-fill" id="coloring-svg-fill">${activePage.svg}</div>
            <canvas class="coloring-brush-canvas" id="coloring-brush-canvas" width="640" height="560"></canvas>
            <div class="coloring-outline-overlay" aria-hidden="true">${activePage.svg}</div>
          </div>
        </div>

        <div class="coloring-panel coloring-panel-palette">
          <div class="coloring-tool-row">
            <button class="coloring-tool-btn ${coloringTool === "fill" ? "active" : ""}" id="btn-tool-fill" type="button">🪣 Đổ Màu</button>
            <button class="coloring-tool-btn ${coloringTool === "brush" ? "active" : ""}" id="btn-tool-brush" type="button">🖍️ Bút Vẽ</button>
          </div>
          <div class="coloring-color-badge" id="coloring-active-badge"></div>
          <div class="crayons-grid cols-3">
            ${crayonsHtml}
            <button class="crayon-btn crayon-rainbow span-3 ${rainbowMode ? "active" : ""}" id="btn-rainbow" type="button">🌈 Cầu Vồng</button>
          </div>
          <div class="coloring-progress" id="coloring-progress"></div>
        </div>
      </div>
    `;

    const stageBox = document.getElementById("coloring-stage-box");
    const svgFillWrap = document.getElementById("coloring-svg-fill");
    const brushCanvas = document.getElementById("coloring-brush-canvas");
    const brushCtx = brushCanvas.getContext("2d");
    const activeBadge = document.getElementById("coloring-active-badge");
    const progressEl = document.getElementById("coloring-progress");
    const btnToolFill = document.getElementById("btn-tool-fill");
    const btnToolBrush = document.getElementById("btn-tool-brush");
    const btnRainbow = document.getElementById("btn-rainbow");

    Object.entries(regionFills).forEach(([rid, col]) => {
      const el = svgFillWrap.querySelector(`[data-region="${rid}"]`);
      if (el) {
        el.setAttribute("fill", col);
        el.style.fill = col;
      }
    });

    function getActiveCrayonInfo() {
      if (rainbowMode) return { name: "Cầu Vồng", bg: "linear-gradient(90deg, #FF7B9C, #FFD95E, #8CE8B2, #8AD0FF, #C8AEFF)" };
      const found = ThoColoringData.CRAYONS.find((c) => c.hex === selectedCrayon) || ThoColoringData.CRAYONS[0];
      return { name: found.name, bg: found.hex };
    }

    function updateProgressUI() {
      if (coloringTool === "fill") {
        const filledCount = Object.keys(regionFills).length;
        progressEl.textContent = `Đã tô: ${filledCount}/${activePage.regions} mảng`;
      } else {
        progressEl.textContent = "Di tay để vẽ màu nhé!";
      }
    }

    function updateCrayonUI() {
      mainStage.querySelectorAll("[data-crayon]").forEach((b) => {
        b.classList.toggle("active", !rainbowMode && b.getAttribute("data-crayon") === selectedCrayon);
      });
      btnRainbow.classList.toggle("active", rainbowMode);
      const info = getActiveCrayonInfo();
      activeBadge.innerHTML = `<span class="coloring-color-dot" style="background:${info.bg}"></span><span>Màu: ${info.name}</span>`;
    }

    function updateToolUI() {
      btnToolFill.classList.toggle("active", coloringTool === "fill");
      btnToolBrush.classList.toggle("active", coloringTool === "brush");
      brushCanvas.style.pointerEvents = coloringTool === "brush" ? "auto" : "none";
      updateProgressUI();
    }

    updateCrayonUI();
    updateToolUI();

    function spawnSparkleAt(clientX, clientY) {
      const rect = stageBox.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const sp = document.createElement("span");
      sp.className = "paint-sparkle";
      sp.textContent = "✨";
      sp.style.left = `${clientX - rect.left}px`;
      sp.style.top = `${clientY - rect.top}px`;
      stageBox.appendChild(sp);
      setTimeout(() => sp.remove(), 580);
    }

    function grantColoringReward() {
      if (coloringRewarded) return;
      coloringRewarded = true;
      ctx.addStars(2);
      ctx.state.stats.coloring += 1;
      ctx.saveState();
      ctx.spawnConfetti();
      ThoAudio.sfxCheer();
      ThoAudio.playClips(["to_xong"]);
    }

    let isPainting = false;
    let lastPaintedRid = null;
    let lastPointerDownTs = 0;

    let isBrushing = false;
    let lastBrushPt = null;
    let brushHue = 0;
    let brushDistance = 0;

    function paintRegion(reg, clientX, clientY) {
      if (!reg) return;
      const rid = reg.getAttribute("data-region");
      if (!rid) return;
      lastPaintedRid = rid;
      const fillCol = rainbowMode ? pickRandom(ThoColoringData.CRAYONS).hex : selectedCrayon;
      reg.setAttribute("fill", fillCol);
      reg.style.fill = fillCol;
      regionFills[rid] = fillCol;
      updateProgressUI();
      if (typeof clientX === "number" && typeof clientY === "number") {
        spawnSparkleAt(clientX, clientY);
      }
      ThoAudio.sfxSparkle();
      if (Object.keys(regionFills).length >= activePage.regions) {
        grantColoringReward();
      }
    }

    function getCanvasPt(clientX, clientY) {
      const rect = brushCanvas.getBoundingClientRect();
      const sx = rect.width ? brushCanvas.width / rect.width : 1;
      const sy = rect.height ? brushCanvas.height / rect.height : 1;
      return {
        x: (clientX - rect.left) * sx,
        y: (clientY - rect.top) * sy,
      };
    }

    function nextBrushColor() {
      if (!rainbowMode) return selectedCrayon;
      brushHue = (brushHue + 6) % 360;
      return `hsl(${brushHue}, 92%, 60%)`;
    }

    function hitRegionAt(clientX, clientY, fallbackTarget) {
      const direct = fallbackTarget && fallbackTarget.closest ? fallbackTarget.closest("[data-region]") : null;
      if (direct && svgFillWrap.contains(direct)) return direct;
      if (typeof clientX === "number" && typeof clientY === "number") {
        const hit = document.elementFromPoint(clientX, clientY);
        const reg = hit && hit.closest ? hit.closest("[data-region]") : null;
        if (reg && svgFillWrap.contains(reg)) return reg;
      }
      return null;
    }

    stageBox.addEventListener("touchstart", (e) => e.preventDefault(), { passive: false });
    stageBox.addEventListener("touchmove", (e) => e.preventDefault(), { passive: false });

    stageBox.addEventListener("pointerdown", (e) => {
      lastPointerDownTs = Date.now();
      try {
        stageBox.setPointerCapture(e.pointerId);
      } catch (_) {}

      if (coloringTool === "fill") {
        isPainting = true;
        lastPaintedRid = null;
        const reg = hitRegionAt(e.clientX, e.clientY, e.target);
        if (reg) paintRegion(reg, e.clientX, e.clientY);
      } else {
        isBrushing = true;
        const pt = getCanvasPt(e.clientX, e.clientY);
        lastBrushPt = pt;
        brushCtx.fillStyle = nextBrushColor();
        brushCtx.beginPath();
        brushCtx.arc(pt.x, pt.y, 14, 0, Math.PI * 2);
        brushCtx.fill();
        ThoAudio.sfxTap();
      }
    });

    stageBox.addEventListener("pointermove", (e) => {
      if (coloringTool === "fill") {
        if (!isPainting) return;
        const reg = hitRegionAt(e.clientX, e.clientY, null);
        if (reg) {
          const rid = reg.getAttribute("data-region");
          if (rid && rid !== lastPaintedRid) {
            paintRegion(reg, e.clientX, e.clientY);
          }
        }
      } else {
        if (!isBrushing || !lastBrushPt) return;
        const pt = getCanvasPt(e.clientX, e.clientY);
        brushCtx.strokeStyle = nextBrushColor();
        brushCtx.lineCap = "round";
        brushCtx.lineJoin = "round";
        brushCtx.lineWidth = 28;
        brushCtx.beginPath();
        brushCtx.moveTo(lastBrushPt.x, lastBrushPt.y);
        brushCtx.lineTo(pt.x, pt.y);
        brushCtx.stroke();
        brushDistance += Math.hypot(pt.x - lastBrushPt.x, pt.y - lastBrushPt.y);
        lastBrushPt = pt;
        if (brushDistance >= 1400) {
          grantColoringReward();
        }
      }
    });

    function endColoringStroke() {
      isPainting = false;
      lastPaintedRid = null;
      isBrushing = false;
      lastBrushPt = null;
    }

    stageBox.addEventListener("pointerup", endColoringStroke);
    stageBox.addEventListener("pointercancel", endColoringStroke);

    stageBox.addEventListener("click", (e) => {
      if (coloringTool !== "fill") return;
      if (Date.now() - lastPointerDownTs <= 350) return;
      const reg = hitRegionAt(e.clientX, e.clientY, e.target);
      if (reg) paintRegion(reg, e.clientX, e.clientY);
    });

    btnToolFill.onclick = () => {
      ThoAudio.sfxTap();
      coloringTool = "fill";
      updateToolUI();
    };
    btnToolBrush.onclick = () => {
      ThoAudio.sfxTap();
      coloringTool = "brush";
      updateToolUI();
    };

    document.getElementById("btn-cp-prev").onclick = () => {
      if (coloringListPage > 0) {
        ThoAudio.sfxTap();
        coloringListPage--;
        ctx.render();
      }
    };
    document.getElementById("btn-cp-next").onclick = () => {
      if (coloringListPage < totalListPages - 1) {
        ThoAudio.sfxTap();
        coloringListPage++;
        ctx.render();
      }
    };
    mainStage.querySelectorAll("[data-page]").forEach((btn) => {
      btn.onclick = () => {
        ThoAudio.sfxTap();
        coloringPageIdx = Number(btn.getAttribute("data-page"));
        regionFills = {};
        coloringRewarded = false;
        ctx.render();
      };
    });
    mainStage.querySelectorAll("[data-crayon]").forEach((btn) => {
      btn.onclick = () => {
        ThoAudio.sfxTap();
        rainbowMode = false;
        selectedCrayon = btn.getAttribute("data-crayon");
        updateCrayonUI();
      };
    });
    btnRainbow.onclick = () => {
      ThoAudio.sfxSparkle();
      rainbowMode = true;
      updateCrayonUI();
    };
    document.getElementById("btn-reset-draw").onclick = () => {
      ThoAudio.sfxTap();
      regionFills = {};
      brushDistance = 0;
      coloringRewarded = false;
      svgFillWrap.querySelectorAll("[data-region]").forEach((el) => {
        el.setAttribute("fill", "#FFF");
        el.style.fill = "#FFF";
      });
      brushCtx.clearRect(0, 0, brushCanvas.width, brushCanvas.height);
      updateProgressUI();
    };
  }

  function resetOnEnter(screen) {
    if (screen === "world" && worldMode === "quiz") nextWorldQuiz();
    if (screen === "colors") {
      if (colorMode === "colors") nextColorRound();
      else if (colorMode === "shapes") nextShapeRound();
      else nextSizeRound();
    }
    if (screen === "numbers") numberCurrent = 0;
  }

  return { renderWorld, renderColors, renderNumbers, renderColoring, resetOnEnter };
})();
