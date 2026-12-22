// Corners 5-8: Đàn Piano (4 nhạc cụ, 8 chế độ/bài), Ghép Hình (10 tranh), Truyện Tranh (6 truyện 24 trang), Nhà Thỏ Bông (10 món/12 đồ/12 sticker)
window.ThoGamesExtra = (() => {
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  let pianoInst = "xylophone"; // xylophone | bell | marimba | piano
  let pianoSongId = "free";
  let pianoSongPage = 0;
  let pianoSongIdx = 0;

  let puzzleIdx = 0;
  let puzzleListPage = 0;
  let placedSlots = [false, false, false, false];
  let pieceOrder = shuffle([0, 1, 2, 3]);
  let selectedPiece = null;
  let puzzleRewarded = false;

  let storyIdx = 0;
  let storyListPage = 0;
  let storyPage = 0;
  let storyRewarded = false;

  let petTab = "food"; // food | acc | sticker

  // ---------- CORNER 5: ĐÀN PIANO CẦU VỒNG (8 CHẾ ĐỘ, 4 NHẠC CỤ) ----------
  function renderPiano(mainStage, ctx) {
    const song = ThoCreativeData.PIANO_SONGS.find((s) => s.id === pianoSongId) || ThoCreativeData.PIANO_SONGS[0];
    const targetNote = song.notes.length > 0 ? song.notes[pianoSongIdx] : null;
    const totalSongPages = Math.ceil(ThoCreativeData.PIANO_SONGS.length / 4);
    const visibleSongs = ThoCreativeData.PIANO_SONGS.slice(pianoSongPage * 4, pianoSongPage * 4 + 4);

    const instTabs = [
      { id: "xylophone", label: "Đàn Gỗ" },
      { id: "bell", label: "Chuông" },
      { id: "marimba", label: "Êm Dịu" },
      { id: "piano", label: "Piano" },
    ]
      .map((i) => `<button class="pill-tab compact ${pianoInst === i.id ? "active" : ""}" data-inst="${i.id}" type="button">${i.label}</button>`)
      .join("");

    const songTabs = visibleSongs
      .map((s) => `<button class="pill-tab compact ${pianoSongId === s.id ? "active" : ""}" data-song="${s.id}" type="button">${s.name}</button>`)
      .join("");

    const keysHtml = ThoCreativeData.PIANO_KEYS.map((k, idx) => {
      const isLit = targetNote === k.id;
      const hPct = 100 - idx * 4;
      return `
        <button class="piano-key ${isLit ? "lit-star" : ""}" style="background:${k.color};height:${hPct}%" data-pkey="${k.id}" data-freq="${k.freq}" type="button">
          ${isLit ? `<div class="key-star">⭐</div>` : ""}
          <div class="key-num">${k.num}</div>
          <div class="key-lbl">${k.label}</div>
        </button>
      `;
    }).join("");

    mainStage.innerHTML = `
      <div class="corner-wrap">
        <div class="mode-bar">
          <div class="pill-tabs">${instTabs}</div>
          <div class="pill-tabs">
            <button class="pill-tab compact" id="btn-ps-prev" ${pianoSongPage === 0 ? "disabled" : ""} type="button">◀</button>
            ${songTabs}
            <button class="pill-tab compact" id="btn-ps-next" ${pianoSongPage >= totalSongPages - 1 ? "disabled" : ""} type="button">▶</button>
          </div>
        </div>
        <div class="piano-stage">
          <div class="piano-banner">
            <div class="piano-mascot-box" id="piano-mascot">${ThoMascot.render({ mood: "happy", accessories: ctx.state.equippedAcc })}</div>
            <div class="speech-bubble" id="piano-msg" style="margin:0">
              ${targetNote ? `Chạm phím có ngôi sao sáng nhé (${pianoSongIdx + 1}/${song.notes.length})!` : `Chạm phím màu để đánh đàn cùng Thỏ Bông nhé!`}
            </div>
          </div>
          <div class="piano-keys-row">${keysHtml}</div>
        </div>
      </div>
    `;

    document.getElementById("btn-ps-prev").onclick = () => {
      if (pianoSongPage > 0) {
        ThoAudio.sfxTap();
        pianoSongPage--;
        ctx.render();
      }
    };
    document.getElementById("btn-ps-next").onclick = () => {
      if (pianoSongPage < totalSongPages - 1) {
        ThoAudio.sfxTap();
        pianoSongPage++;
        ctx.render();
      }
    };
    mainStage.querySelectorAll("[data-inst]").forEach((b) => {
      b.onclick = () => {
        ThoAudio.sfxTap();
        pianoInst = b.getAttribute("data-inst");
        ctx.render();
      };
    });
    mainStage.querySelectorAll("[data-song]").forEach((b) => {
      b.onclick = () => {
        ThoAudio.sfxTap();
        pianoSongId = b.getAttribute("data-song");
        pianoSongIdx = 0;
        ctx.render();
      };
    });

    mainStage.querySelectorAll("[data-pkey]").forEach((btn) => {
      btn.onclick = () => {
        const keyId = btn.getAttribute("data-pkey");
        const freq = Number(btn.getAttribute("data-freq"));
        ThoAudio.playPianoNote(freq, pianoInst);
        btn.classList.remove("pressed");
        void btn.offsetWidth;
        btn.classList.add("pressed");
        ctx.state.stats.piano = (ctx.state.stats.piano || 0) + 1;
        ctx.saveState();

        if (targetNote && keyId === targetNote) {
          pianoSongIdx += 1;
          if (pianoSongIdx >= song.notes.length) {
            ctx.addStars(2);
            ctx.spawnConfetti();
            ThoAudio.sfxCheer();
            ThoAudio.playClips(["piano_done"]);
            pianoSongIdx = 0;
            document.getElementById("piano-msg").textContent = `Hoan hô ${ctx.state.childName} đánh xong bài rồi!`;
            document.getElementById("piano-mascot").innerHTML = ThoMascot.render({ mood: "cheer", accessories: ctx.state.equippedAcc });
            setTimeout(() => {
              if (window.ThoApp.getScreen() === "piano") ctx.render();
            }, 1900);
          } else {
            ctx.render();
          }
        }
      };
    });
  }

  // ---------- CORNER 6: GHÉP HÌNH 4 MẢNH (10 TRANH PHÂN TRANG) ----------
  function quadViewBox(q) {
    return `${q % 2 === 1 ? 160 : 0} ${q >= 2 ? 160 : 0} 160 160`;
  }

  function resetPuzzle(idx) {
    puzzleIdx = idx;
    placedSlots = [false, false, false, false];
    pieceOrder = shuffle([0, 1, 2, 3]);
    selectedPiece = null;
    puzzleRewarded = false;
  }

  function renderPuzzle(mainStage, ctx) {
    const puzzles = ThoCreativeData.PUZZLES;
    const totalPages = Math.ceil(puzzles.length / 5);
    if (puzzleListPage >= totalPages) puzzleListPage = 0;
    const visible = puzzles.slice(puzzleListPage * 5, puzzleListPage * 5 + 5);
    const puz = puzzles[puzzleIdx];

    const puzTabs = visible
      .map((p, i) => {
        const realIdx = puzzleListPage * 5 + i;
        return `<button class="pill-tab compact ${realIdx === puzzleIdx ? "active" : ""}" data-puz="${realIdx}" type="button">${p.name}</button>`;
      })
      .join("");

    const nextOpenSlot = placedSlots.findIndex((x) => !x);

    const slotsHtml = [0, 1, 2, 3]
      .map((slotIdx) => {
        const filled = placedSlots[slotIdx];
        const isTarget = !filled && slotIdx === nextOpenSlot;
        return `
          <button class="puzzle-slot ${filled ? "filled" : ""} ${isTarget ? "next-slot" : ""}" data-pslot="${slotIdx}" type="button">
            <svg viewBox="${quadViewBox(slotIdx)}" width="100%" height="100%" style="opacity:${filled ? 1 : 0.22}">${puz.svgInner}</svg>
          </button>
        `;
      })
      .join("");

    const trayHtml = pieceOrder
      .map((pieceIdx) => {
        const used = placedSlots[pieceIdx];
        const isSel = selectedPiece === pieceIdx;
        return `
          <button class="puzzle-piece ${used ? "used" : ""} ${isSel ? "selected" : ""}" data-ppiece="${pieceIdx}" type="button">
            <svg viewBox="${quadViewBox(pieceIdx)}" width="100%" height="100%">${puz.svgInner}</svg>
          </button>
        `;
      })
      .join("");

    mainStage.innerHTML = `
      <div class="corner-wrap">
        <div class="mode-bar">
          <div class="pill-tabs">
            <button class="pill-tab compact" id="btn-pz-prev" ${puzzleListPage === 0 ? "disabled" : ""} type="button">◀</button>
            ${puzTabs}
            <button class="pill-tab compact" id="btn-pz-next" ${puzzleListPage >= totalPages - 1 ? "disabled" : ""} type="button">▶</button>
          </div>
          <div class="prompt-banner compact">Tranh ${puzzleIdx + 1}/${puzzles.length}</div>
        </div>
        <div class="puzzle-layout">
          <div class="puzzle-board">${slotsHtml}</div>
          <div class="puzzle-tray">${trayHtml}</div>
        </div>
      </div>
    `;

    document.getElementById("btn-pz-prev").onclick = () => {
      if (puzzleListPage > 0) {
        ThoAudio.sfxTap();
        puzzleListPage--;
        ctx.render();
      }
    };
    document.getElementById("btn-pz-next").onclick = () => {
      if (puzzleListPage < totalPages - 1) {
        ThoAudio.sfxTap();
        puzzleListPage++;
        ctx.render();
      }
    };

    mainStage.querySelectorAll("[data-puz]").forEach((b) => {
      b.onclick = () => {
        ThoAudio.sfxTap();
        resetPuzzle(Number(b.getAttribute("data-puz")));
        ctx.render();
      };
    });

    function placePiece(pieceIdx, slotIdx) {
      if (pieceIdx === slotIdx) {
        placedSlots[slotIdx] = true;
        selectedPiece = null;
        ThoAudio.sfxSnap();
        if (!puzzleRewarded && placedSlots.every(Boolean)) {
          puzzleRewarded = true;
          ctx.addStars(2);
          ctx.state.stats.puzzle = (ctx.state.stats.puzzle || 0) + 1;
          ctx.saveState();
          ctx.spawnConfetti();
          setTimeout(() => ThoAudio.sfxCheer(), 200);
          ThoAudio.playClips(["puzzle_done"]);
        }
        ctx.render();
      } else {
        ThoAudio.sfxEncourage();
        const slotEl = mainStage.querySelector(`[data-pslot="${slotIdx}"]`);
        if (slotEl) {
          slotEl.classList.remove("wiggle");
          void slotEl.offsetWidth;
          slotEl.classList.add("wiggle");
        }
      }
    }

    mainStage.querySelectorAll("[data-ppiece]").forEach((btn) => {
      btn.onclick = () => {
        const pieceIdx = Number(btn.getAttribute("data-ppiece"));
        if (placedSlots[pieceIdx]) return;
        if (selectedPiece === null && pieceIdx === nextOpenSlot) {
          placePiece(pieceIdx, nextOpenSlot);
        } else {
          ThoAudio.sfxTap();
          selectedPiece = pieceIdx;
          ctx.render();
        }
      };
    });

    mainStage.querySelectorAll("[data-pslot]").forEach((btn) => {
      btn.onclick = () => {
        const slotIdx = Number(btn.getAttribute("data-pslot"));
        if (placedSlots[slotIdx]) return;
        if (selectedPiece !== null) placePiece(selectedPiece, slotIdx);
        else ThoAudio.sfxTap();
      };
    });
  }

  // ---------- CORNER 7: TRUYỆN CỔ TÍCH VIỆT NAM (6 TRUYỆN × 4 TRANG TRUYỆN TRANH) ----------
  function playStoryPage() {
    const st = ThoCreativeData.STORIES[storyIdx];
    const pg = st.pages[storyPage];
    setTimeout(() => {
      if (window.ThoApp.getScreen() === "stories") {
        ThoAudio.playClips([pg.audio]);
      }
    }, 180);
  }

  function renderStories(mainStage, ctx) {
    const stories = ThoCreativeData.STORIES;
    const totalPages = Math.ceil(stories.length / 3);
    if (storyListPage >= totalPages) storyListPage = 0;
    const visible = stories.slice(storyListPage * 3, storyListPage * 3 + 3);
    const st = stories[storyIdx];
    const pg = st.pages[storyPage];

    const storyTabs = visible
      .map((s, i) => {
        const realIdx = storyListPage * 3 + i;
        return `<button class="pill-tab compact ${realIdx === storyIdx ? "active" : ""}" data-st="${realIdx}" type="button">${s.title}</button>`;
      })
      .join("");

    const dotsHtml = st.pages
      .map((_, i) => `<span class="story-dot ${i === storyPage ? "active" : ""}"></span>`)
      .join("");

    mainStage.innerHTML = `
      <div class="corner-wrap">
        <div class="mode-bar">
          <div class="pill-tabs">
            <button class="pill-tab compact" id="btn-sl-prev" ${storyListPage === 0 ? "disabled" : ""} type="button">◀</button>
            ${storyTabs}
            <button class="pill-tab compact" id="btn-sl-next" ${storyListPage >= totalPages - 1 ? "disabled" : ""} type="button">▶</button>
          </div>
          <button class="prompt-banner compact" id="btn-st-audio" type="button">🔊 Nghe trang ${storyPage + 1}/4</button>
        </div>
        <div class="story-book" style="background:${st.color}">
          <button class="story-nav-btn" id="btn-st-prev" ${storyPage === 0 ? "disabled" : ""} type="button">◀</button>
          <div class="story-page-center">
            <div class="story-illus">
              <div class="story-comic-frame" id="story-illus">
                <img class="story-comic-img" src="${pg.img}" alt="${st.title}" draggable="false" />
                <div class="story-dots">${dotsHtml}</div>
                <div class="story-hint-pill">Chạm vào tranh nhé!</div>
              </div>
            </div>
            <button class="story-caption" id="btn-st-caption" type="button">${pg.text}</button>
          </div>
          <button class="story-nav-btn" id="btn-st-next" type="button">${storyPage === 3 ? "★" : "▶"}</button>
        </div>
      </div>
    `;

    document.getElementById("btn-sl-prev").onclick = () => {
      if (storyListPage > 0) {
        ThoAudio.sfxTap();
        storyListPage--;
        ctx.render();
      }
    };
    document.getElementById("btn-sl-next").onclick = () => {
      if (storyListPage < totalPages - 1) {
        ThoAudio.sfxTap();
        storyListPage++;
        ctx.render();
      }
    };
    document.getElementById("btn-st-audio").onclick = () => ThoAudio.playClips([pg.audio]);
    document.getElementById("btn-st-caption").onclick = () => ThoAudio.playClips([pg.audio]);

    const comicFrame = document.getElementById("story-illus");
    comicFrame.onclick = (e) => {
      ThoAudio.sfxSparkle();
      comicFrame.classList.remove("story-bounce");
      void comicFrame.offsetWidth;
      comicFrame.classList.add("story-bounce");
      const rect = comicFrame.getBoundingClientRect();
      const x = e.clientX ? e.clientX - rect.left : rect.width * 0.5;
      const y = e.clientY ? e.clientY - rect.top : rect.height * 0.45;
      const bubble = document.createElement("div");
      bubble.className = "story-sfx-bubble";
      bubble.textContent = pg.sfxText || "✨ Hay quá!";
      bubble.style.left = `${Math.max(70, Math.min(rect.width - 70, x))}px`;
      bubble.style.top = `${Math.max(40, Math.min(rect.height - 50, y))}px`;
      comicFrame.appendChild(bubble);
      setTimeout(() => bubble.remove(), 1100);
    };

    document.getElementById("btn-st-prev").onclick = () => {
      if (storyPage > 0) {
        ThoAudio.sfxFlip();
        storyPage -= 1;
        ctx.render();
        playStoryPage();
      }
    };

    document.getElementById("btn-st-next").onclick = () => {
      if (storyPage < 3) {
        ThoAudio.sfxFlip();
        storyPage += 1;
        ctx.render();
        playStoryPage();
      } else {
        if (!storyRewarded) {
          storyRewarded = true;
          ctx.addStars(2);
          ctx.state.stats.stories = (ctx.state.stats.stories || 0) + 1;
          ctx.saveState();
          ctx.spawnConfetti();
          ThoAudio.sfxCheer();
          ThoAudio.playClips(["story_done"]);
        } else {
          ThoAudio.sfxFlip();
          storyPage = 0;
          storyRewarded = false;
          ctx.render();
          playStoryPage();
        }
      }
    };

    mainStage.querySelectorAll("[data-st]").forEach((b) => {
      b.onclick = () => {
        ThoAudio.sfxFlip();
        storyIdx = Number(b.getAttribute("data-st"));
        storyPage = 0;
        storyRewarded = false;
        ctx.render();
        playStoryPage();
      };
    });
  }

  // ---------- CORNER 8: NHÀ THỎ BÔNG (10 MÓN ĂN, 12 ĐỒ XINH, 12 STICKER) ----------
  function renderPet(mainStage, ctx) {
    const stickersLayer = ctx.state.placedStickers
      .map((st) => {
        const def = ThoCreativeData.GARDEN_STICKERS.find((g) => g.id === st.id);
        if (!def) return "";
        return `<div class="placed-sticker" style="left:${st.x}%;top:${st.y}%">${def.svg}</div>`;
      })
      .join("");

    let itemsHtml = "";
    let gridClass = "cols-4";
    if (petTab === "food") {
      gridClass = "cols-5";
      itemsHtml = ThoCreativeData.PET_FOODS.map(
        (f) => `
          <button class="shop-item compact" data-feed="${f.id}" type="button">
            <div style="width:48px;height:48px">${f.svg}</div>
            <div class="shop-item-name sm">${f.name}</div>
            <div class="shop-item-cost">${f.cost === 0 ? "Miễn phí" : `${f.cost} ⭐`}</div>
          </button>
        `
      ).join("");
    } else if (petTab === "acc") {
      itemsHtml = ThoCreativeData.PET_ACCESSORIES.map((a) => {
        const unlocked = ctx.state.unlockedAcc.includes(a.id);
        const eq = ctx.state.equippedAcc.includes(a.id);
        return `
          <button class="shop-item compact ${eq ? "equipped" : ""}" data-acc="${a.id}" type="button">
            <div class="shop-item-name sm">${a.name}</div>
            <div class="shop-item-cost">${eq ? "Đang đội ✓" : unlocked ? "Mặc Thỏ" : `Mở (${a.cost}⭐)`}</div>
          </button>
        `;
      }).join("");
    } else {
      itemsHtml = ThoCreativeData.GARDEN_STICKERS.map((g) => {
        const unlocked = ctx.state.unlockedStickers.includes(g.id);
        return `
          <button class="shop-item compact" data-sticker="${g.id}" type="button">
            <div style="width:44px;height:44px">${g.svg}</div>
            <div class="shop-item-name sm">${g.name}</div>
            <div class="shop-item-cost">${unlocked ? "Dán vườn" : `Mở (${g.cost}⭐)`}</div>
          </button>
        `;
      }).join("");
    }

    mainStage.innerHTML = `
      <div class="pet-layout">
        <div class="pet-garden" id="pet-garden">
          <div class="garden-stickers-layer">${stickersLayer}</div>
          <div class="speech-bubble" id="pet-speech">Thỏ Bông đói bụng rồi, ${ctx.state.childName} ơi!</div>
          <div class="pet-mascot-box" id="pet-mascot-svg">
            ${ThoMascot.render({ mood: "happy", accessories: ctx.state.equippedAcc })}
          </div>
          ${ctx.state.placedStickers.length > 0 ? `<button class="btn-clear-garden" id="btn-clear-garden" type="button">Dọn vườn</button>` : ""}
        </div>

        <div class="pet-controls">
          <div class="pill-tabs" style="justify-content:center">
            <button class="pill-tab compact ${petTab === "food" ? "active" : ""}" data-ptab="food" type="button">10 Món Ăn</button>
            <button class="pill-tab compact ${petTab === "acc" ? "active" : ""}" data-ptab="acc" type="button">12 Đồ Xinh</button>
            <button class="pill-tab compact ${petTab === "sticker" ? "active" : ""}" data-ptab="sticker" type="button">12 Sticker</button>
          </div>
          <div class="shop-grid ${gridClass}">${itemsHtml}</div>
        </div>
      </div>
    `;

    mainStage.querySelectorAll("[data-ptab]").forEach((btn) => {
      btn.onclick = () => {
        ThoAudio.sfxTap();
        petTab = btn.getAttribute("data-ptab");
        ctx.render();
      };
    });

    const clearBtn = document.getElementById("btn-clear-garden");
    if (clearBtn) {
      clearBtn.onclick = () => {
        ThoAudio.sfxTap();
        ctx.state.placedStickers = [];
        ctx.saveState();
        ctx.render();
      };
    }

    mainStage.querySelectorAll("[data-feed]").forEach((btn) => {
      btn.onclick = () => {
        const item = ThoCreativeData.PET_FOODS.find((f) => f.id === btn.getAttribute("data-feed"));
        if (!item) return;
        if (ctx.state.stars < item.cost) {
          ThoAudio.sfxEncourage();
          document.getElementById("pet-speech").textContent = `Cần ${item.cost} ngôi sao nhé ${ctx.state.childName}!`;
          return;
        }
        if (item.cost > 0) ctx.addStars(-item.cost);
        ThoAudio.sfxMunch();
        ThoAudio.playClips(["cho_an"]);
        document.getElementById("pet-speech").textContent = `Măm măm! ${item.name} ngon quá!`;
        document.getElementById("pet-mascot-svg").innerHTML = ThoMascot.render({ mood: "eat", accessories: ctx.state.equippedAcc });
        setTimeout(() => {
          if (window.ThoApp.getScreen() === "pet") {
            const el = document.getElementById("pet-mascot-svg");
            if (el) el.innerHTML = ThoMascot.render({ mood: "cheer", accessories: ctx.state.equippedAcc });
          }
        }, 900);
      };
    });

    mainStage.querySelectorAll("[data-acc]").forEach((btn) => {
      btn.onclick = () => {
        const item = ThoCreativeData.PET_ACCESSORIES.find((a) => a.id === btn.getAttribute("data-acc"));
        if (!item) return;
        if (!ctx.state.unlockedAcc.includes(item.id)) {
          if (ctx.state.stars < item.cost) {
            ThoAudio.sfxEncourage();
            document.getElementById("pet-speech").textContent = `Bé chơi thêm để đủ ${item.cost} sao nhé!`;
            return;
          }
          ctx.addStars(-item.cost);
          ctx.state.unlockedAcc.push(item.id);
          ctx.spawnConfetti();
        }
        if (ctx.state.equippedAcc.includes(item.id)) {
          ctx.state.equippedAcc = ctx.state.equippedAcc.filter((x) => x !== item.id);
        } else {
          ctx.state.equippedAcc.push(item.id);
        }
        ctx.saveState();
        ThoAudio.sfxSparkle();
        ctx.render();
      };
    });

    mainStage.querySelectorAll("[data-sticker]").forEach((btn) => {
      btn.onclick = () => {
        const item = ThoCreativeData.GARDEN_STICKERS.find((g) => g.id === btn.getAttribute("data-sticker"));
        if (!item) return;
        if (!ctx.state.unlockedStickers.includes(item.id)) {
          if (ctx.state.stars < item.cost) {
            ThoAudio.sfxEncourage();
            document.getElementById("pet-speech").textContent = `Bé chơi thêm để đủ ${item.cost} sao nhé!`;
            return;
          }
          ctx.addStars(-item.cost);
          ctx.state.unlockedStickers.push(item.id);
          ctx.spawnConfetti();
        }
        const spots = [
          { x: 6, y: 10 }, { x: 80, y: 10 }, { x: 8, y: 72 }, { x: 78, y: 70 },
          { x: 22, y: 16 }, { x: 68, y: 18 }, { x: 14, y: 42 }, { x: 80, y: 42 },
          { x: 34, y: 76 }, { x: 60, y: 76 },
        ];
        const spot = spots[ctx.state.placedStickers.length % spots.length];
        ctx.state.placedStickers.push({ id: item.id, x: spot.x, y: spot.y });
        if (ctx.state.placedStickers.length > 12) ctx.state.placedStickers.shift();
        ctx.saveState();
        ThoAudio.sfxSparkle();
        ctx.render();
      };
    });
  }

  function resetOnEnter(screen) {
    if (screen === "piano") pianoSongIdx = 0;
    if (screen === "puzzle") resetPuzzle(puzzleIdx);
    if (screen === "stories") {
      storyPage = 0;
      storyRewarded = false;
      playStoryPage();
    }
  }

  return { renderPiano, renderPuzzle, renderStories, renderPet, resetOnEnter };
})();
