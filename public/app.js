let hist=[];
const $=id=>document.getElementById(id);
function go(id){hist.push(id);render()}
function back(i){hist=hist.slice(0,i+1);render()}
function esc(s){return s.replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]))}
function render(){
 const id=hist[hist.length-1],n=T[id];
 $("crumbs").innerHTML=hist.slice(0,-1).map((h,i)=>`<button data-back="${i}">${esc(T[h].q||T[h].t)}</button>`).join("");
 let h="";
 if(n.q){h=`<p class="q">${esc(n.q)}</p>`+n.o.map(o=>`<button class="opt" data-go="${o[2]}">${esc(o[0])}${o[1]?`<small>${esc(o[1])}</small>`:""}</button>`).join("")}
 else{
  h=`<p class="q">${esc(n.t)}</p><h2>Marche à suivre</h2><ol>${n.s.map(s=>`<li>${esc(s)}</li>`).join("")}</ol><h2>Données et sources</h2>`+
   n.d.map(d=>`<div class="d"><span class="b ${d[1]}">${{V:"VÉRIFIÉ",P:"CALCUL",E:"ESTIMATION",M:"PRATIQUE"}[d[1]]}</span><span>${esc(d[0])}${d[2]?` — <a href="${d[2]}" target="_blank" rel="noopener">source</a>`:""}</span></div>`).join("");
  h+=`<div class="row">`+(n.n||[]).map(x=>`<button class="go" data-go="${x[1]}">${esc(x[0])}</button>`).join("")+`</div>`;
 }
 h+=`<div class="row">${hist.length>1?`<button data-back="${hist.length-2}">← Retour</button>`:""}<button data-act="reset">Recommencer</button></div>`;
 $("view").innerHTML=h;window.scrollTo(0,0);
}
function calc(){
 const d=+$("dd").value,t=+$("tt").value,c=331.3+0.606*t;
 $("r1").textContent=`Vitesse du son : ${c.toFixed(1).replace(".",",")} m/s — retard à appliquer : ${(d/c*1000).toFixed(1).replace(".",",")} ms`;
 const v=+$("vv").value,w=+$("ww").value;
 $("r2").textContent=`Impédance de ligne : ${(v*v/w).toFixed(1).replace(".",",")} Ω — amplificateur conseillé : ${Math.ceil(w*1.25)} W (marge de 25 %, pratique de métier)`;
}
["dd","tt","vv","ww"].forEach(i=>$(i).addEventListener("input",calc));
document.addEventListener("click",e=>{
 const b=e.target.closest("button");if(!b)return;
 if(b.dataset.go)go(b.dataset.go);
 else if(b.dataset.back!==undefined)back(+b.dataset.back);
 else if(b.dataset.act==="reset"){hist=["root"];render()}
});
hist=["root"];render();calc();
