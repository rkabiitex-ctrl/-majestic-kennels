document.addEventListener("DOMContentLoaded", () => {
  const menu = document.getElementById("menuToggle");
  const nav = document.getElementById("navigation");
  const year = document.getElementById("year");
  const searchToggle = document.getElementById("searchToggle");
  const searchBox = document.getElementById("searchBox");
  const searchInput = document.getElementById("siteSearch");
  const modal = document.getElementById("quizModal");
  const result = document.getElementById("quizResult");

  if (year) year.textContent = new Date().getFullYear();

  menu?.addEventListener("click", () => {
    const opened = nav.classList.toggle("open");
    menu.setAttribute("aria-expanded", String(opened));
    menu.textContent = opened ? "✕" : "☰";
  });

  nav?.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
    nav.classList.remove("open");
    menu?.setAttribute("aria-expanded", "false");
    if (menu) menu.textContent = "☰";
    nav.querySelectorAll("a").forEach(item => item.classList.remove("active"));
    link.classList.add("active");
  }));

  searchToggle?.addEventListener("click", () => {
    searchBox.classList.toggle("open");
    if (searchBox.classList.contains("open")) searchInput.focus();
  });

  searchBox?.addEventListener("submit", event => {
    event.preventDefault();
    const term = searchInput.value.trim().toLowerCase();
    if (!term) return;
    const match = [...document.querySelectorAll("main h1, main h2, main h3, main p, .breed-tile")].find(el => el.textContent.toLowerCase().includes(term));
    if (match) {
      const target = match.closest("section, article") || match;
      target.scrollIntoView({behavior:"smooth",block:"center"});
      match.classList.add("search-highlight");
      setTimeout(() => match.classList.remove("search-highlight"), 1600);
    } else {
      alert("No matching topic found. Try a breed name, care, nutrition or training.");
    }
    searchBox.classList.remove("open");
  });

  const openQuiz = () => {
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
  };
  const closeQuiz = () => {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
  };
  document.getElementById("quizOpen")?.addEventListener("click", openQuiz);
  document.getElementById("quizClose")?.addEventListener("click", closeQuiz);
  modal?.addEventListener("click", event => { if (event.target === modal) closeQuiz(); });
  document.addEventListener("keydown", event => { if (event.key === "Escape") closeQuiz(); });

  document.getElementById("quizSubmit")?.addEventListener("click", () => {
    const home = document.getElementById("homeType").value;
    const energy = document.getElementById("energy").value;
    let suggestion = "Golden Retriever or Labrador Retriever";
    if (energy === "high" && home !== "apartment") suggestion = "Siberian Husky or German Shepherd";
    if (energy === "low") suggestion = "a calm adult dog whose needs fit your routine";
    if (home === "apartment" && energy !== "high") suggestion = "a smaller companion breed, such as a Cavalier King Charles Spaniel";
    if (home === "apartment" && energy === "high") suggestion = "a smaller, active breed, with daily exercise and enrichment";
    result.textContent = "A starting point: " + suggestion + ". Meet individual dogs and speak with a responsible breeder, rescue or veterinarian before deciding.";
  });
});