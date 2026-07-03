const express = require("express");
const cors = require("cors");
const axios = require("axios");
const cheerio = require("cheerio");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.static(__dirname));

app.get("/api/hadith", async (req, res) => {
  try {
    const q = req.query.q;

    if (!q) {
      return res.json({ results: [] });
    }

    const url = `https://dorar.net/dorar_api.json?skey=${encodeURIComponent(q)}`;

    const response = await axios.get(url);
    const ahadith = response.data.ahadith || [];

    const results = ahadith.map((item, index) => {
      const $ = cheerio.load(item.th || "");
      const text = $.text()
        .replace(/\s+/g, " ")
        .replace(/الراوي\s*:/g, "\nالراوي:")
        .replace(/المحدث\s*:/g, "\nالمحدث:")
        .replace(/المصدر\s*:/g, "\nالمصدر:")
        .replace(/الصفحة أو الرقم\s*:/g, "\nالصفحة أو الرقم:")
        .replace(/خلاصة حكم المحدث\s*:/g, "\nخلاصة حكم المحدث:")
        .replace(/التخريج\s*:/g, "\nالتخريج:")
        .trim();

      return {
        id: index + 1,
        text: extractHadithText(text),
        narrator: extractField(text, "الراوي"),
        muhaddith: extractField(text, "المحدث"),
        source: extractField(text, "المصدر"),
        grade: extractField(text, "خلاصة حكم المحدث"),
        takhreej: extractField(text, "التخريج")
      };
    });

    res.json({ results });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ error: "حدث خطأ أثناء جلب الأحاديث." });
  }
});

function extractHadithText(text) {
  return text.split(/\nالراوي\s*:/)[0].trim();
}

function extractField(text, label) {
  const labels = [
    "الراوي",
    "المحدث",
    "المصدر",
    "الصفحة أو الرقم",
    "خلاصة حكم المحدث",
    "التخريج"
  ];

  const nextLabels = labels.filter(item => item !== label).join("|");
  const regex = new RegExp(`${label}\\s*:\\s*(.*?)(?=\\n(?:${nextLabels})\\s*:|$)`);
  const match = text.match(regex);

  return match ? match[1].trim() : "غير مذكور";
}

app.listen(PORT, () => {
  console.log(`منهاج يعمل على http://localhost:${PORT}`);
});