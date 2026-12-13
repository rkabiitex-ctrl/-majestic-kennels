<script>
document.addEventListener("DOMContentLoaded", () => {
  // Load real dog photographs
  document.querySelectorAll(".breed-photo img[data-dog]").forEach(async img => {
    try {
      const response = await fetch(img.dataset.dog);
      const data = await response.json();
      if (data.status === "success") {
        img.src = data.message;
      }
    } catch (error) {
      img.alt = "Dog photograph temporarily unavailable";
    }
  });

  // Search and size filters
  const search = document.getElementById("breedSearch");
  const filter = document.getElementById("breedFilter");
  const cards = [...document.querySelectorAll(".breed-card")];
  const empty = document.getElementById("noBreeds");

  function filterBreeds() {
    const term = search.value.toLowerCase().trim();
    const size = filter.value;
    let visible = 0;

    cards.forEach(card => {
      const matchesName = card.dataset.name.toLowerCase().includes(term);
      const matchesSize = size === "all" || card.dataset.size === size;
      const show = matchesName && matchesSize;

      card.hidden = !show;
      if (show) visible++;
    });

    empty.hidden = visible !== 0;
  }

  search.addEventListener("input", filterBreeds);
  filter.addEventListener("change", filterBreeds);

  // Breed details popup
  const modal = document.getElementById("breedModal");

  function closeBreedModal() {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
  }

  document.querySelectorAll(".breed-details").forEach(button => {
    button.addEventListener("click", () => {
      const [name, size, description] = button.dataset.details.split("|");

      document.getElementById("breedModalTitle").textContent = name;
      document.getElementById("breedModalSize").textContent = "Typical size: " + size;
      document.getElementById("breedModalDescription").textContent = description;

      modal.classList.add("open");
      modal.setAttribute("aria-hidden", "false");
    });
  });

  document.getElementById("breedModalClose").addEventListener("click", closeBreedModal);
  document.getElementById("breedModalDone").addEventListener("click", closeBreedModal);

  modal.addEventListener("click", event => {
    if (event.target === modal) closeBreedModal();
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeBreedModal();
  });
});
</script>
