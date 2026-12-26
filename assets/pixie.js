(()=>{if(document.getElementById("pixie-open"))return;const s=document.currentScript;
const root=new URL("../",new URL(s.src,location.href));const link=p=>new URL(p,root).href;
const b=document.createElement("button");b.className="pixie-button";b.type="button";b.id="pixie-open";b.setAttribute("aria-controls","pixie-panel");b.setAttribute("aria-expanded","false");b.textContent="PIXIE";document.body.appendChild(b);
const d=document.createElement("dialog");d.className="pixie-backdrop";d.id="pixie-panel";d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");d.setAttribute("aria-labelledby","pixie-title");d.innerHTML=`<div class="pixie-panel"><div class="pixie-panel-head"><h2 id="pixie-title">PIXIE · Project guide</h2><button class="pixie-close" type="button" id="pixie-close">Close</button></div><div class="pixie-grid">
<a href="${link("")}"><strong>Project home</strong><span>Return to Break the Grid.</span></a>
<a href="${link("VARIANT-RULES.html")}"><strong>Inpatient Corridors rules</strong><span>Open the paper-playtest scenario.</span></a>
<a href="${link("review/")}"><strong>Review the project</strong><span>Choose a route and write feedback.</span></a>
<a href="${link("interactive/yellow-door/docs/")}"><strong>Play Yellow Door</strong><span>Open the separate browser-story alpha.</span></a>
<a href="${link("event/")}"><strong>Event Phase</strong><span>View proposed event planning.</span></a>
<a href="https://www.superme.ai/ibloud_ivxx" target="_blank" rel="noreferrer"><strong>ibloud · SuperMe</strong><span>Creator profile and personal context.</span></a>
<a href="https://heartsupport.com/" target="_blank" rel="noreferrer"><strong>HeartSupport</strong><span>Public support resource.</span></a>
<a href="${link("next-phase/")}"><strong>Next Phase</strong><span>Review the release-architecture study.</span></a>
<a href="${link("RIGHTS-AND-SAFETY.html")}"><strong>Safety</strong><span>Rights, consent, and safety boundaries.</span></a>
<a href="${link("STATUS-AND-PROVENANCE.html")}"><strong>Provenance</strong><span>Current status and development record.</span></a>
<a href="https://github.com/ibloud/violets-revenge" target="_blank" rel="noreferrer"><strong>Violet's Revenge</strong><span>Companion project and coordination repo.</span></a>
<a href="https://github.com/ibloud/50-ways-to-leave-another/blob/main/docs/interactive-narrative-writer-path.md" target="_blank" rel="noreferrer"><strong>50 Ways Writer Path</strong><span>Interactive-narrative training pathway.</span></a>
</div><p class="pixie-note">Participant coordination is gated: complete/win the game first, then receive the Discord invitation. Discord is not the public entry point.</p></div>`;document.body.appendChild(d);
const close=document.getElementById("pixie-close");
let previousFocus;
b.addEventListener("click",()=>{if(d.open)return;previousFocus=document.activeElement;d.showModal();b.setAttribute("aria-expanded","true");close.focus()});
close.addEventListener("click",()=>d.close());
d.addEventListener("keydown",e=>{if(e.key!=="Tab")return;const controls=[...d.querySelectorAll("button,a[href]")];const first=controls[0],last=controls[controls.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}});
d.addEventListener("click",e=>{if(e.target===d){const rect=d.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)d.close()}});
d.addEventListener("close",()=>{b.setAttribute("aria-expanded","false");if(previousFocus?.isConnected)previousFocus.focus()});
})();
