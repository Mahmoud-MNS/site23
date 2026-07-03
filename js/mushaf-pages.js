let mushafPageNumbers = [];
let currentMushafPageIndex = 0;

function closeMushafAyahMenu() {
  document.querySelector(".mushaf-ayah-menu")?.remove();
  document.querySelectorAll(".mushaf-ayah.selected").forEach(a => {
    a.classList.remove("selected");
  });
}

function saveMushafPage(pageNumber, surahId) {
  localStorage.setItem(
    "minhajLastMushafPage",
    JSON.stringify({
      surahId,
      pageNumber,
      savedAt: new Date().toISOString()
    })
  );
}

function scrollToMushafPage(pageNumber) {
  const page = document.getElementById(`mushaf-page-${pageNumber}`);
  if (!page) return;

  page.scrollIntoView({
    behavior: "smooth",
    block: "center"
  });

  page.classList.add("mushaf-page-focus");

  setTimeout(() => {
    page.classList.remove("mushaf-page-focus");
  }, 1400);
}

function updateMushafPageIndicator(pageNumber) {
  const indicator = document.getElementById("mushafPageIndicator");
  if (indicator) indicator.textContent = `صفحة ${pageNumber}`;
}

function goToNextSurah(surahId) {
  if (surahId < 114) {
    window.location.href = `surah.html?id=${surahId + 1}`;
  }
}

function goToPrevSurah(surahId) {
  if (surahId > 1) {
    window.location.href = `surah.html?id=${surahId - 1}`;
  }
}

function openMushafAyahMenu(target, ayah, surahId) {
  closeMushafAyahMenu();

  target.classList.add("selected");

  const menu = document.createElement("div");
  menu.className = "mushaf-ayah-menu";

  menu.innerHTML = `
    <button type="button" data-action="tafsir">تفسير</button>
    <button type="button" data-action="copy">نسخ</button>
    <button type="button" data-action="share">مشاركة</button>
  `;

  target.appendChild(menu);

  menu.querySelector('[data-action="tafsir"]').addEventListener("click", (e) => {
    e.stopPropagation();
    window.location.href = `tafsir.html?id=${surahId}&ayah=${ayah.numberInSurah}`;
  });

  menu.querySelector('[data-action="copy"]').addEventListener("click", async (e) => {
    e.stopPropagation();
    await navigator.clipboard.writeText(`${ayah.cleanText} ﴿${ayah.numberInSurah}﴾`);
    e.target.textContent = "تم النسخ";
    setTimeout(closeMushafAyahMenu, 900);
  });

  menu.querySelector('[data-action="share"]').addEventListener("click", (e) => {
    e.stopPropagation();

    if (typeof openShareSheet === "function") {
      openShareSheet(ayah.numberInSurah, ayah.cleanText);
    } else {
      navigator.clipboard.writeText(`${ayah.cleanText} ﴿${ayah.numberInSurah}﴾`);
    }

    closeMushafAyahMenu();
  });
}

function renderMushafPages(ayahs, surahName, surahId) {
  const mushafPagesBox = document.getElementById("mushafPagesBox");
  if (!mushafPagesBox || !ayahs || ayahs.length === 0) return;

  const pages = {};

  ayahs.forEach((ayah) => {
    const pageNumber = ayah.page || 1;

    if (!pages[pageNumber]) pages[pageNumber] = [];
    pages[pageNumber].push(ayah);
  });

  mushafPageNumbers = Object.keys(pages).map(Number).sort((a, b) => a - b);
  currentMushafPageIndex = 0;

  mushafPagesBox.innerHTML = `
    <div class="mushaf-page-toolbar mushaf-lux-toolbar">
      <button
        id="mushafPrevPage"
        class="mushaf-arrow-btn"
        type="button"
        title="الصفحة السابقة">
        →
      </button>

      <div class="mushaf-page-center">
        <span id="mushafPageIndicator">
          صفحة ${mushafPageNumbers[0]}
        </span>
        <small>تصفّح المصحف</small>
      </div>

      <button
        id="mushafNextPage"
        class="mushaf-arrow-btn"
        type="button"
        title="الصفحة التالية">
        ←
      </button>
    </div>
  `;

  mushafPageNumbers.forEach((pageNumber) => {
    const pageCard = document.createElement("div");
    pageCard.className = "mushaf-page";
    pageCard.id = `mushaf-page-${pageNumber}`;
    pageCard.dataset.page = pageNumber;

    pageCard.innerHTML = `
      <div class="mushaf-page-head">
        <span>منهاج</span>
        <strong>سورة ${surahName}</strong>
      </div>

      <div class="mushaf-page-text"></div>

      <div class="mushaf-page-number">${pageNumber}</div>
    `;

    const pageText = pageCard.querySelector(".mushaf-page-text");

    pages[pageNumber].forEach((ayah) => {
      const ayahSpan = document.createElement("span");
      ayahSpan.className = "mushaf-ayah";
      ayahSpan.dataset.ayah = ayah.numberInSurah;
      ayahSpan.dataset.page = pageNumber;

      ayahSpan.innerHTML = `
        ${ayah.cleanText}
        <b>﴿${ayah.numberInSurah}﴾</b>
      `;

      ayahSpan.addEventListener("click", (e) => {
        e.stopPropagation();

        if (typeof saveLastRead === "function") {
          saveLastRead(ayah.numberInSurah, ayah.cleanText);
        }

        saveMushafPage(pageNumber, surahId);
        openMushafAyahMenu(ayahSpan, ayah, surahId);
      });

      pageText.appendChild(ayahSpan);
      pageText.append(" ");
    });

    mushafPagesBox.appendChild(pageCard);
  });

  document.getElementById("mushafPrevPage")?.addEventListener("click", () => {
    if (currentMushafPageIndex > 0) {
      currentMushafPageIndex--;
      const pageNumber = mushafPageNumbers[currentMushafPageIndex];
      updateMushafPageIndicator(pageNumber);
      saveMushafPage(pageNumber, surahId);
      scrollToMushafPage(pageNumber);
      return;
    }

    goToPrevSurah(surahId);
  });

  document.getElementById("mushafNextPage")?.addEventListener("click", () => {
    if (currentMushafPageIndex < mushafPageNumbers.length - 1) {
      currentMushafPageIndex++;
      const pageNumber = mushafPageNumbers[currentMushafPageIndex];
      updateMushafPageIndicator(pageNumber);
      saveMushafPage(pageNumber, surahId);
      scrollToMushafPage(pageNumber);
      return;
    }

    goToNextSurah(surahId);
  });

  const urlParams = new URLSearchParams(window.location.search);
  const goAyah = Number(urlParams.get("go"));
  const returnMode = urlParams.get("return");

  if (
    returnMode === "1" &&
    Number.isInteger(goAyah) &&
    goAyah >= 1
  ) {
    requestAnimationFrame(() => {
      scrollToMushafAyah(goAyah, true);
    });
  }
}

function scrollToMushafAyah(ayahNumber, instant = false) {
  const ayahElement = document.querySelector(`.mushaf-ayah[data-ayah="${ayahNumber}"]`);
  if (!ayahElement) return false;

  const pageNumber = Number(ayahElement.dataset.page);
  currentMushafPageIndex = mushafPageNumbers.indexOf(pageNumber);

  updateMushafPageIndicator(pageNumber);
  saveMushafPage(pageNumber, Number(new URLSearchParams(window.location.search).get("id")) || 1);

  ayahElement.scrollIntoView({
    behavior: instant ? "auto" : "smooth",
    block: "center"
  });

  ayahElement.classList.add("selected");

  setTimeout(() => {
    ayahElement.classList.remove("selected");
  }, 1800);

  return true;
}

document.addEventListener("click", closeMushafAyahMenu);

window.renderMushafPages = renderMushafPages;
window.scrollToMushafAyah = scrollToMushafAyah;