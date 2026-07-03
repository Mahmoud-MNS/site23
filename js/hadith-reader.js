const hadithReader = document.getElementById("hadithReader");

const selectedHadith = JSON.parse(localStorage.getItem("selectedHadith"));

if (!selectedHadith) {
  hadithReader.innerHTML = `
    <div class="hadith-reader-error">
      <h1>لم يتم العثور على الحديث</h1>
      <p>ارجع إلى صفحة الأحاديث واختر حديثًا من القائمة.</p>
      <a href="hadith.html">الرجوع إلى الأحاديث</a>
    </div>
  `;
} else {
  document.title = `${selectedHadith.title} | منهاج`;

  hadithReader.innerHTML = `
    <div class="hadith-reader-head">
      <span>${selectedHadith.categoryName || "الأحاديث"}</span>
      <h1>${selectedHadith.title || "حديث"}</h1>
      <p>قراءة الحديث كاملًا مع تفاصيل الحكم والتخريج.</p>
    </div>

    <div class="hadith-full-text">
      <small>نص الحديث</small>
      <p>${selectedHadith.text || ""}</p>
    </div>

    <div class="hadith-full-info">
      <div>
        <strong>الراوي</strong>
        <span>${selectedHadith.narrator || "غير مذكور"}</span>
      </div>

      <div>
        <strong>المحدث</strong>
        <span>${selectedHadith.muhaddith || "غير مذكور"}</span>
      </div>

      <div>
        <strong>المصدر</strong>
        <span>${selectedHadith.source || "غير مذكور"}</span>
      </div>

      <div class="hadith-reader-grade">
        <strong>خلاصة حكم المحدث</strong>
        <span>${selectedHadith.grade || "غير محدد"}</span>
      </div>

      <div class="hadith-reader-wide">
        <strong>التخريج</strong>
        <span>${selectedHadith.takhreej || "غير مذكور"}</span>
      </div>
    </div>

    ${renderExplanation(selectedHadith)}
    ${renderBenefits(selectedHadith)}
    ${renderDorarLink(selectedHadith)}

    <div class="hadith-reader-actions">
      <button onclick="copyFullHadith()">نسخ الحديث</button>
      <button onclick="shareFullHadith()">مشاركة الحديث</button>
    </div>
  `;
}

function renderExplanation(hadith) {
  if (!hadith.explanation) return "";

  return `
    <div class="hadith-extra-box">
      <h2>شرح مختصر</h2>
      <p>${hadith.explanation}</p>
    </div>
  `;
}

function renderBenefits(hadith) {
  if (!Array.isArray(hadith.benefits) || hadith.benefits.length === 0) return "";

  return `
    <div class="hadith-extra-box">
      <h2>فوائد الحديث</h2>
      <ul>
        ${hadith.benefits.map((benefit) => `<li>${benefit}</li>`).join("")}
      </ul>
    </div>
  `;
}

function renderDorarLink(hadith) {
  if (!hadith.dorarUrl) return "";

  return `
    <a class="hadith-dorar-link" href="${hadith.dorarUrl}" target="_blank">
      عرض الحديث في الدرر السنية
    </a>
  `;
}

function formatFullHadith() {
  return `${selectedHadith.text || ""}

الراوي: ${selectedHadith.narrator || "غير مذكور"}
المحدث: ${selectedHadith.muhaddith || "غير مذكور"}
المصدر: ${selectedHadith.source || "غير مذكور"}
خلاصة حكم المحدث: ${selectedHadith.grade || "غير محدد"}
التخريج: ${selectedHadith.takhreej || "غير مذكور"}

${selectedHadith.dorarUrl ? `رابط الدرر السنية: ${selectedHadith.dorarUrl}` : ""}

من موقع منهاج`;
}

function copyFullHadith() {
  if (!selectedHadith) return;

  navigator.clipboard.writeText(formatFullHadith()).then(() => {
    showReaderMessage("تم نسخ الحديث.");
  });
}

async function shareFullHadith() {
  if (!selectedHadith) return;

  const text = formatFullHadith();

  if (navigator.share) {
    await navigator.share({
      title: `${selectedHadith.title} | منهاج`,
      text
    });
  } else {
    await navigator.clipboard.writeText(text);
    showReaderMessage("تم نسخ الحديث لأن المشاركة غير مدعومة.");
  }
}

function showReaderMessage(text) {
  const oldMessage = document.querySelector(".hadith-message");
  if (oldMessage) oldMessage.remove();

  const message = document.createElement("div");
  message.className = "hadith-message";
  message.textContent = text;

  document.body.appendChild(message);

  setTimeout(() => message.classList.add("show"), 10);

  setTimeout(() => {
    message.classList.remove("show");
    setTimeout(() => message.remove(), 250);
  }, 1600);
}