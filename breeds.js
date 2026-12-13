document.addEventListener("DOMContentLoaded",()=>{
  const usedImages=new Set();
  const excluded=/close.?up|head.?shot|head.?only|portrait|face|puppy|logo|coat.?of.?arms|diagram|drawing|illustration|statue|toy|plush|painting|poster|icon|collage|montage/i;
  const aliases={"Dobermann":["dobermann","doberman"],"Belgian Malinois":["belgian malinois","malinois"],"Poodle":["poodle"]};
  const normalise=value=>value.toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
  async function loadPhoto(img){
    const breed=img.dataset.breed;
    const terms=aliases[breed]||[breed.toLowerCase()];
    const queries=[`${breed} dog standing full body side view`,`${breed} dog standing`];
    for(const query of queries){
      try{
        const params=new URLSearchParams({action:"query",format:"json",origin:"*",generator:"search",gsrsearch:query,gsrnamespace:"6",gsrlimit:"30",prop:"imageinfo",iiprop:"url|size|extmetadata",iiurlwidth:"1200"});
        const response=await fetch("https://commons.wikimedia.org/w/api.php?"+params);
        if(!response.ok)continue;
        const data=await response.json();
        const pages=Object.values(data.query?.pages||{}).sort((a,b)=>(a.index||0)-(b.index||0));
        const match=pages.find(page=>{
          const info=page.imageinfo?.[0];
          if(!info?.thumburl||!info?.descriptionurl||info.width<700||info.height<450)return false;
          const title=normalise(page.title||"");
          const caption=normalise(info.extmetadata?.ImageDescription?.value||"");
          const breedMatch=terms.some(term=>title.includes(normalise(term))||caption.includes(normalise(term)));
          const url=info.thumburl;
          return breedMatch&&!excluded.test(title)&&!excluded.test(caption)&&!usedImages.has(url);
        });
        if(!match)continue;
        const info=match.imageinfo[0];
        usedImages.add(info.thumburl);
        img.src=info.thumburl;
        img.alt=breed+" — full-body dog photograph";
        img.classList.add("photo-ready");
        const frame=img.closest(".breed-photo");
        frame.classList.add("photo-loaded");
        const credit=document.createElement("a");
        credit.className="photo-credit";
        credit.href=info.descriptionurl;
        credit.target="_blank";
        credit.rel="noopener noreferrer";
        credit.textContent="View photo & licence ↗";
        frame.appendChild(credit);
        return;
      }catch(error){/* Try the next precise search phrase. */}
    }
    const note=img.closest(".breed-photo")?.querySelector(".photo-loading");
    if(note)note.textContent="A verified, unique breed photo is not available yet";
    img.closest(".breed-photo")?.classList.add("photo-missing");
  }
  const photoImages=[...document.querySelectorAll(".breed-photo img[data-breed]")];
  (async()=>{for(const img of photoImages)await loadPhoto(img)})();
  const search=document.getElementById("breedSearch"),filter=document.getElementById("breedFilter"),cards=[...document.querySelectorAll(".breed-card")],empty=document.getElementById("noBreeds");
  function filterBreeds(){const term=search.value.toLowerCase().trim(),size=filter.value;let visible=0;cards.forEach(card=>{const show=card.dataset.name.toLowerCase().includes(term)&&(size==="all"||card.dataset.size===size);card.hidden=!show;if(show)visible++});empty.hidden=visible!==0}
  search.addEventListener("input",filterBreeds);filter.addEventListener("change",filterBreeds);
  const modal=document.getElementById("breedModal");
  function closeModal(){modal.classList.remove("open");modal.setAttribute("aria-hidden","true")}
  document.querySelectorAll(".breed-details").forEach(button=>button.addEventListener("click",()=>{const [name,size,description]=button.dataset.details.split("|");document.getElementById("breedModalTitle").textContent=name;document.getElementById("breedModalSize").textContent="Typical size: "+size;document.getElementById("breedModalDescription").textContent=description;modal.classList.add("open");modal.setAttribute("aria-hidden","false")}));
  document.getElementById("breedModalClose").addEventListener("click",closeModal);document.getElementById("breedModalDone").addEventListener("click",closeModal);
  modal.addEventListener("click",event=>{if(event.target===modal)closeModal()});
  document.addEventListener("keydown",event=>{if(event.key==="Escape")closeModal()});
});