const params = new URLSearchParams(window.location.search);
const surahId = Number(params.get("id")) || 1;
const targetAyah = Number(params.get("ayah")) || 1;

const tafsirSurahTitle = document.getElementById("tafsirSurahTitle");
const tafsirSelect = document.getElementById("tafsirSelect");
const ayahSelect = document.getElementById("ayahSelect");
const tafsirAyahsList = document.getElementById("tafsirAyahsList");

const selectedAyahTitle = document.getElementById("selectedAyahTitle");
const selectedTafsirName = document.getElementById("selectedTafsirName");
const selectedAyahText = document.getElementById("selectedAyahText");
const tafsirText = document.getElementById("tafsirText");
const copyTafsirBtn = document.getElementById("copyTafsirBtn");

let currentSurah = null;
let currentAyahNumber = targetAyah;
let currentAyahText = "";
let currentTafsirText = "";

const tafsirNames = {
  "ar-tafsir-muyassar": "التفسير الميسر",
  "ar-tafsir-al-jalalayn": "تفسير الجلالين",
  "ar-tafsir-al-tabari": "تفسير الطبري",
  "ar-tafsir-al-baghawi": "تفسير البغوي",
  "ar-tafsir-al-wasit": "التفسير الوسيط"
};

function cleanTitleArabic(text) {
  return text
    .toString()
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "")
    .replace(/ٱ/g, "ا")
    .replace(/ـ/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function removeBismillahFromFirstAyah(text) {
  return text
    .replace(/^بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ\s*/, "")
    .replace(/^بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ\s*/, "")
    .replace(/^بسم الله الرحمن الرحيم\s*/, "")
    .trim();
}

function setLoading(message = "جاري التحميل...") {
  tafsirText.textContent = message;
}

function getSelectedTafsirSlug() {
  return tafsirSelect.value;
}

function getSelectedTafsirName() {
  return tafsirNames[getSelectedTafsirSlug()] || "التفسير";
}

function setActiveAyah(ayahNumber) {
  document.querySelectorAll(".tafsir-ayah-item").forEach((button) => {
    button.classList.remove("active", "tafsir-focus");

    if (Number(button.dataset.ayah) === Number(ayahNumber)) {
      button.classList.add("active", "tafsir-focus");

      setTimeout(() => {
        button.scrollIntoView({
          behavior: "smooth",
          block: "center"
        });
      }, 250);

      setTimeout(() => {
        button.classList.remove("tafsir-focus");
      }, 1800);
    }
  });
}

async function loadSurahAyahs() {
  try {
    tafsirAyahsList.innerHTML = "جاري تحميل الآيات...";

    const response = await fetch(`https://api.alquran.cloud/v1/surah/${surahId}/quran-uthmani`);
    const result = await response.json();

    if (!result.data) {
      tafsirAyahsList.innerHTML = "تعذر تحميل آيات السورة.";
      return;
    }

    currentSurah = result.data;

    const cleanSurahName = cleanTitleArabic(currentSurah.name);

    document.title = `تفسير ${cleanSurahName} | منهاج`;
    tafsirSurahTitle.textContent = `تفسير ${cleanSurahName}`;

    tafsirAyahsList.innerHTML = "";
    ayahSelect.innerHTML = "";

    currentSurah.ayahs.forEach((ayah) => {
      let ayahText = ayah.text;

      if (currentSurah.number !== 9 && ayah.numberInSurah === 1) {
        ayahText = removeBismillahFromFirstAyah(ayahText);
      }

      const option = document.createElement("option");
      option.value = ayah.numberInSurah;
      option.textContent = `الآية ${ayah.numberInSurah}`;
      ayahSelect.appendChild(option);

      const ayahButton = document.createElement("button");
      ayahButton.className = "tafsir-ayah-item";
      ayahButton.dataset.ayah = ayah.numberInSurah;
      ayahButton.dataset.text = ayahText;
      ayahButton.id = `tafsir-ayah-${ayah.numberInSurah}`;

      ayahButton.innerHTML = `
        <span>${ayahText}</span>
        <strong>﴿${ayah.numberInSurah}﴾</strong>
      `;

      ayahButton.addEventListener("click", () => {
        selectAyah(ayah.numberInSurah, ayahText, true);
      });

      tafsirAyahsList.appendChild(ayahButton);
    });

    const ayahToOpen =
      targetAyah >= 1 && targetAyah <= currentSurah.ayahs.length
        ? targetAyah
        : 1;

    const selectedAyah = currentSurah.ayahs.find(
      (ayah) => ayah.numberInSurah === ayahToOpen
    );

    let selectedText = selectedAyah.text;

    if (currentSurah.number !== 9 && ayahToOpen === 1) {
      selectedText = removeBismillahFromFirstAyah(selectedText);
    }

    await selectAyah(ayahToOpen, selectedText, true);
  } catch (error) {
    tafsirAyahsList.innerHTML = "حدث خطأ أثناء تحميل السورة.";
  }
}

async function selectAyah(ayahNumber, ayahText, updateUrl = false) {
  currentAyahNumber = ayahNumber;
  currentAyahText = ayahText;

  ayahSelect.value = ayahNumber;

  selectedAyahTitle.innerHTML = `
    <span>الآية ${ayahNumber}</span>
    <a href="surah.html?id=${surahId}&go=${ayahNumber}&return=1" class="open-surah-btn">
      <span class="open-surah-icon">↩</span>
      <span>إستكمال القراءة</span>
    </a>
  `;

  selectedTafsirName.textContent = getSelectedTafsirName();
  selectedAyahText.textContent = `${ayahText} ﴿${ayahNumber}﴾`;

  setActiveAyah(ayahNumber);

  if (updateUrl) {
    const newUrl = `tafsir.html?id=${surahId}&ayah=${ayahNumber}`;
    window.history.replaceState(null, "", newUrl);
  }

  await loadTafsir();
}

async function loadTafsir() {
  try {
    setLoading("جاري تحميل التفسير...");

    const tafsirSlug = getSelectedTafsirSlug();
    const url = `https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@main/tafsir/${tafsirSlug}/${surahId}/${currentAyahNumber}.json`;

    const response = await fetch(url);

    if (!response.ok) {
      tafsirText.textContent = "تعذر تحميل هذا التفسير لهذه الآية. جرّب تفسيرًا آخر.";
      return;
    }

    const data = await response.json();

    currentTafsirText =
      data.text ||
      data.tafsir ||
      data.content ||
      "لم يتم العثور على نص التفسير.";

    tafsirText.innerHTML = currentTafsirText;
  } catch (error) {
    tafsirText.textContent = "حدث خطأ أثناء تحميل التفسير. تأكد من اتصال الإنترنت.";
  }
}

if (tafsirSelect) {
  tafsirSelect.addEventListener("change", () => {
    selectedTafsirName.textContent = getSelectedTafsirName();
    loadTafsir();
  });
}

if (ayahSelect) {
  ayahSelect.addEventListener("change", () => {
    const ayahNumber = Number(ayahSelect.value);
    const selectedAyah = currentSurah.ayahs.find(
      (ayah) => ayah.numberInSurah === ayahNumber
    );

    if (!selectedAyah) return;

    let ayahText = selectedAyah.text;

    if (currentSurah.number !== 9 && ayahNumber === 1) {
      ayahText = removeBismillahFromFirstAyah(ayahText);
    }

    selectAyah(ayahNumber, ayahText, true);
  });
}

if (copyTafsirBtn) {
  copyTafsirBtn.addEventListener("click", () => {
    const cleanSurahName = cleanTitleArabic(currentSurah.name);

    const textToCopy = `
${cleanSurahName} - الآية ${currentAyahNumber}

${currentAyahText} ﴿${currentAyahNumber}﴾

${getSelectedTafsirName()}:
${tafsirText.textContent}
    `.trim();

    navigator.clipboard.writeText(textToCopy);

    copyTafsirBtn.textContent = "تم النسخ";
    setTimeout(() => {
      copyTafsirBtn.textContent = "نسخ التفسير";
    }, 1300);
  });
}

loadSurahAyahs();