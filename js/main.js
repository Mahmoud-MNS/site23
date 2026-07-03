const counters = document.querySelectorAll(".stat-card strong");

function cleanTitleArabic(text) {
  return text
    .toString()
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "")
    .replace(/ٱ/g, "ا")
    .replace(/ـ/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/* تنظيف آخر موضع محفوظ من التشكيل */
const savedLastRead = localStorage.getItem("minhajLastRead");

if (savedLastRead) {
  try {
    const lastRead = JSON.parse(savedLastRead);

    if (lastRead.surahName) {
      lastRead.surahName = cleanTitleArabic(lastRead.surahName);
      localStorage.setItem("minhajLastRead", JSON.stringify(lastRead));
    }
  } catch (e) {
    localStorage.removeItem("minhajLastRead");
  }
}

const startCounters = () => {
  counters.forEach((counter) => {
    const target = Number(counter.dataset.target);
    let current = 0;
    const speed = Math.ceil(target / 90);

    const updateCounter = () => {
      current += speed;

      if (current >= target) {
        counter.textContent = target;
        return;
      }

      counter.textContent = current;
      requestAnimationFrame(updateCounter);
    };

    updateCounter();
  });
};

const statsSection = document.querySelector(".stats");

if (statsSection) {
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting) {
        startCounters();
        observer.disconnect();
      }
    },
    { threshold: 0.4 }
  );

  observer.observe(statsSection);
}

const backToTop = document.getElementById("backToTop");

if (backToTop) {
  window.addEventListener("scroll", () => {
    if (window.scrollY > 500) {
      backToTop.classList.add("show");
    } else {
      backToTop.classList.remove("show");
    }
  });

  backToTop.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  });
}

/* Navbar Scroll Effect */
let lastScroll = 0;
const mainNavbar = document.querySelector(".navbar");

if (mainNavbar && !document.body.classList.contains("surah-page")) {
  window.addEventListener("scroll", () => {
    const current = window.scrollY;

    if (current < 40) {
      mainNavbar.classList.remove("scrolled", "peek", "show");
      lastScroll = current;
      return;
    }

    if (current > 80) {
      mainNavbar.classList.add("scrolled");
    } else {
      mainNavbar.classList.remove("scrolled");
    }

    if (current > lastScroll && current > 180) {
      mainNavbar.classList.add("peek");
      mainNavbar.classList.remove("show");
    } else {
      mainNavbar.classList.remove("peek");
      mainNavbar.classList.add("show");
    }

    lastScroll = current;
  });
}