// 3D Pixar Thỏ Bông Mascot + Live Accessory Overlay (12 accessories + 4 3D moods)
window.ThoMascot = (() => {
  function render({ mood = "happy", accessories = [] } = {}) {
    const imgMood = mood === "encourage" ? "happy" : mood;
    const isSleep = imgMood === "sleepy";
    const has = (k) => accessories.includes(k);

    const accOverlay = isSleep
      ? ""
      : `
      <svg class="mascot-acc-overlay" viewBox="0 0 240 240" aria-hidden="true">
        ${has("wings") ? `
          <g>
            <path d="M58 158 C20 128 18 170 54 184 Z" fill="rgba(215,244,255,0.9)" stroke="#5C3D2E" stroke-width="3"/>
            <path d="M182 158 C220 128 222 170 186 184 Z" fill="rgba(215,244,255,0.9)" stroke="#5C3D2E" stroke-width="3"/>
          </g>` : ""}
        ${has("bow") ? `
          <g transform="translate(148,72) rotate(14)">
            <path d="M0 0 L-14 -9 L-14 9 Z" fill="#FF6E97" stroke="#5C3D2E" stroke-width="2.5" stroke-linejoin="round"/>
            <path d="M0 0 L14 -9 L14 9 Z" fill="#FF6E97" stroke="#5C3D2E" stroke-width="2.5" stroke-linejoin="round"/>
            <circle cx="0" cy="0" r="5" fill="#FFD95E" stroke="#5C3D2E" stroke-width="2.5"/>
          </g>` : ""}
        ${has("crown") ? `
          <g transform="translate(120,66)">
            <path d="M-20 10 L-24 -8 L-8 2 L0 -14 L8 2 L24 -8 L20 10 Z" fill="#FFD95E" stroke="#5C3D2E" stroke-width="3" stroke-linejoin="round"/>
            <circle cx="0" cy="1" r="3.5" fill="#FF6E97"/>
          </g>` : ""}
        ${has("flower_crown") ? `
          <g transform="translate(120,76)">
            <path d="M-32 4 Q0 -6 32 4" stroke="#6BD98D" stroke-width="4.5" fill="none" stroke-linecap="round"/>
            <circle cx="-22" cy="2" r="7" fill="#FFA6C1" stroke="#5C3D2E" stroke-width="2"/><circle cx="-22" cy="2" r="2.5" fill="#FFE066"/>
            <circle cx="0" cy="-1" r="8" fill="#FFF" stroke="#5C3D2E" stroke-width="2"/><circle cx="0" cy="-1" r="3" fill="#FF8F38"/>
            <circle cx="22" cy="2" r="7" fill="#C8AEFF" stroke="#5C3D2E" stroke-width="2"/><circle cx="22" cy="2" r="2.5" fill="#FFE066"/>
          </g>` : ""}
        ${has("hat") ? `
          <g transform="translate(120,66)">
            <ellipse cx="0" cy="8" rx="38" ry="9" fill="#FFB5C5" stroke="#5C3D2E" stroke-width="3"/>
            <path d="M-22 8 C-20 -15 20 -15 22 8 Z" fill="#FF7B9C" stroke="#5C3D2E" stroke-width="3"/>
          </g>` : ""}
        ${has("party_hat") ? `
          <g transform="translate(120,64)">
            <polygon points="-20,12 0,-28 20,12" fill="#85CEFF" stroke="#5C3D2E" stroke-width="3" stroke-linejoin="round"/>
            <circle cx="0" cy="-30" r="6" fill="#FFD95E" stroke="#5C3D2E" stroke-width="2.5"/>
          </g>` : ""}
        ${has("headphones") ? `
          <g>
            <path d="M70 112 C70 68 170 68 170 112" stroke="#5CC6FF" stroke-width="8" fill="none" stroke-linecap="round"/>
            <rect x="60" y="102" width="13" height="28" rx="6" fill="#FF7B9C" stroke="#5C3D2E" stroke-width="3"/>
            <rect x="167" y="102" width="13" height="28" rx="6" fill="#FF7B9C" stroke="#5C3D2E" stroke-width="3"/>
          </g>` : ""}
        ${has("glasses") ? `
          <g>
            <circle cx="101" cy="116" r="14" fill="rgba(169,216,255,0.22)" stroke="#FF7B9C" stroke-width="3.5"/>
            <circle cx="139" cy="116" r="14" fill="rgba(169,216,255,0.22)" stroke="#FF7B9C" stroke-width="3.5"/>
            <line x1="115" y1="116" x2="125" y2="116" stroke="#FF7B9C" stroke-width="3.5"/>
          </g>` : ""}
        ${has("scarf") ? `
          <g>
            <path d="M88 156 Q120 170 152 156 L148 168 Q120 180 92 168 Z" fill="#7ED8FF" stroke="#5C3D2E" stroke-width="3"/>
            <path d="M130 165 L144 190 L132 194 L121 168 Z" fill="#FF9BB4" stroke="#5C3D2E" stroke-width="2.8"/>
          </g>` : ""}
        ${has("bowtie") ? `
          <g transform="translate(120,158)">
            <polygon points="0,0 -15,-8 -15,8" fill="#FF5C6C" stroke="#5C3D2E" stroke-width="2.5" stroke-linejoin="round"/>
            <polygon points="0,0 15,-8 15,8" fill="#FF5C6C" stroke="#5C3D2E" stroke-width="2.5" stroke-linejoin="round"/>
            <circle cx="0" cy="0" r="4.5" fill="#FFE066" stroke="#5C3D2E" stroke-width="2"/>
          </g>` : ""}
        ${has("backpack") ? `
          <g>
            <rect x="64" y="162" width="22" height="30" rx="8" fill="#FFE066" stroke="#5C3D2E" stroke-width="3"/>
            <rect x="154" y="162" width="22" height="30" rx="8" fill="#FFE066" stroke="#5C3D2E" stroke-width="3"/>
          </g>` : ""}
        ${has("umbrella") ? `
          <g transform="translate(184,118) rotate(14)">
            <line x1="0" y1="0" x2="0" y2="66" stroke="#5C3D2E" stroke-width="3.5" stroke-linecap="round"/>
            <path d="M-32 4 C-28 -26 28 -26 32 4 Q16 -3 0 4 Q-16 -3 -32 4 Z" fill="#FF9EBB" stroke="#5C3D2E" stroke-width="3"/>
          </g>` : ""}
      </svg>
    `;

    return `
      <div class="mascot-3d-wrap mood-${imgMood}">
        <img class="mascot-3d-img" src="img/mascot/tho_${imgMood}.webp" alt="Thỏ Bông 3D" draggable="false" />
        ${accOverlay}
      </div>
    `;
  }

  return { render };
})();
