/* global document, location, window, requestAnimationFrame */
import { works } from "./works.js";

const main = document.querySelector("main");
const studio = "https://web.stilloak-studio.com/";
const projectUrl = (work) => `#darbas-${work.slug}`;
const cover = (work) => `/design-gallery/assets/${work.slug}-cover.webp`;

function card(work) {
  return `<article class="card">
    <a class="card-link" href="${projectUrl(work)}">
      <div class="card-media" style="--accent:${work.color}">
        <img src="${cover(work)}" width="660" height="429" alt="" loading="lazy">
        <span class="card-arrow" aria-hidden="true">↗</span>
      </div>
      <div class="card-info"><h3>${work.name}</h3><span>${work.category}</span></div>
    </a>
  </article>`;
}

function catalogue() {
  const filters = ["Visi", ...new Set(works.map((work) => work.category))];
  const industryWorks = works.filter((work) => work.slug !== "forma");
  const tiles = [
    [48, 12, 24, 16], [68, 17, 26, 17], [29, 21, 21, 14],
    [51, 26, 26, 17], [79, 32, 23, 16], [20, 36, 24, 17],
    [38, 40, 26, 18], [63, 43, 29, 19], [24, 53, 24, 16],
    [48, 56, 27, 18], [76, 57, 22, 16], [33, 69, 24, 17],
    [61, 71, 27, 18], [47, 85, 25, 16], [72, 83, 20, 14]
  ];
  main.innerHTML = `
    <section class="gallery-hero" aria-labelledby="gallery-title">
      <div class="wrap gallery-hero-inner">
        <div class="gallery-title">
          <p class="gallery-kicker">STILLOAK DESIGN / 16 KONCEPCIJŲ</p><h1 id="gallery-title">Svetainių dizaino <em>galerija.</em></h1><p class="gallery-description">Nuo pirmo įspūdžio iki paskutinės detalės. Atrask savo verslui tinkamą dizaino kryptį.</p>
          <a class="gallery-cta" href="#darbai">Peržiūrėti darbus <span aria-hidden="true">↓</span></a>
        </div>
        <div class="gallery-cloud" aria-hidden="true">
          ${tiles.map(([x, y, width, height], index) => {
            const work = industryWorks[index];
            const turn = index % 2 ? -1 : 1;
            return `<span class="gallery-tile" style="--x:${x}%;--y:${y}%;--w:${width}%;--h:${height}%;--turn:${turn * (19 + index % 7 * 5)}deg;--tilt:${turn * (3 + index % 5)}deg;--offset:${index % 5 * -1.7}s">
              <img src="${cover(work)}" alt="">
            </span>`;
          }).join("")}
        </div>
      </div>
    </section>
    <section class="wrap catalogue" id="darbai">
      <div class="section-top"><h2>Atrinkti darbai</h2><span class="count" aria-live="polite"></span></div>
      <div class="filters">
        <label for="design-category">Veiklos sritis</label>
        <select id="design-category">
          ${filters.map((label, index) => `<option value="${index}">${label}</option>`).join("")}
        </select>
      </div>
      <div class="grid"></div>
    </section>
    <section class="service" id="paslauga"><div class="wrap service-inner">
      <div><p class="eyebrow"><span class="dot"></span> INDIVIDUALUS UI/UX DIZAINAS</p><h2>Tavo verslui.<br><em>Tavo stiliumi.</em></h2></div>
      <div><p>Parengsime tavo prekės ženklui pritaikytą svetainės maketą kompiuteriui ir telefonui. Dizainą galėsi perduoti savo programuotojui.</p><a class="pill" href="${studio}">Susisiekti per „Stilloak Web“ <span aria-hidden="true">↗</span></a></div>
    </div></section>`;

  const grid = main.querySelector(".grid");
  const count = main.querySelector(".count");
  const select = main.querySelector("select");
  const update = (index) => {
    const visible = index === 0 ? works : works.filter((work) => work.category === filters[index]);
    count.textContent = String(visible.length).padStart(2, "0") + " / " + String(works.length).padStart(2, "0");
    grid.innerHTML = visible.map(card).join("");
  };
  select.addEventListener("change", () => update(Number(select.value)));
  update(0);
}

function detail(work) {
  document.title = `${work.name} — Stilloak Design`;
  const next = works[(works.indexOf(work) + 1) % works.length];
  main.innerHTML = `
    <section class="wrap detail-intro">
      <a class="back" href="#darbai">← Atrinkti darbai</a>
      <p class="eyebrow"><span class="dot"></span> ${work.category} / DIZAINO KONCEPCIJA</p>
      <h1>${work.name}</h1>
      <div class="detail-copy"><h2>${work.pitch}</h2><p>${work.description}</p></div>
    </section>
    <section class="wrap" aria-label="Projekto maketas">
      <figure class="mockup">
        <img src="/design-gallery/assets/${work.slug}-showcase.webp" width="1200" height="780" alt="${work.name} dizaino pristatymas">
        <figcaption><a href="/design-gallery/assets/${work.slug}.webp" target="_blank" rel="noopener">Atverti svetainės maketą visu dydžiu ↗</a></figcaption>
      </figure>
      <div class="detail-copy scope"><h2>Dizaino sprendimai</h2><ul>${work.elements.map((element) => `<li>${element}</li>`).join("")}</ul></div>
    </section>
    <section class="wrap next"><a href="${projectUrl(next)}"><span class="eyebrow">KITAS DARBAS</span><strong>${next.name} ↗</strong></a></section>`;
}

function render() {
  const work = works.find((entry) => projectUrl(entry) === location.hash);
  if (work) {
    detail(work);
    window.scrollTo({ top: 0, behavior: "instant" });
    main.querySelector("h1").setAttribute("tabindex", "-1");
    main.querySelector("h1").focus({ preventScroll: true });
    return;
  }
  document.title = "Stilloak Design — Svetainių dizaino galerija";
  if (!main.querySelector(".catalogue")) catalogue();
  const target = document.getElementById(location.hash.slice(1));
  if (target) requestAnimationFrame(() => target.scrollIntoView());
  else if (!location.hash) window.scrollTo({ top: 0, behavior: "instant" });
}

window.addEventListener("hashchange", render);
render();
