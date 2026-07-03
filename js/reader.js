const textViewBtn = document.getElementById("textViewBtn");
const pageViewBtn = document.getElementById("pageViewBtn");

function setReaderView(view) {
  if (view === "mushaf") {
    document.body.classList.add("mushaf-view");
    document.body.classList.remove("text-view");

    pageViewBtn?.classList.add("active");
    textViewBtn?.classList.remove("active");

    localStorage.setItem("minhajReaderView", "mushaf");
  } else {
    document.body.classList.add("text-view");
    document.body.classList.remove("mushaf-view");

    textViewBtn?.classList.add("active");
    pageViewBtn?.classList.remove("active");

    localStorage.setItem("minhajReaderView", "text");
  }
}

textViewBtn?.addEventListener("click", () => setReaderView("text"));
pageViewBtn?.addEventListener("click", () => setReaderView("mushaf"));

const savedReaderView = localStorage.getItem("minhajReaderView") || "mushaf";
setReaderView(savedReaderView);