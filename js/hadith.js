const hadithSearch = document.getElementById("hadithSearch");
const hadithBooksList = document.getElementById("hadithBooksList");
const hadithChaptersGrid = document.getElementById("hadithChaptersGrid");
const hadithGrid = document.getElementById("hadithGrid");
const selectedBookIcon = document.getElementById("selectedBookIcon");
const selectedBookTitle = document.getElementById("selectedBookTitle");
const selectedBookDesc = document.getElementById("selectedBookDesc");
const selectedChapterTitle = document.getElementById("selectedChapterTitle");
const hadithResultsSection = document.getElementById("hadithResultsSection");
const clearHadithSelection = document.getElementById("clearHadithSelection");

let currentResults = [];

const books = [
  {
    id: "prayer",
    title: "الصلاة",
    icon: "🕌",
    desc: "ابحث في أحاديث الصلاة مع تفاصيل الراوي والمحدث والمصدر والحكم.",
    searches: ["فضل الصلاة", "صلاة الجماعة", "الخشوع في الصلاة", "السنن الرواتب"]
  },
  {
    id: "faith",
    title: "الإيمان",
    icon: "☝️",
    desc: "أحاديث الإيمان والعقيدة والإخلاص.",
    searches: ["الإيمان", "الإخلاص", "أركان الإسلام", "التوحيد"]
  },
  {
    id: "quran",
    title: "القرآن",
    icon: "📖",
    desc: "أحاديث فضل القرآن وتلاوته وتعلمه.",
    searches: ["فضل القرآن", "تعلم القرآن", "تلاوة القرآن", "خيركم من تعلم القرآن"]
  },
  {
    id: "dua",
    title: "الدعاء",
    icon: "🤲",
    desc: "أحاديث الدعاء وآدابه وفضله.",
    searches: ["الدعاء", "فضل الدعاء", "آداب الدعاء", "إجابة الدعاء"]
  },
  {
    id: "morals",
    title: "الأخلاق",
    icon: "🌿",
    desc: "أحاديث حسن الخلق وحفظ اللسان.",
    searches: ["حسن الخلق", "حفظ اللسان", "الصدق", "الحياء"]
  }
];

let activeBook = books[0];

function renderBooks() {
  hadithBooksList.innerHTML = books.map(book => `
    <button class="mh-book ${book.id === activeBook.id ? "active" : ""}" data-book="${book.id}" type="button">
      <span>${book.icon}</span>
      <div>
        <strong>${book.title}</strong>
        <small>${book.searches.length} تصنيفات بحث</small>
      </div>
    </button>
  `).join("");

  document.querySelectorAll(".mh-book").forEach(btn => {
    btn.addEventListener("click", () => {
      activeBook = books.find(book => book.id === btn.dataset.book);
      hideResults();
      renderBooks();
      renderChapters();
    });
  });
}

function renderChapters() {
  selectedBookIcon.textContent = activeBook.icon;
  selectedBookTitle.textContent = activeBook.title;
  selectedBookDesc.textContent = activeBook.desc;

  hadithChaptersGrid.innerHTML = activeBook.searches.map(term => `
    <button class="mh-chapter" type="button" data-search="${term}">
      <strong>${term}</strong>
      <p>عرض نتائج موثقة لهذا الموضوع.</p>
      <span>بحث الآن</span>
    </button>
  `).join("");

  document.querySelectorAll(".mh-chapter").forEach(btn => {
    btn.addEventListener("click", () => {
      hadithSearch.value = btn.dataset.search;
      searchDorar(btn.dataset.search);
    });
  });
}

function dorarJsonp(searchText) {
  return new Promise((resolve, reject) => {
    if (typeof $ === "undefined") {
      reject(new Error("jQuery غير محمل. تأكد أن رابط jQuery موجود قبل hadith.js في hadith.html"));
      return;
    }

    $.getJSON(
      "https://dorar.net/dorar_api.json?skey=" + encodeURIComponent(searchText) + "&callback=?",
      function (data) {
        resolve(data);
      }
    ).fail(function () {
      reject(new Error("تعذر جلب النتائج."));
    });
  });
}

async function searchDorar(term) {
  const query = term.trim();

  if (!query) {
    hideResults();
    return;
  }

  selectedChapterTitle.textContent = `نتائج البحث: ${query}`;
  showResults();

  hadithGrid.innerHTML = `
    <div class="mh-empty">
      <strong>جاري البحث...</strong>
      <p>يتم جلب النتائج الآن.</p>
    </div>
  `;

  try {
    const data = await dorarJsonp(query);
    const results = Array.isArray(data.ahadith) ? data.ahadith : [];

    currentResults = results
      .map((item, index) => parseDorarResult(item.th, index + 1))
      .filter(item => item.text && item.text !== "غير مذكور");

    hadithGrid.innerHTML = currentResults.length
      ? currentResults.map(renderHadithCard).join("")
      : `
        <div class="mh-empty">
          <strong>لا توجد نتائج</strong>
          <p>جرّب كلمة أخرى.</p>
        </div>
      `;
  } catch (error) {
    hadithGrid.innerHTML = `
      <div class="mh-error">
        حدث خطأ أثناء جلب النتائج.
      </div>
    `;
    console.error(error);
  }
}

function parseDorarResult(html, id) {
  const clean = htmlToText(html);

  return {
    id,
    rawHtml: html,
    title: extractTitle(clean),
    text: extractHadithText(clean),
    narrator: extractField(clean, "الراوي"),
    muhaddith: extractField(clean, "المحدث"),
    source: extractField(clean, "المصدر"),
    grade: extractField(clean, "خلاصة حكم المحدث"),
    takhreej: extractField(clean, "التخريج"),
    dorarText: clean
  };
}

function htmlToText(html) {
  const box = document.createElement("div");
  box.innerHTML = html;

  return box.textContent
    .replace(/\s+/g, " ")
    .replace(/الراوي\s*:/g, "\nالراوي:")
    .replace(/المحدث\s*:/g, "\nالمحدث:")
    .replace(/المصدر\s*:/g, "\nالمصدر:")
    .replace(/الصفحة أو الرقم\s*:/g, "\nالصفحة أو الرقم:")
    .replace(/خلاصة حكم المحدث\s*:/g, "\nخلاصة حكم المحدث:")
    .replace(/أحاديث مشابهة/g, "")
    .replace(/توضيح حكم المحدث\s*:/g, "\nتوضيح حكم المحدث:")
    .replace(/التخريج\s*:/g, "\nالتخريج:")
    .trim();
}

function extractField(text, label) {
  const labels = [
    "الراوي",
    "المحدث",
    "المصدر",
    "الصفحة أو الرقم",
    "خلاصة حكم المحدث",
    "توضيح حكم المحدث",
    "التخريج"
  ];

  const nextLabels = labels.filter(item => item !== label).join("|");
  const regex = new RegExp(`${label}\\s*:\\s*(.*?)(?=\\n(?:${nextLabels})\\s*:|$)`);
  const match = text.match(regex);

  return match ? match[1].trim() : "غير مذكور";
}

function extractHadithText(text) {
  const beforeNarrator = text.split(/\nالراوي\s*:/)[0].trim();
  return beforeNarrator || "غير مذكور";
}

function extractTitle(text) {
  const hadithText = extractHadithText(text);
  return hadithText.length > 70 ? hadithText.slice(0, 70) + "..." : hadithText;
}

function renderHadithCard(hadith) {
  return `
    <article class="mh-hadith-card">
      <h3>${hadith.title}</h3>

      <p class="mh-hadith-text">${hadith.text}</p>

      <div class="mh-meta">
        <div>
          <strong>الراوي</strong>
          <span>${hadith.narrator}</span>
        </div>

        <div>
          <strong>المحدث</strong>
          <span>${hadith.muhaddith}</span>
        </div>

        <div>
          <strong>المصدر</strong>
          <span>${hadith.source}</span>
        </div>

        <div class="mh-grade">
          <strong>خلاصة حكم المحدث</strong>
          <span>${hadith.grade}</span>
        </div>

        <div>
          <strong>التخريج</strong>
          <span>${hadith.takhreej}</span>
        </div>
      </div>

      <div class="mh-actions mh-actions-two">
        <button onclick="copyHadith(${hadith.id})" type="button">نسخ</button>
        <button onclick="shareHadith(${hadith.id})" type="button">مشاركة</button>
      </div>
    </article>
  `;
}

function findHadith(id) {
  return currentResults.find(item => Number(item.id) === Number(id));
}

function copyHadith(id) {
  const hadith = findHadith(id);
  if (!hadith) return;

  navigator.clipboard.writeText(formatHadith(hadith));
  showMessage("تم نسخ الحديث.");
}

async function shareHadith(id) {
  const hadith = findHadith(id);
  if (!hadith) return;

  const text = formatHadith(hadith);

  if (navigator.share) {
    await navigator.share({ title: "حديث", text });
  } else {
    await navigator.clipboard.writeText(text);
    showMessage("تم نسخ الحديث.");
  }
}

function formatHadith(hadith) {
  return `${hadith.text}

الراوي: ${hadith.narrator}
المحدث: ${hadith.muhaddith}
المصدر: ${hadith.source}
خلاصة حكم المحدث: ${hadith.grade}
التخريج: ${hadith.takhreej}`;
}

function showResults() {
  hadithResultsSection.classList.remove("mh-hidden");
  hadithResultsSection.scrollIntoView({ behavior: "smooth", block: "start" });
}

function hideResults() {
  hadithResultsSection.classList.add("mh-hidden");
  hadithGrid.innerHTML = "";
}

function showMessage(text) {
  const old = document.querySelector(".hadith-message");
  if (old) old.remove();

  const msg = document.createElement("div");
  msg.className = "hadith-message";
  msg.textContent = text;
  document.body.appendChild(msg);

  setTimeout(() => msg.classList.add("show"), 10);
  setTimeout(() => {
    msg.classList.remove("show");
    setTimeout(() => msg.remove(), 250);
  }, 1500);
}

hadithSearch.addEventListener("keydown", event => {
  if (event.key === "Enter") {
    searchDorar(hadithSearch.value);
  }
});

let searchTimer;
hadithSearch.addEventListener("input", () => {
  clearTimeout(searchTimer);

  if (!hadithSearch.value.trim()) {
    hideResults();
    return;
  }

  searchTimer = setTimeout(() => {
    searchDorar(hadithSearch.value);
  }, 700);
});

clearHadithSelection.addEventListener("click", hideResults);

renderBooks();
renderChapters();