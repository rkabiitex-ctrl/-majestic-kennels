document.addEventListener("DOMContentLoaded",()=>{
  // Exact local photographs for Page 2. Page 1 remains as authored in breeds.html.
  const localBreedPhotos={
    "Beagle":"Male Beagle.jfif",
    "Dachshund":"Dachshund_ The Charming and Loyal Sausage Dog 🌭❤️.jfif",
    "Chihuahua":"un chiwawa (1).jfif",
    "Boxer":"Gorgeous male Boxer dog.jfif",
    "Great Dane":"Great Dane.jfif",
    "Belgian Malinois":"Belgian Malinois.jfif",
    "Cane Corso":"13K views · 554 reactions _ Giant Cane Corso _ K9 Training — Next Level _ Chapter 43 _ Kanpur Voice (1).jfif",
    "Bullmastiff":"344666177743549479 (1).jfif",
    "English Bulldog":"Puppies.jfif",
    "Jack Russell Terrier":"Labrador Retriever Lovers _ Cute Labs & Daily Inspiration.jfif",
    "Pug":"Cuteness overload_.jfif",
    "English Springer Spaniel":"Dog.jfif",
    "Chow Chow":"405324035214797514.jfif",
    "Bull Terrier":"Outragous Fortune.jfif",
    "Shih Tzu":"Shih Tzu.jfif",
    "Border Collie":"597008494328598394.jfif"
  };
  const usedImages=new Set();
  const excluded=/close.?up|head.?shot|head.?only|portrait|face|puppy|logo|coat.?of.?arms|diagram|drawing|illustration|statue|toy|plush|painting|poster|icon|collage|montage|group|pack|litter|multiple|two dogs|three dogs|four dogs|several dogs|dogs together|dog show|dog team/i;
  const aliases={"Dobermann":["dobermann","doberman"],"Belgian Malinois":["belgian malinois","malinois"]};
  const normalise=value=>value.toLowerCase().replace(/[^a-z0-9]+/g," ").trim();

  async function loadPhoto(img){
    const breed=img.dataset.breed,frame=img.closest(".breed-photo"),note=frame?.querySelector(".photo-loading");
    const localFile=localBreedPhotos[breed];
    if(localFile){
      img.alt=breed+" — full-body breed photograph";
      img.addEventListener("load",()=>{
        frame?.classList.add("photo-loaded");frame?.classList.remove("photo-missing");
        if(note)note.textContent="";
      },{once:true});
      img.addEventListener("error",()=>{
        frame?.classList.remove("photo-loaded");frame?.classList.add("photo-missing");
        if(note)note.textContent="Photograph could not be loaded";
      },{once:true});
      img.src=encodeURI(localFile);
      return;
    }

    // Keep the existing Wikimedia fallback for Page 3 and any future breeds.
    const terms=aliases[breed]||[breed.toLowerCase()];
    for(const query of [`${breed} single dog full body standing side view`,`${breed} one dog standing full length`]){
      try{
        const params=new URLSearchParams({action:"query",format:"json",origin:"*",generator:"search",gsrsearch:query,gsrnamespace:"6",gsrlimit:"30",prop:"imageinfo",iiprop:"url|size|extmetadata",iiurlwidth:"1200"});
        const response=await fetch("https://commons.wikimedia.org/w/api.php?"+params);
        if(!response.ok)continue;
        const data=await response.json(),pages=Object.values(data.query?.pages||{}).sort((a,b)=>(a.index||0)-(b.index||0));
        const match=pages.find(page=>{
          const info=page.imageinfo?.[0];if(!info?.thumburl||!info?.descriptionurl||info.width<700||info.height<450)return false;
          const title=normalise(page.title||""),caption=normalise(info.extmetadata?.ImageDescription?.value||"");
          const breedMatch=terms.some(term=>title.includes(normalise(term))||caption.includes(normalise(term)));
          return breedMatch&&!excluded.test(title)&&!excluded.test(caption)&&!usedImages.has(info.thumburl);
        });
        if(!match)continue;
        const info=match.imageinfo[0];usedImages.add(info.thumburl);img.src=info.thumburl;img.alt=breed+" — full-body dog photograph";img.classList.add("photo-ready");
        frame.classList.add("photo-loaded");
        const credit=document.createElement("a");credit.className="photo-credit";credit.href=info.descriptionurl;credit.target="_blank";credit.rel="noopener noreferrer";credit.textContent="View photo & licence ↗";frame.appendChild(credit);return;
      }catch(error){/* Try the next precise search phrase. */}
    }
    if(note)note.textContent="A verified, unique breed photo is not available yet";
    frame?.classList.add("photo-missing");
  }

  const photoImages=[...document.querySelectorAll(".breed-photo img[data-breed]")];
  (async()=>{for(const img of photoImages)await loadPhoto(img)})();

  const search=document.getElementById("breedSearch"),filterButtons=[...document.querySelectorAll("[data-size-filter]")],cards=[...document.querySelectorAll(".breed-card")],empty=document.getElementById("noBreeds");
  let selectedSize="all";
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
  function applyFilters(){const term=search.value.toLowerCase().trim(),size=selectedSize;filteredCards=cards.filter(card=>card.dataset.name.toLowerCase().includes(term)&&(size==="all"||card.dataset.size===size));currentPage=1;renderPagination();}
  filterButtons.forEach(button=>button.addEventListener("click",()=>{selectedSize=button.dataset.sizeFilter;filterButtons.forEach(item=>item.classList.toggle("active",item===button));applyFilters()}));
  previous.addEventListener("click",()=>{if(currentPage>1)goToPage(currentPage-1)});
  next.addEventListener("click",()=>{if(currentPage<Math.ceil(filteredCards.length/pageSize))goToPage(currentPage+1)});
  search.addEventListener("input",applyFilters);renderPagination();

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