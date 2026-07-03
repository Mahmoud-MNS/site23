const surahs = [
  ["الفاتحة", "مكية", 7],
  ["البقرة", "مدنية", 286],
  ["آل عمران", "مدنية", 200],
  ["النساء", "مدنية", 176],
  ["المائدة", "مدنية", 120],
  ["الأنعام", "مكية", 165],
  ["الأعراف", "مكية", 206],
  ["الأنفال", "مدنية", 75],
  ["التوبة", "مدنية", 129],
  ["يونس", "مكية", 109],
  ["هود", "مكية", 123],
  ["يوسف", "مكية", 111],
  ["الرعد", "مدنية", 43],
  ["إبراهيم", "مكية", 52],
  ["الحجر", "مكية", 99],
  ["النحل", "مكية", 128],
  ["الإسراء", "مكية", 111],
  ["الكهف", "مكية", 110],
  ["مريم", "مكية", 98],
  ["طه", "مكية", 135],
  ["الأنبياء", "مكية", 112],
  ["الحج", "مدنية", 78],
  ["المؤمنون", "مكية", 118],
  ["النور", "مدنية", 64],
  ["الفرقان", "مكية", 77],
  ["الشعراء", "مكية", 227],
  ["النمل", "مكية", 93],
  ["القصص", "مكية", 88],
  ["العنكبوت", "مكية", 69],
  ["الروم", "مكية", 60],
  ["لقمان", "مكية", 34],
  ["السجدة", "مكية", 30],
  ["الأحزاب", "مدنية", 73],
  ["سبأ", "مكية", 54],
  ["فاطر", "مكية", 45],
  ["يس", "مكية", 83],
  ["الصافات", "مكية", 182],
  ["ص", "مكية", 88],
  ["الزمر", "مكية", 75],
  ["غافر", "مكية", 85],
  ["فصلت", "مكية", 54],
  ["الشورى", "مكية", 53],
  ["الزخرف", "مكية", 89],
  ["الدخان", "مكية", 59],
  ["الجاثية", "مكية", 37],
  ["الأحقاف", "مكية", 35],
  ["محمد", "مدنية", 38],
  ["الفتح", "مدنية", 29],
  ["الحجرات", "مدنية", 18],
  ["ق", "مكية", 45],
  ["الذاريات", "مكية", 60],
  ["الطور", "مكية", 49],
  ["النجم", "مكية", 62],
  ["القمر", "مكية", 55],
  ["الرحمن", "مدنية", 78],
  ["الواقعة", "مكية", 96],
  ["الحديد", "مدنية", 29],
  ["المجادلة", "مدنية", 22],
  ["الحشر", "مدنية", 24],
  ["الممتحنة", "مدنية", 13],
  ["الصف", "مدنية", 14],
  ["الجمعة", "مدنية", 11],
  ["المنافقون", "مدنية", 11],
  ["التغابن", "مدنية", 18],
  ["الطلاق", "مدنية", 12],
  ["التحريم", "مدنية", 12],
  ["الملك", "مكية", 30],
  ["القلم", "مكية", 52],
  ["الحاقة", "مكية", 52],
  ["المعارج", "مكية", 44],
  ["نوح", "مكية", 28],
  ["الجن", "مكية", 28],
  ["المزمل", "مكية", 20],
  ["المدثر", "مكية", 56],
  ["القيامة", "مكية", 40],
  ["الإنسان", "مدنية", 31],
  ["المرسلات", "مكية", 50],
  ["النبأ", "مكية", 40],
  ["النازعات", "مكية", 46],
  ["عبس", "مكية", 42],
  ["التكوير", "مكية", 29],
  ["الانفطار", "مكية", 19],
  ["المطففين", "مكية", 36],
  ["الانشقاق", "مكية", 25],
  ["البروج", "مكية", 22],
  ["الطارق", "مكية", 17],
  ["الأعلى", "مكية", 19],
  ["الغاشية", "مكية", 26],
  ["الفجر", "مكية", 30],
  ["البلد", "مكية", 20],
  ["الشمس", "مكية", 15],
  ["الليل", "مكية", 21],
  ["الضحى", "مكية", 11],
  ["الشرح", "مكية", 8],
  ["التين", "مكية", 8],
  ["العلق", "مكية", 19],
  ["القدر", "مكية", 5],
  ["البينة", "مدنية", 8],
  ["الزلزلة", "مدنية", 8],
  ["العاديات", "مكية", 11],
  ["القارعة", "مكية", 11],
  ["التكاثر", "مكية", 8],
  ["العصر", "مكية", 3],
  ["الهمزة", "مكية", 9],
  ["الفيل", "مكية", 5],
  ["قريش", "مكية", 4],
  ["الماعون", "مكية", 7],
  ["الكوثر", "مكية", 3],
  ["الكافرون", "مكية", 6],
  ["النصر", "مدنية", 3],
  ["المسد", "مكية", 5],
  ["الإخلاص", "مكية", 4],
  ["الفلق", "مكية", 5],
  ["الناس", "مكية", 6],
];

function normalizeArabic(text) {
  return text
    .toString()
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/[ًٌٍَُِّْ]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

const surahGrid = document.getElementById("surahGrid");
const surahSearch = document.getElementById("surahSearch");

function renderSurahs(list) {
  if (!surahGrid) return;

  surahGrid.innerHTML = "";

  list.forEach((surah) => {
    const originalIndex = surahs.indexOf(surah);
    const surahNumber = originalIndex + 1;

    const card = document.createElement("article");
    card.className = "surah-card";

    card.innerHTML = `
      <div class="surah-number">${surahNumber}</div>

      <div class="surah-info">
        <h3>${surah[0]}</h3>
        <p>${surah[1]} • ${surah[2]} آية</p>
      </div>

      <div class="surah-actions">
        <a href="surah.html?id=${surahNumber}">قراءة</a>
        <a href="surah.html?id=${surahNumber}&listen=1">استماع</a>
        <a href="tafsir.html?id=${surahNumber}">تفسير</a>
      </div>
    `;

    surahGrid.appendChild(card);
  });
}

if (surahGrid) {
  renderSurahs(surahs);
}

if (surahSearch) {
  surahSearch.addEventListener("input", () => {
    const value = normalizeArabic(surahSearch.value);

    const filteredSurahs = surahs.filter((surah, index) => {
      const surahName = normalizeArabic(surah[0]);
      const fullName = normalizeArabic("سورة " + surah[0]);
      const number = String(index + 1);
      const paddedNumber = number.padStart(3, "0");

      return (
        surahName.includes(value) ||
        fullName.includes(value) ||
        number === value ||
        paddedNumber === value
      );
    });

    renderSurahs(filteredSurahs);
  });
}

const lastReadBanner = document.getElementById("lastReadBanner");
const lastReadTitle = document.getElementById("lastReadTitle");
const lastReadText = document.getElementById("lastReadText");
const continueReadingLink = document.getElementById("continueReadingLink");

function showLastRead() {
  if (!lastReadBanner || !lastReadTitle || !lastReadText || !continueReadingLink) return;

  let lastRead = null;

  try {
    lastRead = JSON.parse(localStorage.getItem("minhajLastRead"));
  } catch (error) {
    lastRead = null;
  }

  if (!lastRead || !lastRead.surahId || !lastRead.ayahNumber) return;

  lastReadBanner.style.display = "flex";
  lastReadTitle.textContent = `سورة ${lastRead.surahName} - الآية ${lastRead.ayahNumber}`;
  lastReadText.textContent = lastRead.ayahText;
  continueReadingLink.href = `surah.html?id=${lastRead.surahId}&go=${lastRead.ayahNumber}`;
}

showLastRead();