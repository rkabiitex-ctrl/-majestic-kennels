document.addEventListener("DOMContentLoaded",()=>{
  // Page 2 uses the photographs uploaded to this repository.
  // Page 1 images are already assigned in breeds.html and are left unchanged.
  const localBreedPhotos={
    "Beagle":"Male Beagle.jfif",
    "Dachshund":"Dachshund_ The Charming and Loyal Sausage Dog 🌭❤️.jfif",
    "Chihuahua":"un chiwawa (1).jfif",
    "Boxer":"Gorgeous male Boxer dog.jfif",
    "Great Dane":"Great Dane.jfif",
    "Belgian Malinois":"Belgian Malinois.jfif",
    "Cane Corso":"13K views · 554 reactions _ Giant Cane Corso _ K9 Training — Next Level _ Chapter 43 _ Kanpur Voice (1).jfif",
    "Bullmastiff":"Are Bullmastiffs Good Guard Dogs_ Traits That Make___.jfif",
    "English Bulldog":"Puppies.jfif"
  };

  document.querySelectorAll(".breed-photo img[data-breed]").forEach(img=>{
    const breed=img.dataset.breed;
    const filename=localBreedPhotos[breed];
    const frame=img.closest(".breed-photo");
    const note=frame?.querySelector(".photo-loading");
    if(!filename){
      if(note)note.textContent="Photograph coming soon";
      frame?.classList.add("photo-missing");
      return;
    }
    img.alt=breed+" — full-body breed photograph";
    img.addEventListener("load",()=>{
      frame?.classList.add("photo-loaded");
      frame?.classList.remove("photo-missing");
      if(note)note.textContent="";
    },{once:true});
    img.addEventListener("error",()=>{
      frame?.classList.remove("photo-loaded");
      frame?.classList.add("photo-missing");
      if(note)note.textContent="Photograph could not be loaded";
    },{once:true});
    img.src=encodeURI(filename);
  });

  const search=document.getElementById("breedSearch"),filter=document.getElementById("breedFilter"),cards=[...document.querySelectorAll(".breed-card")],empty=document.getElementById("noBreeds");
  const previous=document.getElementById("previousPage"),next=document.getElementById("nextPage"),pages=document.getElementById("paginationPages"),status=document.getElementById("pageStatus");
  const pageSize=9;let currentPage=1,filteredCards=cards;
  function renderPagination(){
    const totalPages=Math.max(1,Math.ceil(filteredCards.length/pageSize));
    currentPage=Math.min(currentPage,totalPages);
    cards.forEach(card=>card.hidden=true);
    const start=(currentPage-1)*pageSize,end=Math.min(start+pageSize,filteredCards.length);
    filteredCards.slice(start,end).forEach(card=>card.hidden=false);
    previous.disabled=currentPage===1;next.disabled=currentPage===totalPages;
    pages.innerHTML="";
    for(let page=1;page<=totalPages;page++){
      const button=document.createElement("button");button.type="button";button.className="page-number"+(page===currentPage?" active":"");button.textContent=page;
      button.setAttribute("aria-label","Go to page "+page);if(page===currentPage)button.setAttribute("aria-current","page");
      button.addEventListener("click",()=>goToPage(page));pages.appendChild(button);
    }
    status.textContent=filteredCards.length?("Showing "+(start+1)+"–"+end+" of "+filteredCards.length+" breeds · Page "+currentPage+" of "+totalPages):"No breeds to display";
    document.getElementById("breedPagination").hidden=filteredCards.length<=pageSize;
    empty.hidden=filteredCards.length!==0;
  }
  function goToPage(page){currentPage=page;renderPagination();document.getElementById("breeds").scrollIntoView({behavior:"smooth",block:"start"});}
  function applyFilters(){const term=search.value.toLowerCase().trim(),size=filter.value;filteredCards=cards.filter(card=>card.dataset.name.toLowerCase().includes(term)&&(size==="all"||card.dataset.size===size));currentPage=1;renderPagination();}
  previous.addEventListener("click",()=>{if(currentPage>1)goToPage(currentPage-1)});
  next.addEventListener("click",()=>{if(currentPage<Math.ceil(filteredCards.length/pageSize))goToPage(currentPage+1)});
  search.addEventListener("input",applyFilters);filter.addEventListener("change",applyFilters);renderPagination();

  const modal=document.getElementById("breedModal");
  function closeModal(){modal.classList.remove("open");modal.setAttribute("aria-hidden","true")}
  document.querySelectorAll(".breed-details").forEach(button=>button.addEventListener("click",()=>{
    const [name,size,description]=button.dataset.details.split("|");
    document.getElementById("breedModalTitle").textContent=name;
    document.getElementById("breedModalSize").textContent="Typical size: "+size;
    document.getElementById("breedModalDescription").textContent=description;
    modal.classList.add("open");modal.setAttribute("aria-hidden","false");
  }));
  document.getElementById("breedModalClose").addEventListener("click",closeModal);
  document.getElementById("breedModalDone").addEventListener("click",closeModal);
  modal.addEventListener("click",event=>{if(event.target===modal)closeModal()});
  document.addEventListener("keydown",event=>{if(event.key==="Escape")closeModal()});
});