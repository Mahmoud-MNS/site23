const params = new URLSearchParams(window.location.search);
const surahId = Number(params.get("id")) || 1;
const listenMode = params.get("listen") === "1";

document.body.classList.add(`surah-${surahId}`);

const surahTitle = document.getElementById("surahTitle");
const surahType = document.getElementById("surahType");
const surahMeta = document.getElementById("surahMeta");
const ayahsBox = document.getElementById("ayahsBox");
const bismillah = document.getElementById("bismillah");

const prevSurah = document.getElementById("prevSurah");
const nextSurah = document.getElementById("nextSurah");

const readingProgress = document.getElementById("readingProgress");
const readingProgressBar = document.getElementById("readingProgressBar");

const prevSurahBtn = document.getElementById("prevSurahBtn");
const nextSurahBtn = document.getElementById("nextSurahBtn");
const goToAyahInput = document.getElementById("goToAyahInput");
const goToAyahBtn = document.getElementById("goToAyahBtn");

const readerToolPanel = document.getElementById("readerToolPanel");
const toolPanelTitle = document.getElementById("toolPanelTitle");
const toolPanelBody = document.getElementById("toolPanelBody");
const closeToolPanel = document.getElementById("closeToolPanel");
const sideToolButtons = document.querySelectorAll(".side-tool-btn");
const navbar = document.querySelector(".navbar");

let currentFontSize = 1.65;
let loadedAyahs = [];
let currentSurahName = "";
let currentSearchValue = "";

let selectedReciter = "abdulbasit";
let surahAudio = null;
let playAudioBtn = null;

const reciters = {
  abdulbasit: "https://server7.mp3quran.net/basit",
  minshawi: "https://server10.mp3quran.net/minsh",
  husary: "https://server13.mp3quran.net/husr",
  maher: "https://server12.mp3quran.net/maher",
  dosari: "https://server11.mp3quran.net/yasser"
};

const reciterNames = {
  abdulbasit: "عبد الباسط عبد الصمد",
  minshawi: "محمد صديق المنشاوي",
  husary: "محمود خليل الحصري",
  maher: "ماهر المعيقلي",
  dosari: "ياسر الدوسري"
};

function normalizeArabic(text) {
  return text
    .toString()
    .normalize("NFD")
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ـ/g, "")
    .replace(/[^\u0600-\u06FF0-9\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function escapeHTML(text) {
  return text
    .toString()
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function highlightText(text, searchValue) {
  if (!searchValue || !searchValue.trim()) {
    return escapeHTML(text);
  }

  const rawValue = searchValue.trim();
  const normalizedValue = normalizeArabic(rawValue);

  if (!normalizedValue) {
    return escapeHTML(text);
  }

  const words = text.split(/(\s+)/);

  return words.map((word) => {
    const normalizedWord = normalizeArabic(word);

    if (normalizedWord.includes(normalizedValue)) {
      return `<span class="search-highlight">${escapeHTML(word)}</span>`;
    }

    return escapeHTML(word);
  }).join("");
}

async function fetchWithTimeout(url, timeout = 10000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      cache: "no-store"
    });

    clearTimeout(timer);
    return response;
  } catch (error) {
    clearTimeout(timer);
    throw error;
  }
}

function removeBismillahFromFirstAyah(text) {
  return text
    .replace(/^بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ\s*/, "")
    .replace(/^بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ\s*/, "")
    .replace(/^بسم الله الرحمن الرحيم\s*/, "")
    .trim();
}

function updateFontSize() {
  if (ayahsBox) {
    ayahsBox.style.fontSize = `${currentFontSize}rem`;
  }
}

function getAudioUrl() {
  const audioId = String(surahId).padStart(3, "0");
  return `${reciters[selectedReciter]}/${audioId}.mp3`;
}

function resetAudioButton() {
  if (playAudioBtn) {
    playAudioBtn.textContent = "▶ تشغيل التلاوة";
  }
}

function loadAudioForCurrentReciter() {
  if (!surahAudio) return;

  surahAudio.pause();
  surahAudio.src = getAudioUrl();
  surahAudio.load();
  resetAudioButton();
}

function closePanel() {
  if (readerToolPanel) {
    readerToolPanel.classList.remove("open");
  }
}

function scrollToAyah(ayahNumber) {
  const ayahElement =
    document.getElementById(`ayah-${ayahNumber}`) ||
    document.querySelector(`.ayah[data-ayah="${ayahNumber}"]`);

  if (!ayahElement) return;

  ayahElement.scrollIntoView({
    behavior: "smooth",
    block: "center"
  });

  ayahElement.classList.add("ayah-focus");
  ayahElement.classList.add("active-ayah");

  setTimeout(() => {
    ayahElement.classList.remove("ayah-focus");
    ayahElement.classList.remove("active-ayah");
  }, 1800);

  closePanel();
}

function setupGoToAyah() {
  if (!goToAyahInput || !goToAyahBtn) return;

  goToAyahBtn.addEventListener("click", () => {
    const ayahNumber = Number(goToAyahInput.value);

    if (
      Number.isInteger(ayahNumber) &&
      ayahNumber >= 1 &&
      ayahNumber <= loadedAyahs.length
    ) {
      renderAyahs(loadedAyahs);

      if (window.renderMushafPages) {
        window.renderMushafPages(loadedAyahs, currentSurahName, surahId);
      }

      setTimeout(() => {
        if (
          document.body.classList.contains("mushaf-view") &&
          window.scrollToMushafAyah
        ) {
          window.scrollToMushafAyah(ayahNumber);
        } else {
          scrollToAyah(ayahNumber);
        }
      }, 120);
    }
  });

  goToAyahInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      goToAyahBtn.click();
    }
  });
}

function setupBottomNavigation() {
  if (prevSurahBtn) {
    if (surahId > 1) {
      prevSurahBtn.addEventListener("click", () => {
        window.location.href = `surah.html?id=${surahId - 1}`;
      });
    } else {
      prevSurahBtn.disabled = true;
    }
  }

  if (nextSurahBtn) {
    if (surahId < 114) {
      nextSurahBtn.addEventListener("click", () => {
        window.location.href = `surah.html?id=${surahId + 1}`;
      });
    } else {
      nextSurahBtn.disabled = true;
    }
  }
}

function showFloatingSearchMessage(text) {
  const oldMessage = document.querySelector(".floating-search-message");
  if (oldMessage) oldMessage.remove();

  const message = document.createElement("div");
  message.className = "floating-search-message";
  message.textContent = text;

  document.body.appendChild(message);

  setTimeout(() => {
    message.classList.add("show");
  }, 10);

  setTimeout(() => {
    message.classList.remove("show");
    setTimeout(() => message.remove(), 250);
  }, 1800);
}

function buttonUpdateModeText(icon, label) {
  const modeBtn = document.querySelector('.side-tool-btn[data-panel="mode"]');

  if (!modeBtn) return;

  const iconSpan = modeBtn.querySelector("span");
  const labelSmall = modeBtn.querySelector("small");

  if (iconSpan) iconSpan.textContent = icon;
  if (labelSmall) labelSmall.textContent = label;
}

function openToolPanel(type) {
  if (!readerToolPanel || !toolPanelTitle || !toolPanelBody) return;

  readerToolPanel.classList.add("open");

  if (type === "font") {
    toolPanelTitle.textContent = "حجم الخط";

    toolPanelBody.innerHTML = `
      <button id="panelIncreaseFont" type="button">تكبير الخط</button>
      <button id="panelDecreaseFont" type="button">تصغير الخط</button>
    `;

    document.getElementById("panelIncreaseFont").addEventListener("click", () => {
      currentFontSize += 0.12;
      updateFontSize();
    });

    document.getElementById("panelDecreaseFont").addEventListener("click", () => {
      if (currentFontSize > 1.1) {
        currentFontSize -= 0.12;
        updateFontSize();
      }
    });
  }

  if (type === "search") {
    toolPanelTitle.textContent = "البحث والانتقال";

    toolPanelBody.innerHTML = `
      <input id="panelSurahSearch" type="text" placeholder="ابحث بكلمة أو اكتب رقم آية..." />
      <button id="clearSearchBtn" type="button">مسح البحث</button>
    `;

    const searchInput = document.getElementById("panelSurahSearch");
    const clearSearchBtn = document.getElementById("clearSearchBtn");

    searchInput.value = currentSearchValue;

    searchInput.addEventListener("input", () => {
      const rawValue = searchInput.value.trim();
      const value = normalizeArabic(rawValue);
      currentSearchValue = rawValue;

      if (!value) {
        currentSearchValue = "";
        renderAyahs(loadedAyahs);
        return;
      }

      const requestedAyah = Number(rawValue);

      if (
        Number.isInteger(requestedAyah) &&
        requestedAyah >= 1 &&
        requestedAyah <= loadedAyahs.length
      ) {
        currentSearchValue = "";
        renderAyahs(loadedAyahs);
        setTimeout(() => scrollToAyah(requestedAyah), 80);
        return;
      }

      const filtered = loadedAyahs.filter((ayah) => {
  return ayah.searchText.includes(value);
});

if (filtered.length === 0) {
  currentSearchValue = "";
  renderAyahs(loadedAyahs);
  showFloatingSearchMessage("لا توجد نتيجة داخل هذه السورة.");
  return;
}

renderAyahs(filtered);
    });

    clearSearchBtn.addEventListener("click", () => {
      searchInput.value = "";
      currentSearchValue = "";
      renderAyahs(loadedAyahs);
      searchInput.focus();
    });

    setTimeout(() => searchInput.focus(), 100);
  }

  if (type === "audio") {
    toolPanelTitle.textContent = "الاستماع للتلاوة";

    toolPanelBody.innerHTML = `
      <div class="lux-reciter">
        <button id="reciterPickerBtn" class="lux-reciter-btn" type="button">
          <span class="lux-reciter-label">القارئ المختار</span>
          <strong id="selectedReciterName">${reciterNames[selectedReciter]}</strong>
          <em>⌄</em>
        </button>

        <div id="reciterMenu" class="lux-reciter-menu">
          ${Object.keys(reciterNames).map((key) => `
            <button class="lux-reciter-option ${key === selectedReciter ? "active" : ""}" type="button" data-reciter="${key}">
              <span>${reciterNames[key]}</span>
              <b>✓</b>
            </button>
          `).join("")}
        </div>
      </div>

      <button id="panelPlayAudioBtn" type="button">▶ تشغيل التلاوة</button>
      <audio id="panelSurahAudio" controls></audio>
    `;

    const reciterPickerBtn = document.getElementById("reciterPickerBtn");
    const reciterMenu = document.getElementById("reciterMenu");
    const selectedReciterName = document.getElementById("selectedReciterName");

    playAudioBtn = document.getElementById("panelPlayAudioBtn");
    surahAudio = document.getElementById("panelSurahAudio");

    loadAudioForCurrentReciter();

    reciterPickerBtn.addEventListener("click", () => {
      reciterMenu.classList.toggle("open");
    });

    document.querySelectorAll(".lux-reciter-option").forEach((option) => {
      option.addEventListener("click", () => {
        selectedReciter = option.dataset.reciter;
        selectedReciterName.textContent = reciterNames[selectedReciter];

        document.querySelectorAll(".lux-reciter-option").forEach((btn) => {
          btn.classList.remove("active");
        });

        option.classList.add("active");
        reciterMenu.classList.remove("open");

        loadAudioForCurrentReciter();
      });
    });

    playAudioBtn.addEventListener("click", async () => {
      try {
        if (surahAudio.paused) {
          await surahAudio.play();
          playAudioBtn.textContent = "⏸ إيقاف التلاوة";
        } else {
          surahAudio.pause();
          resetAudioButton();
        }
      } catch (error) {
        playAudioBtn.textContent = "تعذر التشغيل";
        setTimeout(resetAudioButton, 1500);
      }
    });

    surahAudio.addEventListener("play", () => {
      playAudioBtn.textContent = "⏸ إيقاف التلاوة";
    });

    surahAudio.addEventListener("pause", resetAudioButton);
    surahAudio.addEventListener("ended", resetAudioButton);
  }

  if (type === "mode") {
  const isNightMode = document.body.classList.contains("reading-mode");

  if (isNightMode) {
    document.body.classList.remove("reading-mode");
    buttonUpdateModeText("☾", "ليل");
  } else {
    document.body.classList.add("reading-mode");
    buttonUpdateModeText("☀", "طبيعي");
  }

  closePanel();
}
}

sideToolButtons.forEach((button) => {
  button.addEventListener("click", () => {
    openToolPanel(button.dataset.panel);
  });
});

if (closeToolPanel) {
  closeToolPanel.addEventListener("click", closePanel);
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closePanel();
});

function saveLastRead(ayahNumber, ayahText) {
  localStorage.setItem(
    "minhajLastRead",
    JSON.stringify({
      surahId,
      surahName: currentSurahName,
      ayahNumber,
      ayahText,
      savedAt: new Date().toISOString()
    })
  );
}

async function shareAyah(ayahNumber, ayahText) {
  const text = `${ayahText} ﴿${ayahNumber}﴾\n\nسورة ${currentSurahName} - الآية ${ayahNumber}\nمن موقع منهاج`;

  if (navigator.share) {
    await navigator.share({
      title: `سورة ${currentSurahName}`,
      text
    });
  } else {
    await navigator.clipboard.writeText(text);
    alert("تم نسخ الآية لأن المشاركة غير مدعومة على هذا الجهاز.");
  }
}

function openShareSheet(ayahNumber, ayahText) {
  const oldSheet = document.querySelector(".share-sheet-overlay");
  if (oldSheet) oldSheet.remove();

  const overlay = document.createElement("div");
  overlay.className = "share-sheet-overlay";

  overlay.innerHTML = `
    <div class="share-sheet">
      <div class="share-sheet-handle"></div>

      <div class="share-sheet-head">
        <span>مشاركة الآية</span>
        <h3>اختر طريقة المشاركة</h3>
        <p>يمكنك مشاركة الآية كنص مباشر أو كصورة فاخرة من تصميم منهاج.</p>
      </div>

      <div class="share-sheet-actions">
        <button class="share-sheet-btn" id="shareTextBtn" type="button">
          <strong>مشاركة كنص</strong>
          <small>نسخ أو إرسال الآية كنص</small>
        </button>

        <button class="share-sheet-btn" id="shareImageBtn" type="button">
          <strong>مشاركة كصورة</strong>
          <small>تحميل صورة أنيقة للآية</small>
        </button>

        <button class="share-sheet-cancel" id="shareCancelBtn" type="button">
          إلغاء
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);

  setTimeout(() => {
    overlay.classList.add("show");
  }, 20);

  function closeSheet() {
    overlay.classList.remove("show");
    setTimeout(() => overlay.remove(), 220);
  }

  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) {
      closeSheet();
    }
  });

  document.getElementById("shareTextBtn").addEventListener("click", () => {
    closeSheet();
    shareAyah(ayahNumber, ayahText);
  });

  document.getElementById("shareImageBtn").addEventListener("click", () => {
    closeSheet();
    createAyahImage(ayahNumber, ayahText);
  });

  document.getElementById("shareCancelBtn").addEventListener("click", closeSheet);
}

function renderAyahs(ayahs) {
  ayahsBox.innerHTML = "";

  ayahs.forEach((ayah) => {
    const ayahElement = document.createElement("div");
    ayahElement.className = "ayah";
    ayahElement.dataset.ayah = ayah.numberInSurah;
    ayahElement.id = `ayah-${ayah.numberInSurah}`;

    ayahElement.innerHTML = `
      <p>
        <span class="ayah-text">${highlightText(ayah.cleanText, currentSearchValue)}</span>
        <strong>﴿${ayah.numberInSurah}﴾</strong>
      </p>

      <div class="ayah-actions">
        <button class="copy-ayah" type="button">نسخ الآية</button>
        <button class="share-ayah" type="button">مشاركة</button>
        <button class="tafsir-ayah" type="button">تفسير</button>
      </div>
    `;

    ayahElement.addEventListener("mouseenter", () => {
      saveLastRead(ayah.numberInSurah, ayah.cleanText);
    });

    ayahElement.addEventListener("click", () => {
      saveLastRead(ayah.numberInSurah, ayah.cleanText);
    });

    ayahsBox.appendChild(ayahElement);

    const copyBtn = ayahElement.querySelector(".copy-ayah");
    const shareBtn = ayahElement.querySelector(".share-ayah");
    const tafsirBtn = ayahElement.querySelector(".tafsir-ayah");

    copyBtn.addEventListener("click", (e) => {
      e.stopPropagation();

      navigator.clipboard.writeText(`${ayah.cleanText} ﴿${ayah.numberInSurah}﴾`);

      copyBtn.textContent = "تم النسخ";
      setTimeout(() => {
        copyBtn.textContent = "نسخ الآية";
      }, 1200);
    });

    shareBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      openShareSheet(ayah.numberInSurah, ayah.cleanText);
    });

    tafsirBtn.addEventListener("click", (e) => {
  e.stopPropagation();

  saveLastRead(ayah.numberInSurah, ayah.cleanText);

  sessionStorage.setItem(
    "minhajReadingPosition",
    JSON.stringify({
      surahId,
      scrollY: window.scrollY
    })
  );

  window.location.href = `tafsir.html?id=${surahId}&ayah=${ayah.numberInSurah}`;
});
  });

  updateFontSize();
}

if (prevSurah) {
  if (surahId > 1) {
    prevSurah.href = `surah.html?id=${surahId - 1}`;
  } else {
    prevSurah.classList.add("disabled");
    prevSurah.removeAttribute("href");
  }
}

if (nextSurah) {
  if (surahId < 114) {
    nextSurah.href = `surah.html?id=${surahId + 1}`;
  } else {
    nextSurah.classList.add("disabled");
    nextSurah.removeAttribute("href");
  }
}

setupBottomNavigation();
setupGoToAyah();

window.addEventListener("scroll", () => {
  const scrollTop = window.scrollY;
  const pageHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = pageHeight > 0 ? (scrollTop / pageHeight) * 100 : 0;

  if (readingProgressBar) {
    readingProgressBar.style.width = `${progress}%`;
  }

  if (readingProgress) {
    readingProgress.style.width = `${progress}%`;
  }

  if (document.body.classList.contains("surah-page") && navbar) {
    if (window.scrollY > 180) {
        navbar.classList.add("hide-on-read");
    } else {
        navbar.classList.remove("hide-on-read");
    }
}
});

async function loadSurah() {
  try {
    if (!ayahsBox) return;

    ayahsBox.innerHTML = "جاري تحميل السورة...";

    const url = `https://api.alquran.cloud/v1/surah/${surahId}/quran-uthmani`;
    const response = await fetchWithTimeout(url, 10000);
    const result = await response.json();

    if (!result || !result.data || !result.data.ayahs) {
      ayahsBox.innerHTML = "تعذر تحميل السورة.";
      return;
    }

    const surah = result.data;
    currentSurahName = surah.name.replace("سُورَةُ ", "").replace("سورة ", "");

    document.title = `${surah.name} | منهاج`;

    if (surahTitle) surahTitle.textContent = surah.name;
    if (surahType) surahType.textContent = surah.revelationType === "Meccan" ? "مكية" : "مدنية";
    if (surahMeta) surahMeta.textContent = `${surah.numberOfAyahs} آية`;

    if (surah.number === 9 && bismillah) {
      bismillah.style.display = "none";
    } else if (bismillah) {
      bismillah.style.display = "block";
    }

    loadedAyahs = surah.ayahs.map((ayah) => {
      let ayahText = ayah.text;

      if (surah.number !== 9 && ayah.numberInSurah === 1) {
        ayahText = removeBismillahFromFirstAyah(ayahText);
      }

      return {
        ...ayah,
        cleanText: ayahText,
        searchText: normalizeArabic(ayahText)
      };
    });

    renderAyahs(loadedAyahs);
    if (window.renderMushafPages) {
    window.renderMushafPages(loadedAyahs, currentSurahName, surahId);
    }if (window.renderMushafPages) {
  await window.renderMushafPages(loadedAyahs, currentSurahName, surahId);
}

   const goAyah = Number(params.get("go"));
const returnMode = params.get("return");

if (
  Number.isInteger(goAyah) &&
  goAyah >= 1 &&
  goAyah <= loadedAyahs.length
) {
  setTimeout(() => {
    if (
  document.body.classList.contains("mushaf-view") &&
  window.scrollToMushafAyah
) {
  window.scrollToMushafAyah(goAyah);

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      window.scrollToMushafAyah(goAyah);
    });
  });

} else {
  scrollToAyah(goAyah);
}
  }, returnMode === "1" ? 350 : 500);
}

    

    if (listenMode) {
      openToolPanel("audio");
    }
  } catch (error) {
    ayahsBox.innerHTML = `
      <div class="no-ayah-result">
        تعذر تحميل السورة حاليًا. تأكد من الإنترنت ثم حدّث الصفحة.
      </div>
    `;
    console.error("Surah loading error:", error);
  }
}

loadSurah();


function createAyahImage(ayahNumber, ayahText) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");

  canvas.width = 1200;
  canvas.height = 800;

  const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  gradient.addColorStop(0, "#06110d");
  gradient.addColorStop(0.55, "#0b1d17");
  gradient.addColorStop(1, "#07130f");

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = "rgba(242,217,139,0.45)";
  ctx.lineWidth = 4;
  roundRect(ctx, 55, 55, canvas.width - 110, canvas.height - 110, 42);
  ctx.stroke();

  ctx.fillStyle = "#f2d98b";
  ctx.font = "bold 46px Cairo";
  ctx.textAlign = "center";
  ctx.fillText("منهاج", canvas.width / 2, 125);

  ctx.fillStyle = "#f4f1e8";
  ctx.font = "bold 54px Amiri";
  drawWrappedText(ctx, `${ayahText} ﴿${ayahNumber}﴾`, canvas.width / 2, 310, 980, 88);

  ctx.fillStyle = "#5dd39e";
  ctx.font = "bold 32px Cairo";
  ctx.fillText(`سورة ${currentSurahName} - الآية ${ayahNumber}`, canvas.width / 2, 675);

  const link = document.createElement("a");
  link.download = `minhaj-${currentSurahName}-${ayahNumber}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(" ");
  let line = "";
  const lines = [];

  words.forEach((word) => {
    const testLine = line + word + " ";
    const metrics = ctx.measureText(testLine);

    if (metrics.width > maxWidth && line !== "") {
      lines.push(line);
      line = word + " ";
    } else {
      line = testLine;
    }
  });

  lines.push(line);

  const startY = y - ((lines.length - 1) * lineHeight) / 2;

  lines.forEach((lineText, index) => {
    ctx.fillText(lineText.trim(), x, startY + index * lineHeight);
  });
}

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}