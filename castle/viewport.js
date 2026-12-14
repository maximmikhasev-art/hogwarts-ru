// The iOS keyboard may shrink and pan the visual viewport while the
// layout viewport and fixed overlays keep their previous height.
(()=>{
 const view=window.visualViewport;
 if(!view)return;
 const root=document.documentElement;
 let ticket;
 function repaint(){
   ticket=0;
   const editing=document.activeElement?.matches('textarea,input:not([type="range"]):not([type="checkbox"]),[contenteditable=true]');
   const active=!!editing&&Math.abs(view.scale-1)<.025&&innerHeight-view.height>77;
   root.classList.toggle('text-entry',active);
   if(!active){root.style.removeProperty('--viewH');root.style.removeProperty('--viewY');return}
   root.style.setProperty('--viewH',Math.floor(view.height)+'px');
   root.style.setProperty('--viewY',Math.max(0,Math.round(view.offsetTop))+'px');
 }
 const update=()=>{if(!ticket)ticket=requestAnimationFrame(repaint)};
 for(const event of ['resize','scroll'])view.addEventListener(event,update,{passive:true});
 for(const event of ['focusin','focusout','pageshow','resize'])window.addEventListener(event,update);
})();
