/* =====================================================================
   GERADOR DE ARTES — script.js (artefato do Claude)
   ---------------------------------------------------------------------
   Página única publicada como artefato. A BASE do banco são os
   arquivos publicados junto com ela:

     logos/logos.json        lista de logos e templates
     logos/grupo/*.png       logos do grupo
     logos/farmaceuticas/    logos das farmacêuticas
     dados/banco.json        cores, sombra das fotos, doutores e
                             rodapés salvos
     dados/medicos/*.jpg     fotos dos doutores

   O que alguém inclui, edita ou exclui pelo site fica no banco do
   próprio artefato (e as imagens novas no armazenamento dele), por
   cima dessa base, e aparece na hora para todos que o abrem.

   Partes
     1. Constantes, utilidades, estado, biblioteca de logos,
        motor do rodapé e aba Rodapé
     2. Formatos, texto rico, desenho das artes, pranchetas,
        inspetor de posição e barra lateral da notícia
     3. Banco do artefato (leitura e gravação), aba Banco de dados,
        exportação e início
   ===================================================================== */

/* #####################################################################
   PARTE 1
   ##################################################################### */

/* =========================================================
   Constantes
   ---------------------------------------------------------
   - LOGOS_PATH / BANCO_PATH / FOTOS_DIR: onde ficam os dados no repositório.
   - FDEF: ajustes padrão do rodapé (iguais aos do Gerador de rodapé).
   - DEFAULT_LOOK / DEFAULT_COLORS: valores usados até o banco carregar
     (e por “Restaurar padrão”).
   - BRAND_META: nome, texto da tag e template de “Realização” de cada
     marca. Os logos do template vêm do logos.json (bloco "templates").
   - BASE_FORMATS: cada formato de arte, com posições medidas nas peças
     de referência (imagem, painel, tag, doutores, texto, botão, rodapé).
   ========================================================= */
const LOGOS_PATH="logos/logos.json";
const BANCO_PATH="dados/banco.json";
const FOTOS_DIR="dados/medicos/";
const FDEF={layout:"row",fill:false,logoH:56,maxW:190,gap:28,secGap:28,pad:30,radius:24,titleSize:14,titleWeight:"600",align:"center",upper:false,titleColor:"#2a2a2a",lineColor:"#d9d6e0",lineW:1,bg:"#ffffff",vMargin:60};
const FMAXW=1080,FMAXH=600,FMAXW_INLINE=1920,VW=1920,VH=1080;
const FONT="Montserrat, Arial, sans-serif";
const MAXDOCS=4;
const DEFAULT_LOOK={shadow:.196};
const DEFAULT_COLORS={tribemd:{dark:"#563f99",light:"#b58fff"},oncologia:{dark:"#144c6f",light:"#69c3c4"},hemo:{dark:"#b52b2b",light:"#ed1c24"},white:"#f3f3f3",black:"#2a2a2a"};
const BRAND_META={
  tribemd:{name:"TribeMD",tag:"TribeNews",tpl:"TribeMD",fallback:["g_tribemd"]},
  oncologia:{name:"Oncologia Brasil",tag:"Oncologia",tpl:"Oncologia Brasil",fallback:["g_oncologiabrasil","g_tribemd"]},
  hemo:{name:"Hemomeeting",tag:"Hematologia",tpl:"Hemomeeting",fallback:["g_hemomeeting","g_tribemd"]}
};
const BRAND_ORDER=["tribemd","oncologia","hemo"];

/* Formatos (medidas tiradas das peças de referência) */
const BASE_FORMATS=[
  {id:"feed_cta",flow:{after:"docs",bottom:1312,order:["head","cta","foot"]},name:"Feed com CTA",w:1080,h:1350,kind:"dark",cta:true,
   img:{x:0,y:0,w:1080,h:700},panel:{type:"flat",y:665},
   tag:{x:50,y:12,h:68,fs:38},
   docs:{right:979,cy:640,d:190,gap:56,nameFs:20,crmFs:17},
   head:{x:203,y:845,w:700,fs:40,maxH:228},
   ctaBox:{cx:540,y:1092,w:445,h:68,fs:38},
   foot:{cx:540,cy:1246,maxW:820,maxH:118},
   news:{y:1105},dots:{x0:700,y0:880,x1:1080,y1:1350,tx:1080,ty:1350,sp:24,rmax:6.5}},
  {id:"feed",flow:{after:"docs",bottom:1300,order:["head","foot"]},name:"Feed",w:1080,h:1350,kind:"light",
   img:{x:0,y:0,w:1080,h:812},panel:{type:"arc",y0:805,yc:690,lw:1},
   tag:{x:50,y:12,h:68,fs:38},
   docs:{right:934,cy:700,d:190,gap:56,nameFs:20,crmFs:17},
   head:{x:183,y:925,w:740,fs:44,maxH:225},
   foot:{cx:540,cy:1216,maxW:820,maxH:118},
   news:{y:1105},dots:{x0:700,y0:860,x1:1080,y1:1350,tx:1080,ty:1350,sp:24,rmax:6.5}},
  {id:"stories_cta",flow:{after:"docs",bottom:1745,order:["head","cta","foot"]},name:"Stories com CTA",w:1080,h:1920,kind:"dark",cta:true,
   img:{x:0,y:0,w:1080,h:1000},panel:{type:"arc",y0:985,yc:865,lw:1},
   tag:{x:30,y:82,h:68,fs:38},
   docs:{right:1003,cy:865,d:230,gap:63,nameFs:24,crmFs:20},
   head:{x:127,y:1105,w:840,fs:50,maxH:285},
   ctaBox:{cx:530,y:1410,w:448,h:70,fs:38},
   foot:{cx:540,cy:1653,maxW:860,maxH:130},
   news:{y:1590},dots:{x0:700,y0:1340,x1:1080,y1:1920,tx:1080,ty:1920,sp:24,rmax:6.5}},
  {id:"stories",flow:{after:"docs",bottom:1700,order:["head","foot"]},name:"Stories",w:1080,h:1920,kind:"stripe",
   img:{x:0,y:155,w:1080,h:735},panel:{type:"stripe",y:880,sh:20},
   tag:{x:10,y:115,h:68,fs:38},
   docs:{right:953,cy:870,d:230,gap:68,nameFs:24,crmFs:20},
   head:{x:120,y:1095,w:850,fs:50,maxH:420},
   foot:{cx:540,cy:1611,maxW:860,maxH:130},
   news:{y:1320},dots:{x0:640,y0:1460,x1:1080,y1:1920,tx:1080,ty:1920,sp:24,rmax:6.5}},
  {id:"linkedin",flow:{top:88,bottom:606,order:["head","docs","foot"]},name:"LinkedIn",w:1200,h:627,kind:"circle",
   circle:{cx:1235,cy:230,r:680,band:37,lineW:4},img:{x:555,y:0,w:645,h:627},
   tag:{x:42,y:36,h:38,fs:21},
   docs:{left:50,cy:410,d:125,gap:35,nameFs:13,crmFs:11},
   head:{x:55,y:133,w:408,fs:31,lh:1.05,maxH:205},
   foot:{left:50,cy:558,maxW:340,maxH:62},
   dots:{x0:0,y0:40,x1:380,y1:600,tx:0,ty:330,sp:22,rmax:5.5}},
  {id:"banner",flow:{top:58,bottom:470,order:["head","foot"]},name:"Banner principal",w:1920,h:500,kind:"circle",hide:["tag"],
   circle:{cx:125,cy:250,r:540,band:29,lineW:4},img:{x:0,y:0,w:665,h:500},
   tag:{x:768,y:56,h:40,fs:22},
   docs:{right:1669,cy:183,d:158,gap:42,nameFs:16,crmFs:14,rows2:{d:128,cy:118,pitch:192}},
   head:{x:768,y:118,w:502,fs:36,lh:1.08,maxH:235},
   foot:{left:766,cy:393,maxW:380,maxH:66},
   dots:{x0:1560,y0:0,x1:1920,y1:500,tx:1920,ty:250,sp:24,rmax:6.5}},
  {id:"mobile",flow:{top:288,bottom:494,order:["head","foot"]},name:"Site mobile",w:412,h:500,kind:"circle",hide:["tag","docs"],
   circle:{cx:206,cy:-186,r:452,band:8,lineW:3},img:{x:0,y:0,w:412,h:266},
   tag:{x:16,y:16,h:28,fs:15},
   docs:{right:392,cy:300,d:70,gap:18,nameFs:9,crmFs:8},
   head:{x:75,y:290,w:262,fs:18.5,lh:1.15,maxH:145},
   foot:{cx:206,cy:464,maxW:240,maxH:44},
   dots:{x0:0,y0:380,x1:412,y1:500,tx:0,ty:500,sp:13,rmax:3.5}},
  {id:"site",name:"Site",w:1920,h:1080,kind:"site",
   img:{x:0,y:0,w:1920,h:1080},foot:{cx:960,cy:895,maxW:900,maxH:140}},
  {id:"site_obr",name:"Site OBR e Hemo",w:1860,h:830,kind:"site",
   img:{x:0,y:0,w:1860,h:830},foot:{cx:930,cy:697,maxW:900,maxH:130}}
];
const ELNAME={bg:"Imagem de fundo",tag:"Tags",docs:"Doutores",head:"Texto da notícia",cta:"Botão",foot:"Rodapé",disc:"Disclaimer"};
/* Disclaimer abaixo do rodapé: texto e controle de fonte (tamanho em px
   no Feed de 1080 px; nos outros formatos acompanha a escala do rodapé) */
/* Alinhamento automático dos blocos (doutores, texto, botão, rodapé):
   on = liga/desliga, gap = distância entre blocos (% da automática),
   shift = sobe/desce o conjunto (px na escala do Feed) */
const DEFAULT_FLOW={on:true,gap:1,shift:0};
const DEFAULT_DISC={text:"",size:14,weight:"400",align:"center",color:"auto",italic:false};

/* =========================================================
   Utilidades
   ---------------------------------------------------------
   Atalho $(), mistura de cores, conversões de arquivo, botões de
   ícone, diálogos, o diálogo ask() (substitui confirm/prompt),
   o cache de imagens img() e o download de arquivos saveBlob().
   ========================================================= */
const $=id=>document.getElementById(id);
const uid=()=>Math.random().toString(36).slice(2,9);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const slug=s=>(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
let toastT;function toast(m,ms=3200){const t=$("toast");t.textContent=m;t.classList.add("on");clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove("on"),ms);}
function stamp(){const d=new Date(),p=n=>String(n).padStart(2,"0");return d.getFullYear()+p(d.getMonth()+1)+p(d.getDate())+"-"+p(d.getHours())+p(d.getMinutes())+p(d.getSeconds());}
function rr(ctx,x,y,w,h,r){r=Math.max(0,Math.min(r,w/2,h/2));ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
const isHex=c=>/^#[0-9a-f]{6}$/i.test(c||"");
function hexRgb(h){const n=parseInt(h.slice(1),16);return[(n>>16)&255,(n>>8)&255,n&255];}
function mix(a,b,t){const A=hexRgb(a),B=hexRgb(b);return"#"+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,"0")).join("");}
const blobToDataUrl=b=>new Promise((r,j)=>{const fr=new FileReader();fr.onload=()=>r(fr.result);fr.onerror=j;fr.readAsDataURL(b);});
function mkIco(t,l,fn,dis,cls){const b=document.createElement("button");b.type="button";b.className="ico"+(cls?" "+cls:"");b.textContent=t;b.title=l;b.setAttribute("aria-label",l);b.disabled=!!dis;b.addEventListener("click",fn);return b;}
function openDlg(d){if(d.showModal)d.showModal();else d.setAttribute("open","");}
function closeDlg(d){if(d.close)d.close();else d.removeAttribute("open");}
function ask({title,msg="",input=null,yes="OK"}){
  return new Promise(res=>{
    const d=$("askDlg");$("askTitle").textContent=title;$("askMsg").textContent=msg;$("askMsg").hidden=!msg;
    const inp=$("askInput");inp.hidden=input===null;inp.value=input||"";$("askYes").textContent=yes;
    const done=v=>{d.onclose=null;closeDlg(d);$("askYes").onclick=$("askNo").onclick=null;res(v);};
    $("askYes").onclick=()=>done(input===null?true:inp.value.trim());
    $("askNo").onclick=()=>done(null);
    inp.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();$("askYes").click();}};
    d.onclose=()=>res(null);
    openDlg(d);if(input!==null)setTimeout(()=>{inp.focus();inp.select();},30);
  });
}
/* Download: link temporário (funciona em qualquer navegador) */
/* Dentro do artefato do Claude o navegador bloqueia o link de download;
   ali o arquivo é entregue pela capacidade “downloads” (o Claude pede
   confirmação). Fora do artefato, usa o link temporário. */
let dlCap=null;
const dlReady=(window.claude&&typeof claude.use==="function")?claude.use("downloads").then(d=>dlCap=d).catch(()=>null):Promise.resolve(null);
async function saveBlob(blob,filename){
  const d=dlCap||await dlReady;
  if(d){
    try{await d.save({filename,data:blob});}
    catch(e){const c=e&&e.code;
      if(c==="declined")return;
      if(c==="rate_limited")toast("Já há um download aguardando confirmação. Conclua ou espere um instante e tente de novo.",5000);
      else if(c==="host_unavailable")toast("Este app não consegue salvar arquivos. Abra o gerador no navegador ou no computador.",6000);
      else toast("Não foi possível baixar o arquivo ("+(c||"erro")+"). Tente de novo.",5000);}
    return;
  }
  const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=filename;
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000);
}

/* Cache de imagens: cada endereço carrega uma vez; ao terminar, redesenha */
const imgs=new Map();
function img(src){
  if(!src)return null;
  let e=imgs.get(src);
  if(!e){const im=new Image();e={im,ok:false,err:false};imgs.set(src,e);
    im.onload=()=>{e.ok=true;onImgLoaded();};
    im.onerror=()=>{e.err=true;};
    im.decoding="async";im.src=src;}
  return e.ok?e.im:null;
}
let imgT;function onImgLoaded(){clearTimeout(imgT);imgT=setTimeout(()=>{footerChanged(false,true);renderSideThumbs();renderDbDocs();renderDbLogos();if($("pickDlg").open&&pickRender)pickRender();},30);}

/* =========================================================
   Estado
   ---------------------------------------------------------
   Todo o trabalho em andamento vive em “state” (marca, textos,
   doutores, imagem de fundo, ajustes por formato, rodapé, formatos
   personalizados). Fica salvo no IndexedDB DESTE navegador pela
   função save(). O banco compartilhado (cores, doutores…) fica em
   “bank”, que vem do repositório (Parte 3).
   ========================================================= */
function freshFooter(brand="oncologia"){
  return{settings:{...FDEF},active:"s3",importSrc:null,useImport:false,sections:[
    {id:"s1",title:"Realização",logos:brandLogos(brand).map(ref=>({ref,scale:1}))},
    {id:"s2",title:"Patrocínio",logos:[]},
    {id:"s3",title:"Apoio educacional",logos:[]}]};
}
/* Contorno da tag do evento: espessura (px na tag dos formatos grandes, 68 px de
   altura; nos menores é proporcional) e cor. Espessura 0 = sem contorno. */
const DEFAULT_EVSTROKE={w:3,color:"#9e9e9e"};
function freshState(){
  return{v:5,evStroke:{...DEFAULT_EVSTROKE},tab:"content",cpFmt:"feed_cta",disc:{...DEFAULT_DISC},flow:{...DEFAULT_FLOW},footScale:1,headScale:1,siteShade:{on:false,a:.4},brand:"oncologia",tagText:"Oncologia",tagUpper:true,eventTag:"",
    headline:"<b>BREAKWATER</b> reforça importância da terapia-alvo no câncer colorretal metastático com mutação BRAF V600E",
    subtitle:"",cta:"ASSISTA AGORA",zoom:24,docGap:1,dotsK:1,
    bg:{src:null,g:{cx:.5,cy:.5,z:1},per:{}},
    docs:[{id:uid(),name:"Dr. Fabio Kater",crm:"CRM: 99.002",src:null,cx:.5,cy:.42,z:1},
          {id:uid(),name:"Dr. Pedro Uson",crm:"CRM-SP: 148243",src:null,cx:.5,cy:.42,z:1}],
    off:{},customFormats:[],hiddenFormats:[],
    footer:freshFooter(),pid:uid(),langs:null};
}
let state=null;   /* criado em init(), depois que todas as declarações existem */
let sel=null;
function O(fid,el){const a=state.off[fid]||(state.off[fid]={});return a[el]||(a[el]={x:0,y:0,s:1,w:1});}
function isHidden(f,el){const a=state.off[f.id];const o=a&&a[el];if(o&&typeof o.hide==="boolean")return o.hide;return !!(f.hide&&f.hide.includes(el));}
function frameFor(fid){return state.bg.per[fid]||state.bg.g;}

/* Cores e sombra em uso: as do banco, ou o rascunho do administrador
   enquanto ele edita (antes de publicar) */
const C=()=>colorDraft||bank.colors;
const LOOK=()=>lookDraft||bank.look;
function BR(){const c=C()[state.brand]||DEFAULT_COLORS[state.brand];const m=BRAND_META[state.brand];
  return{...m,primary:c.dark,tagFill:c.dark,accent:c.light,ctaA:c.dark,ctaB:c.light,ph:[mix(c.dark,"#ffffff",.12),mix(c.dark,"#000000",.62)]};}

const IDB={p:null,
  open(){if(!this.p)this.p=new Promise((res,rej)=>{try{const r=indexedDB.open("gerador-artes",1);r.onupgradeneeded=()=>r.result.createObjectStore("kv");r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);}catch(e){rej(e);}});return this.p;},
  async get(k){const db=await this.open();return new Promise((res,rej)=>{const t=db.transaction("kv").objectStore("kv").get(k);t.onsuccess=()=>res(t.result);t.onerror=()=>rej(t.error);});},
  async set(k,v){const db=await this.open();return new Promise((res,rej)=>{const t=db.transaction("kv","readwrite");t.objectStore("kv").put(v,k);t.oncomplete=()=>res();t.onerror=()=>rej(t.error);});}};
let saveT;function save(){clearTimeout(saveT);saveT=setTimeout(()=>{syncLangCur();IDB.set("state",JSON.parse(JSON.stringify(state))).catch(()=>{});histSchedule();},500);}

/* =========================================================
   Biblioteca de logos (a mesma em todas as abas)
   ---------------------------------------------------------
   Junta em “lib”: os logos do logos.json (grupo e farmacêuticas,
   inclusive vagas sem arquivo) e os logos locais enviados por quem
   não é administrador (ficam só no navegador dela).
   Ids: grupo → "g_" + nome sem acento/espaço (ex.: g_tribemd);
        farmacêutica → "f_" + nome com hífens (ex.: f_daiichi-sankyo).
   ========================================================= */
const lib=new Map();
let GROUP_LOGOS=[],PHARMA_LOGOS=[],TEMPLATES=[];
let localLogos=[];
const LOCAL_KEY="rodape-logos-locais-v1";   // mesma chave do Gerador de rodapé
/* Imagens publicadas nesta sessão: enquanto o Pages não republica,
   a imagem vem daqui (endereço → data URL) */
const pendingSrc={};
const fileSrc=path=>{if(pendingSrc[path])return pendingSrc[path];
  /* Arquivo enviado pelo site: o banco guarda o endereço do armazenamento do artefato */
  const i=path.search(/https?:\/\/|\/_blob\//);if(i>=0)return path.slice(i);
  return path.split("/").map(encodeURIComponent).join("/");};

function applyManifest(m){
  const gid=n=>"g_"+slug(n).replace(/-/g,"");
  const fid=n=>"f_"+slug(n);
  GROUP_LOGOS=(m.grupo||[]).filter(x=>x&&x.nome&&x.arquivo).map(x=>({id:gid(x.nome),name:x.nome,src:fileSrc("logos/grupo/"+x.arquivo)}));
  PHARMA_LOGOS=(m.farmaceuticas||[]).filter(x=>x&&x.nome).map(x=>({id:fid(x.nome),name:x.nome,src:x.arquivo?fileSrc("logos/farmaceuticas/"+x.arquivo):null}));
  const byName=new Map([...GROUP_LOGOS,...PHARMA_LOGOS].map(l=>[slug(l.name),l.id]));
  TEMPLATES=(m.templates||[]).map(t=>({name:t.nome,logos:(t.realizacao||[]).map(n=>byName.get(slug(n))).filter(Boolean)})).filter(t=>t.name&&t.logos.length);
}
function rebuildLib(){
  lib.clear();
  GROUP_LOGOS.forEach(l=>lib.set(l.id,{...l,group:"grupo",builtin:true,pedido:isPedidoLogo("grupo",l.name)}));
  PHARMA_LOGOS.forEach(l=>lib.set(l.id,{...l,group:"farma",builtin:!!l.src,pedido:isPedidoLogo("farma",l.name)}));
  localLogos.forEach(d=>{const prev=lib.get(d.id);lib.set(d.id,{id:d.id,name:d.name||(prev&&prev.name)||"Logo",group:d.group==="grupo"?"grupo":"farma",src:d.dataUrl,local:true,pending:!!d.pending});});
}
function loadLocalLogos(){try{localLogos=JSON.parse(localStorage.getItem(LOCAL_KEY)||"[]");}catch(e){localLogos=[];}}
function saveLocalLogos(){try{localStorage.setItem(LOCAL_KEY,JSON.stringify(localLogos));return true;}catch(e){return false;}}
function libItems(filter,q){
  const order={grupo:0,farma:1};q=slug(q||"");
  return[...lib.values()].filter(l=>(filter==="all"||l.group===filter)&&(!q||slug(l.name).includes(q)))
    .sort((a,b)=>(order[a.group]-order[b.group])||((!!b.src)-(!!a.src))||a.name.localeCompare(b.name,"pt-BR"));
}
/* Logos da “Realização” de uma marca: o template do logos.json com o
   mesmo nome; se não existir, os logos padrão da marca */
function brandLogos(id){const m=BRAND_META[id];const t=TEMPLATES.find(t=>slug(t.name)===slug(m.tpl));return t?t.logos.slice():m.fallback.slice();}

/* =========================================================
   Motor do rodapé (o mesmo do Gerador de rodapé)
   ---------------------------------------------------------
   Calcula o tamanho de cada logo e monta o rodapé em um de 3 modos:
     row    → seções lado a lado, título acima
     inline → título AO LADO dos logos (rodapé fino, até 1920 px)
     stack  → seções empilhadas
   e reduz tudo até caber (1080 × 600, ou 1920 de largura no fino).
   fLayout() recebe qualquer rodapé (o atual ou um salvo no banco).
   footerChanged() é o ponto único que avisa todas as abas.
   ========================================================= */
const mctx=document.createElement("canvas").getContext("2d");
function fTitle(S,s){return S.upper?(s.title||"").toLocaleUpperCase("pt-BR"):(s.title||"");}
function fSetFont(ctx,S,size){ctx.font=`${S.titleWeight} ${size}px ${FONT}`;try{ctx.letterSpacing=S.upper?(size*.08)+"px":"0px";}catch(e){}}
function fPrepared(F){
  return F.sections.map(s=>({s,items:s.logos.map(it=>{const l=lib.get(it.ref);if(!l||!l.src)return null;const im=img(l.src);
    const a=im?im.naturalWidth/im.naturalHeight:3;return{it,l,img:im,a:a||3};}).filter(Boolean)})).filter(x=>x.items.length);
}
function fSizeItem(x,lh,mw){let h=lh*x.it.scale,w=h*x.a;const cap=mw*x.it.scale;if(w>cap){w=cap;h=w/x.a;}return{w,h};}
function fBuild(S,secs,mode,k){
  const lh=S.logoH*k,mw=S.maxW*k,gap=S.gap*k,pad=S.pad*k,sg=S.secGap*k,ts=S.titleSize*k,lw=S.lineW;
  fSetFont(mctx,S,ts);
  const anyTitle=secs.some(x=>fTitle(S,x.s).trim());
  const tH=anyTitle?ts*1.25:0,tGap=anyTitle?Math.max(6,ts*.9):0;
  const els=[];
  const blocks=secs.map(x=>{const t=fTitle(S,x.s).trim();return{x,t,tw:t?mctx.measureText(t).width:0,sizes:x.items.map(i=>fSizeItem(i,lh,mw))};});
  let W,H;
  if(mode==="inline"){
    /* Título ao lado: até 2 linhas, centralizado na altura dos logos */
    const padY=pad*.55,padX=pad*1.8,tGapX=Math.max(10,ts*1.6),lineH=ts*1.2;
    blocks.forEach(b=>{
      b.cw=b.sizes.reduce((a,z)=>a+z.w,0)+gap*(b.sizes.length-1);b.mh=Math.max(...b.sizes.map(z=>z.h));b.lines=[];
      if(b.t){const words=b.t.split(/\s+/);const limit=Math.max(ts*7,...words.map(w=>mctx.measureText(w).width));let cur="";
        words.forEach(w=>{const test=cur?cur+" "+w:w;if(cur&&b.lines.length<1&&mctx.measureText(test).width>limit){b.lines.push(cur);cur=w;}else cur=test;});
        if(cur)b.lines.push(cur);}
      b.tw2=b.lines.length?Math.max(...b.lines.map(l=>mctx.measureText(l).width)):0;b.th=b.lines.length*lineH;
      b.w=(b.tw2?b.tw2+tGapX:0)+b.cw;
    });
    const band=Math.max(...blocks.map(b=>Math.max(b.mh,b.th)));
    W=2*padX+blocks.reduce((a,b)=>a+b.w,0)+(blocks.length-1)*(2*sg+lw);
    if(S.fill&&W<FMAXW_INLINE){const extra=(FMAXW_INLINE-W)/blocks.length;blocks.forEach(b=>b.extra=extra);W=FMAXW_INLINE;}
    H=2*padY+band;
    let x=padX;
    blocks.forEach((b,i)=>{
      const extra=b.extra||0;let cx=x+extra/2;
      if(b.lines.length){els.push({type:"text",text:b.lines.join(" "),lines:b.lines,lh:lineH,x:cx,y:padY+(band-b.th)/2,h:b.th,w:b.tw2,align:"left",size:ts});cx+=b.tw2+tGapX;}
      b.x.items.forEach((it,j)=>{const z=b.sizes[j];els.push({type:"logo",img:it.img,name:it.l.name,x:cx,y:padY+(band-z.h)/2,w:z.w,h:z.h});cx+=z.w+gap;});
      x+=b.w+extra;
      if(i<blocks.length-1){if(lw>0)els.push({type:"line",x:x+sg,y:padY,w:lw,h:band});x+=2*sg+lw;}
    });
  }else if(mode==="row"){
    blocks.forEach(b=>{b.cw=b.sizes.reduce((a,z)=>a+z.w,0)+gap*(b.sizes.length-1);b.w=Math.max(b.cw,b.tw);b.mh=Math.max(...b.sizes.map(z=>z.h));});
    const band=Math.max(...blocks.map(b=>b.mh));
    W=2*pad+blocks.reduce((a,b)=>a+b.w,0)+(blocks.length-1)*(2*sg+lw);
    if(S.fill&&W<FMAXW){const extra=(FMAXW-W)/blocks.length;blocks.forEach(b=>b.w+=extra);W=FMAXW;}
    H=2*pad+tH+tGap+band;
    let x=pad;
    blocks.forEach((b,i)=>{
      if(b.t)els.push({type:"text",text:b.t,x:S.align==="center"?x+b.w/2:x,y:pad,h:tH,w:b.tw,align:S.align,size:ts});
      let lx=S.align==="center"?x+(b.w-b.cw)/2:x;
      b.x.items.forEach((it,j)=>{const z=b.sizes[j];els.push({type:"logo",img:it.img,name:it.l.name,x:lx,y:pad+tH+tGap+(band-z.h)/2,w:z.w,h:z.h});lx+=z.w+gap;});
      x+=b.w;
      if(i<blocks.length-1){if(lw>0)els.push({type:"line",x:x+sg,y:pad,w:lw,h:H-2*pad});x+=2*sg+lw;}
    });
  }else{
    const inner=FMAXW-2*pad,gy=gap*.7;
    blocks.forEach(b=>{
      const rows=[];let cur=[],cw=0;
      b.sizes.forEach((z,j)=>{const add=(cur.length?gap:0)+z.w;if(cur.length&&cw+add>inner){rows.push({items:cur,w:cw});cur=[];cw=0;}cw+=(cur.length?gap:0)+z.w;cur.push(j);});
      if(cur.length)rows.push({items:cur,w:cw});
      rows.forEach(r=>r.h=Math.max(...r.items.map(j=>b.sizes[j].h)));
      b.rows=rows;b.w=Math.max(b.tw,...rows.map(r=>r.w));
      b.bh=(b.t?tH+tGap:0)+rows.reduce((a,r)=>a+r.h,0)+gy*(rows.length-1);
    });
    W=S.fill?FMAXW:Math.min(FMAXW,2*pad+Math.max(...blocks.map(b=>b.w)));
    const iw=W-2*pad;
    H=2*pad+blocks.reduce((a,b)=>a+b.bh,0)+(blocks.length-1)*(2*sg+lw);
    let y=pad;
    blocks.forEach((b,i)=>{
      if(b.t){els.push({type:"text",text:b.t,x:S.align==="center"?pad+iw/2:pad,y,h:tH,w:b.tw,align:S.align,size:ts});y+=tH+tGap;}
      b.rows.forEach((r,ri)=>{
        let lx=S.align==="center"?pad+(iw-r.w)/2:pad;
        r.items.forEach(j=>{const z=b.sizes[j],it=b.x.items[j];els.push({type:"logo",img:it.img,name:it.l.name,x:lx,y:y+(r.h-z.h)/2,w:z.w,h:z.h});lx+=z.w+gap;});
        y+=r.h+(ri<b.rows.length-1?gy:0);
      });
      if(i<blocks.length-1){if(lw>0)els.push({type:"line",x:pad,y:y+sg,w:iw,h:lw});y+=2*sg+lw;}
    });
  }
  W=Math.ceil(W);H=Math.ceil(H);
  return{W,H,els,k,mode,S,fits:W<=(mode==="inline"?FMAXW_INLINE:FMAXW)&&H<=FMAXH};
}
function fLayout(F){
  const secs=fPrepared(F);if(!secs.length)return null;
  const S={...FDEF,...F.settings};const modes=S.layout==="auto"?["row","stack"]:[S.layout];
  let last;
  for(let k=1;k>=.3;k=Math.round((k-.025)*1000)/1000){for(const m of modes){last=fBuild(S,secs,m,k);if(last.fits)return last;}}
  return last;
}
function fDrawEl(ctx,e,S,ox=0,oy=0){
  if(e.type==="bg"){ctx.fillStyle=S.bg;rr(ctx,e.x-ox,e.y-oy,e.w,e.h,S.radius);ctx.fill();}
  else if(e.type==="line"){ctx.fillStyle=S.lineColor;ctx.fillRect(e.x-ox,e.y-oy,e.w,e.h);}
  else if(e.type==="text"){fSetFont(ctx,S,e.size);ctx.fillStyle=S.titleColor;ctx.textBaseline="middle";ctx.textAlign=e.align==="center"?"center":"left";
    if(e.lines&&e.lines.length>1)e.lines.forEach((ln,i)=>ctx.fillText(ln,e.x-ox,e.y+e.lh*(i+.5)-oy));
    else ctx.fillText(e.text,e.x-ox,e.y+e.h/2-oy);
    try{ctx.letterSpacing="0px";}catch(_){}}
  else if(e.type==="logo"&&e.img){ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";ctx.drawImage(e.img,e.x-ox,e.y-oy,e.w,e.h);}
}
function fDrawAll(ctx,L){fDrawEl(ctx,{type:"bg",x:0,y:0,w:L.W,h:L.H},L.S);L.els.forEach(e=>fDrawEl(ctx,e,L.S));}
function fCanvas(L){const c=document.createElement("canvas");c.width=L.W;c.height=L.H;fDrawAll(c.getContext("2d"),L);return c;}

/* Rodapé atual (o mesmo em todas as abas) */
let footerDirty=true,footerL=null,footerCache=null;
function footerLayout(){if(footerDirty){footerDirty=false;footerL=fLayout(state.footer);footerCache=footerL?fCanvas(footerL):null;}return footerL;}
function footerCanvas(){
  if(state.footer.useImport&&state.footer.importSrc)return img(state.footer.importSrc);
  footerLayout();return footerCache;
}
function realizacao(){let s=state.footer.sections.find(x=>slug(x.title).includes("realiza"));
  if(!s){s={id:"s"+uid(),title:"Realização",logos:[]};state.footer.sections.unshift(s);}return s;}
function footerChanged(structural,quiet){
  footerDirty=true;if(!quiet)save();
  if(structural){renderFtSecs();renderNewsFooterUI();}
  scheduleFt();drawNewsFooterPreview();scheduleAll();
}

/* =========================================================
   ABA RODAPÉ – interface do Gerador de rodapé
   ---------------------------------------------------------
   Biblioteca (pesquisa, filtros, arrastar; no modo administrador,
   “Trocar” e “Remover” em cada logo), seções, controles rápidos
   (Título acima / Título ao lado + arredondamento), ajustes,
   templates, prévia, quadro de vídeo e exportação PNG/PSD.
   ========================================================= */
let ftFilter="all";
function renderFtLib(){
  const box=$("ftLib");box.textContent="";
  const add=document.createElement("button");add.type="button";add.className="ltile add";
  add.innerHTML='<span class="plus">+</span><span></span>';
  add.lastChild.textContent=gh.on?(ftFilter==="grupo"?"Publicar logo do grupo":ftFilter==="farma"?"Publicar farmacêutica":"Publicar novo logo")
                                 :(ftFilter==="grupo"?"Novo logo do grupo":ftFilter==="farma"?"Nova farmacêutica":"Novo logo");
  add.addEventListener("click",()=>openUpload({group:ftFilter==="grupo"?"grupo":"farma",name:$("ftQ").value.trim()}));
  box.append(add);
  const items=libItems(ftFilter,$("ftQ").value);
  if(!items.length){const p=document.createElement("p");p.className="note";p.style.gridColumn="1/-1";p.textContent="Nenhum logo com esse nome. Use “+ Novo logo” para adicioná-lo.";box.append(p);return;}
  items.forEach(l=>box.append(logoTile(l,{onPick:()=>ftAddToActive(l.id),draggable:true})));
}
/* Bloco de um logo. Logos locais têm “×”; no modo administrador, os
   logos do banco têm “Trocar” e “Remover” (valem para todos). */
function logoTile(l,{onPick,draggable}){
  const t=document.createElement("div");t.className="ltile"+(l.src?"":" missing");t.tabIndex=0;t.title=l.name;
  if(l.src){
    const im=document.createElement("img");im.alt=l.name;im.src=l.src;im.loading="lazy";t.append(im);
    const nm=document.createElement("div");nm.className="nm";nm.textContent=l.name+(l.pending?" · pendente":l.pedido?" · no pedido":l.local?" · só neste navegador":"");t.append(nm);
    if(l.pedido)t.classList.add("pedido");
    /* Logo provisório criado pelo “Importar rodapé”: falta importar o arquivo de verdade */
    if(l.pending){t.classList.add("pending");
      const pb=document.createElement("button");pb.type="button";pb.className="pend";pb.textContent="Pendente · importar";
      pb.title="Este logo é um recorte provisório do rodapé importado. Clique para importar o arquivo do logo.";
      pb.addEventListener("click",e=>{e.stopPropagation();irOpenPendingUpload(l);});t.append(pb);}
    if(draggable){t.draggable=true;t.addEventListener("dragstart",e=>{e.dataTransfer.setData("text/x-logo",l.id);e.dataTransfer.effectAllowed="copy";});}
    if(onPick){t.addEventListener("click",onPick);t.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();onPick();}});}
    if(l.local){
      const x=document.createElement("button");x.className="x";x.type="button";x.textContent="×";x.setAttribute("aria-label","Excluir "+l.name);
      x.addEventListener("click",e=>{e.stopPropagation();
        if(!x.classList.contains("confirm")){x.classList.add("confirm");x.textContent="Excluir?";setTimeout(()=>{x.classList.remove("confirm");x.textContent="×";},2600);return;}
        deleteLocalLogo(l);});
      t.append(x);
    }
    if(l.builtin){
      t.classList.add("has-adm");
      const bar=document.createElement("div");bar.className="adm";
      const tr=document.createElement("button");tr.type="button";tr.textContent="Trocar";
      tr.addEventListener("click",e=>{e.stopPropagation();openUpload({replace:l,name:l.name,group:l.group});});
      bar.append(tr);
      if(gh.on){const rm=document.createElement("button");rm.type="button";rm.className="rm";rm.textContent="Remover";
        rm.addEventListener("click",e=>{e.stopPropagation();
          if(!rm.classList.contains("confirm")){rm.classList.add("confirm");rm.textContent="Confirmar?";setTimeout(()=>{rm.classList.remove("confirm");rm.textContent="Remover";},2600);return;}
          adminRemoveLogo(l);});
        bar.append(rm);}
      t.append(bar);
    }
  }else{
    const b=document.createElement("b");b.textContent=l.name;const s=document.createElement("span");s.textContent=gh.on?"Publicar logo":"Enviar logo";t.append(b,s);
    const open=()=>openUpload({slot:l.id,name:l.name});
    t.addEventListener("click",open);t.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();open();}});
  }
  return t;
}
function ftAddToActive(ref){
  const F=state.footer;let sec=F.sections.find(s=>s.id===F.active)||F.sections[0];
  if(!sec){sec={id:"s"+uid(),title:"Nova seção",logos:[]};F.sections.push(sec);F.active=sec.id;}
  sec.logos.push({ref,scale:1});footerChanged(true);
  const l=lib.get(ref);toast("“"+(l?l.name:"Logo")+"” adicionado a “"+(sec.title||"seção")+"”",1800);
}
let dragChip=null;
function renderFtSecs(){
  const F=state.footer;const box=$("ftSecs");box.textContent="";
  F.sections.forEach((sec,si)=>{
    const card=document.createElement("section");card.className="f-sec"+(F.active===sec.id?" active":"");
    card.addEventListener("pointerdown",()=>{if(F.active!==sec.id){F.active=sec.id;save();document.querySelectorAll(".f-sec").forEach(c=>c.classList.toggle("active",c===card));}});
    const top=document.createElement("div");top.className="f-sec-top";
    const inp=document.createElement("input");inp.className="f-sec-title";inp.value=sec.title;inp.placeholder="Título (opcional)";inp.setAttribute("aria-label","Título da seção");
    inp.addEventListener("input",()=>{sec.title=inp.value;footerChanged(false);renderNewsFooterUI();});
    top.append(inp,
      mkIco("‹","Mover para a esquerda",()=>{F.sections.splice(si,1);F.sections.splice(si-1,0,sec);footerChanged(true);},si===0),
      mkIco("›","Mover para a direita",()=>{F.sections.splice(si,1);F.sections.splice(si+1,0,sec);footerChanged(true);},si===F.sections.length-1),
      mkIco("×","Excluir seção",()=>{F.sections.splice(si,1);if(F.active===sec.id)F.active=F.sections[0]&&F.sections[0].id;footerChanged(true);},false,"del"));
    const zone=document.createElement("div");zone.className="zone";
    if(!sec.logos.length){const h=document.createElement("div");h.className="hint";h.textContent="Arraste logos para cá";zone.append(h);}
    sec.logos.forEach((it,li)=>{
      const l=lib.get(it.ref);
      const c=document.createElement("div");c.className="chip";c.draggable=true;c.title=l?l.name:"Logo removido";
      const th=document.createElement("div");th.className="th";
      if(l&&l.src){const im=document.createElement("img");im.src=l.src;im.alt="";th.append(im);}else{th.textContent=l?l.name:"Logo removido";th.style.fontSize="11px";}
      const sc=document.createElement("span");sc.className="sc";sc.textContent=Math.round(it.scale*100)+"%";
      const setS=d=>{it.scale=clamp(Math.round((it.scale+d)*10)/10,.4,2);sc.textContent=Math.round(it.scale*100)+"%";footerChanged(false);};
      c.append(th,mkIco("−","Diminuir logo",()=>setS(-.1)),sc,mkIco("+","Aumentar logo",()=>setS(.1)),
        mkIco("×","Remover do rodapé",()=>{sec.logos.splice(li,1);footerChanged(true);},false,"del"));
      c.addEventListener("dragstart",e=>{dragChip={si,li};e.dataTransfer.setData("text/x-chip","1");e.dataTransfer.effectAllowed="move";c.classList.add("dragging");});
      c.addEventListener("dragend",()=>{dragChip=null;c.classList.remove("dragging");});
      c.addEventListener("dragover",e=>{e.preventDefault();c.classList.add("drop-before");});
      c.addEventListener("dragleave",()=>c.classList.remove("drop-before"));
      c.addEventListener("drop",e=>{e.preventDefault();e.stopPropagation();c.classList.remove("drop-before");zone.classList.remove("over");ftHandleDrop(e,sec,li);});
      zone.append(c);
    });
    zone.addEventListener("dragover",e=>{e.preventDefault();zone.classList.add("over");});
    zone.addEventListener("dragleave",e=>{if(!zone.contains(e.relatedTarget))zone.classList.remove("over");});
    zone.addEventListener("drop",e=>{e.preventDefault();zone.classList.remove("over");ftHandleDrop(e,sec,sec.logos.length);});
    card.append(top,zone);box.append(card);
  });
  ftMarkTemplate();
}
function ftHandleDrop(e,sec,index){
  const F=state.footer;const ref=e.dataTransfer.getData("text/x-logo");
  if(ref){sec.logos.splice(index,0,{ref,scale:1});F.active=sec.id;footerChanged(true);return;}
  if(dragChip){const from=F.sections[dragChip.si];const [it]=from.logos.splice(dragChip.li,1);
    if(from===sec&&dragChip.li<index)index--;sec.logos.splice(index,0,it);dragChip=null;footerChanged(true);}
}
const FT_RANGES=["logoH","maxW","gap","secGap","pad","radius","titleSize","lineW","vMargin"];
function syncFtSettings(){
  const S=state.footer.settings;
  FT_RANGES.forEach(k=>{$("s_"+k).value=S[k];$("o_"+k).textContent=S[k]+" px";});
  $("s_layout").value=S.layout;$("s_fill").checked=S.fill;$("s_titleWeight").value=S.titleWeight;$("s_align").value=S.align;$("s_upper").checked=S.upper;
  ["titleColor","lineColor","bg"].forEach(k=>$("s_"+k).value=S[k]);
  $("q_radius").value=S.radius;$("oq_radius").textContent=S.radius+" px";
  document.querySelectorAll("#ftSeg button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.layout===S.layout?"true":"false"));
}
function renderSwatches(){
  const c=C();const list=[c.black,c.tribemd.dark,c.tribemd.light,c.oncologia.dark,c.oncologia.light,c.hemo.dark,c.hemo.light,"#7f7f7f","#ffffff",c.white];
  document.querySelectorAll(".swatches").forEach(w=>{w.textContent="";
    [...new Set(list)].forEach(col=>{const b=document.createElement("button");b.type="button";b.className="sw";b.style.background=col;b.setAttribute("aria-label",col);b.title=col;
      b.addEventListener("click",()=>{const k=w.dataset.for.slice(2);state.footer.settings[k]=col;$(w.dataset.for).value=col;footerChanged(false);});w.append(b);});});
}
function ftMarkTemplate(){const s=state.footer.sections.find(x=>slug(x.title).includes("realiza"));const cur=s?s.logos.map(l=>l.ref).join(","):"";
  document.querySelectorAll(".tpl-btn").forEach(b=>b.setAttribute("aria-pressed",b.dataset.key===cur?"true":"false"));}
function renderFtTemplates(){const g=$("ftTpl");g.textContent="";
  TEMPLATES.forEach(t=>{const b=document.createElement("button");b.type="button";b.className="tpl-btn";b.dataset.key=t.logos.join(",");b.textContent=t.name;
    b.title="Realização: "+t.logos.map(id=>(lib.get(id)||{}).name).join(" + ");
    b.addEventListener("click",()=>{const s=realizacao();s.logos=t.logos.map(ref=>({ref,scale:1}));const next=state.footer.sections.find(x=>x!==s);state.footer.active=(next||s).id;footerChanged(true);toast("Template “"+t.name+"” aplicado em “Realização”.",2200);});
    g.append(b);});ftMarkTemplate();}

let ftRq=null;
function scheduleFt(){if(ftRq)return;ftRq=requestAnimationFrame(()=>{ftRq=null;if(state.tab==="foot")ftRender();});}
/* =========================================================
   Rodapé completo = rodapé + disclaimer logo abaixo
   ---------------------------------------------------------
   É o mesmo bloco que aparece nas artes: o disclaimer tem o tamanho,
   peso, cor e itálico escolhidos, na proporção que ganha no Feed
   (1080 px), sempre centralizado. Com o “fundo preto transparente do
   disclaimer” ligado, a pílula escura aparece aqui também.
   Usado na prévia da aba Rodapé, no quadro 1920 × 1080, nos downloads
   e na prévia do passo 5 da aba Conteúdo.
   ========================================================= */
function fullFooter(src,onlyDisc){
  const fw=src.width||src.naturalWidth,fh=src.height||src.naturalHeight;
  const DS=state.disc||DEFAULT_DISC;const txt=(DS.text||"").trim();
  const F=BASE_FORMATS.find(x=>x.id==="feed").foot;const k=Math.min(F.maxW/fw,F.maxH/fh,1.2);
  let d=null,W=fw,H=fh;
  if(txt){
    const fs=DS.size/k,lh=fs*1.3,maxW=fw;   /* mesma largura do bloco branco do rodapé */const font=`${DS.italic?"italic ":""}${DS.weight} ${fs}px ${FONT}`;
    const lines=wrapPlain(DS.text,font,maxW);const dh=lines.length*lh;
    const shaded=!!(state.siteShade&&state.siteShade.on);const gap=fs*(shaded?1.4:.7);
    const tw=Math.max(...lines.map(L=>L.w)),px=fs*.9,py=fs*.45;
    W=Math.ceil(Math.max(fw,tw+2*px+4));H=Math.ceil(fh+gap+dh+(shaded?py:0)+2);
    const CC=C();const col=DS.color==="black"?CC.black:DS.color==="white"?CC.white:DS.color==="gray"?"#7f7f7f":DS.color==="brand"?BR().primary:(shaded?CC.white:mix(CC.black,CC.white,.15));
    d={fs,lh,font,lines,dh,shaded,tw,px,py,y:fh+gap,col};
  }
  const c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d");
  const fx=(W-fw)/2;
  if(!onlyDisc)x.drawImage(src,fx,0);
  if(d){
    if(d.shaded){const a=state.siteShade.a;x.fillStyle=`rgba(0,0,0,${a})`;const bh=d.dh+2*d.py;rr(x,W/2-d.tw/2-d.px,d.y-d.py,d.tw+2*d.px,bh,Math.min(bh/2,d.fs*.9));x.fill();}
    x.font=d.font;x.fillStyle=d.col;x.textBaseline="alphabetic";x.textAlign="center";
    d.lines.forEach((L,i)=>x.fillText(L.t,W/2,d.y+i*d.lh+d.fs*.95));
  }
  return{canvas:c,W,H,fx,fw,hasDisc:!!d,disc:d};
}
/* Disclaimer do rodapé completo como texto editável (+ pílula escura, se ligada) */
function fullFooterDiscPsd(FF,dx,dy){
  const d=FF.disc;if(!d)return[];const W=FF.W,out=[];
  if(d.shaded){const a=state.siteShade.a,bh=d.dh+2*d.py,bx=W/2-d.tw/2-d.px,by=d.y-d.py,bw=d.tw+2*d.px;
    const x=Math.floor(bx),y=Math.floor(by),c=document.createElement("canvas");c.width=Math.ceil(bx+bw)-x;c.height=Math.ceil(by+bh)-y;
    const g=c.getContext("2d");g.translate(-x,-y);g.fillStyle=`rgba(0,0,0,${a})`;rr(g,bx,by,bw,bh,Math.min(bh/2,d.fs*.9));g.fill();
    out.push({name:"Fundo do disclaimer",left:x+dx,top:y+dy,canvas:c});}
  const DS=state.disc||DEFAULT_DISC;
  out.push(psdTextLayer({name:"Disclaimer",kind:"box",x:W/2-FF.fw/2-1,y:d.y+d.fs*(.95-PS_ASC),w:FF.fw+2,h:d.dh+d.lh,lh:d.lh,align:"center",
    runs:discRuns(DS,d.fs,d.col),box:{x:W/2-d.tw/2-4,y:d.y-4,w:d.tw+8,h:d.dh+8},
    draw:ctx=>{ctx.font=d.font;ctx.fillStyle=d.col;ctx.textBaseline="alphabetic";ctx.textAlign="center";
      d.lines.forEach((L,i)=>ctx.fillText(L.t,W/2,d.y+i*d.lh+d.fs*.95));}},dx,dy));
  return out;
}
/* Rodapé em camadas para o PSD: fundo, linhas e logos como imagem;
   títulos como texto editável. (ox, oy) = posição no documento; sc = escala. */
function footerPsdKids(L,ox,oy,sc){
  const S=L.S,kids=[];
  const ras=(name,e)=>{const x=Math.floor(e.x*sc),y=Math.floor(e.y*sc),w=Math.max(1,Math.ceil((e.x+e.w)*sc)-x),h=Math.max(1,Math.ceil((e.y+e.h)*sc)-y);
    const c=document.createElement("canvas");c.width=w;c.height=h;const g=c.getContext("2d");g.translate(-x,-y);g.scale(sc,sc);fDrawEl(g,e,S);
    return{name,left:ox+x,top:oy+y,canvas:c};};
  kids.push(ras("Fundo",{type:"bg",x:0,y:0,w:L.W,h:L.H}));
  L.els.filter(e=>e.type==="line").forEach((e,i)=>kids.push(ras("Linha "+(i+1),e)));
  L.els.filter(e=>e.type==="logo"&&e.img).forEach(e=>kids.push(ras(e.name,e)));
  L.els.filter(e=>e.type==="text").forEach(e=>{
    const fs=e.size*sc,multi=e.lines&&e.lines.length>1,lh=(multi?e.lh:e.h)*sc;
    const font=`${S.titleWeight} ${fs}px ${FONT}`;const mid=(multi?e.y+e.lh/2:e.y+e.h/2)*sc;
    const t=multi?e.lines.join("\n"):e.text;const bx=(e.align==="center"?e.x-e.w/2:e.x)*sc;
    kids.push(psdTextLayer({name:"Título – "+e.text,kind:"point",x:e.x*sc,y:baselineFrom(font,fs,mid,"middle"),align:e.align==="center"?"center":"left",
      lh:multi?lh:0,track:S.upper?80:0,runs:[{t,w:S.titleWeight,fs,color:S.titleColor}],
      box:{x:bx-4,y:e.y*sc-2,w:e.w*sc+8,h:e.h*sc+4},draw:g=>{g.scale(sc,sc);fDrawEl(g,e,S);}},ox,oy));
  });
  return kids;
}
function ftVPos(L){const m=Math.min(state.footer.settings.vMargin,VH-L.H);return{x:Math.round((VW-L.W)/2),y:VH-L.H-m};}
function ftRender(){
  const L0=footerLayout();const cv=$("ftCv");
  const FF=L0?fullFooter(fCanvas(L0)):null;const L=L0&&{...L0,W:FF.W,H:FF.H};
  const off=!L;cv.hidden=off;$("ftEmpty").hidden=!off;["ftPngBtn","ftPsdBtn","ftVidBtn","ftSaveDb"].forEach(id=>$(id).disabled=off);
  const vc=$("ftVcv"),vx=vc.getContext("2d");vx.clearRect(0,0,vc.width,vc.height);
  if(off){$("ftDims").textContent="vazio";$("ftFit").textContent="";return;}
  const dpr=Math.min(2,window.devicePixelRatio||1);
  cv.width=Math.round(L.W*dpr);cv.height=Math.round(L.H*dpr);cv.style.width=L.W+"px";
  const ctx=cv.getContext("2d");ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,L.W,L.H);ctx.drawImage(FF.canvas,0,0);
  $("ftDims").textContent=L.W+" × "+L.H+" px";
  $("ftFit").textContent=L.k<1?"· logos reduzidos a "+Math.round(L.k*100)+"% para caber em "+(L.mode==="inline"?"1920 px de largura":"1080 × 600"):"";
  const p=ftVPos(L),s=vc.width/VW;vx.imageSmoothingEnabled=true;vx.imageSmoothingQuality="high";vx.drawImage(cv,p.x*s,p.y*s,L.W*s,L.H*s);
}
function ftVertical(L){const FF=fullFooter(fCanvas(L));const c=document.createElement("canvas");c.width=VW;c.height=VH;const p=ftVPos(FF);c.getContext("2d").drawImage(FF.canvas,p.x,p.y);return c;}
function wireFooterTab(){
  $("ftQ").addEventListener("input",renderFtLib);
  document.querySelectorAll("#ftFilters .tab").forEach(b=>b.addEventListener("click",()=>{ftFilter=b.dataset.f;document.querySelectorAll("#ftFilters .tab").forEach(x=>x.setAttribute("aria-pressed",x===b?"true":"false"));renderFtLib();}));
  FT_RANGES.forEach(k=>$("s_"+k).addEventListener("input",e=>{state.footer.settings[k]=+e.target.value;$("o_"+k).textContent=e.target.value+" px";if(k==="radius")syncFtSettings();footerChanged(false);}));
  ["layout","titleWeight","align"].forEach(k=>$("s_"+k).addEventListener("change",e=>{state.footer.settings[k]=e.target.value;if(k==="titleWeight")document.fonts&&document.fonts.load(`${e.target.value} 20px Montserrat`).then(()=>footerChanged(false,true));syncFtSettings();footerChanged(false);}));
  ["fill","upper"].forEach(k=>$("s_"+k).addEventListener("change",e=>{state.footer.settings[k]=e.target.checked;footerChanged(false);}));
  ["titleColor","lineColor","bg"].forEach(k=>$("s_"+k).addEventListener("input",e=>{state.footer.settings[k]=e.target.value;footerChanged(false);}));
  /* Controles rápidos acima da prévia */
  document.querySelectorAll("#ftSeg button").forEach(b=>b.addEventListener("click",()=>{state.footer.settings.layout=b.dataset.layout;syncFtSettings();footerChanged(false);}));
  $("q_radius").addEventListener("input",e=>{state.footer.settings.radius=+e.target.value;syncFtSettings();footerChanged(false);});
  $("ftResetBtn").addEventListener("click",()=>{state.footer.settings={...FDEF};syncFtSettings();footerChanged(false);});
  $("ftAddSec").addEventListener("click",()=>{const s={id:"s"+uid(),title:"Nova seção",logos:[]};state.footer.sections.push(s);state.footer.active=s.id;footerChanged(true);});
  document.querySelectorAll("#tab-foot .ptabs button").forEach(b=>b.addEventListener("click",()=>{const p=b.dataset.pane;$("paneLib").hidden=p!=="lib";$("paneSet").hidden=p!=="set";
    document.querySelectorAll("#tab-foot .ptabs button").forEach(x=>x.setAttribute("aria-selected",x.dataset.pane===p?"true":"false"));}));
  $("ftPngBtn").addEventListener("click",()=>busy($("ftPngBtn"),"Gerando PNG…",async()=>{await fontsReady();footerDirty=true;const L=footerLayout();if(!L)return;saveBlob(await toBlob(fullFooter(fCanvas(L)).canvas),"rodape-"+stamp()+".png");}));
  $("ftVidBtn").addEventListener("click",()=>busy($("ftVidBtn"),"Gerando…",async()=>{await fontsReady();footerDirty=true;const L=footerLayout();if(!L)return;saveBlob(await toBlob(ftVertical(L)),"rodape-1920x1080-"+stamp()+".png");}));
  $("ftPsdBtn").addEventListener("click",()=>busy($("ftPsdBtn"),"Gerando PSD…",async()=>{
    const [ag,JSZip]=await Promise.all([loadScript(AGPSD_URL,"agPsd"),loadScript(JSZIP_URL,"JSZip")]);
    await fontsReady();footerDirty=true;const L=footerLayout();if(!L)return;const S=L.S;
    const ab=r=>({rect:r,guideIndices:[],presetName:"Custom",color:{r:255,g:255,b:255},backgroundType:3});
    /* Prancheta = rodapé + disclaimer (texto editável, camada própria) */
    const FF=fullFooter(fCanvas(L));
    const withDisc=(dx,dy)=>[...footerPsdKids(L,dx+FF.fx,dy,1),...fullFooterDiscPsd(FF,dx,dy)];
    const ax=FF.W+200,vp=ftVPos(FF),PW=ax+VW,PH=Math.max(FF.H,VH);
    const comp=document.createElement("canvas");comp.width=PW;comp.height=PH;const cc=comp.getContext("2d");cc.drawImage(FF.canvas,0,0);const vert=ftVertical(L);cc.drawImage(vert,ax,0);
    const psd={width:PW,height:PH,canvas:comp,children:[
      {name:"Rodapé "+FF.W+"×"+FF.H,opened:true,artboard:ab({top:0,left:0,bottom:FF.H,right:FF.W}),children:withDisc(0,0)},
      {name:"Vídeo 1920×1080",opened:true,artboard:ab({top:0,left:ax,bottom:VH,right:ax+VW}),children:withDisc(ax+vp.x,vp.y)}]};
    const zip=new JSZip();const name="rodape-"+stamp();
    zip.file(name+".psd",ag.writePsdUint8Array(psd,{generateThumbnail:true}));
    zip.file(name+".png",await toBlob(FF.canvas));zip.file(name+"-1920x1080.png",await toBlob(vert));
    saveBlob(await zip.generateAsync({type:"blob"}),name+".zip");
  }));
  $("ftSaveDb").addEventListener("click",saveFooterToDb);
}

/* =========================================================
   Envio de logos (janela compartilhada pelas abas)
   ---------------------------------------------------------
   1. limita a 1200 px (SVG ampliado até 4×)
   2. (opcional) remove o fundo branco sem deixar halo
   3. recorta as margens transparentes
   Depois: no modo administrador, publica no repositório para todos;
   sem a chave, salva só neste navegador.
   ========================================================= */
let upCtx=null,upBlob=null,upObjUrl=null;
function openUpload(opts={}){
  upCtx=opts;upBlob=null;$("upName").value=opts.name||"";$("upGroup").value=opts.group||"farma";
  $("upGroupField").hidden=!!(opts.slot||opts.replace);$("upPrev").hidden=true;$("upSave").disabled=$("upDownload").disabled=true;$("upNote").textContent="";
  $("upTitle").textContent=opts.replace?("Trocar logo – "+opts.replace.name):opts.slot?((gh.on?"Publicar logo – ":"Enviar logo – ")+opts.name):(gh.on?"Publicar logo":"Enviar logo");
  $("upSave").textContent=gh.on?"Publicar para todos":"Salvar no pedido";
  $("upLocalNote").textContent=ghk.on?"O logo é publicado no GitHub e aparece para todos em 1 a 2 minutos.":gh.on?"O logo fica salvo no artefato e aparece na hora para todos."
    :"O logo fica salvo neste navegador e entra no seu pedido para o banco (Banco de dados › Ver e gerar pedido).";
  $("upFile").value="";$("upKey").checked=!opts.presetUrl;openDlg($("upDlg"));
  /* Recorte vindo do “Importar rodapé”: já entra como arquivo escolhido */
  if(opts.presetUrl)fetch(opts.presetUrl).then(r=>r.blob()).then(b=>takeLogoFile(new File([b],(slug(opts.name)||"logo")+".png",{type:"image/png"}))).catch(()=>{});
}
async function takeLogoFile(f){
  if(!/^image\//.test(f.type)&&!/\.(png|jpe?g|svg|webp)$/i.test(f.name)){$("upNote").textContent="Formato não suportado. Use PNG, JPG, SVG ou WEBP.";return;}
  upCtx.file=f;if(!$("upName").value.trim())$("upName").value=f.name.replace(/\.[^.]+$/,"").replace(/[_-]+/g," ").trim();
  const url=URL.createObjectURL(f);
  try{
    const im=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=url;});
    let w=im.naturalWidth||1000,h=im.naturalHeight||500;
    const m=1200/Math.max(w,h);if(m<1||/svg/.test(f.type)){const s=/svg/.test(f.type)?Math.min(m,4):m;w=Math.round(w*s);h=Math.round(h*s);}
    const c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d");x.drawImage(im,0,0,w,h);
    const id=x.getImageData(0,0,w,h),d=id.data;
    if($("upKey").checked){for(let i=0;i<d.length;i+=4){const mn=Math.min(d[i],d[i+1],d[i+2]);if(mn>215){const a=Math.max(0,Math.min(1,(250-mn)/35));const oa=d[i+3]/255;
      if(a<1&&a>0){for(let k=0;k<3;k++)d[i+k]=Math.max(0,Math.min(255,(d[i+k]-255*(1-a))/a));}d[i+3]=Math.round(255*a*oa);}}}
    let x0=w,y0=h,x1=-1,y1=-1;
    for(let yy=0;yy<h;yy++)for(let xx=0;xx<w;xx++){if(d[(yy*w+xx)*4+3]>8){if(xx<x0)x0=xx;if(xx>x1)x1=xx;if(yy<y0)y0=yy;if(yy>y1)y1=yy;}}
    if(x1<0){$("upNote").textContent="A imagem ficou vazia. Desmarque “Remover fundo branco” se o logo for branco.";upBlob=null;$("upSave").disabled=$("upDownload").disabled=true;return;}
    x.putImageData(id,0,0);
    const o=document.createElement("canvas");o.width=x1-x0+1;o.height=y1-y0+1;o.getContext("2d").drawImage(c,x0,y0,o.width,o.height,0,0,o.width,o.height);
    upBlob=await toBlob(o);if(upObjUrl)URL.revokeObjectURL(upObjUrl);upObjUrl=URL.createObjectURL(upBlob);
    $("upImg").src=upObjUrl;$("upPrev").hidden=false;$("upSave").disabled=$("upDownload").disabled=false;$("upNote").textContent="";
  }catch(e){$("upNote").textContent="Não foi possível ler essa imagem.";}
  finally{URL.revokeObjectURL(url);}
}
async function shrinkBlob(blob,maxW){const im=await createImageBitmap(blob);const s=Math.min(1,maxW/im.width);const c=document.createElement("canvas");c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext("2d").drawImage(im,0,0,c.width,c.height);return toBlob(c);}
/* Sem chave: guarda o PNG neste navegador (localStorage) */
async function saveLocalLogo(){
  const name=$("upName").value.trim();
  const docId=upCtx.slot||("l_"+slug(name).slice(0,40)+"-"+uid());const group=upCtx.slot?"farma":$("upGroup").value;
  let b=upBlob,url=await blobToDataUrl(b);
  for(const w of[700,500,360]){if(url.length<350000)break;b=await shrinkBlob(upBlob,w);url=await blobToDataUrl(b);}
  localLogos=localLogos.filter(d=>d.id!==docId);localLogos.push({id:docId,name,group,dataUrl:url});
  const ok=saveLocalLogos();libChanged();
  toast(ok?"Logo “"+name+"” salvo neste navegador.":"Logo adicionado até recarregar a página (armazenamento do navegador cheio).",4000);
  return docId;
}
function deleteLocalLogo(l){
  localLogos=localLogos.filter(d=>d.id!==l.id);saveLocalLogos();
  state.footer.sections.forEach(s=>s.logos=s.logos.filter(it=>it.ref!==l.id||l.id.startsWith("f_")));
  libChanged();footerChanged(true);toast("Logo “"+l.name+"” excluído deste navegador.");
}
function wireUpload(){
  $("upCancel").addEventListener("click",()=>closeDlg($("upDlg")));$("upX").addEventListener("click",()=>closeDlg($("upDlg")));
  wireDrop($("upDrop"),$("upFile"),takeLogoFile,true);
  $("upKey").addEventListener("change",()=>{if(upCtx&&upCtx.file)takeLogoFile(upCtx.file);});
  $("upDownload").addEventListener("click",()=>{if(upBlob)saveBlob(upBlob,(slug($("upName").value)||"logo")+".png");});
  $("upSave").addEventListener("click",async()=>{
    const name=$("upName").value.trim();if(!name){$("upNote").textContent="Dê um nome ao logo para encontrá-lo depois.";$("upName").focus();return;}
    if(!upBlob)return;
    const btn=$("upSave");btn.disabled=true;btn.textContent=gh.on?"Publicando…":"Salvando…";
    try{
      let newId;
      /* Com a chave: publica. Sem a chave: entra no pedido local */
      await adminPublishLogo(name);toast(gh.on?"“"+name+"” salvo no banco.":"“"+name+"” salvo neste navegador e incluído no pedido.",4000);
      {const grp=upCtx.replace?upCtx.replace.group:upCtx.slot?"farma":$("upGroup").value;
        newId=upCtx.replace?upCtx.replace.id:upCtx.slot||(grp==="grupo"?"g_"+slug(name).replace(/-/g,""):"f_"+slug(name));}
      if(upCtx.onDone)upCtx.onDone(newId);   /* ex.: troca o logo pendente pelo importado */
      closeDlg($("upDlg"));
    }catch(e){console.error(e);$("upNote").textContent=ghError(e);}
    finally{btn.disabled=false;btn.textContent=gh.on?"Publicar para todos":"Salvar no pedido";}
  });
}
function libChanged(){rebuildLib();renderFtLib();renderFtSecs();renderFtTemplates();renderDbLogos();renderNewsFooterUI();footerChanged(false,true);}

/* #####################################################################
   PARTE 2
   ##################################################################### */
/* =========================================================
   Formatos (inclui personalizados)
   ---------------------------------------------------------
   Monta a lista final de formatos: os de base + os personalizados, que são
   gerados por scaleFormat() adaptando um layout de base ao novo tamanho.
   ========================================================= */
let FORMATS=[],FMAP={};
function scaleFormat(b,w,h,id,name){
  const sx=w/b.w,sy=h/b.h,s=Math.min(sx,sy);
  const f=JSON.parse(JSON.stringify(b));Object.assign(f,{id,name,w,h,custom:true,base:b.id});
  const R=(o,kx,ky,ks)=>{if(!o)return;kx.forEach(k=>{if(o[k]!=null)o[k]*=sx;});ky.forEach(k=>{if(o[k]!=null)o[k]*=sy;});ks.forEach(k=>{if(o[k]!=null)o[k]*=s;});};
  R(f.img,["x","w"],["y","h"],[]);
  if(f.panel){R(f.panel,[],["y","y0","yc","sh"],[]);f.panel.lw=(f.panel.lw||1)*s;}
  R(f.circle,["cx"],["cy"],["r","band","lineW"]);
  R(f.tag,["x"],["y"],["h","fs"]);
  R(f.docs,["right","left"],["cy"],["d","gap","nameFs","crmFs"]);if(f.docs)R(f.docs.rows2,[],["cy","pitch"],["d"]);
  R(f.head,["x","w"],["y","maxH"],["fs"]);
  R(f.ctaBox,["cx"],["y"],["w","h","fs"]);
  R(f.foot,["cx","left","maxW"],["cy"],["maxH"]);
  R(f.news,[],["y"],[]);R(f.flow,[],["top","bottom"],[]);
  R(f.dots,["x0","x1","tx"],["y0","y1","ty"],["sp","rmax"]);
  return f;
}
function buildFormats(){
  FORMATS=[...BASE_FORMATS];
  state.customFormats.forEach(c=>{const b=BASE_FORMATS.find(x=>x.id===c.base)||BASE_FORMATS[0];FORMATS.push(scaleFormat(b,c.w,c.h,c.id,c.name));});
  FMAP=Object.fromEntries(FORMATS.map(f=>[f.id,f]));
}
const visibleFormats=()=>FORMATS.filter(f=>!state.hiddenFormats.includes(f.id));

/* =========================================================
   Texto rico
   ---------------------------------------------------------
   Lê o editor de texto (negrito com Ctrl + B), converte em linhas e trechos,
   quebra as linhas na largura do formato e desenha com alinhamento à
   esquerda, centralizado ou justificado (padrão: alinhado à esquerda;
   o justificado deixa a última linha alinhada à esquerda).
   ========================================================= */
function parseRichNode(root){
  const lines=[[]];const cur=()=>lines[lines.length-1];
  (function walk(node,bold){
    for(const n of node.childNodes){
      if(n.nodeType===3){const t=n.data.replace(/[\s\u00a0]+/g," ");if(t)cur().push({t,b:bold});}
      else if(n.nodeType===1){
        const tag=n.tagName;if(tag==="BR"){lines.push([]);continue;}
        const block=/^(DIV|P|LI|H\d)$/.test(tag);if(block&&cur().length)lines.push([]);
        let b=bold;if(tag==="B"||tag==="STRONG")b=true;
        const fw=n.style&&n.style.fontWeight;if(fw)b=fw==="bold"||fw==="bolder"||(+fw>=600);
        walk(n,b);if(block)lines.push([]);
      }
    }
  })(root,false);
  while(lines.length>1&&!lines[lines.length-1].length)lines.pop();
  return lines.map(runs=>{const out=[];runs.forEach(r=>{const l=out[out.length-1];if(l&&l.b===r.b)l.t+=r.t;else out.push({...r});});return out;});
}
const richCache=new Map();
function parseRich(html){
  if(richCache.has(html))return richCache.get(html);
  const t=document.createElement("template");t.innerHTML=html;const r=parseRichNode(t.content);
  if(richCache.size>60)richCache.clear();richCache.set(html,r);return r;
}
function richToHtml(lines){return lines.map(runs=>runs.map(r=>r.b?"<b>"+esc(r.t)+"</b>":esc(r.t)).join("")).join("<br>");}
const richEmpty=html=>!parseRich(html||"").some(l=>l.some(r=>r.t.trim()));
/* Palavra mais larga que a linha: corta em pedaços que cabem (nada passa da largura) */
function splitLong(t,maxW,measure){
  if(measure(t)<=maxW)return[t];const out=[];let cur="";
  for(const ch of t){if(cur&&measure(cur+ch)>maxW){out.push(cur);cur=ch;}else cur+=ch;}
  if(cur)out.push(cur);return out;
}
let wrapSplit=false;   /* avisa headMetrics que alguma palavra precisou ser cortada */
/* Texto da notícia: “®” e “™” menores e elevados, como nas tags.
   SUP_K = tamanho do símbolo; SUP_UP = quanto sobe a linha de base. */
const SUP_K=.55,SUP_UP=.3,SUP_GAP=.03;
function richTokW(ctx,t,b,fs){
  if(!MARK_RE.test(t)){ctx.font=`${b?700:400} ${fs}px ${FONT}`;return ctx.measureText(t).width;}
  return markParts(t).reduce((a,p)=>{ctx.font=`${b?700:400} ${p.m?fs*SUP_K:fs}px ${FONT}`;return a+ctx.measureText(p.t).width+(p.m?fs*SUP_GAP:0);},0);
}
function richTokDraw(ctx,t,b,fs,x,by){
  if(!MARK_RE.test(t)){ctx.font=`${b?700:400} ${fs}px ${FONT}`;ctx.fillText(t,x,by);return;}
  markParts(t).forEach(p=>{const sz=p.m?fs*SUP_K:fs;ctx.font=`${b?700:400} ${sz}px ${FONT}`;
    if(p.m){x+=fs*SUP_GAP;ctx.fillText(p.t,x,by-fs*SUP_UP);}else ctx.fillText(p.t,x,by);
    x+=ctx.measureText(p.t).width;});
}
function wrapRich(ctx,lines,fs,maxW){
  const out=[];const font=b=>`${b?700:400} ${fs}px ${FONT}`;
  for(const runs of lines){
    const toks=[];runs.forEach(r=>r.t.split(/(\s+)/).forEach(t=>{if(t)toks.push({t:/^\s+$/.test(t)?" ":t,b:r.b});}));
    let cur=[],cw=0;const trim=()=>{while(cur.length&&cur[cur.length-1].t===" "){cw-=cur.pop().w;}};
    for(const tk0 of toks){
      const mw=x=>richTokW(ctx,x,tk0.b,fs);
      const parts=tk0.t===" "?[" "]:splitLong(tk0.t,maxW,mw);
      if(parts.length>1)wrapSplit=true;
      for(const pt of parts){const tk={...tk0,t:pt};const w=mw(pt);
        if(tk.t===" "){if(!cur.length)continue;cur.push({...tk,w});cw+=w;continue;}
        if(cw+w>maxW&&cur.length){trim();out.push({items:cur,w:cw,last:false});cur=[];cw=0;}
        cur.push({...tk,w});cw+=w;}
    }
    trim();out.push({items:cur,w:cw,last:true});
  }
  return out;
}
function drawRich(ctx,lines,x,y,fs,lh,maxW,al,col){
  ctx.textAlign="left";ctx.textBaseline="alphabetic";ctx.fillStyle=col;
  lines.forEach((L,li)=>{
    const by=y+li*lh+fs*.92;const spaces=L.items.filter(i=>i.t===" ").length;
    let cx=x,extra=0;
    if(al==="center")cx=x+(maxW-L.w)/2;
    else if(al==="justify"&&!L.last&&spaces)extra=(maxW-L.w)/spaces;
    L.items.forEach(it=>{if(it.t===" "){cx+=it.w+extra;return;}richTokDraw(ctx,it.t,it.b,fs,cx,by);cx+=it.w;});
  });
}

/* =========================================================
   Desenho das artes
   ---------------------------------------------------------
   buildLayers() descreve cada arte como uma pilha de camadas (de baixo para
   cima): fundo, imagem, painel/círculo, detalhes, marca d’água, doutores,
   tags, texto, botão e rodapé. A mesma pilha serve para a prévia, para o PNG
   e para as camadas do PSD, então o resultado é sempre idêntico.
   ========================================================= */
function coverGeom(im,A,fr){
  const nw=im.naturalWidth||im.width,nh=im.naturalHeight||im.height;
  const c=Math.max(A.w/nw,A.h/nh)*fr.z;const dw=nw*c,dh=nh*c;
  let x=A.x+A.w/2-fr.cx*dw,y=A.y+A.h/2-fr.cy*dh;
  x=Math.min(A.x,Math.max(A.x+A.w-dw,x));y=Math.min(A.y,Math.max(A.y+A.h-dh,y));
  return{x,y,dw,dh};
}
function clampFrame(fr,A,im){
  const nw=im.naturalWidth||im.width,nh=im.naturalHeight||im.height;
  const c=Math.max(A.w/nw,A.h/nh)*fr.z;const dw=nw*c,dh=nh*c;
  const hx=(A.w/2)/dw,hy=(A.h/2)/dh;fr.cx=clamp(fr.cx,hx,1-hx);fr.cy=clamp(fr.cy,hy,1-hy);
}
function panelTop(f){const P=f.panel;if(P.type==="arc")return Math.min(P.y0,(P.y0+P.yc)/2);return P.y;}
function panelPath(ctx,f){
  const P=f.panel,W=f.w,H=f.h;ctx.beginPath();
  if(P.type==="arc"){ctx.moveTo(0,P.y0);ctx.quadraticCurveTo(W/2,P.yc,W,P.y0);ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.closePath();}
  else ctx.rect(0,P.y,W,H-P.y);
}
const isLight=f=>f.kind==="light"||f.kind==="stripe"||f.kind==="circle";
function drawPlaceholderBg(ctx,A,B,preview){
  const g=ctx.createRadialGradient(A.x+A.w*.62,A.y+A.h*.4,10,A.x+A.w*.5,A.y+A.h*.5,Math.max(A.w,A.h)*.8);
  g.addColorStop(0,B.ph[0]);g.addColorStop(1,B.ph[1]);ctx.fillStyle=g;ctx.fillRect(A.x,A.y,A.w,A.h);
  if(preview){const s=Math.max(13,Math.min(A.w,A.h)*.05);ctx.fillStyle="rgba(243,243,243,.75)";ctx.font=`600 ${s}px ${FONT}`;ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.fillText("Solte a imagem de fundo aqui",A.x+A.w/2,A.y+A.h*.42);}
}
function drawDocPhoto(ctx,d,cx,cy,r){
  ctx.save();ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.closePath();ctx.clip();
  const im=img(d.src);
  if(im){const g=coverGeom(im,{x:cx-r,y:cy-r,w:2*r,h:2*r},d);ctx.imageSmoothingQuality="high";ctx.drawImage(im,g.x,g.y,g.dw,g.dh);}
  else{ctx.fillStyle="#d9d4cc";ctx.fillRect(cx-r,cy-r,2*r,2*r);ctx.fillStyle="#b9b1a5";
    ctx.beginPath();ctx.arc(cx,cy-r*.18,r*.34,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.ellipse(cx,cy+r*.78,r*.66,r*.5,0,Math.PI,0);ctx.fill();}
  ctx.restore();
}
function fitFont(ctx,text,weight,fs,maxW,min){let s=fs;ctx.font=`${weight} ${s}px ${FONT}`;while(s>fs*min&&ctx.measureText(text).width>maxW){s-=.5;ctx.font=`${weight} ${s}px ${FONT}`;}return s;}
function drawDots(ctx,f,light){
  const D=f.dots;if(!D)return;const k=state.dotsK;if(k<=0)return;
  /* opacidade 30% maior que a versão anterior (.07/.08), multiplicada pelo slider */
  const a=(light?.091:.104)*k;
  ctx.fillStyle=light?`rgba(42,42,42,${Math.min(.6,a*.85)})`:`rgba(243,243,243,${Math.min(.6,a)})`;
  const maxd=Math.max(Math.hypot(D.x0-D.tx,D.y0-D.ty),Math.hypot(D.x1-D.tx,D.y1-D.ty),Math.hypot(D.x0-D.tx,D.y1-D.ty),Math.hypot(D.x1-D.tx,D.y0-D.ty));
  let row=0;
  for(let gy=D.y0;gy<=D.y1+D.sp;gy+=D.sp,row++){for(let gx=D.x0;gx<=D.x1+D.sp;gx+=D.sp){
    const x=gx+(row%2?D.sp/2:0);const t=1-Math.hypot(x-D.tx,gy-D.ty)/maxd;if(t<.12)continue;
    ctx.beginPath();ctx.arc(x,gy,Math.max(.6,D.rmax*t),0,Math.PI*2);ctx.fill();}}
}

/* Camadas da arte, de baixo para cima */
/* =========================================================
   Medidas dos blocos e alinhamento automático
   ---------------------------------------------------------
   docMetrics / headMetrics / ctaMetrics / footMetrics medem cada bloco.
   computeFlow() empilha os blocos da lista f.flow.order entre o topo
   (abaixo dos doutores, ou f.flow.top) e f.flow.bottom, com distâncias
   iguais: a mesma folga acima, entre e abaixo dos blocos. O controle
   “Distância entre blocos” multiplica a folga entre eles e “Posição”
   sobe ou desce o conjunto. O texto encolhe se não couber.
   ========================================================= */
function docMetrics(f){
  const n=state.docs.length;if(!n||!f.docs||isHidden(f,"docs"))return null;
  const D=f.docs,o=O(f.id,"docs");const two=n>=3&&!!D.rows2;
  const fac=(two?D.rows2.d/D.d:(n<=2?1:n===3?.84:.72))*o.s;const d=D.d*fac,gap=D.gap*fac*state.docGap,r=d/2;
  const nfs=D.nameFs*Math.max(.82,fac),cfs=D.crmFs*Math.max(.82,fac);
  /* RQE: linha menor abaixo do CRM (só ocupa espaço se algum doutor tiver) */
  const rfs=cfs*.82,rh=state.docs.some(docRQE)?rfs*1.25:0;
  return{n,D,o,two,fac,d,gap,r,nfs,cfs,rfs,rh,h:d+d*.055+nfs*1.18+cfs*1.3+rh};
}
function headMetrics(f,limit){
  if(!f.head||isHidden(f,"head"))return null;
  const T=f.head,o=O(f.id,"head");const hasSub=!richEmpty(state.subtitle);
  /* Largura nunca passa da borda direita da arte */
  const mg=f.w*.03,x0=Math.max(mg,T.x+o.x);const maxW=Math.max(f.w*.2,Math.min(T.w*o.w,f.w-mg-x0));
  const measure=fs=>{const lh=fs*(T.lh||1.2),sfs=fs*.8,slh=sfs*1.25;wrapSplit=false;
    const lines=wrapRich(mctx,parseRich(state.headline||""),fs,maxW);const sub=hasSub?wrapRich(mctx,parseRich(state.subtitle),sfs,maxW):[];
    return{fs,lh,sfs,slh,lines,sub,hasSub,maxW,split:wrapSplit,bh:lines.length*lh+(hasSub?fs*.1+sub.length*slh:0)};};
  const base=T.fs*o.s*(state.headScale||1);
  let M=measure(base);
  /* Sem alinhamento automático vale o limite fixo do formato; com ele, o espaço real */
  const lim=limit==null?(T.maxH?T.maxH*o.s:Infinity):limit;
  {let k=1;while(k>.4&&(M.bh>lim||M.split)){k-=.03;M=measure(base*k);}}
  return M;
}
function ctaMetrics(f){if(!f.cta||isHidden(f,"cta"))return null;const Cb=f.ctaBox,o=O(f.id,"cta");return{h:Cb.h*o.s,w:Cb.w*o.s,s:o.s};}
function footMetrics(f,light,B,CC){
  const fc=footerCanvas();const F=f.foot;const out={fc,fwid:0,fh2:0,disc:null,h:0};
  if(fc&&!isHidden(f,"foot")){const o=O(f.id,"foot");const fw=fc.width||fc.naturalWidth,fh=fc.height||fc.naturalHeight;
    const sc=Math.min(F.maxW/fw,F.maxH/fh,1.2)*o.s*(state.footScale||1);out.fwid=fw*sc;out.fh2=fh*sc;}
  const DS=state.disc||DEFAULT_DISC;
  if((DS.text||"").trim()&&!isHidden(f,"disc")){
    const od=O(f.id,"disc");const k=clamp(F.maxH/118,.45,1.2);const fs=DS.size*k*od.s,lh=fs*1.3;
    /* Largura máxima = largura do bloco branco do rodapé; ao passar dela,
       o texto quebra a linha. Sem rodapé, usa a largura padrão do formato. */
    const maxW=out.fwid>0?out.fwid*od.w:Math.min((F.left!=null?Math.max(F.maxW,f.head?f.head.w:0):f.w*.84)*od.w,f.w*.94);
    const font=`${DS.italic?"italic ":""}${DS.weight} ${fs}px ${FONT}`;
    const lines=wrapPlain(DS.text,font,maxW);const dh=lines.length*lh;
    const col=DS.color==="black"?CC.black:DS.color==="white"?CC.white:DS.color==="gray"?"#7f7f7f":DS.color==="brand"?B.primary:(light?mix(CC.black,CC.white,.15):CC.white);
    /* com o fundo preto do disclaimer (Site), um respiro maior até o rodapé */
    const shaded=f.kind==="site"&&state.siteShade&&state.siteShade.on;
    out.disc={od,fs,lh,maxW,font,lines,dh,gap:fs*(shaded?1.4:.7),col};
  }
  out.h=out.fh2+(out.disc?(out.fh2?out.disc.gap:0)+out.disc.dh:0);
  return out;
}
function computeFlow(f,dm,fm){
  const FL=f.flow,st=state.flow||DEFAULT_FLOW;if(!FL||!st.on)return null;
  const u=f.w/1080*(f.h>f.w?1:.75);
  let top;
  if(FL.after==="docs"){
    if(dm)top=dm.D.cy+dm.o.y+dm.r+dm.d*.055+dm.nfs*1.18+dm.cfs*1.3+dm.rh;
    else top=f.panel?(f.panel.type==="arc"?f.panel.y0:f.panel.y+(f.panel.sh||0))+30*u:FL.bottom*.6;
  }else top=FL.top;
  const region=FL.bottom-top;
  const items=FL.order.map(k=>({k,h:k==="docs"?(dm&&!dm.two?dm.h:0):k==="cta"?(ctaMetrics(f)||{h:0}).h:k==="foot"?fm.h:null})).filter(it=>it.k==="head"?!!(f.head&&!isHidden(f,"head")):it.h>0);
  const minG=14*u;const others=items.filter(it=>it.k!=="head").reduce((a,it)=>a+it.h,0);
  /* Texto maior que o espaço: primeiro os doutores sobem (até 8% da altura),
     abrindo espaço; só depois o texto diminui para caber */
  let lift=0;
  /* (só nos formatos de painel escuro: nos claros os nomes ficariam sobre a imagem) */
  if(FL.after==="docs"&&dm&&f.kind==="dark"&&items.some(it=>it.k==="head")){
    const nat=headMetrics(f,Infinity);const need=nat?nat.bh-(region-others-minG*(items.length+1)):0;
    if(need>0){lift=Math.min(need,f.h*.08);top-=lift;}
  }
  const region2=FL.bottom-top;
  const hm=headMetrics(f,Math.max(40*u,region2-others-minG*(items.length+1)));
  const hi=items.find(it=>it.k==="head");if(hi)hi.h=hm?hm.bh:0;
  const sum=items.reduce((a,it)=>a+it.h,0),n=items.length;if(!n)return null;
  const free=Math.max(0,region2-sum),g=free/(n+1);const inner=g*st.gap;
  const outer=Math.max(0,(free-inner*(n-1))/2);
  /* O conjunto nunca invade os doutores (topo) nem passa do limite de baixo */
  const total=sum+inner*(n-1);
  let y=clamp(top+outer+(st.shift||0)*u,top+Math.min(outer,minG),Math.max(top+Math.min(outer,minG),FL.bottom-total));const pos={hm,lift};
  items.forEach(it=>{pos[it.k]=y;y+=it.h+inner;});
  return pos;
}
/* Tags: “®” (e “™”) saem menores e elevados, como marca registrada.
   O texto é desenhado em partes centralizadas no ponto (cx, cy). */
const MARK_RE=/([®™])/;
function markParts(t){return String(t).split(MARK_RE).filter(Boolean).map(p=>({t:p,m:MARK_RE.test(p)}));}
function markWidth(t,fs){return markParts(t).reduce((a,p)=>{mctx.font=`700 ${p.m?fs*.55:fs}px ${FONT}`;return a+mctx.measureText(p.t).width+(p.m?fs*.04:0);},0);}
function drawMarked(ctx,t,cx,cy,fs,col){
  let x=cx-markWidth(t,fs)/2;ctx.fillStyle=col;ctx.textAlign="left";ctx.textBaseline="middle";
  markParts(t).forEach(p=>{const s=p.m?fs*.55:fs;ctx.font=`700 ${s}px ${FONT}`;
    if(p.m){x+=fs*.04;ctx.fillText(p.t,x,cy-fs*.28);}else ctx.fillText(p.t,x,cy);
    x+=ctx.measureText(p.t).width;});
}
/* =========================================================
   Textos editáveis no PSD
   ---------------------------------------------------------
   Cada texto das artes é descrito por um “spec” (posição, tamanho, peso,
   cor, alinhamento e trechos em negrito). O mesmo spec:
   - desenha o texto no canvas (prévia, PNG e pixels da camada do PSD);
   - vira uma camada de texto do Photoshop, editável.
   O PSD abre com os pixels idênticos aos do PNG; ao editar, o Photoshop
   redesenha com a fonte Montserrat instalada no computador.
   Ao gerar o PSD, PSD_SPLIT separa formas (pílula, botão) dos textos.
   ========================================================= */
let PSD_SPLIT=false;
const PS_FONTS={"300":"Light","400":"Regular","500":"Medium","600":"SemiBold","700":"Bold","800":"ExtraBold","900":"Black"};
function psFont(w,it){const n=PS_FONTS[String(w)]||"Regular";return"Montserrat-"+(it?(n==="Regular"?"Italic":n+"Italic"):n);}
function psColor(c){const [r,g,b]=hexRgb(c);return{r,g,b};}
/* Linha de base a partir do topo ou do meio da linha (como o canvas mede) */
function fontAsc(font){mctx.font=font;const m=mctx.measureText("Hg");return[m.fontBoundingBoxAscent||0,m.fontBoundingBoxDescent||0];}
function baselineFrom(font,fs,y,mode){const [a,d]=fontAsc(font);if(!a)return mode==="top"?y+fs*.97:y+fs*.36;return mode==="top"?y+a:y+(a-d)/2;}
/* Primeira linha de um bloco: o Photoshop põe a linha de base a 0,968 em do topo da caixa (ascendente da Montserrat) */
const PS_ASC=.968;
/* spec → dados de texto do ag-psd (dx, dy: deslocamento da prancheta no documento) */
function psdText(sp,dx,dy){
  let text="";const runs=[];
  const st=r=>({font:{name:psFont(r.w,r.it)},fontSize:r.fs,fillColor:psColor(r.color),autoLeading:!sp.lh,...(sp.lh?{leading:sp.lh}:{}),
    tracking:sp.track||0,autoKerning:true,baselineShift:r.shift||0,fauxBold:false,fauxItalic:false});
  sp.runs.forEach(r=>{if(!r.t)return;text+=r.t;runs.push({length:r.t.length,style:st(r)});});
  if(!runs.length)return null;
  const just=sp.align==="center"?"center":sp.align==="right"?"right":sp.align==="justify"?"justify-left":"left";
  const T={text,transform:[1,0,0,1,sp.x+dx,sp.y+dy],antiAlias:"smooth",style:runs[0].style,styleRuns:runs,paragraphStyle:{justification:just}};
  if(sp.kind==="box"){T.shapeType="box";T.boxBounds=[0,0,sp.w,sp.h];}else T.shapeType="point";
  return T;
}
/* Camada de texto pronta para o PSD: pixels do próprio desenho + texto editável */
function psdTextLayer(sp,dx,dy){
  const b=sp.box;const x=Math.floor(b.x),y=Math.floor(b.y),w=Math.max(1,Math.ceil(b.x+b.w)-x),h=Math.max(1,Math.ceil(b.y+b.h)-y);
  const c=document.createElement("canvas");c.width=w;c.height=h;const ctx=c.getContext("2d");ctx.translate(-x,-y);ctx.save();sp.draw(ctx);ctx.restore();
  const L={name:sp.name,left:x+dx,top:y+dy,canvas:c};const t=psdText(sp,dx,dy);if(t)L.text=t;return L;
}
/* Texto rico (negrito) em parágrafos, com os espaços como o canvas usa */
function richRuns(paras,fs,color){
  const out=[];paras.forEach((runs,pi)=>{
    const rs=runs.map(r=>({t:r.t.replace(/\s+/g," "),b:r.b}));
    while(rs.length&&!rs[0].t.trim()){rs.shift();}if(rs.length)rs[0].t=rs[0].t.replace(/^ +/,"");
    while(rs.length&&!rs[rs.length-1].t.trim()){rs.pop();}if(rs.length)rs[rs.length-1].t=rs[rs.length-1].t.replace(/ +$/,"");
    if(pi>0)out.push({t:"\n",w:400,fs,color});
    rs.forEach(r=>markParts(r.t).forEach(p=>out.push(p.m?{t:p.t,w:r.b?700:400,fs:fs*SUP_K,shift:fs*SUP_UP,color}:{t:p.t,w:r.b?700:400,fs,color})));
  });
  return out;
}
/* Disclaimer: parágrafos com os espaços normalizados (como wrapPlain) */
function discRuns(DS,fs,color){
  const t=String(DS.text||"").split(/\n/).map(p=>p.trim().split(/\s+/).filter(Boolean).join(" ")).join("\n").replace(/^\n+|\n+$/g,"");
  return[{t,w:DS.weight,it:!!DS.italic,fs,color}];
}
function buildLayers(f,preview){
  const B=BR(),CC=C();const W=f.w,H=f.h;const light=isLight(f);
  const panelColor=light?CC.white:B.primary;const textC=light?CC.black:CC.white;
  const Ls=[];const add=(name,el,box,draw,meta,ex)=>Ls.push({name,el,box,draw,meta,...ex});
  const site=f.kind==="site",circ=f.kind==="circle";
  add("Fundo",null,{x:0,y:0,w:W,h:H},ctx=>{ctx.fillStyle=site?B.ph[1]:panelColor;ctx.fillRect(0,0,W,H);});
  const A=f.img;const bgim=img(state.bg.src);
  add("Imagem de fundo","bg",{...A},ctx=>{
    ctx.save();ctx.beginPath();ctx.rect(A.x,A.y,A.w,A.h);ctx.clip();
    if(circ){ctx.beginPath();ctx.arc(f.circle.cx,f.circle.cy,f.circle.r+1,0,Math.PI*2);ctx.clip();}
    if(bgim){const fr={...frameFor(f.id)};clampFrame(fr,A,bgim);const g=coverGeom(bgim,A,fr);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";ctx.drawImage(bgim,g.x,g.y,g.dw,g.dh);}
    else drawPlaceholderBg(ctx,A,B,preview);
    ctx.restore();
  });
  if(circ){
    const Ci=f.circle;const outer=Ci.r+Ci.band+Ci.lineW;
    const bx=Math.max(0,Ci.cx-outer),by=Math.max(0,Ci.cy-outer);
    add("Anel",null,{x:bx,y:by,w:Math.min(W,Ci.cx+outer)-bx,h:Math.min(H,Ci.cy+outer)-by},ctx=>{
      ctx.beginPath();ctx.arc(Ci.cx,Ci.cy,Ci.r+Ci.band/2,0,Math.PI*2);ctx.lineWidth=Ci.band;ctx.strokeStyle=B.primary;ctx.stroke();
      ctx.beginPath();ctx.arc(Ci.cx,Ci.cy,Ci.r+Ci.band+Ci.lineW/2,0,Math.PI*2);ctx.lineWidth=Ci.lineW;ctx.strokeStyle=B.accent;ctx.stroke();
    });
  }
  if(!site&&!circ){
    const pt=panelTop(f);
    if(f.kind==="stripe")add("Faixa superior",null,{x:0,y:0,w:W,h:A.y},ctx=>{ctx.fillStyle=CC.white;ctx.fillRect(0,0,W,A.y);});
    add("Painel",null,{x:0,y:Math.floor(pt)-2,w:W,h:H-Math.floor(pt)+2},ctx=>{ctx.fillStyle=panelColor;panelPath(ctx,f);ctx.fill();});
    if(f.kind==="light"){
      const P=f.panel,s=P.lw||1;
      add("Detalhe da curva",null,{x:0,y:Math.floor(pt)-34*s,w:W,h:Math.abs(P.y0-pt)+40*s},ctx=>{
        ctx.beginPath();ctx.moveTo(-10,P.y0-12*s);ctx.quadraticCurveTo(W/2,P.yc-12*s,W+10,P.y0-12*s);ctx.lineWidth=12*s;ctx.strokeStyle=B.primary;ctx.stroke();
        ctx.beginPath();ctx.moveTo(-10,P.y0-3*s);ctx.quadraticCurveTo(W/2,P.yc-3*s,W+10,P.y0-3*s);ctx.lineWidth=4*s;ctx.strokeStyle=B.accent;ctx.stroke();
      });
    }
    if(f.kind==="stripe"){const P=f.panel;add("Faixa de destaque",null,{x:0,y:P.y,w:W,h:P.sh},ctx=>{ctx.fillStyle=B.accent;ctx.fillRect(0,P.y,W,P.sh);});}
    const N=f.news;const top=Math.min(N?N.y:H,f.dots?f.dots.y0:H);
    add("Marca d’água",null,{x:0,y:top-10,w:W,h:H-top+10},ctx=>{
      ctx.save();panelPath(ctx,f);ctx.clip();
      if(N){const fs=W*.32;ctx.font=`800 ${fs}px ${FONT}`;ctx.textBaseline="alphabetic";ctx.textAlign="left";
        const tw=ctx.measureText("NEWS").width;const tx=(W-tw)/2,ty=N.y+fs*.72;
        /* Só o contorno externo: o traço é desenhado numa camada à parte e o
           preenchimento da letra é recortado por cima. Assim somem as linhas
           internas que a fonte cria onde as partes da letra se sobrepõem. */
        const oc=document.createElement("canvas");oc.width=W;oc.height=H;const ox=oc.getContext("2d");
        ox.font=ctx.font;ox.textBaseline="alphabetic";ox.textAlign="left";ox.lineJoin="round";
        ox.lineWidth=5*(W/1080);ox.strokeStyle=light?"#2a2a2a":"#f3f3f3";ox.strokeText("NEWS",tx,ty);
        ox.globalCompositeOperation="destination-out";ox.fillStyle="#000";ox.fillText("NEWS",tx,ty);
        ctx.globalAlpha=light?.09:.08;ctx.drawImage(oc,0,0);ctx.globalAlpha=1;}
      /* Bolinhas só nas partes escuras; as partes brancas ficam lisas */
      if(!light)drawDots(ctx,f,light);ctx.restore();
    });
  }
  /* Medidas e alinhamento automático (antes de desenhar) */
  const dm=site?null:docMetrics(f);const fm=footMetrics(f,light,B,CC);const flow=site?null:computeFlow(f,dm,fm);
  if(!site){
    /* Doutores: o 1º fica à direita, os seguintes entram à esquerda */
    if(dm){
      /* Com 3 ou 4 doutores, formatos com “rows2” (Banner principal) usam 2 em cima e 2 embaixo */
      const {n,D,o,two,d,gap,r,nfs,cfs,rfs}=dm;
      const nameC=light?CC.black:CC.white,crmC=light?mix(CC.black,CC.white,.3):mix(CC.white,CC.black,.08);
      state.docs.forEach((doc,i)=>{
        const col=two?i%2:i,row=two?Math.floor(i/2):0;const inRow=two?Math.min(2,n-row*2):n;
        const cx=D.left!=null?D.left+o.x+r+(inRow-1-col)*(d+gap):D.right+o.x-r-col*(d+gap);
        const cy=(two?D.rows2.cy+row*D.rows2.pitch*o.s:(flow&&flow.docs!=null?flow.docs+r:D.cy-(flow&&flow.lift||0)))+o.y;
        const sh=Math.max(4,d*.12);
        add("Foto – "+(doc.name||"Doutor "+(i+1)),"docs",{x:cx-r-sh*1.4,y:cy-r-sh,w:d+sh*2.8,h:d+sh*2.8},ctx=>{
          ctx.save();ctx.shadowColor=`rgba(0,0,0,${LOOK().shadow})`;ctx.shadowBlur=sh*1.15;ctx.shadowOffsetY=sh*.3;
          ctx.fillStyle="#d9d4cc";ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.fill();ctx.restore();
          drawDocPhoto(ctx,doc,cx,cy,r);
        },{i,cx,cy,r});
        const maxw=Math.max(d+gap-8,d*1.2);const ty=cy+r+d*.055;
        const nm=docDisplay(doc),cr=formatCRM(doc.crm),rq=showRQE(docRQE(doc));
        const s1=fitFont(mctx,nm,700,nfs,maxw,.6),s2=fitFont(mctx,cr,500,cfs,maxw,.6),s3=fitFont(mctx,rq,500,rfs,maxw,.6);
        const who=doc.name||"Doutor "+(i+1);
        const line=(name,t,w,fs,top,color)=>({name,kind:"point",x:cx,y:baselineFrom(`${w} ${fs}px ${FONT}`,fs,top,"top"),align:"center",
          runs:[{t,w,fs,color}],box:{x:cx-maxw/2-4,y:top-2,w:maxw+8,h:fs*1.3+4},
          draw:ctx=>{ctx.textAlign="center";ctx.textBaseline="top";ctx.font=`${w} ${fs}px ${FONT}`;ctx.fillStyle=color;ctx.fillText(t,cx,top);}});
        const texts=[];if(nm)texts.push(line("Nome – "+who,nm,700,s1,ty,nameC));if(cr)texts.push(line("CRM – "+who,cr,500,s2,ty+s1*1.18,crmC));
        if(rq)texts.push(line("RQE – "+who,rq,500,s3,ty+s1*1.18+(cr?s2*1.22:0),crmC));
        if(texts.length)add("Nome – "+who,"docs",{x:cx-maxw/2-4,y:ty-2,w:maxw+8,h:nfs*1.25+cfs*1.25+(rq?rfs*1.25:0)+8},ctx=>{
          if(!PSD_SPLIT)texts.forEach(t=>{ctx.save();t.draw(ctx);ctx.restore();});
        },undefined,{texts,textOnly:true});
      });
    }
    /* Tags */
    if(f.tag&&!isHidden(f,"tag")){
      const T=f.tag,o=O(f.id,"tag"),s=o.s;const h=T.h*s,fs=T.fs*s,padX=fs*1.15;const x=T.x+o.x,y=T.y+o.y;
      const up=t=>state.tagUpper?t.toLocaleUpperCase("pt-BR"):t;
      const t1=up(state.tagText||"");const w1=t1?markWidth(t1,fs)+2*padX:0;
      const tagText=(name,t,tx,tw,col)=>{const cyy=y+h/2+fs*.04;
        return{name,kind:"point",x:tx+tw/2,y:baselineFrom(`700 ${fs}px ${FONT}`,fs,cyy,"middle"),align:"center",
          runs:markParts(t).map(p=>p.m?{t:p.t,w:700,fs:fs*.55,shift:fs*.28,color:col}:{t:p.t,w:700,fs,color:col}),
          box:{x:tx,y,w:tw,h},draw:ctx=>drawMarked(ctx,t,tx+tw/2,cyy,fs,col)};};
      if(t1){const tt=tagText("Tag – texto",t1,x,w1,CC.white);
        add("Tag – "+t1,"tag",{x,y,w:w1,h},ctx=>{ctx.fillStyle=B.tagFill;rr(ctx,x,y,w1,h,h/2);ctx.fill();
          if(!PSD_SPLIT)tt.draw(ctx);},undefined,{texts:[tt]});}
      const t2=up((state.eventTag||"").trim());
      if(t2){const w2=markWidth(t2,fs)+2*padX;const x2=t1?x+w1+fs*.37:x;const tt=tagText("Tag de evento – texto",t2,x2,w2,CC.black);
        add("Tag de evento – "+t2,"tag",{x:x2,y,w:w2,h},ctx=>{ctx.fillStyle=CC.white;rr(ctx,x2,y,w2,h,h/2);ctx.fill();
          /* Contorno por dentro da pílula (não muda o tamanho da tag) */
          const ES=state.evStroke||DEFAULT_EVSTROKE,lw=(+ES.w||0)*h/68;
          if(lw>0){ctx.lineWidth=lw;ctx.strokeStyle=ES.color||DEFAULT_EVSTROKE.color;rr(ctx,x2+lw/2,y+lw/2,w2-lw,h-lw,(h-lw)/2);ctx.stroke();}
          if(!PSD_SPLIT)tt.draw(ctx);},undefined,{texts:[tt]});}
    }
    /* Texto da notícia (+ subtítulo) */
    if(f.head&&!isHidden(f,"head")){
      const T=f.head,o=O(f.id,"head");const x=Math.max(f.w*.03,T.x+o.x);
      /* Sem alinhamento automático, o texto também não passa da borda de baixo */
      let y=(flow&&flow.head!=null?flow.head:T.y)+o.y;
      const al=o.al||"left";
      /* Encolhe o texto para caber no espaço do formato */
      const M=(flow&&flow.hm)||headMetrics(f);
      const {fs,lh,sfs,slh,lines,sub,bh,hasSub,maxW}=M;y=clamp(y,f.h*.02,Math.max(f.h*.02,f.h*.98-bh));const subY=y+lines.length*lh+fs*.1;
      /* Caixa de parágrafo: a 1ª linha de base fica em y + 0,92 fs, como no canvas */
      const para=(name,src,ls,ty,tfs,tlh)=>({name,kind:"box",x,y:ty+tfs*(.92-PS_ASC),w:maxW+2,h:ls.length*tlh+tlh,lh:tlh,align:al,
        runs:richRuns(parseRich(src||""),tfs,textC),box:{x:x-6,y:ty-6,w:maxW+12,h:ls.length*tlh+12},
        draw:ctx=>drawRich(ctx,ls,x,ty,tfs,tlh,maxW,al,textC)});
      const texts=[para("Texto da notícia",state.headline,lines,y,fs,lh)];
      if(hasSub)texts.push(para("Subtítulo",state.subtitle,sub,subY,sfs,slh));
      add("Texto da notícia","head",{x:x-6,y:y-6,w:maxW+12,h:bh+16},ctx=>{
        if(!PSD_SPLIT)texts.forEach(t=>t.draw(ctx));
      },undefined,{texts,textOnly:true});
    }
    /* Botão */
    if(f.cta&&!isHidden(f,"cta")){
      const Cb=f.ctaBox,o=O(f.id,"cta"),s=o.s;const w=Cb.w*s,h=Cb.h*s;const x=Cb.cx+o.x-w/2,y=(flow&&flow.cta!=null?flow.cta:Cb.y)+o.y;const bw=4*s;
      const t=(state.cta||"").toLocaleUpperCase("pt-BR");const fs=fitFont(mctx,t,800,Cb.fs*s,w-44*s,.5);const cyy=y+h/2+fs*.05;
      const tt={name:"Botão – texto",kind:"point",x:x+w/2,y:baselineFrom(`800 ${fs}px ${FONT}`,fs,cyy,"middle"),align:"center",
        runs:[{t,w:800,fs,color:CC.black}],box:{x,y,w,h},
        draw:ctx=>{ctx.fillStyle=CC.black;ctx.font=`800 ${fs}px ${FONT}`;ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(t,x+w/2,cyy);}};
      add("Botão – "+state.cta,"cta",{x:x-2,y:y-2,w:w+4,h:h+4},ctx=>{
        const g=ctx.createLinearGradient(x,0,x+w,0);g.addColorStop(0,B.ctaA);g.addColorStop(1,B.ctaB);
        ctx.fillStyle=g;rr(ctx,x,y,w,h,12*s);ctx.fill();ctx.fillStyle="#ffffff";rr(ctx,x+bw,y+bw,w-2*bw,h-2*bw,9*s);ctx.fill();
        if(!PSD_SPLIT&&t)tt.draw(ctx);
      },undefined,t?{texts:[tt]}:undefined);
    }
  }
  /* Rodapé (o mesmo da aba Rodapé) + disclaimer logo abaixo dele.
     Se o disclaimer não couber embaixo, o rodapé sobe o necessário. */
  const DS=state.disc||DEFAULT_DISC;const F=f.foot;const fc=fm.fc,fwid=fm.fwid,fh2=fm.fh2;
  const fo=O(f.id,"foot");
  let fx=(F.left!=null?F.left:F.cx-fwid/2)+fo.x,fy;
  if(flow&&flow.foot!=null)fy=flow.foot+fo.y;
  else{fy=F.cy+fo.y-fh2/2;
    if(fm.disc){const margin=Math.max(fm.disc.fs,f.h*.015);fy-=Math.max(0,fy+fh2+(fh2?fm.disc.gap:0)+fm.disc.dh-(f.h-margin));}}
  let disc=null;
  if(fm.disc){const m=fm.disc;
    disc={...m,x:(F.left!=null?F.left:(f.w-m.maxW)/2)+m.od.x,y:fy+fh2+(fh2?m.gap:0)+m.od.y};
  }
  if(fc&&!isHidden(f,"foot")){const x=fx,y=fy,w=fwid,h=fh2;
    add("Rodapé","foot",{x,y,w,h},ctx=>{ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";ctx.drawImage(fc,x,y,w,h);},
      undefined,{foot:{x,y,w,h}});}
  /* Site e Site OBR e Hemo: fundo preto transparente só ao redor do disclaimer */
  if(disc&&site&&state.siteShade&&state.siteShade.on){const d=disc,a=state.siteShade.a;
    const tw=Math.max(...d.lines.map(L=>L.w)),px=d.fs*.9,py=d.fs*.45;
    const bx=d.x+(d.maxW-tw)/2-px,by=d.y-py,bw=tw+2*px,bh=d.dh+2*py;
    add("Fundo do disclaimer","disc",{x:bx,y:by,w:bw,h:bh},ctx=>{ctx.fillStyle=`rgba(0,0,0,${a})`;rr(ctx,bx,by,bw,bh,Math.min(bh/2,d.fs*.9));ctx.fill();});}
  if(disc){const d=disc;
    const tt={name:"Disclaimer",kind:"box",x:d.x-1,y:d.y+d.fs*(.95-PS_ASC),w:d.maxW+2,h:d.dh+d.lh,lh:d.lh,align:"center",
      runs:discRuns(DS,d.fs,d.col),box:{x:d.x-4,y:d.y-4,w:d.maxW+8,h:d.dh+8},
      draw:ctx=>{ctx.font=d.font;ctx.fillStyle=d.col;ctx.textBaseline="alphabetic";ctx.textAlign="left";
        d.lines.forEach((L,i)=>{const by=d.y+i*d.lh+d.fs*.95;
          ctx.fillText(L.t,d.x+(d.maxW-L.w)/2,by);   /* sempre centralizado */
        });}};
    add("Disclaimer","disc",{x:d.x-4,y:d.y-4,w:d.maxW+8,h:d.dh+8},ctx=>{if(!PSD_SPLIT)tt.draw(ctx);},undefined,{texts:[tt],textOnly:true});}
  return Ls;
}
/* =========================================================
   Formatação automática de nome e CRM (mesmo padrão do Gerador de lettering)
   ---------------------------------------------------------
   Nome em Título: “DRA. LUIZA DIB” ou “dra. luiza dib” → “Dra. Luiza Dib”;
   partículas (da, de, do, das, dos, e…) ficam minúsculas.
   CRM: aceita qualquer formato colado (“CRM/SP 123456”, “123456 - crm sp”,
   “crm-mg: 45.678”…) e vira sempre “CRM-UF: NÚMERO”. Se houver RQE, ele é
   mantido no fim: “CRM-SP: 75597 - RQE 153683”. Sem estado reconhecido,
   fica “CRM: NÚMERO”.
   ========================================================= */
const UFS="AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO".split(" ");
const PARTICLES=new Set("da de do das dos e di du del della van von".split(" "));
function titleCase(t){return String(t).trim().replace(/\s+/g," ").toLocaleLowerCase("pt-BR").replace(/\S+/g,(w,i)=>{
  if(i>0&&PARTICLES.has(w))return w;
  return w.replace(/(^|[-'’])(\p{L})/gu,(m,a,b)=>a+b.toLocaleUpperCase("pt-BR"));});}
function parseCRM(raw){
  const up=String(raw).toLocaleUpperCase("pt-BR").normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  const rest=up.replace(/\bCRM\b|^CRM|CRM(?=[A-Z]{2}\b)/g," ");
  let uf=null;for(const m of rest.matchAll(/(?:^|[^A-Z])([A-Z]{2})(?![A-Z])/g))if(UFS.includes(m[1])){uf=m[1];break;}
  const num=(rest.match(/\d[\d.\-\/]*\d|\d/g)||[]).sort((x,y)=>y.length-x.length)[0]||"";
  return{uf,num:num.replace(/\/[A-Z]*$/,"")};
}
/* CRM e RQE ficam em campos separados. Texto colado com os dois juntos
   (“CRM-SP 123 RQE 456”) é separado: crmParts → {crm:"CRM-SP: 123", rqe:"456"}.
   O RQE é guardado só com os números (“456” ou “456 / 789”); na arte sai
   “RQE 456”, numa linha menor abaixo do CRM. */
function crmParts(raw){
  const t=String(raw||"").trim();if(!t)return{crm:"",rqe:""};
  const m=t.match(/^(.*?)[\s\-–—·|,;\/]*\bRQE\b(.*)$/i);
  const crmPart=m?m[1]:t,rqe=m?normRQE(m[2]):"";
  const r=parseCRM(crmPart);
  return{crm:r.num?(r.uf?`CRM-${r.uf}: ${r.num}`:`CRM: ${r.num}`):crmPart.trim(),rqe};
}
const formatCRM=raw=>crmParts(raw).crm;
/* RQE do doutor: o campo próprio ou, em cadastros antigos, o que veio dentro do CRM */
const docRQE=d=>d?(normRQE(d.rqe)||crmParts(d.crm).rqe):"";
/* RQE: só os números (vários separados por “ / ”); sem número, o texto como veio */
function normRQE(raw){const t=String(raw||"").replace(/\bRQE\b/ig,"").replace(/^[\s:.\-–—]+/,"").trim();if(!t)return"";
  const n=t.match(/\d[\d.\-]*/g);return n?n.join(" / "):t;}
const showRQE=v=>{const n=normRQE(v);return n?"RQE "+n:"";};
const fmtName=n=>titleCase(n||"");
/* Tratamento do doutor: texto livre (“Dr.”, “Dra.”, “MD”, “PhD”…) em
   campo próprio, com posição: na frente (“Dra. Ana Souza”) ou atrás
   (“Ana Souza, MD”), ou escondido (“nenhum”: o texto fica guardado, mas
   não sai na arte). banco.json: "tratamento" e "posicao_tratamento"
   ("antes" | "depois" | "nenhum"); o nome fica sem o tratamento. */
const TPOS_AFTER=/^(m\.?\s?d|ph\.?\s?d|msc|mba|rn|pharmd|do)\.?$/i;
function normTrat(t){
  t=String(t||"").replace(/^[\s,]+|[\s,]+$/g,"");const k=t.toLowerCase().replace(/\.$/,"");
  if(k==="dra")return"Dra.";if(k==="dr")return"Dr.";if(/^m\.?\s?d$/.test(k))return"MD";if(/^ph\.?\s?d$/.test(k))return"PhD";
  return t;
}
/* Posição padrão ao digitar: “MD”, “PhD”… atrás; o resto na frente */
const guessTpos=t=>TPOS_AFTER.test(String(t||"").trim())?"depois":"antes";
/* Padrão: “Dr.” já escrito, mas com × (não sai na arte até escolher ← ou →) */
const DEF_TITLE="Dr.",DEF_TPOS="nenhum";
/* Nome digitado com “Dra. …” ou “…, MD” → separa nos campos */
function splitDocName(raw){
  let n=String(raw||"").trim(),title="",tpos="";
  const m=n.match(/^(dra?|prof[ae]?)\.?\s+/i);if(m){const w=m[1];title=/^dra?$/i.test(w)?normTrat(w):w[0].toUpperCase()+w.slice(1).toLowerCase()+".";tpos="antes";n=n.slice(m[0].length);}
  const a=n.match(/(?:,\s*|\s+)(M\.?\s?D\.?|Ph\.?\s?D\.?)$/);if(a&&!title){title=normTrat(a[1]);tpos="depois";n=n.slice(0,a.index);}
  return{name:n.trim(),title,tpos};
}
function docDisplay(d){const n=fmtName(d&&d.name);if(!n)return"";const t=normTrat(d.title);if(!t||d.tpos==="nenhum")return n;
  return d.tpos==="depois"?n+", "+t:t+" "+n;}
/* Campo do tratamento + botão “na frente / atrás” (cartão da notícia e edição no banco) */
/* Seletor de 3 opções: Na frente · Atrás · Nenhum (Nenhum só esconde o
   tratamento na arte; o texto continua no campo).
   box: elemento onde montar (ou um novo); onPick(v) com v = "antes" | "depois" | "nenhum".
   box.set(title,pos) marca a opção atual. */
function makeTposSeg(box,onPick){
  const g=box||document.createElement("div");g.className="tposseg";g.setAttribute("role","group");g.setAttribute("aria-label","Posição do tratamento");g.textContent="";
  /* Ícones para economizar espaço: ← na frente, → atrás, × nenhum (o nome vai no title/aria-label) */
  [["antes","←","Na frente","Tratamento na frente do nome (ex.: Dra. Ana Souza)"],["depois","→","Atrás","Tratamento atrás do nome (ex.: Ana Souza, MD)"],["nenhum","×","Nenhum","Não mostrar o tratamento na arte (o texto continua no campo)"]].forEach(([v,ic,l,t])=>{
    const b=document.createElement("button");b.type="button";b.dataset.v=v;b.textContent=ic;b.title=l+": "+t;b.setAttribute("aria-label",l);b.setAttribute("aria-pressed","false");
    b.addEventListener("click",()=>onPick(v));g.append(b);});
  g.set=(title,pos)=>{const cur=pos==="nenhum"||!normTrat(title)?"nenhum":pos==="depois"?"depois":"antes";
    g.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===cur?"true":"false"));};
  return g;
}
/* Quebra texto simples (sem negrito) em linhas que cabem em maxW */
function wrapPlain(text,font,maxW){
  mctx.font=font;const sp=mctx.measureText(" ").width;const out=[];
  String(text).split(/\n/).forEach(par=>{
    const words=par.trim().split(/\s+/).filter(Boolean).flatMap(t=>splitLong(t,maxW,x=>mctx.measureText(x).width)).map(t=>({t,w:mctx.measureText(t).width}));
    let cur=[],cw=0;
    words.forEach(wd=>{const add=(cur.length?sp:0)+wd.w;if(cur.length&&cw+add>maxW){out.push({words:cur,w:cw,sp,t:cur.map(x=>x.t).join(" "),last:false});cur=[];cw=0;}
      cw+=(cur.length?sp:0)+wd.w;cur.push(wd);});
    out.push({words:cur,w:cw,sp,t:cur.map(x=>x.t).join(" "),last:true});
  });
  return out;
}
function elBoxes(Ls){
  const m={};
  Ls.forEach(L=>{if(!L.el)return;const b=L.box;const c=m[L.el];
    if(!c)m[L.el]={x:b.x,y:b.y,x2:b.x+b.w,y2:b.y+b.h};else{c.x=Math.min(c.x,b.x);c.y=Math.min(c.y,b.y);c.x2=Math.max(c.x2,b.x+b.w);c.y2=Math.max(c.y2,b.y+b.h);}});
  for(const k in m){const c=m[k];m[k]={x:c.x,y:c.y,w:c.x2-c.x,h:c.y2-c.y};}
  return m;
}
function elementsOf(f){const dz=(state.disc&&state.disc.text.trim())?["disc"]:[];if(f.kind==="site")return["bg","foot",...dz];const l=["bg","tag","docs","head"];if(f.cta)l.push("cta");l.push("foot",...dz);return l;}

/* =========================================================
   Pranchetas
   ---------------------------------------------------------
   Cria um canvas por formato, controla quais formatos estão visíveis,
   redesenha só o que mudou (requestAnimationFrame) e trata o mouse:
   clicar seleciona, arrastar move o elemento ou reenquadra o fundo,
   soltar uma imagem troca o fundo ou a foto do doutor.
   ========================================================= */
const views={};
function buildBoards(){
  const box=$("boards");box.textContent="";for(const k in views)delete views[k];
  FORMATS.forEach(f=>{
    const fig=document.createElement("figure");fig.className="ab";fig.hidden=state.hiddenFormats.includes(f.id);
    const cap=document.createElement("figcaption");
    const nm=document.createElement("span");nm.className="nm";nm.textContent=f.name;
    const dm=document.createElement("span");dm.className="dims";dm.textContent=f.w+" × "+f.h;
    const b=document.createElement("button");b.className="btn small";b.type="button";b.innerHTML='<svg class="i" viewBox="0 0 24 24"><path d="M12 3v12M7 10l5 5 5-5M4 21h16"/></svg>PNG';
    b.title="Baixar "+f.name+" em PNG";b.addEventListener("click",()=>busy(b,"…",()=>downloadOne(f)));
    cap.append(nm,dm,b);
    if(f.custom)cap.append(mkIco("×","Excluir formato "+f.name,async()=>{if(!await ask({title:"Excluir formato",msg:"Excluir o formato “"+f.name+"”?",yes:"Excluir"}))return;
      state.customFormats=state.customFormats.filter(c=>c.id!==f.id);delete state.off[f.id];delete state.bg.per[f.id];if(sel&&sel.fid===f.id)sel=null;formatsChanged();},false,"del"));
    const cv=document.createElement("canvas");cv.tabIndex=0;cv.setAttribute("aria-label","Arte "+f.name+", "+f.w+" por "+f.h);
    fig.append(cap,cv);box.append(fig);views[f.id]={cv,fig};wireCanvas(f,cv);
  });
  sizeBoards();
}
function renderFmtChips(){
  const g=$("fmtChips");g.textContent="";
  FORMATS.forEach(f=>{const b=document.createElement("button");b.type="button";b.className="fmtchip";b.textContent=f.name;
    const on=!state.hiddenFormats.includes(f.id);b.setAttribute("aria-pressed",on?"true":"false");b.title=(on?"Esconder ":"Mostrar ")+f.name+" (só formatos visíveis são exportados)";
    b.addEventListener("click",()=>{const h=state.hiddenFormats;const i=h.indexOf(f.id);if(i>=0)h.splice(i,1);else h.push(f.id);
      views[f.id].fig.hidden=h.includes(f.id);renderFmtChips();scheduleAll();save();});g.append(b);});
}
function formatsChanged(){buildFormats();buildBoards();renderFmtChips();renderCpFmt();renderInspector();save();}
function sizeBoards(){
  const z=state.zoom/100;const dpr=Math.min(2,window.devicePixelRatio||1);
  FORMATS.forEach(f=>{const v=views[f.id];if(!v)return;const cw=Math.round(f.w*z);v.cv.style.width=cw+"px";v.cv.style.height=Math.round(f.h*z)+"px";
    v.cv.width=Math.min(f.w,Math.round(cw*dpr));v.cv.height=Math.max(1,Math.round(v.cv.width*f.h/f.w));});
  scheduleAll();
}
function renderOne(fid){
  const f=FMAP[fid],v=views[fid];if(!f||!v||v.fig.hidden)return;const ctx=v.cv.getContext("2d");const k=v.cv.width/f.w;
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,v.cv.width,v.cv.height);ctx.setTransform(k,0,0,k,0,0);
  const Ls=buildLayers(f,true);Ls.forEach(L=>{ctx.save();L.draw(ctx);ctx.restore();});
  v.layers=Ls;v.boxes=elBoxes(Ls);
  if(sel&&sel.fid===fid){
    const b=sel.el==="bg"?{...f.img}:v.boxes[sel.el];
    if(b){ctx.save();ctx.lineWidth=3/k;ctx.strokeStyle="#b58fff";ctx.setLineDash([10/k,7/k]);ctx.strokeRect(b.x+1.5/k,b.y+1.5/k,b.w-3/k,b.h-3/k);
      ctx.setLineDash([]);ctx.lineWidth=1.5/k;ctx.strokeStyle="#563f99";ctx.strokeRect(b.x+1.5/k,b.y+1.5/k,b.w-3/k,b.h-3/k);ctx.restore();}
  }
  v.fig.classList.toggle("active",!!sel&&sel.fid===fid);
}
let rq=null;const dirty=new Set();
function scheduleAll(){FORMATS.forEach(f=>dirty.add(f.id));kick();}
function scheduleOne(fid){dirty.add(fid);kick();}
/* Prévia da aba Conteúdo: um formato à escolha, redesenhado a cada mudança */
function renderCpFmt(){const sl=$("cpFmt");sl.textContent="";FORMATS.forEach(f=>{const o=document.createElement("option");o.value=f.id;o.textContent=f.name+" ("+f.w+" × "+f.h+")";sl.append(o);});
  if(!FMAP[state.cpFmt])state.cpFmt="feed_cta";sl.value=state.cpFmt;}
function cpRender(){
  const f=FMAP[state.cpFmt]||FORMATS[0];const cv=$("cpCv");const box=cv.parentElement;
  const maxW=box.clientWidth-32,maxH=Math.max(260,window.innerHeight-230);const z=Math.min(maxW/f.w,maxH/f.h);
  const dpr=Math.min(2,window.devicePixelRatio||1);cv.style.width=Math.round(f.w*z)+"px";cv.style.height=Math.round(f.h*z)+"px";
  cv.width=Math.max(1,Math.round(f.w*z*dpr));cv.height=Math.max(1,Math.round(f.h*z*dpr));
  const ctx=cv.getContext("2d");const k=cv.width/f.w;ctx.setTransform(k,0,0,k,0,0);ctx.clearRect(0,0,f.w,f.h);
  buildLayers(f,true).forEach(L=>{ctx.save();L.draw(ctx);ctx.restore();});
}
function kick(){if(rq)return;
  if(state.tab==="content"){rq=requestAnimationFrame(()=>{rq=null;if(state.tab==="content")cpRender();});return;}
  if(state.tab!=="news")return;rq=requestAnimationFrame(()=>{rq=null;if(state.tab!=="news")return;const ids=[...dirty];dirty.clear();ids.forEach(renderOne);});}

function toArt(f,cv,e){const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*f.w,y:(e.clientY-r.top)/r.height*f.h};}
const inBox=(p,b)=>p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h;
function hitTest(f,p){
  const v=views[f.id];if(!v.layers)return"bg";
  for(const el of["disc","foot","cta","head","tag","docs"]){
    if(el==="docs"){if(v.layers.find(L=>L.el==="docs"&&L.meta&&Math.hypot(p.x-L.meta.cx,p.y-L.meta.cy)<=L.meta.r))return"docs";
      if(v.layers.find(L=>L.el==="docs"&&!L.meta&&inBox(p,L.box)))return"docs";continue;}
    if(v.layers.some(L=>L.el===el&&inBox(p,L.box)))return el;
  }
  return"bg";
}
function docAt(f,p){const v=views[f.id];if(!v.layers)return -1;const L=v.layers.find(L=>L.el==="docs"&&L.meta&&Math.hypot(p.x-L.meta.cx,p.y-L.meta.cy)<=L.meta.r);return L?L.meta.i:-1;}
function wireCanvas(f,cv){
  let drag=null;
  cv.addEventListener("pointerdown",e=>{
    if(e.button!==0)return;const p=toArt(f,cv,e);const el=hitTest(f,p);select(f.id,el);
    if(el==="bg"&&!img(state.bg.src)){$("bgFile").click();return;}
    cv.setPointerCapture(e.pointerId);cv.style.cursor="grabbing";
    if(el==="bg"){const im=img(state.bg.src);const fr=ensurePer(f.id);drag={el,p,fr0:{...fr},g:coverGeom(im,f.img,fr),im};}
    else drag={el,p,o0:{...O(f.id,el)}};
  });
  cv.addEventListener("pointermove",e=>{
    const p=toArt(f,cv,e);
    if(!drag){cv.style.cursor=hitTest(f,p)==="bg"?"grab":"move";return;}
    const dx=p.x-drag.p.x,dy=p.y-drag.p.y;
    if(drag.el==="bg"){const fr=state.bg.per[f.id];fr.cx=drag.fr0.cx-dx/drag.g.dw;fr.cy=drag.fr0.cy-dy/drag.g.dh;clampFrame(fr,f.img,drag.im);}
    else{const o=O(f.id,drag.el);let nx=Math.round(drag.o0.x+dx),ny=Math.round(drag.o0.y+dy);
      if(!e.shiftKey){const b=views[f.id].boxes[drag.el];if(b){const cxNow=b.x+b.w/2-(o.x-nx);if(Math.abs(cxNow-f.w/2)<8*(f.w/1080))nx+=Math.round(f.w/2-cxNow);}}
      o.x=nx;o.y=ny;}
    scheduleOne(f.id);syncInspector();
  });
  const end=()=>{if(drag){drag=null;cv.style.cursor="";save();syncInspector();}};
  cv.addEventListener("pointerup",end);cv.addEventListener("pointercancel",end);
  cv.addEventListener("dragover",e=>{if([...e.dataTransfer.types].includes("Files")){e.preventDefault();cv.classList.add("drop");}});
  cv.addEventListener("dragleave",()=>cv.classList.remove("drop"));
  cv.addEventListener("drop",async e=>{
    e.preventDefault();cv.classList.remove("drop");const file=[...e.dataTransfer.files].find(x=>/^image\//.test(x.type));if(!file)return;
    const di=docAt(f,toArt(f,cv,e));
    if(di>=0){await setDocPhoto(state.docs[di],file);toast("Foto de "+(state.docs[di].name||"doutor")+" atualizada.");}else await setBg(file);
  });
}
function ensurePer(fid){if(!state.bg.per[fid])state.bg.per[fid]={...state.bg.g};return state.bg.per[fid];}
function select(fid,el){sel={fid,el};scheduleAll();renderInspector();}

/* =========================================================
   Inspetor de posição
   ---------------------------------------------------------
   Painel da direita: mostra o elemento selecionado e permite mover,
   redimensionar, esconder/mostrar por formato, mudar o alinhamento do texto
   e usar as setas do teclado (1 px, ou 10 px com Shift).
   ========================================================= */
function renderInspector(){
  const box=$("inspBody");box.textContent="";
  if(!sel||!FMAP[sel.fid]){sel=null;
    box.innerHTML='<div class="empty"><p style="margin:0">Clique em qualquer elemento de uma arte para ajustar só aquele formato.</p><ul><li>Arraste para mover; segure <kbd>Shift</kbd> para desligar o ímã do centro.</li><li>Use as setas do teclado para mover 1 px (com <kbd>Shift</kbd>, 10 px).</li><li>Arraste o fundo para reenquadrar a imagem.</li></ul></div>';
    return;}
  const f=FMAP[sel.fid];const el=sel.el;
  const card=document.createElement("div");card.className="selcard";
  card.innerHTML=`<div class="selname">${ELNAME[el]}</div><div class="selfmt">${esc(f.name)} · ${f.w} × ${f.h}</div>`;
  /* Lista de elementos do formato (permite chegar nos que estão escondidos) */
  const chips=document.createElement("div");chips.className="elchips";
  elementsOf(f).forEach(k=>{const b=document.createElement("button");b.type="button";b.className="elchip"+(k!=="bg"&&isHidden(f,k)?" off":"");b.textContent=ELNAME[k];
    b.setAttribute("aria-pressed",k===el?"true":"false");b.addEventListener("click",()=>select(f.id,k));chips.append(b);});
  card.append(chips);
  const syncs=[];
  const mkRange=(id,label,min,max,step,get,set,fmt)=>{
    const w=document.createElement("div");w.className="field";
    w.innerHTML=`<label for="${id}">${label} <output></output></label><input type="range" id="${id}" min="${min}" max="${max}" step="${step}">`;
    const r=w.querySelector("input"),out=w.querySelector("output");
    w._sync=()=>{r.value=get();out.textContent=fmt(get());};
    r.addEventListener("input",()=>{set(+r.value);out.textContent=fmt(+r.value);scheduleOne(f.id);save();});
    w._sync();card.append(w);syncs.push(w);};
  if(el!=="bg"){
    const lab=document.createElement("label");lab.className="check";lab.innerHTML='<input type="checkbox"> Mostrar neste formato';
    const cb=lab.querySelector("input");cb.checked=!isHidden(f,el);
    cb.addEventListener("change",()=>{O(f.id,el).hide=!cb.checked;scheduleOne(f.id);save();renderInspector();});card.append(lab);
  }
  if(el==="bg"){
    if(!img(state.bg.src)){const p=document.createElement("p");p.className="note";p.textContent="Ainda não há imagem de fundo. Solte uma imagem em qualquer arte.";card.append(p);}
    else{
      const fr=()=>ensurePer(f.id),im=()=>img(state.bg.src);
      mkRange("iz","Zoom",100,300,1,()=>Math.round(frameFor(f.id).z*100),v=>{const r=fr();r.z=v/100;clampFrame(r,f.img,im());},v=>v+"%");
      mkRange("ix","Horizontal",0,100,.5,()=>Math.round(frameFor(f.id).cx*200)/2,v=>{const r=fr();r.cx=v/100;clampFrame(r,f.img,im());},v=>v+"%");
      mkRange("iy","Vertical",0,100,.5,()=>Math.round(frameFor(f.id).cy*200)/2,v=>{const r=fr();r.cy=v/100;clampFrame(r,f.img,im());},v=>v+"%");
      card.append(padEl());
      const row=document.createElement("div");row.className="row";
      const a=document.createElement("button");a.className="btn small";a.textContent="Usar este enquadramento em todos";
      a.addEventListener("click",()=>{state.bg.g={...frameFor(f.id)};state.bg.per={};syncSideBg();scheduleAll();save();toast("Enquadramento aplicado a todos os formatos.");});
      const r=document.createElement("button");r.className="btn small";r.textContent="Voltar ao padrão";
      r.addEventListener("click",()=>{delete state.bg.per[f.id];scheduleOne(f.id);syncInspector();save();});
      row.append(a,r);card.append(row);
    }
  }else if(!isHidden(f,el)){
    const o=()=>O(f.id,el);
    mkRange("ix","Horizontal",-Math.round(f.w/2),Math.round(f.w/2),1,()=>o().x,v=>o().x=v,v=>(v>0?"+":"")+v+" px");
    mkRange("iy","Vertical",-Math.round(f.h/2),Math.round(f.h/2),1,()=>o().y,v=>o().y=v,v=>(v>0?"+":"")+v+" px");
    mkRange("is","Tamanho",40,180,1,()=>Math.round(o().s*100),v=>o().s=v/100,v=>v+"%");
    if(el==="head"){
      mkRange("iw","Largura da caixa",50,140,1,()=>Math.round(o().w*100),v=>o().w=v/100,v=>v+"%");
      const wrap=document.createElement("div");wrap.className="field";wrap.innerHTML='<span class="lbl">Alinhamento do texto</span>';
      const seg=document.createElement("div");seg.className="seg3";const cur=o().al||"left";
      [["left","Esquerda"],["justify","Justificado"],["center","Centro"]].forEach(([k,l])=>{const b=document.createElement("button");b.type="button";b.textContent=l;b.setAttribute("aria-pressed",k===cur?"true":"false");
        b.addEventListener("click",()=>{o().al=k;scheduleOne(f.id);save();renderInspector();});seg.append(b);});
      wrap.append(seg);card.append(wrap);
    }
    card.append(padEl());
    const row=document.createElement("div");row.className="row";
    const c=document.createElement("button");c.className="btn small";c.textContent="Centralizar na horizontal";
    c.addEventListener("click",()=>{const b=views[f.id].boxes[el];if(b){o().x+=Math.round(f.w/2-(b.x+b.w/2));scheduleOne(f.id);setTimeout(syncInspector,30);save();}});
    const r=document.createElement("button");r.className="btn small";r.textContent="Restaurar";
    r.addEventListener("click",()=>{const h=O(f.id,el).hide;state.off[f.id][el]={x:0,y:0,s:1,w:1};if(typeof h==="boolean")state.off[f.id][el].hide=h;scheduleOne(f.id);renderInspector();save();});
    row.append(c,r);card.append(row);
  }
  card._syncs=syncs;box.append(card);
  const done=document.createElement("button");done.className="btn small";done.textContent="Tirar seleção";done.style.marginTop="10px";
  done.addEventListener("click",()=>{sel=null;scheduleAll();renderInspector();});box.append(done);
}
function syncInspector(){const c=document.querySelector("#inspBody .selcard");if(c&&c._syncs)c._syncs.forEach(w=>w._sync());}
function padEl(){
  const p=document.createElement("div");p.className="pad";
  const mk=(c,r,dx,dy,label,path)=>{const b=document.createElement("button");b.type="button";b.style.gridColumn=c;b.style.gridRow=r;b.setAttribute("aria-label",label);b.title=label+" (Shift: 10 px)";
    b.innerHTML=`<svg class="i" viewBox="0 0 24 24"><path d="${path}"/></svg>`;b.addEventListener("click",e=>nudge(dx,dy,e.shiftKey?10:1));p.append(b);};
  mk(2,1,0,-1,"Mover para cima","m6 15 6-6 6 6");mk(1,2,-1,0,"Mover para a esquerda","m15 6-6 6 6 6");mk(3,2,1,0,"Mover para a direita","m9 6 6 6-6 6");mk(2,3,0,1,"Mover para baixo","m6 9 6 6 6-6");
  const c=document.createElement("span");c.className="c";c.textContent="1 px";p.append(c);return p;
}
function nudge(dx,dy,step){
  if(!sel)return;const f=FMAP[sel.fid];
  if(sel.el==="bg"){const im=img(state.bg.src);if(!im)return;const fr=ensurePer(f.id);const g=coverGeom(im,f.img,fr);fr.cx-=dx*step/g.dw;fr.cy-=dy*step/g.dh;clampFrame(fr,f.img,im);}
  else{const o=O(f.id,sel.el);o.x+=dx*step;o.y+=dy*step;}
  scheduleOne(f.id);syncInspector();save();
}
document.addEventListener("keydown",e=>{
  if(state.tab!=="news")return;const t=e.target;if(t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)))return;if(!sel)return;
  const m={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(m){e.preventDefault();nudge(m[0],m[1],e.shiftKey?10:1);}else if(e.key==="Escape"){sel=null;scheduleAll();renderInspector();}
});

/* =========================================================
   Barra lateral da notícia
   ---------------------------------------------------------
   Campos da aba Gerar Imagem: marca, imagem de fundo, tags (Ctrl + R
   insere ®), doutores (miniatura arrastável para enquadrar o rosto),
   texto e subtítulo, botão e o resumo do rodapé.
   ========================================================= */
function renderBrands(){
  document.querySelectorAll("[data-brands]").forEach(g=>{g.textContent="";
  BRAND_ORDER.forEach(id=>{const b=document.createElement("button");b.type="button";b.setAttribute("aria-pressed",state.brand===id?"true":"false");
    const d=document.createElement("span");d.className="dot";d.style.background=(C()[id]||DEFAULT_COLORS[id]).dark;b.append(d,document.createTextNode(BRAND_META[id].name));
    b.addEventListener("click",()=>setBrand(id));g.append(b);});});
  /* Cores da marca ativa (aba Conteúdo) */
  const ic=$("idColors");if(ic){ic.textContent="";const c=C()[state.brand];
    [["Escura",c.dark],["Clara",c.light],["Branca",C().white],["Preta",C().black]].forEach(([n,v])=>{const d=document.createElement("div");d.className="idsw";
      const sw=document.createElement("span");sw.style.background=v;const t=document.createElement("small");t.textContent=n+" "+v;d.append(sw,t);ic.append(d);});}
}
function setBrand(id){
  state.brand=id;state.tagText=trTag(BRAND_META[id].tag,curLangCode());$("tagText").value=state.tagText;
  if(state.langs)state.langs.list.forEach((l,i)=>{if(i!==state.langs.cur&&l.v)l.v.tagText=trTag(BRAND_META[id].tag,l.code);});
  realizacao().logos=brandLogos(id).map(ref=>({ref,scale:1}));
  renderBrands();footerChanged(true);
}
async function fileToDataUrl(file,maxSide,type,q){
  const url=URL.createObjectURL(file);
  try{const im=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=url;});
    const s=Math.min(1,maxSide/Math.max(im.naturalWidth,im.naturalHeight));const c=document.createElement("canvas");
    c.width=Math.round(im.naturalWidth*s);c.height=Math.round(im.naturalHeight*s);c.getContext("2d").drawImage(im,0,0,c.width,c.height);return c.toDataURL(type,q);}
  finally{URL.revokeObjectURL(url);}
}
async function setBg(file){
  try{state.bg.src=await fileToDataUrl(file,3600,"image/jpeg",.92);state.bg.g={cx:.5,cy:.5,z:1};state.bg.per={};syncSideBg();scheduleAll();save();toast("Imagem de fundo aplicada em todos os formatos.");}
  catch(e){toast("Não foi possível abrir essa imagem. Use JPG, PNG ou WEBP.");}
}
function syncSideBg(){
  const d=$("bgDrop");
  if(state.bg.src){d.innerHTML="";const im=document.createElement("img");im.src=state.bg.src;im.alt="Imagem de fundo atual";const s=document.createElement("span");s.textContent="Clique ou solte outra imagem para trocar";d.append(im,s);}
  else d.innerHTML="<b>Solte a imagem aqui</b>ou clique para escolher · também dá para soltar direto em qualquer arte";
  $("bgZoom").value=Math.round(state.bg.g.z*100);$("bgZoomO").textContent=Math.round(state.bg.g.z*100)+"%";
}
function wireDrop(el,input,onFile,any){
  const ok=x=>any?true:/^image\//.test(x.type);
  el.addEventListener("click",()=>input.click());
  el.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();input.click();}});
  el.addEventListener("dragover",e=>{e.preventDefault();el.classList.add("over");});
  el.addEventListener("dragleave",()=>el.classList.remove("over"));
  el.addEventListener("drop",e=>{e.preventDefault();el.classList.remove("over");const f=[...e.dataTransfer.files].find(ok);if(f)onFile(f);});
  input.addEventListener("change",()=>{const f=input.files[0];if(f)onFile(f);input.value="";});
}
/* =========================================================
   Ferramenta de recorte da foto do médico
   ---------------------------------------------------------
   Abre a foto num quadro com o círculo exato da arte. Arraste para
   posicionar, use o zoom e aplique: sai um JPG quadrado de 800 × 800,
   já no formato e tamanho certos para todos os formatos.
   A foto original fica guardada (doc.orig) para recortar de novo.
   ========================================================= */
const CROP_OUT=800,CROP_VIEW=360,CROP_R=150;
let cropSt=null;
async function loadFileAsDataUrl(file){return fileToDataUrl(file,2400,"image/jpeg",.92);}
function openCrop(src){
  return new Promise(res=>{
    const im=new Image();
    im.onload=()=>{
      const base=(2*CROP_R)/Math.min(im.naturalWidth,im.naturalHeight);
      cropSt={im,base,z:1,cx:im.naturalWidth/2,cy:im.naturalHeight*.42,res};
      clampCrop();$("cropZ").value=100;$("cropZO").textContent="100%";drawCrop();openDlg($("cropDlg"));
    };
    im.onerror=()=>{toast("Não foi possível abrir essa foto.");res(null);};
    im.src=src;
  });
}
function cropScale(){return cropSt.base*cropSt.z;}
function clampCrop(){const s=cropScale(),h=CROP_R/s,im=cropSt.im;
  cropSt.cx=clamp(cropSt.cx,h,im.naturalWidth-h);cropSt.cy=clamp(cropSt.cy,h,im.naturalHeight-h);}
function drawCrop(){
  const cv=$("cropCv"),dpr=Math.min(2,window.devicePixelRatio||1);cv.width=CROP_VIEW*dpr;cv.height=CROP_VIEW*dpr;
  const x=cv.getContext("2d");x.setTransform(dpr,0,0,dpr,0,0);const s=cropScale(),c=CROP_VIEW/2;
  x.fillStyle="#2a2a2a";x.fillRect(0,0,CROP_VIEW,CROP_VIEW);
  x.drawImage(cropSt.im,c-cropSt.cx*s,c-cropSt.cy*s,cropSt.im.naturalWidth*s,cropSt.im.naturalHeight*s);
  x.save();x.beginPath();x.rect(0,0,CROP_VIEW,CROP_VIEW);x.arc(c,c,CROP_R,0,Math.PI*2);x.fillStyle="rgba(28,27,32,.6)";x.fill("evenodd");x.restore();
  x.beginPath();x.arc(c,c,CROP_R,0,Math.PI*2);x.lineWidth=2;x.strokeStyle="#f3f3f3";x.stroke();
  /* guias: linha dos olhos e do queixo, como referência de enquadramento */
  x.setLineDash([4,4]);x.strokeStyle="rgba(243,243,243,.45)";x.lineWidth=1;
  [c-CROP_R*.18,c+CROP_R*.45].forEach(y=>{x.beginPath();x.moveTo(c-CROP_R*.7,y);x.lineTo(c+CROP_R*.7,y);x.stroke();});x.setLineDash([]);
}
function finishCrop(apply){
  if(!cropSt)return;const st=cropSt;cropSt=null;closeDlg($("cropDlg"));
  if(!apply){st.res(null);return;}
  const o=document.createElement("canvas");o.width=o.height=CROP_OUT;const x=o.getContext("2d");const k=CROP_OUT/(2*CROP_R)*cropScaleOf(st);
  x.fillStyle="#d9d4cc";x.fillRect(0,0,CROP_OUT,CROP_OUT);x.imageSmoothingQuality="high";
  x.drawImage(st.im,CROP_OUT/2-st.cx*k,CROP_OUT/2-st.cy*k,st.im.naturalWidth*k,st.im.naturalHeight*k);
  st.res(o.toDataURL("image/jpeg",.92));
}
function cropScaleOf(st){return st.base*st.z;}
function wireCrop(){
  const cv=$("cropCv");let dr=null;
  cv.addEventListener("pointerdown",e=>{if(!cropSt)return;cv.setPointerCapture(e.pointerId);dr={x:e.clientX,y:e.clientY,cx:cropSt.cx,cy:cropSt.cy};});
  cv.addEventListener("pointermove",e=>{if(!dr||!cropSt)return;const r=cv.getBoundingClientRect(),k=CROP_VIEW/r.width,s=cropScale();
    cropSt.cx=dr.cx-(e.clientX-dr.x)*k/s;cropSt.cy=dr.cy-(e.clientY-dr.y)*k/s;clampCrop();drawCrop();});
  const end=()=>{dr=null;};cv.addEventListener("pointerup",end);cv.addEventListener("pointercancel",end);
  cv.addEventListener("wheel",e=>{if(!cropSt)return;e.preventDefault();setCropZ(cropSt.z*(e.deltaY<0?1.06:1/1.06));},{passive:false});
  cv.addEventListener("keydown",e=>{if(!cropSt)return;const m={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(m){e.preventDefault();const st=(e.shiftKey?20:4)/cropScale();cropSt.cx+=m[0]*st;cropSt.cy+=m[1]*st;clampCrop();drawCrop();}});
  $("cropZ").addEventListener("input",e=>setCropZ(e.target.value/100));
  $("cropApply").addEventListener("click",()=>finishCrop(true));
  $("cropCancel").addEventListener("click",()=>finishCrop(false));$("cropX").addEventListener("click",()=>finishCrop(false));
  $("cropDlg").addEventListener("cancel",e=>{e.preventDefault();finishCrop(false);});
}
function setCropZ(z){cropSt.z=clamp(z,1,4);$("cropZ").value=Math.round(cropSt.z*100);$("cropZO").textContent=Math.round(cropSt.z*100)+"%";clampCrop();drawCrop();}
/* Nova foto: abre o recorte; o resultado já vem quadrado e centralizado */
async function setDocPhoto(doc,file){
  let orig;try{orig=await loadFileAsDataUrl(file);}catch(e){toast("Não foi possível abrir essa foto.");return;}
  const out=await openCrop(orig);if(!out)return;
  doc.orig=orig;doc.src=out;doc.cx=.5;doc.cy=.5;doc.z=1;renderDocs();scheduleAll();save();
}
async function recropDoc(doc){
  const src=doc.orig||doc.src;if(!src){toast("Adicione uma foto primeiro.");return;}
  const out=await openCrop(src);if(!out)return;
  if(!doc.orig)doc.orig=src;doc.src=out;doc.cx=.5;doc.cy=.5;doc.z=1;renderDocs();scheduleAll();save();
}
/* Miniatura arrastável para enquadrar a foto */
function wirePhotoThumb(ph,getDoc,onChange,onPick){
  let dr=null,moved=false;
  ph.addEventListener("pointerdown",e=>{moved=false;const d=getDoc();const im=img(d.src);if(!im)return;ph.setPointerCapture(e.pointerId);dr={x:e.clientX,y:e.clientY,cx:d.cx,cy:d.cy,g:coverGeom(im,{x:0,y:0,w:ph.clientWidth,h:ph.clientWidth},d),im};});
  ph.addEventListener("pointermove",e=>{if(!dr)return;const d=getDoc();const dx=e.clientX-dr.x,dy=e.clientY-dr.y;if(Math.abs(dx)+Math.abs(dy)>2)moved=true;
    d.cx=dr.cx-dx/dr.g.dw;d.cy=dr.cy-dy/dr.g.dh;clampFrame(d,{x:0,y:0,w:76,h:76},dr.im);drawThumb(ph,d);onChange(false);});
  ph.addEventListener("pointerup",()=>{if(dr){dr=null;onChange(true);}if(!moved)onPick();moved=false;});
  ph.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();onPick();}});
}
function renderDocs(){
  const box=$("docs");box.textContent="";
  const n=state.docs.length;$("docCount").textContent=n+" de "+MAXDOCS;$("addDoc").disabled=$("pullDoc").disabled=n>=MAXDOCS;
  [...state.docs].reverse().forEach((doc,vi)=>{
    const i=state.docs.indexOf(doc);
    /* Doutores antigos com “Dr.”/“, MD” dentro do nome: separa no campo de tratamento */
    if(!doc.title){const sp=splitDocName(doc.name);if(sp.title){doc.name=sp.name;doc.title=sp.title;doc.tpos=sp.tpos;}else{doc.title=DEF_TITLE;doc.tpos=DEF_TPOS;}save();}
    const card=document.createElement("div");card.className="doc";
    const ph=document.createElement("canvas");ph.className="ph";ph.width=152;ph.height=152;ph.title="Arraste para enquadrar · clique para trocar a foto · solte uma foto aqui";
    ph.tabIndex=0;ph.setAttribute("role","button");ph.setAttribute("aria-label","Foto de "+(doc.name||"doutor"));
    const file=document.createElement("input");file.type="file";file.accept="image/*";file.hidden=true;
    file.addEventListener("change",()=>{if(file.files[0])setDocPhoto(doc,file.files[0]);});
    wirePhotoThumb(ph,()=>doc,fin=>{scheduleAll();if(fin)save();},()=>file.click());
    ph.addEventListener("dragover",e=>{e.preventDefault();ph.classList.add("over");});
    ph.addEventListener("dragleave",()=>ph.classList.remove("over"));
    ph.addEventListener("drop",e=>{e.preventDefault();ph.classList.remove("over");const f=[...e.dataTransfer.files].find(x=>/^image\//.test(x.type));if(f)setDocPhoto(doc,f);});
    ph._doc=doc;drawThumb(ph,doc);
    const meta=document.createElement("div");meta.className="meta";
    const pos=document.createElement("span");pos.className="pos";pos.textContent=n===1?"Único":(vi===0?"Mais à esquerda":vi===n-1?"Mais à direita":"Posição "+(vi+1)+" da esquerda");
    if(doc.dbId){const p=document.createElement("span");p.className="pill";p.textContent="do banco";p.title="Atualiza sozinho quando o cadastro muda no banco";pos.append(p);}
    const nm=document.createElement("input");nm.className="txt";nm.value=doc.name;nm.placeholder="Nome";nm.setAttribute("aria-label","Nome do doutor");
    nm.addEventListener("input",()=>{doc.name=nm.value;scheduleAll();save();});
    /* Tratamento (texto livre) + botão na frente/atrás, na mesma linha do nome */
    /* Linha do tratamento (texto + Na frente/Atrás/Nenhum) acima do nome */
    const trow=document.createElement("div");trow.className="docttl";
    const tr=document.createElement("input");tr.className="txt trat";tr.value=doc.title||"";tr.placeholder="Dr./Dra.";tr.setAttribute("aria-label","Tratamento (Dr., Dra., MD…)");
    const seg=makeTposSeg(null,v=>{
      doc.tpos=v;doc.tposSet=true;if(v!=="nenhum"&&!normTrat(doc.title))tr.focus();
      seg.set(doc.title,doc.tpos);scheduleAll();save();});
    seg.set(doc.title,doc.tpos);
    tr.addEventListener("input",()=>{doc.title=tr.value;seg.set(doc.title,doc.tpos);scheduleAll();save();});
    tr.addEventListener("change",()=>{const t=normTrat(tr.value);if(t&&!doc.tposSet&&doc.tpos!=="nenhum"&&t!==doc.title)doc.tpos=guessTpos(t);doc.title=t;tr.value=t;seg.set(doc.title,doc.tpos);scheduleAll();save();});
    nm.addEventListener("change",()=>{const sp=splitDocName(nm.value);doc.name=fmtName(sp.name);nm.value=doc.name;
      if(sp.title){doc.title=sp.title;doc.tpos=sp.tpos;tr.value=sp.title;seg.set(doc.title,doc.tpos);}scheduleAll();save();});
    trow.append(tr,seg);
    const crm=document.createElement("input");crm.className="txt";crm.value=doc.crm;crm.placeholder="CRM (cole em qualquer formato)";crm.setAttribute("aria-label","CRM");
    crm.addEventListener("input",()=>{doc.crm=crm.value;scheduleAll();save();});
    /* Colar ou sair do campo: o CRM já fica no formato “CRM-UF: NÚMERO” */
    /* RQE opcional, abaixo do CRM (na arte sai numa linha menor) */
    const rqe=document.createElement("input");rqe.className="txt rqe";rqe.placeholder="RQE (opcional)";rqe.setAttribute("aria-label","RQE (opcional)");
    {const cp=crmParts(doc.crm);if(cp.rqe&&!doc.rqe){doc.rqe=cp.rqe;doc.crm=cp.crm;crm.value=doc.crm;}}rqe.value=showRQE(doc.rqe);
    const crmFix=t=>{const cp=crmParts(t);doc.crm=cp.crm;crm.value=doc.crm;if(cp.rqe){doc.rqe=cp.rqe;rqe.value=showRQE(cp.rqe);}scheduleAll();save();};
    crm.addEventListener("paste",e=>{const t=(e.clipboardData||window.clipboardData).getData("text");if(!t)return;e.preventDefault();crmFix(t);});
    crm.addEventListener("change",()=>crmFix(crm.value));
    rqe.addEventListener("input",()=>{doc.rqe=rqe.value;scheduleAll();save();});
    rqe.addEventListener("change",()=>{doc.rqe=normRQE(rqe.value);rqe.value=showRQE(doc.rqe);scheduleAll();save();});
    meta.append(pos,trow,nm,crm,rqe);
    const tools=document.createElement("div");tools.className="tools";
    const z=document.createElement("input");z.type="range";z.min=100;z.max=300;z.value=Math.round(doc.z*100);z.setAttribute("aria-label","Zoom da foto");z.title="Zoom da foto";
    z.addEventListener("input",()=>{doc.z=z.value/100;const im=img(doc.src);if(im)clampFrame(doc,{x:0,y:0,w:76,h:76},im);drawThumb(ph,doc);scheduleAll();save();});
    const move=dir=>{const j=i-dir;if(j<0||j>=n)return;[state.docs[i],state.docs[j]]=[state.docs[j],state.docs[i]];renderDocs();scheduleAll();save();};
    tools.append(z,
      mkIco("‹","Mover para a esquerda",()=>move(-1),vi===0),
      mkIco("›","Mover para a direita",()=>move(1),vi===n-1),
      mkIco("✂","Recortar foto",()=>recropDoc(doc),!doc.src),
      mkIco("⤒",doc.dbId?"Atualizar cadastro no banco":"Salvar no banco",()=>saveDocToDb(doc)),
      mkIco("×","Remover doutor da arte",()=>{state.docs.splice(i,1);renderDocs();scheduleAll();save();},false,"del"));
    card.append(ph,meta,tools,file);box.append(card);
  });
}
function drawThumb(cv,doc){const x=cv.getContext("2d");x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cv.width,cv.height);const s=cv.width/76;x.setTransform(s,0,0,s,0,0);drawDocPhoto(x,doc,38,38,38);}
function renderSideThumbs(){document.querySelectorAll(".doc .ph").forEach(c=>{if(c._doc)drawThumb(c,c._doc);});}

/* Texto rico */
function wireRte(el,key){
  el.addEventListener("input",()=>{state[key]=richToHtml(parseRichNode(el));scheduleAll();save();});
  el.addEventListener("keydown",e=>{if(!(e.ctrlKey||e.metaKey)||e.altKey)return;const k=e.key.toLowerCase();
    if(k==="b"){e.preventDefault();document.execCommand("bold");state[key]=richToHtml(parseRichNode(el));scheduleAll();save();}
    /* Ctrl + R → ® (como nos campos de tag), em vez de recarregar a página */
    else if(k==="r"&&!e.shiftKey){e.preventDefault();e.stopPropagation();document.execCommand("insertText",false,"®");state[key]=richToHtml(parseRichNode(el));scheduleAll();save();}});
  el.addEventListener("paste",e=>{e.preventDefault();const t=(e.clipboardData||window.clipboardData).getData("text/plain");document.execCommand("insertText",false,t);});
}
function setRtes(){$("rte").innerHTML=richToHtml(parseRich(state.headline||""));$("rteSub").innerHTML=richEmpty(state.subtitle)?"":richToHtml(parseRich(state.subtitle||""));}
/* Atalho Ctrl + R → ® */
function wireReg(inp){inp.addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&!e.altKey&&!e.shiftKey&&e.key.toLowerCase()==="r"){e.preventDefault();e.stopPropagation();
  const s=inp.selectionStart,t=inp.selectionEnd;inp.setRangeText("®",s,t,"end");inp.dispatchEvent(new Event("input",{bubbles:true}));}});}

/* Rodapé na aba notícia */
function drawNewsFooterPreview(){
  const cv=$("nfPrev");if(!cv)return;const src=footerCanvas();
  if(!src){cv.width=600;cv.height=60;const x=cv.getContext("2d");x.clearRect(0,0,600,60);x.fillStyle="#7f7f7f";x.font=`500 15px ${FONT}`;x.textAlign="center";x.textBaseline="middle";x.fillText("Adicione logos para montar o rodapé",300,30);return;}
  /* o mesmo bloco da aba Rodapé: rodapé + disclaimer */
  const FF=fullFooter(src);cv.width=FF.W;cv.height=FF.H;const x=cv.getContext("2d");x.clearRect(0,0,FF.W,FF.H);x.drawImage(FF.canvas,0,0);
}
function renderNewsFooterUI(){
  const box=$("nfSecs");if(!box)return;box.textContent="";
  state.footer.sections.forEach(sec=>{
    const c=document.createElement("div");c.className="nfsec";const t=document.createElement("b");t.textContent=sec.title||"Seção sem título";c.append(t);
    const chips=document.createElement("div");chips.className="nchips";
    sec.logos.forEach((it,li)=>{const l=lib.get(it.ref);const ch=document.createElement("span");ch.className="nchip";ch.title=l?l.name:"";
      if(l&&l.src){const im=document.createElement("img");im.src=l.src;im.alt=l.name;ch.append(im);}else ch.append(document.createTextNode(l?l.name:"?"));
      ch.append(mkIco("×","Remover "+(l?l.name:"logo"),()=>{sec.logos.splice(li,1);footerChanged(true);},false,"del"));chips.append(ch);});
    const add=document.createElement("button");add.type="button";add.className="addlogo";add.textContent="+ Logo do banco";
    add.addEventListener("click",()=>pickLogo(sec));chips.append(add);c.append(chips);box.append(c);
  });
  const imp=state.footer.useImport&&state.footer.importSrc;
  $("nfSecs").hidden=!!imp;$("fImpRow").hidden=!imp;$("fImpDrop").hidden=!!imp;
  drawNewsFooterPreview();
}

/* #####################################################################
   PARTE 3
   ##################################################################### */

/* =========================================================
   Banco de dados unificado (arquivos do repositório)
   ---------------------------------------------------------
   “bank” é a versão em uso dos dados compartilhados:
     colors   ← dados/banco.json › cores
     look     ← dados/banco.json › aparencia
     doctors  ← dados/banco.json › medicos  (fotos em dados/medicos/)
     footers  ← dados/banco.json › rodapes
   Os logos vêm de logos/logos.json (Parte 1).

   Formato do dados/banco.json (legível e editável à mão):
   {
     "cores": { "tribemd": {"escura": "#563f99", "clara": "#b58fff"}, …,
                "branca": "#f3f3f3", "preta": "#2a2a2a" },
     "aparencia": { "sombra_fotos": 0.196 },
     "medicos": [ { "id", "nome", "crm", "arquivo",
                    "enquadramento": {"x", "y", "zoom"}, "atualizado" } ],
     "rodapes": [ { "id", "nome", "secoes": [ {"titulo",
                    "logos": [ {"logo", "escala"} ] } ], "ajustes", "atualizado" } ]
   }
   ========================================================= */
const COLOR_ROWS=[["tribemd","TribeMD / TribeNews"],["oncologia","Oncologia Brasil"],["hemo","Hemomeeting"]];
let bank={colors:JSON.parse(JSON.stringify(DEFAULT_COLORS)),look:{...DEFAULT_LOOK},doctors:[],footers:[]};
let manifest={grupo:[],farmaceuticas:[],templates:[]};
let colorDraft=null,lookDraft=null;   // edições do administrador ainda não publicadas
let dataLoaded=false;

function emptyBancoJson(){
  const c=DEFAULT_COLORS;
  return{cores:{tribemd:{escura:c.tribemd.dark,clara:c.tribemd.light},oncologia:{escura:c.oncologia.dark,clara:c.oncologia.light},hemo:{escura:c.hemo.dark,clara:c.hemo.light},branca:c.white,preta:c.black},
    aparencia:{sombra_fotos:DEFAULT_LOOK.shadow},medicos:[],rodapes:[]};
}
/* JSON do repositório → formato usado pelo código */
function bankFromJson(j){
  j=j||{};const cj=j.cores||{};const o=JSON.parse(JSON.stringify(DEFAULT_COLORS));
  COLOR_ROWS.forEach(([k])=>{const x=cj[k]||{};if(isHex(x.escura))o[k].dark=x.escura.toLowerCase();if(isHex(x.clara))o[k].light=x.clara.toLowerCase();});
  if(isHex(cj.branca))o.white=cj.branca.toLowerCase();if(isHex(cj.preta))o.black=cj.preta.toLowerCase();
  const sv=j.aparencia&&+j.aparencia.sombra_fotos;
  return{colors:o,look:{shadow:Number.isFinite(sv)?clamp(sv,0,1):DEFAULT_LOOK.shadow},
    doctors:(j.medicos||[]).filter(d=>d&&d.id).map(d=>{const e=d.enquadramento||{};
      /* Cadastros antigos com “Dr.” no nome: o tratamento vem do nome */
      const has=d.tratamento!=null&&String(d.tratamento).trim()!=="";const sp=has?{name:d.nome||"",title:"",tpos:""}:splitDocName(d.nome);
      let title=has?normTrat(d.tratamento):sp.title,tpos=["antes","depois","nenhum"].includes(d.posicao_tratamento)?d.posicao_tratamento:(sp.tpos||guessTpos(title));
      if(!title&&d.md===true){title="MD";tpos="depois";}   /* formato anterior ("md": true) */
      if(!title){title=DEF_TITLE;tpos=DEF_TPOS;}
      const cp=crmParts(d.crm);
      return{id:d.id,name:sp.name,title,tpos,crm:cp.crm,rqe:normRQE(d.rqe)||cp.rqe,arquivo:d.arquivo||"",
      src:d.arquivo?fileSrc(FOTOS_DIR+d.arquivo):null,cx:+e.x||.5,cy:e.y!=null?+e.y:.42,z:+e.zoom||1,updatedAt:d.atualizado||"",pedido:!!d._pedido};}),
    footers:(j.rodapes||[]).filter(r=>r&&r.id).map(r=>({id:r.id,name:r.nome||"Rodapé",updatedAt:r.atualizado||"",settings:{...FDEF,...(r.ajustes||{})},
      img:r.imagem?fileSrc("dados/rodapes/"+r.imagem):null,imagem:r.imagem||"",
      sections:(r.secoes||[]).map((s,i)=>({id:"s"+(i+1),title:s.titulo||"",logos:(s.logos||[]).map(l=>({ref:l.logo,scale:+l.escala||1}))}))}))};
}

/* =========================================================
   Leitura dos dados
   ---------------------------------------------------------
   Lê os arquivos publicados junto com a página (a base do banco).
   ========================================================= */
async function readPublicJson(path){
  const r=await fetch(path,{cache:"no-cache"});
  if(r.status===404)return null;if(!r.ok)throw new Error("HTTP "+r.status);
  return r.json();
}
/* =========================================================
   Banco de dados do artefato (sem GitHub)
   ---------------------------------------------------------
   BASE: os arquivos publicados junto com a página — logos/logos.json,
   dados/banco.json e as imagens das pastas logos/ e dados/.
   ALTERAÇÕES feitas pelo site ficam no banco do artefato (db) e as
   imagens novas no armazenamento do artefato (assets):
     config/logos          lista completa de logos e templates
     config/geral          cores e sombra das fotos
     medicos/<id>          um documento por doutor
     rodapes/<id>          um documento por rodapé salvo
   Um item excluído vira {id, removido:true}. O que a página mostra é a
   base com as alterações por cima, e muda ao vivo quando outra pessoa
   salva.
   ========================================================= */
const gh={on:false};                       /* true = este visitante pode alterar o banco */
const cap={db:null,assets:null,user:null,tried:false};
let base={logos:null,banco:null};
const ov={logos:null,geral:null,medicos:new Map(),rodapes:new Map(),ready:false};
const clone=o=>JSON.parse(JSON.stringify(o));
const docId=id=>String(id).replace(/[^A-Za-z0-9_\-~:@+]/g,"_").slice(0,180)||"x";

/* Base + alterações = o que vale agora */
function effective(){
  if(ghk.on)return{logos:clone(base.logos||{grupo:[],farmaceuticas:[],templates:[]}),banco:clone(base.banco||emptyBancoJson())};
  const logos=clone(ov.logos||base.logos||{grupo:[],farmaceuticas:[],templates:[]});
  const banco=clone(base.banco||emptyBancoJson());
  if(ov.geral){if(ov.geral.cores)banco.cores=clone(ov.geral.cores);if(ov.geral.aparencia)banco.aparencia=clone(ov.geral.aparencia);}
  const merge=(list,map)=>{const out=[],seen=new Set();
    (list||[]).forEach(x=>{seen.add(x.id);const o=map.get(x.id);if(o){if(!o.removido)out.push(clone(o));}else out.push(x);});
    for(const [id,o] of map)if(!seen.has(id)&&!o.removido)out.push(clone(o));
    return out;};
  banco.medicos=merge(banco.medicos,ov.medicos);
  banco.rodapes=merge(banco.rodapes,ov.rodapes);
  overlayPedido(logos,banco);
  return{logos,banco};
}
let remergeT;function remerge(){clearTimeout(remergeT);remergeT=setTimeout(()=>{const e=effective();applyData(e.logos,e.banco);},80);}

/* Liga o banco do artefato: lê as alterações e acompanha ao vivo */
async function connectStore(){
  if(cap.tried)return;cap.tried=true;
  if(!window.claude||typeof claude.use!=="function"){renderAdminUI();return;}
  const [db,assets,user]=await Promise.all([claude.use("db"),claude.use("assets"),claude.use("user")]);
  Object.assign(cap,{db,assets,user});
  if(!db){renderAdminUI();return;}
  let can=null;try{can=user?await user.can("data.write"):null;}catch(e){}
  gh.on=ghk.on||can!==false;
  const timer=setTimeout(()=>{if(!ov.ready)setStatus("O banco do artefato ainda não respondeu. Mostrando a versão publicada; as alterações aparecem quando ele responder.");},10000);
  const fail=e=>{console.error(e);clearTimeout(timer);if(e&&e.code==="revoked"){gh.on=ghk.on;renderAdminUI();}};
  const ready=s=>{if(!s.metadata.fromCache&&!ov.ready){ov.ready=true;clearTimeout(timer);renderAdminUI();}};
  db.doc("config/logos").onSnapshot(s=>{const d=s.exists?s.data():null;ov.logos=d&&d.manifest?clone(d.manifest):null;ready(s);remerge();},fail);
  db.doc("config/geral").onSnapshot(s=>{ov.geral=s.exists?clone(s.data()):null;remerge();},fail);
  ["medicos","rodapes"].forEach(k=>db.collection(k).onSnapshot(s=>{
    const m=new Map();s.docs.forEach(d=>{const x=clone(d.data());x.id=x.id||d.id;m.set(x.id,x);});ov[k]=m;remerge();},fail));
  renderAllData();
}

/* =========================================================
   Banco no GitHub (chave de API) — igual ao Gerador de rodapé
   ---------------------------------------------------------
   No site publicado (GitHub Pages), quem conecta uma chave do GitHub
   (fine-grained token com “Contents: Read and write” só neste
   repositório) edita o banco direto no repositório:
     1. lê logos/logos.json e dados/banco.json do repositório (versão mais nova)
     2. aplica a mudança
     3. cria UM commit com as imagens novas + os JSON que mudaram
     4. o GitHub Pages republica em 1–2 minutos (até lá, as imagens novas
        aparecem a partir da memória desta página)
   A chave fica só neste navegador (localStorage, ou sessionStorage se
   “Lembrar” estiver desmarcado). Nunca coloque a chave nos arquivos do site.
   Dentro do artefato do Claude o GitHub fica bloqueado; lá vale o banco
   do artefato (abaixo).
   ========================================================= */
const ADMIN_KEY="noticia-admin-v1";
const RODAPE_KEY="rodape-admin-v1";   /* chave salva pelo Gerador de rodapé: usada só para preencher o formulário */
const ghk={on:false,repo:"",branch:"main",token:"",login:""};
function guessRepo(){const h=location.hostname;if(!h.endsWith(".github.io"))return"";const owner=h.split(".")[0];const first=location.pathname.split("/").filter(Boolean)[0];return owner+"/"+(first||h);}
function loadAdmin(){let raw=null;try{raw=localStorage.getItem(ADMIN_KEY)||sessionStorage.getItem(ADMIN_KEY);}catch(e){}if(raw){try{Object.assign(ghk,JSON.parse(raw));}catch(e){}}ghk.on=false;}
function storeAdmin(remember){const data=JSON.stringify({repo:ghk.repo,branch:ghk.branch,token:ghk.token,login:ghk.login});
  try{localStorage.removeItem(ADMIN_KEY);sessionStorage.removeItem(ADMIN_KEY);(remember?localStorage:sessionStorage).setItem(ADMIN_KEY,data);}catch(e){}}
function forgetAdmin(){try{localStorage.removeItem(ADMIN_KEY);sessionStorage.removeItem(ADMIN_KEY);}catch(e){}Object.assign(ghk,{on:false,token:"",login:""});}
/* Chamada à API do GitHub com a chave */
async function ghApi(path,opts={}){
  const headers={"Accept":"application/vnd.github+json","Authorization":"Bearer "+ghk.token,"X-GitHub-Api-Version":"2022-11-28"};
  if(opts.body)headers["Content-Type"]="application/json";
  const res=await fetch("https://api.github.com"+path,{...opts,headers,cache:"no-store"});
  if(!res.ok){const err=new Error("GitHub "+res.status);err.status=res.status;try{err.body=await res.json();}catch(e){}throw err;}
  return res.status===204?null:res.json();
}
/* Diagnóstico em 4 etapas, para dizer exatamente o que corrigir:
   chave válida → enxerga o repositório → branch existe → pode gravar
   (cria um blob de teste, que não muda nenhum arquivo) */
async function verifyAdmin(){
  const why=e=>(e&&e.body&&e.body.message)?" (GitHub: “"+e.body.message+"”)":"";
  try{const u=await ghApi("/user");ghk.login=u.login||"";}
  catch(e){if(e.status===401)throw{msg:"Chave inválida ou expirada. Copie a chave completa (começa com github_pat_) ou gere uma nova."};if(!e.status)throw e;}
  let r;
  try{r=await ghApi("/repos/"+ghk.repo);}
  catch(e){
    if(e.status===404)throw{msg:"A chave não enxerga o repositório “"+ghk.repo+"”. Confira: (1) o nome no formato usuario/repositorio; (2) na chave, “Repository access” inclui este repositório; (3) o “Resource owner” da chave é a conta ou organização dona do repositório."};
    if(e.status===403)throw{msg:"O GitHub bloqueou a chave neste repositório. Se ele pertence a uma organização, a chave pode estar aguardando aprovação"+why(e)+"."};
    throw e;
  }
  if(r.permissions&&r.permissions.push===false)throw{msg:"Sua conta do GitHub só tem leitura neste repositório. O dono precisa adicioná-la em Settings → Collaborators."};
  try{await ghApi("/repos/"+ghk.repo+"/git/ref/heads/"+encodeURIComponent(ghk.branch));}
  catch(e){if(e.status===404){if(r.default_branch&&r.default_branch!==ghk.branch)ghk.branch=r.default_branch;else throw{msg:"A branch “"+ghk.branch+"” não existe neste repositório."};}else throw e;}
  try{await ghApi("/repos/"+ghk.repo+"/git/blobs",{method:"POST",body:JSON.stringify({content:"teste",encoding:"utf-8"})});}
  catch(e){if(e.status===403||e.status===404)throw{msg:"A chave enxerga o repositório, mas não pode gravar. No GitHub, edite a chave e mude “Contents” para “Read and write”"+why(e)+"."};throw e;}
  ghk.on=true;gh.on=true;
}
/* Lê um JSON direto do repositório (sem esperar o Pages) */
async function readRepoJson(path){
  try{
    const d=await ghApi("/repos/"+ghk.repo+"/contents/"+path+"?ref="+encodeURIComponent(ghk.branch));
    const bytes=Uint8Array.from(atob(d.content.replace(/\s/g,"")),c=>c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  }catch(e){if(e.status===404)return null;throw e;}
}
/* JSON com 2 espaços e sem quebra de linha no fim, como os arquivos do repositório
   (assim cada commit só muda as linhas que mudaram de verdade) */
const serializeManifest=m=>JSON.stringify(m,null,2);
const serializeBanco=b=>JSON.stringify(b,null,2);
/* Cria UM commit com vários arquivos (Git Data API).
   files: [{path, base64} | {path, text} | {path, delete:true}] */
async function commitFiles(message,files){
  const R="/repos/"+ghk.repo+"/git";
  const ref=await ghApi(R+"/ref/heads/"+encodeURIComponent(ghk.branch));const baseSha=ref.object.sha;
  const bc=await ghApi(R+"/commits/"+baseSha);
  const tree=[];
  for(const f of files){
    if(f.delete){tree.push({path:f.path,mode:"100644",type:"blob",sha:null});continue;}
    const blob=await ghApi(R+"/blobs",{method:"POST",body:JSON.stringify(f.base64?{content:f.base64,encoding:"base64"}:{content:f.text,encoding:"utf-8"})});
    tree.push({path:f.path,mode:"100644",type:"blob",sha:blob.sha});
  }
  const nt=await ghApi(R+"/trees",{method:"POST",body:JSON.stringify({base_tree:bc.tree.sha,tree})});
  const commit=await ghApi(R+"/commits",{method:"POST",body:JSON.stringify({message,tree:nt.sha,parents:[baseSha]})});
  await ghApi(R+"/refs/heads/"+encodeURIComponent(ghk.branch),{method:"PATCH",body:JSON.stringify({sha:commit.sha})});
}
/* Publica no GitHub. Se outra pessoa publicou ao mesmo tempo (409/422),
   lê de novo e tenta outra vez (até 3 vezes; na última ignora apagar
   arquivos antigos, caso já tenham sido apagados à mão). */
async function publishGitHub(message,build){
  for(let attempt=0;attempt<3;attempt++){
    const [m0,b0]=await Promise.all([readRepoJson(LOGOS_PATH),readRepoJson(BANCO_PATH)]);
    const logos=m0||{grupo:[],farmaceuticas:[],templates:[]},banco=b0||emptyBancoJson();
    const before={l:m0?serializeManifest(m0):"",b:b0?serializeBanco(b0):""};
    const plan=build({logos,banco})||{files:[]};
    /* Apagar só arquivos do repositório (itens salvos antes no artefato guardam um endereço, não um caminho) */
    const files=(plan.files||[]).filter(f=>!(f.delete&&(attempt===2||/:\/\/|\/_blob\//.test(f.path))));
    const lt=serializeManifest(logos),bt=serializeBanco(banco);
    if(lt!==before.l)files.push({path:LOGOS_PATH,text:lt});
    if(bt!==before.b)files.push({path:BANCO_PATH,text:bt});
    if(!files.length)return;
    try{
      await commitFiles(message,files);
      /* Imagens novas: até o Pages republicar, vêm da memória desta página */
      files.forEach(f=>{if(f.base64&&!pendingSrc[f.path]){const ext=f.path.split(".").pop().toLowerCase();pendingSrc[f.path]="data:"+(MIME[ext]||"image/png")+";base64,"+f.base64;}});
      base={logos,banco};applyData(logos,banco);return;
    }catch(e){if((e.status===409||e.status===422)&&attempt<2)continue;throw e;}
  }
}

function ghError(e){
  if(e&&e.msg)return e.msg;
  /* Erros da API do GitHub (têm status HTTP) */
  if(e&&e.status){
    if(e.status===401)return"Chave inválida ou expirada. Gere uma nova chave no GitHub.";
    if(e.status===403)return"O GitHub recusou a gravação. Confira se a chave tem “Contents: Read and write” e se não expirou"+((e.body&&e.body.message)?" (GitHub: “"+e.body.message+"”)":"")+".";
    if(e.status===404)return"Repositório, branch ou arquivo não encontrado. Desconecte o GitHub e conecte de novo.";
    return"O GitHub recusou a operação (erro "+e.status+"). Tente de novo em instantes.";
  }
  if(ghk.on&&!(e&&e.code))return"Sem conexão com o GitHub. Verifique a internet e tente de novo.";
  const c=e&&e.code;
  if(c==="quota_exceeded")return"O banco do artefato está cheio. Exclua itens que não usa e tente de novo.";
  if(c==="not_granted"||c==="revoked"||c==="capability_disabled")return"Você não tem permissão para alterar o banco deste artefato.";
  if(c==="resource_exhausted")return"Muitas alterações seguidas. Espere alguns segundos e tente de novo.";
  if(c==="invalid_argument")return"O item ficou grande demais para o banco. Use uma imagem menor.";
  return"Não foi possível salvar agora. Tente de novo em instantes.";
}
const MIME={png:"image/png",jpg:"image/jpeg",jpeg:"image/jpeg",webp:"image/webp",svg:"image/svg+xml"};
function b64ToBlob(b64,type){const bin=atob(b64);const u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return new Blob([u],{type});}

/* Salva uma mudança no banco.
   build({logos, banco}) altera cópias do que vale agora e devolve
   {files}: imagens novas ({path, base64}) ou a apagar ({path, delete}).
   As imagens vão para o armazenamento do artefato e o JSON passa a
   guardar o endereço delas; depois só os itens que mudaram são gravados. */
/* =========================================================
   Pedidos para o banco (quem não tem a chave do GitHub)
   ---------------------------------------------------------
   Sem a chave, incluir ou alterar doutores e logos funciona igual, mas a
   mudança fica salva só neste navegador (IndexedDB, chave "pedido-local")
   e já vale nas artes desta pessoa (marcada “no pedido”).
   “Gerar pedido” baixa um arquivo .json com as mudanças e as imagens.
   A pessoa manda o arquivo (WhatsApp, e-mail…) para quem tem a chave,
   que abre em Banco de dados › “Abrir pedido”, vê o que muda em cada
   item e aprova os que quiser: os aprovados viram um commit no GitHub.
   Quando o banco publicado passa a ter a mudança, ela sai do pedido local.

   Formato do arquivo:
   { formato:"gerador-noticia-pedido", versao:1, autor, criado,
     itens:[ {tipo:"medico", acao:"novo"|"alteracao", id, dados, antes, apagar, msg, at}
           | {tipo:"logo",   acao:"novo"|"troca",     cat, dados, antes, apagar, msg, at} ],
     arquivos:{ "dados/medicos/x.jpg": "data:image/jpeg;base64,…", … } }
   - dados: o objeto como vai ficar no banco.json / logos.json
   - antes: o objeto publicado quando o pedido foi feito (null se novo)
   - apagar: imagens antigas que deixam de ser usadas
   ========================================================= */
const PEDIDO_FMT="gerador-noticia-pedido";
let pedido={autor:"",itens:{},arquivos:{}};
const pedidoN=()=>Object.keys(pedido.itens).length;
const pedidoOn=()=>!gh.on;   /* sem permissão de gravar: as mudanças viram pedido */
async function loadPedido(){
  try{const p=await IDB.get("pedido-local");if(p&&p.itens)pedido={autor:p.autor||"",itens:p.itens||{},arquivos:p.arquivos||{}};}catch(e){}
  try{const a=localStorage.getItem("gerador-pedido-autor");if(a&&!pedido.autor)pedido.autor=a;}catch(e){}
  pedidoSrc();
}
function savePedido(){IDB.set("pedido-local",clone(pedido)).catch(()=>{});}
/* Imagens do pedido aparecem a partir da memória */
function pedidoSrc(){for(const [p,u] of Object.entries(pedido.arquivos))pendingSrc[p]=u;}
const itemKey=it=>it.tipo==="medico"?"medico:"+it.id:"logo:"+it.cat+"/"+slug((it.antes||it.dados).nome||"");
const itemFiles=it=>it.tipo==="medico"?(it.dados.arquivo?[FOTOS_DIR+it.dados.arquivo]:[]):(it.dados.arquivo?["logos/"+it.cat+"/"+it.dados.arquivo]:[]);
/* Aplica os itens do pedido por cima do banco (para quem fez o pedido ver nas artes) */
function overlayPedido(logos,banco){
  if(!pedidoOn()||!pedidoN())return;
  for(const it of Object.values(pedido.itens)){
    if(it.tipo==="medico"){banco.medicos=banco.medicos||[];const i=banco.medicos.findIndex(x=>x.id===it.id);const o={...clone(it.dados),_pedido:true};
      if(i>=0)banco.medicos[i]=o;else banco.medicos.push(o);}
    else if(it.tipo==="logo"){const L=logos[it.cat]=logos[it.cat]||[];const k=slug((it.antes||it.dados).nome||"");const i=L.findIndex(x=>slug(x.nome||"")===k);
      if(i>=0)L[i]=clone(it.dados);else L.push(clone(it.dados));}
  }
}
const isPedidoLogo=(group,name)=>pedidoOn()&&Object.values(pedido.itens).some(it=>it.tipo==="logo"&&(it.cat==="grupo")===(group==="grupo")&&slug(it.dados.nome||"")===slug(name||""));
/* Mesma mudança da gravação normal (build), mas guardada como pedido */
function localPublish(message,build){
  const before=effective(),after=clone(before);
  const plan=build({logos:after.logos,banco:after.banco})||{files:[]};
  const pubB=base.banco||emptyBancoJson(),pubL=base.logos||{};
  const NOKEY="Sem a chave do GitHub dá para incluir e alterar doutores e logos. ";
  for(const k of new Set([...Object.keys(before.banco),...Object.keys(after.banco)])){
    if(k!=="medicos"&&JSON.stringify(before.banco[k])!==JSON.stringify(after.banco[k]))throw{msg:NOKEY+"Cores, sombra e rodapés salvos só com a chave."};}
  if(JSON.stringify(before.logos.templates||[])!==JSON.stringify(after.logos.templates||[]))throw{msg:NOKEY+"Renomear logos só com a chave."};
  const strip=o=>{const c=clone(o);delete c._pedido;return c;};
  const B=new Map((before.banco.medicos||[]).map(x=>[x.id,x])),A=new Map((after.banco.medicos||[]).map(x=>[x.id,x]));
  for(const id of B.keys())if(!A.has(id))throw{msg:NOKEY+"Excluir só com a chave."};
  const up={},del=new Set();
  (plan.files||[]).forEach(f=>{if(f.base64){const ext=f.path.split(".").pop().toLowerCase();up[f.path]="data:"+(MIME[ext]||"image/png")+";base64,"+f.base64;}else if(f.delete)del.add(f.path);});
  const at=nowIso();let n=0;
  for(const [id,x] of A){
    const b=B.get(id);if(b&&JSON.stringify(strip(b))===JSON.stringify(strip(x)))continue;
    const orig=(pubB.medicos||[]).find(m=>m.id===id)||null;
    const it={tipo:"medico",acao:orig?"alteracao":"novo",id,dados:strip(x),antes:orig?clone(orig):null,msg:message,at,
      apagar:orig&&orig.arquivo&&orig.arquivo!==x.arquivo?[FOTOS_DIR+orig.arquivo]:[]};
    pedido.itens[itemKey(it)]=it;n++;
  }
  for(const cat of["grupo","farmaceuticas"]){
    const bl=before.logos[cat]||[],al=after.logos[cat]||[];
    if(al.length<bl.length)throw{msg:NOKEY+"Excluir só com a chave."};
    al.forEach((x,i)=>{const b=bl[i];if(b&&JSON.stringify(b)===JSON.stringify(x))return;
      const orig=(pubL[cat]||[]).find(m=>slug(m.nome||"")===slug((b||x).nome||""))||null;
      const it={tipo:"logo",acao:orig&&orig.arquivo?"troca":"novo",cat,dados:clone(x),antes:orig?clone(orig):null,msg:message,at,
        apagar:orig&&orig.arquivo&&orig.arquivo!==x.arquivo?["logos/"+cat+"/"+orig.arquivo]:[]};
      pedido.itens[itemKey(it)]=it;n++;});
  }
  if(!n)return;
  Object.assign(pedido.arquivos,up);
  /* Só ficam as imagens que algum item usa */
  const used=new Set(Object.values(pedido.itens).flatMap(itemFiles));
  Object.keys(pedido.arquivos).forEach(k=>{if(!used.has(k))delete pedido.arquivos[k];});
  savePedido();pedidoSrc();const e=effective();applyData(e.logos,e.banco);
}
/* O banco publicado já tem a mudança (aprovada): sai do pedido local */
function prunePedido(){
  if(!pedidoN()||!base.banco&&!base.logos)return 0;
  const F=["nome","tratamento","posicao_tratamento","crm","rqe","arquivo"];let n=0;
  for(const [k,it] of Object.entries(pedido.itens)){
    let done=false;
    if(it.tipo==="medico"){const m=(base.banco&&base.banco.medicos||[]).find(x=>x.id===it.id);done=!!m&&F.every(f=>String(m[f]??"")===String(it.dados[f]??""));}
    else{const m=(base.logos&&base.logos[it.cat]||[]).find(x=>slug(x.nome||"")===slug(it.dados.nome||""));done=!!m&&(m.arquivo||"")===(it.dados.arquivo||"");}
    if(done){delete pedido.itens[k];n++;}
  }
  if(n){const used=new Set(Object.values(pedido.itens).flatMap(itemFiles));Object.keys(pedido.arquivos).forEach(k=>{if(!used.has(k))delete pedido.arquivos[k];});savePedido();}
  return n;
}
/* ---------- Arquivo do pedido ---------- */
function pedidoParaArquivo(p,keys){
  const itens=keys.map(k=>p.itens[k]),arquivos={};
  itens.flatMap(itemFiles).forEach(f=>{if(p.arquivos[f])arquivos[f]=p.arquivos[f];});
  return{formato:PEDIDO_FMT,versao:1,autor:p.autor||"",criado:nowIso(),itens,arquivos};
}
function lerPedido(text){
  let j;try{j=JSON.parse(text);}catch(e){throw{msg:"Esse arquivo não é um pedido do gerador (não é um JSON válido)."};}
  if(!j||j.formato!==PEDIDO_FMT||!Array.isArray(j.itens))throw{msg:"Esse arquivo não é um pedido do Gerador de notícia."};
  const itens={};
  j.itens.forEach(it=>{if(!it||!it.dados)return;if(it.tipo==="medico"&&it.id)itens[itemKey(it)]=it;else if(it.tipo==="logo"&&(it.cat==="grupo"||it.cat==="farmaceuticas")&&it.dados.nome)itens[itemKey(it)]=it;});
  const arquivos={};Object.entries(j.arquivos||{}).forEach(([k,v])=>{if(/^(dados\/medicos|logos\/(grupo|farmaceuticas))\/[^/]+$/.test(k)&&/^data:image\//.test(String(v)))arquivos[k]=v;});
  if(!Object.keys(itens).length)throw{msg:"O pedido está vazio."};
  return{autor:String(j.autor||"").slice(0,80),criado:j.criado||"",itens,arquivos};
}
/* ---------- Aprovar (quem tem a chave) ---------- */
async function aprovarPedido(p,keys){
  const its=keys.map(k=>p.itens[k]).filter(Boolean);if(!its.length)return;
  const titulo=its.length===1?itemTitulo(its[0]):its.length+" alterações";
  await publish("Pedido"+(p.autor?" de "+p.autor:"")+": "+titulo,({logos,banco})=>{
    const files=[],need=new Set(),at=nowIso();
    its.forEach(it=>{
      if(it.tipo==="medico"){banco.medicos=banco.medicos||[];const o={...clone(it.dados),atualizado:at};delete o._pedido;
        const i=banco.medicos.findIndex(x=>x.id===it.id);if(i>=0)banco.medicos[i]=o;else banco.medicos.push(o);}
      else{const L=logos[it.cat]=logos[it.cat]||[];const k=slug((it.antes||it.dados).nome||"");const i=L.findIndex(x=>slug(x.nome||"")===k);
        if(i>=0)L[i]=clone(it.dados);else L.push(clone(it.dados));}
      itemFiles(it).forEach(f=>need.add(f));
    });
    need.forEach(f=>{const u=p.arquivos[f];if(u)files.push({path:f,base64:u.split(",")[1]});});
    /* Imagens antigas que nenhum cadastro usa mais */
    const inUse=new Set([...(banco.medicos||[]).map(m=>m.arquivo&&FOTOS_DIR+m.arquivo),...["grupo","farmaceuticas"].flatMap(c=>(logos[c]||[]).map(x=>x.arquivo&&"logos/"+c+"/"+x.arquivo))]);
    its.flatMap(it=>it.apagar||[]).forEach(f=>{if(!inUse.has(f)&&!need.has(f))files.push({path:f,delete:true});});
    return{files};
  });
}
function itemTitulo(it){
  if(it.tipo==="medico"){const n=docDisplay({name:it.dados.nome,title:it.dados.tratamento,tpos:it.dados.posicao_tratamento})||it.dados.nome||"Doutor";
    return(it.acao==="novo"?"Novo doutor: ":"Alteração de doutor: ")+n;}
  return(it.acao==="troca"?"Troca de logo: ":"Novo logo: ")+it.dados.nome+(it.cat==="grupo"?" (grupo)":"");
}
/* Linhas “campo: antes → depois” (ou só o valor, se for novo) */
function itemDetalhes(it,atual){
  const out=[];const ref=atual||it.antes;
  if(it.tipo==="medico"){
    const pos={antes:"na frente",depois:"atrás",nenhum:"não aparece"};
    const F=[["Tratamento",d=>d.tratamento?d.tratamento+" ("+(pos[d.posicao_tratamento]||"na frente")+")":"—"],["Nome",d=>d.nome||"—"],["CRM",d=>d.crm||"—"],["RQE",d=>d.rqe?"RQE "+d.rqe:"—"],
      ["Foto",d=>d.arquivo?"com foto":"sem foto"]];
    F.forEach(([l,f])=>{const nv=f(it.dados);if(!ref){if(nv!=="—")out.push([l,null,nv]);return;}const ov=f(ref);
      if(l==="Foto"){if((ref.arquivo||"")!==(it.dados.arquivo||""))out.push([l,ov,it.dados.arquivo?"foto nova":"sem foto"]);return;}
      if(ov!==nv)out.push([l,ov,nv]);});
    if(ref&&JSON.stringify(ref.enquadramento||{})!==JSON.stringify(it.dados.enquadramento||{})&&(ref.arquivo||"")===(it.dados.arquivo||""))out.push(["Enquadramento da foto",null,"ajustado"]);
  }else{
    out.push(["Grupo",null,it.cat==="grupo"?"Logos do grupo":"Farmacêuticas"]);
    if(ref&&ref.nome!==it.dados.nome)out.push(["Nome",ref.nome,it.dados.nome]);
    if(ref&&(ref.arquivo||"")!==(it.dados.arquivo||""))out.push(["Imagem",ref.arquivo?"atual":"sem imagem","nova"]);
  }
  return out;
}
/* ---------- Janela do pedido ---------- */
let pedCtx=null;   /* {modo:"meu"|"recebido", p, sel:Set} */
function abrirPedidoDlg(modo,p){
  pedCtx={modo,p,sel:new Set(Object.keys(p.itens))};renderPedidoDlg();openDlg($("pedDlg"));
}
function renderPedidoDlg(){
  const {modo,p,sel}=pedCtx,admin=ghk.on,keys=Object.keys(p.itens);
  $("pedTitle").textContent=modo==="meu"?"Minhas alterações no banco":"Pedido"+(p.autor?" de "+p.autor:"");
  $("pedIntro").textContent=modo==="recebido"
    ?(p.criado?"Enviado em "+new Date(p.criado).toLocaleString("pt-BR",{day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit"})+". ":"")+"Marque o que aprovar: os itens aprovados viram um commit no GitHub e aparecem para todos em 1 a 2 minutos."
    :admin?"Alterações que você fez sem a chave conectada. Marque o que publicar no GitHub."
    :"Estas alterações estão salvas só neste navegador e já valem nas suas artes. Para irem para o banco de todos, baixe o pedido e mande o arquivo para quem tem a chave do GitHub.";
  const box=$("pedList");box.textContent="";
  if(!keys.length){const e=document.createElement("p");e.className="note";e.textContent="Nenhuma alteração.";box.append(e);}
  keys.forEach(k=>{
    const it=p.itens[k];
    const atual=modo==="recebido"?(it.tipo==="medico"?(base.banco&&base.banco.medicos||[]).find(x=>x.id===it.id):(base.logos&&base.logos[it.cat]||[]).find(x=>slug(x.nome||"")===slug((it.antes||it.dados).nome||""))):null;
    const row=document.createElement("div");row.className="ped-item";
    if(modo==="recebido"||admin){const cb=document.createElement("input");cb.type="checkbox";cb.checked=sel.has(k);cb.setAttribute("aria-label","Aprovar "+itemTitulo(it));
      cb.addEventListener("change",()=>{cb.checked?sel.add(k):sel.delete(k);syncPedBtns();});row.append(cb);}
    const th=document.createElement("div");th.className="ped-th"+(it.tipo==="logo"?" logo":"");
    const f=itemFiles(it)[0];const src=f?(p.arquivos[f]||fileSrc(f)):null;
    if(src){const im=document.createElement("img");im.alt="";im.src=src;th.append(im);}
    const info=document.createElement("div");info.className="ped-info";
    const t=document.createElement("b");t.textContent=itemTitulo(it);info.append(t);
    const ul=document.createElement("ul");
    itemDetalhes(it,atual).forEach(([l,o,n])=>{const li=document.createElement("li");const lb=document.createElement("span");lb.textContent=l+": ";li.append(lb);
      if(o!=null){const s=document.createElement("s");s.textContent=o;li.append(s,document.createTextNode(" → "));}
      const nb=document.createElement("strong");nb.textContent=n;li.append(nb);ul.append(li);});
    if(!ul.children.length){const li=document.createElement("li");li.textContent="Sem diferenças em relação ao banco atual.";ul.append(li);}
    info.append(ul);
    /* O cadastro mudou no banco depois do pedido */
    if(atual&&it.antes&&JSON.stringify({...atual,atualizado:0})!==JSON.stringify({...it.antes,atualizado:0})){
      const w=document.createElement("p");w.className="ped-warn";w.textContent="Este cadastro mudou no banco depois do pedido. Aprovar substitui pela versão do pedido.";info.append(w);}
    row.append(th,info);
    if(modo==="meu"){const x=document.createElement("button");x.type="button";x.className="ico del";x.textContent="×";x.title="Desfazer esta alteração";x.setAttribute("aria-label","Desfazer: "+itemTitulo(it));
      x.addEventListener("click",async()=>{if(!await ask({title:"Desfazer alteração",msg:"Desfazer “"+itemTitulo(it)+"”? Ela sai do pedido e volta a valer o que está no banco.",yes:"Desfazer"}))return;
        delete p.itens[k];sel.delete(k);const used=new Set(Object.values(p.itens).flatMap(itemFiles));Object.keys(p.arquivos).forEach(a=>{if(!used.has(a))delete p.arquivos[a];});
        savePedido();const e=effective();applyData(e.logos,e.banco);renderPedidoDlg();});
      row.append(x);}
    box.append(row);
  });
  $("pedAutorRow").hidden=!(modo==="meu"&&!admin);$("pedAutor").value=pedido.autor||"";
  $("pedBaixar").hidden=!(modo==="meu"&&!admin);
  $("pedAprovar").hidden=!(modo==="recebido"||admin);
  $("pedRecusar").hidden=modo!=="recebido";
  $("pedDescartar").hidden=modo!=="meu";
  syncPedBtns();
}
function syncPedBtns(){
  const {p,sel}=pedCtx,n=[...sel].filter(k=>p.itens[k]).length,tot=Object.keys(p.itens).length;
  $("pedAprovar").textContent=ghk.on?"Aprovar e publicar ("+n+")":"Conecte o GitHub para aprovar";$("pedAprovar").disabled=!ghk.on||!n;
  $("pedBaixar").disabled=!tot;$("pedDescartar").disabled=!tot;
}
/* Faixa na aba Banco de dados */
function renderPedidoBar(){
  const bar=$("pedBar");if(!bar)return;const n=pedidoN();
  $("pedMine").hidden=!n;$("pedMine").textContent=(ghk.on?"Minhas alterações locais (":"Ver e gerar pedido (")+n+")";
  $("pedOpen").hidden=!ghk.on;
  $("pedTxt").textContent=ghk.on?(n?"Você tem "+n+" alteração(ões) feitas sem a chave. Revise e publique, ou abra um pedido recebido.":"Recebeu um pedido de alteração? Abra o arquivo .json para revisar e aprovar.")
    :gh.on?"":n?"Você tem "+n+" alteração(ões) salvas só neste navegador. Gere o pedido e mande para quem tem a chave do GitHub."
    :"Sem a chave do GitHub, você pode incluir e alterar doutores e logos: ficam salvos neste navegador e viram um pedido para o banco.";
  bar.hidden=!ghk.on&&gh.on;
}
function wirePedido(){
  $("pedMine").addEventListener("click",()=>abrirPedidoDlg("meu",pedido));
  $("pedOpen").addEventListener("click",()=>$("pedFile").click());
  $("pedFile").addEventListener("change",async()=>{const f=$("pedFile").files[0];$("pedFile").value="";if(!f)return;
    try{abrirPedidoDlg("recebido",lerPedido(await f.text()));}catch(e){toast(e.msg||"Não foi possível ler o pedido.",6000);}});
  $("pedX").addEventListener("click",()=>closeDlg($("pedDlg")));
  $("pedRecusar").addEventListener("click",()=>{closeDlg($("pedDlg"));toast("Pedido recusado. Nada foi alterado no banco.",3500);});
  $("pedAutor").addEventListener("input",()=>{pedido.autor=$("pedAutor").value.trim();try{localStorage.setItem("gerador-pedido-autor",pedido.autor);}catch(e){}savePedido();});
  $("pedBaixar").addEventListener("click",()=>{
    if(!pedido.autor){$("pedAutor").focus();toast("Escreva seu nome, para quem aprovar saber de quem é o pedido.");return;}
    const j=pedidoParaArquivo(pedido,Object.keys(pedido.itens));
    const d=new Date(),pad=n=>String(n).padStart(2,"0");
    saveBlob(new Blob([JSON.stringify(j,null,1)],{type:"application/json"}),"pedido-banco-"+(slug(pedido.autor)||"colaborador")+"-"+d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate())+"-"+pad(d.getHours())+pad(d.getMinutes())+".json");
    toast("Pedido baixado. Mande o arquivo para quem tem a chave do GitHub aprovar.",5000);
  });
  $("pedDescartar").addEventListener("click",async()=>{
    if(!await ask({title:"Descartar alterações",msg:"Descartar todas as "+pedidoN()+" alterações locais? Volta a valer só o que está no banco.",yes:"Descartar"}))return;
    pedido.itens={};pedido.arquivos={};savePedido();closeDlg($("pedDlg"));const e=effective();applyData(e.logos,e.banco);toast("Alterações locais descartadas.");
  });
  $("pedAprovar").addEventListener("click",async()=>{
    const {p,sel,modo}=pedCtx;const keys=[...sel].filter(k=>p.itens[k]);if(!keys.length)return;
    const btn=$("pedAprovar");btn.disabled=true;btn.textContent="Publicando…";
    try{await aprovarPedido(p,keys);
      if(modo==="meu"){keys.forEach(k=>delete pedido.itens[k]);const used=new Set(Object.values(pedido.itens).flatMap(itemFiles));Object.keys(pedido.arquivos).forEach(a=>{if(!used.has(a))delete pedido.arquivos[a];});savePedido();}
      closeDlg($("pedDlg"));toast(keys.length+" alteração(ões) aprovada(s) e publicada(s) no GitHub.",5000);renderPedidoBar();}
    catch(e){console.error(e);toast(ghError(e),7000);syncPedBtns();}
  });
}

async function publish(message,build){
  /* Sem permissão de gravar: vira pedido local */
  if(pedidoOn()){localPublish(message,build);return;}
  if(ghk.on){setBusy(true);try{await publishGitHub(message,build);}finally{setBusy(false);}return;}
  if(!gh.on||!cap.db)throw{msg:cap.db?"Você não tem permissão para alterar o banco deste artefato.":"Abra o gerador pelo artefato no Claude para salvar alterações no banco."};
  setBusy(true);
  try{
    const before=effective(),cur=effective();
    const logos=cur.logos,banco=cur.banco;
    const plan=build({logos,banco})||{files:[]};
    const urls={};
    for(const f of plan.files||[]){
      if(f.delete){
        const i=f.path.indexOf("/_blob/");
        if(i>=0&&cap.assets){try{await cap.assets.delete(f.path.slice(i+7).split(/[/?#]/)[0]);}catch(e){console.warn(e);}}
        continue;
      }
      if(!cap.assets)throw{msg:"Você não tem permissão para enviar imagens neste artefato. Peça ao dono acesso de edição."};
      const ext=f.path.split(".").pop().toLowerCase();
      const blob=f.base64?b64ToBlob(f.base64,MIME[ext]||"image/png"):new Blob([f.text||""],{type:"text/plain"});
      const a=await cap.assets.upload(blob);
      const fn=f.path.split("/").pop();urls[fn]=a.url;
      if(pendingSrc[f.path])pendingSrc[f.path.slice(0,f.path.length-fn.length)+a.url]=pendingSrc[f.path];
    }
    const fix=o=>{if(o)for(const k of["arquivo","imagem"])if(typeof o[k]==="string"&&urls[o[k]])o[k]=urls[o[k]];};
    (logos.grupo||[]).forEach(fix);(logos.farmaceuticas||[]).forEach(fix);(banco.medicos||[]).forEach(fix);(banco.rodapes||[]).forEach(fix);
    const J=JSON.stringify,db=cap.db;
    if(J(before.logos)!==J(logos)){await db.doc("config/logos").set({manifest:logos,atualizado:nowIso()});ov.logos=clone(logos);}
    if(J(before.banco.cores)!==J(banco.cores)||J(before.banco.aparencia)!==J(banco.aparencia)){
      const g={cores:banco.cores||{},aparencia:banco.aparencia||{}};await db.doc("config/geral").set(g);ov.geral=clone(g);}
    for(const k of["medicos","rodapes"]){
      const a=new Map((before.banco[k]||[]).map(x=>[x.id,x])),b=new Map((banco[k]||[]).map(x=>[x.id,x]));
      for(const [id,x] of b)if(!a.has(id)||J(a.get(id))!==J(x)){await db.doc(k+"/"+docId(id)).set(x);ov[k].set(id,clone(x));}
      for(const [id] of a)if(!b.has(id)){const r={id,removido:true,atualizado:nowIso()};await db.doc(k+"/"+docId(id)).set(r);ov[k].set(id,r);}
    }
    const e=effective();applyData(e.logos,e.banco);
  }finally{setBusy(false);}
}
function setBusy(on){document.body.classList.toggle("saving",on);renderAdminUI(on);}

async function loadData(){
  if(location.protocol==="file:"&&!ghk.on){
    setStatus("Abra o gerador pelo artefato no Claude (ou por um endereço http). Aberto como arquivo, os dados não carregam.");
    renderAllData();return;
  }
  try{
    if(ghk.on){const [m,b]=await Promise.all([readRepoJson(LOGOS_PATH),readRepoJson(BANCO_PATH)]);base={logos:m,banco:b};}
    else if(!base.logos&&!base.banco){const [m,b]=await Promise.all([readPublicJson(LOGOS_PATH),readPublicJson(BANCO_PATH)]);base={logos:m,banco:b};}
  }catch(e){
    console.error(e);
    setStatus(ghk.on?ghError(e):"Não foi possível ler os dados publicados (logos/logos.json ou dados/banco.json).");
    toast("Erro ao carregar o banco de dados.",5000);
  }
  /* Alterações do pedido que já entraram no banco publicado saem do pedido */
  {const n=prunePedido();if(n)setTimeout(()=>toast(n+" alteração(ões) do seu pedido já estão no banco.",5000),600);}
  const e=effective();applyData(e.logos,e.banco);
}
function applyData(m,b){
  manifest=m||{grupo:[],farmaceuticas:[],templates:[]};applyManifest(manifest);
  bank=bankFromJson(b||emptyBancoJson());dataLoaded=true;
  /* Rascunho do administrador que já é igual ao publicado deixa de ser rascunho */
  if(colorDraft&&JSON.stringify(colorDraft)===JSON.stringify(bank.colors))colorDraft=null;
  if(lookDraft&&lookDraft.shadow===bank.look.shadow)lookDraft=null;
  renderAllData();
}
/* Redesenha tudo o que depende do banco */
function renderAllData(){
  rebuildLib();renderFtLib();renderFtSecs();renderFtTemplates();
  syncNewsDocsFromDb();renderNewsFooterUI();
  renderBrands();renderSwatches();syncLookUI();
  renderColors();renderDbDocs();renderDbLogos();renderDbFooters();renderAdminUI();
  if($("pickDlg").open&&pickRender)pickRender();
  footerChanged(false,true);
}

const nowIso=()=>new Date().toISOString();
function pickFilename(name,used,ext){const base=slug(name)||"arquivo";let fn=base+"-"+stamp()+ext;for(let i=2;used.has(fn);i++)fn=base+"-"+stamp()+"-"+i+ext;return fn;}

/* ---------- Logos (publicar, trocar, remover) ---------- */
async function adminPublishLogo(name){
  const rep=upCtx.replace;const group=rep?rep.group:upCtx.slot?"farma":$("upGroup").value;
  const folder=group==="grupo"?"grupo":"farmaceuticas";
  const b64=(await blobToDataUrl(upBlob)).split(",")[1];
  await publish((rep?"Troca de logo: ":"Novo logo: ")+name,({logos:m})=>{
    const list=m[folder]=m[folder]||[];
    const oldName=rep?rep.name:upCtx.slot?upCtx.name:name;
    const entry=list.find(x=>slug(x.nome||"")===slug(oldName));
    if(!rep&&!upCtx.slot&&entry&&entry.arquivo)throw{msg:"Já existe um logo com esse nome. Use “Trocar” no logo existente."};
    const files=[];
    const used=new Set(list.map(x=>x.arquivo));
    const fn=(entry&&entry.arquivo)||used.has(slug(name)+".png")?pickFilename(name,used,".png"):slug(name)+".png";
    if(entry&&entry.arquivo)files.push({path:"logos/"+folder+"/"+entry.arquivo,delete:true});
    files.push({path:"logos/"+folder+"/"+fn,base64:b64});
    if(entry){
      if(slug(entry.nome)!==slug(name))(m.templates||[]).forEach(t=>t.realizacao=(t.realizacao||[]).map(n=>slug(n)===slug(entry.nome)?name:n));
      entry.nome=name;entry.arquivo=fn;
    }else list.push({nome:name,arquivo:fn});
    pendingSrc["logos/"+folder+"/"+fn]="data:image/png;base64,"+b64;
    return{files};
  });
  if(upCtx.slot){localLogos=localLogos.filter(d=>d.id!==upCtx.slot);saveLocalLogos();rebuildLib();}
  if(!gh.on)libChanged();
}
async function adminRemoveLogo(l){
  const folder=l.group==="grupo"?"grupo":"farmaceuticas";
  toast("Removendo “"+l.name+"”…",10000);
  try{
    await publish("Remoção de logo: "+l.name,({logos:m})=>{
      const list=m[folder]||[];const i=list.findIndex(x=>slug(x.nome||"")===slug(l.name));
      if(i<0)return{files:[]};const old=list.splice(i,1)[0];
      return{files:old.arquivo?[{path:"logos/"+folder+"/"+old.arquivo,delete:true}]:[]};
    });
    toast("“"+l.name+"” removido do banco.",4000);
  }catch(e){console.error(e);toast(ghError(e),7000);}
}

/* =========================================================
   Aba Banco de dados
   ---------------------------------------------------------
   Cores + sombra, doutores, logos e rodapés salvos. Todos podem ver e
   usar; quem tem permissão de edição no artefato altera. Cores e sombra
   são editadas como rascunho (prévia na hora em todas as artes) e só
   vão para o banco ao clicar em “Publicar”.
   ========================================================= */
function needAdmin(){if(gh.on)return true;toast(cap.db?"Você não tem permissão para alterar o banco deste artefato. Peça ao dono acesso de edição.":"Abra o gerador pelo artefato no Claude para alterar o banco.",5000);return false;}

/* ---------- Cores e sombra ---------- */
function colorField(label,get,set){
  const w=document.createElement("label");w.className="cfield";w.textContent=label;
  const row=document.createElement("div");row.className="colorrow";
  const pk=document.createElement("input");pk.type="color";pk.value=get();pk.setAttribute("aria-label",label);pk.disabled=!gh.on;
  const tx=document.createElement("input");tx.className="txt";tx.value=get();tx.maxLength=7;tx.setAttribute("aria-label",label+" (hex)");tx.spellcheck=false;tx.disabled=!gh.on;
  pk.addEventListener("input",()=>{tx.value=pk.value;set(pk.value);});
  tx.addEventListener("input",()=>{let v=tx.value.trim();if(!v.startsWith("#"))v="#"+v;if(isHex(v)){pk.value=v.toLowerCase();set(v.toLowerCase());}});
  row.append(pk,tx);w.append(row);return w;
}
function draftColors(){if(!colorDraft)colorDraft=JSON.parse(JSON.stringify(bank.colors));return colorDraft;}
function renderColors(){
  const box=$("colorsBox");if(!box)return;box.textContent="";
  COLOR_ROWS.forEach(([k,name])=>{
    const r=document.createElement("div");r.className="cbrand";const b=document.createElement("b");b.textContent=name;
    const pv=document.createElement("div");pv.className="cprev";const s1=document.createElement("span"),s2=document.createElement("span");s1.style.background=C()[k].dark;s2.style.background=C()[k].light;pv.append(s1,s2);b.append(pv);
    r.append(b,colorField("Escura (principal)",()=>C()[k].dark,v=>{draftColors()[k].dark=v;s1.style.background=v;colorsChanged();}),
               colorField("Clara (destaque)",()=>C()[k].light,v=>{draftColors()[k].light=v;s2.style.background=v;colorsChanged();}));
    box.append(r);
  });
  const r=document.createElement("div");r.className="cbrand";const b=document.createElement("b");b.textContent="Gerais";
  r.append(b,colorField("Branca",()=>C().white,v=>{draftColors().white=v;colorsChanged();}),colorField("Preta",()=>C().black,v=>{draftColors().black=v;colorsChanged();}));
  box.append(r);
  $("shadowA").disabled=!gh.on;$("colorsReset").disabled=!gh.on;
  syncDraftBar();
}
function colorsChanged(){renderBrands();renderSwatches();scheduleAll();syncDraftBar();}
function syncLookUI(){const v=Math.round(LOOK().shadow*100);$("shadowA").value=v;$("shadowAO").textContent=v+"%";}
function syncDraftBar(){const d=!!(colorDraft||lookDraft);$("draftBar").hidden=!d;}
async function publishLook(){
  if(!needAdmin())return;
  const c=C(),l=LOOK();
  try{
    await publish("Cores e sombra das fotos",({banco})=>{
      banco.cores={tribemd:{escura:c.tribemd.dark,clara:c.tribemd.light},oncologia:{escura:c.oncologia.dark,clara:c.oncologia.light},hemo:{escura:c.hemo.dark,clara:c.hemo.light},branca:c.white,preta:c.black};
      banco.aparencia={...(banco.aparencia||{}),sombra_fotos:Math.round(l.shadow*1000)/1000};
      return{files:[]};
    });
    colorDraft=lookDraft=null;renderColors();syncLookUI();colorsChanged();
    toast("Cores e sombra salvas. Já valem para todos.",4000);
  }catch(e){console.error(e);toast(ghError(e),7000);}
}

/* ---------- Doutores ---------- */
function renderDbDocs(){
  const box=$("dbDocs");if(!box)return;box.textContent="";
  $("dbAddDoc").disabled=false;   /* sem a chave, vira pedido */
  const q=slug($("dbDocQ").value);const list=bank.doctors.filter(d=>!q||slug(docDisplay(d)+" "+d.crm+" "+showRQE(d.rqe)).includes(q)).sort((a,b)=>(a.name||"").localeCompare(b.name||"","pt-BR"));
  if(!list.length){const e=document.createElement("div");e.className="empty-box";e.style.gridColumn="1/-1";
    e.textContent=bank.doctors.length?"Nenhum doutor com esse nome.":"Nenhum doutor cadastrado. Use “Novo doutor” ou salve um doutor da aba Gerar Imagem (botão ⤒).";box.append(e);return;}
  list.forEach(d=>{
    const c=document.createElement("div");c.className="dbdoc";
    const cv=document.createElement("canvas");cv.width=168;cv.height=168;const x=cv.getContext("2d");x.scale(168/76,168/76);drawDocPhoto(x,d,38,38,38);
    const b=document.createElement("b");b.textContent=docDisplay(d)||"Sem nome";const s=document.createElement("span");s.textContent=[d.crm,showRQE(d.rqe)].filter(Boolean).join(" · ");
    if(d.pedido){c.classList.add("pedido");const tg=document.createElement("em");tg.className="ped-tag";tg.textContent="no pedido";c.append(tg);}
    const row=document.createElement("div");row.className="row";
    const use=document.createElement("button");use.className="btn small";use.textContent="Usar na notícia";use.addEventListener("click",()=>addDbDocToNews(d));
    row.append(use);
    row.append(mkIco("✎","Editar "+(d.name||""),()=>openDocDlg(d)));
    if(gh.on)row.append(mkIco("×","Excluir "+(d.name||""),()=>deleteDoctor(d),false,"del"));
    c.append(cv,b,s,row);box.append(c);
  });
}
function addDbDocToNews(d){
  if(state.docs.length>=MAXDOCS){toast("A arte já tem "+MAXDOCS+" doutores. Remova um para adicionar outro.");return false;}
  if(state.docs.some(x=>x.dbId===d.id)){toast((d.name||"Doutor")+" já está na arte.");return false;}
  state.docs.push({id:uid(),dbId:d.id,syncedAt:d.updatedAt,name:d.name,title:d.title,tpos:d.tpos,crm:d.crm,rqe:d.rqe,src:d.src,cx:d.cx,cy:d.cy,z:d.z});
  renderDocs();scheduleAll();save();toast((docDisplay(d)||"Doutor")+" adicionado à arte.",1800);return true;
}
/* Doutores da arte que vieram do banco ficam iguais ao cadastro */
function syncNewsDocsFromDb(){
  if(!dataLoaded)return;let ch=false;
  state.docs.forEach(doc=>{if(!doc.dbId)return;const d=bank.doctors.find(x=>x.id===doc.dbId);if(!d){delete doc.dbId;ch=true;return;}
    if((d.updatedAt||"")!==(doc.syncedAt||"")){Object.assign(doc,{name:d.name,title:d.title,tpos:d.tpos,crm:d.crm,rqe:d.rqe,src:d.src,cx:d.cx,cy:d.cy,z:d.z,syncedAt:d.updatedAt});ch=true;}});
  if(ch){renderDocs();scheduleAll();save();}
}
/* Foto: se veio do computador (data URL), vira um JPG novo em dados/medicos/ */
async function writeDoctor(id,rec,message){
  let newFile=null,b64=null;
  if(rec.src&&rec.src.startsWith("data:")){
    const im=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=rec.src;});
    const s=Math.min(1,900/Math.max(im.naturalWidth,im.naturalHeight));const c=document.createElement("canvas");c.width=Math.round(im.naturalWidth*s);c.height=Math.round(im.naturalHeight*s);
    c.getContext("2d").drawImage(im,0,0,c.width,c.height);const url=c.toDataURL("image/jpeg",.9);b64=url.split(",")[1];
    newFile=pickFilename(rec.name,new Set(bank.doctors.map(d=>d.arquivo)),".jpg");pendingSrc[FOTOS_DIR+newFile]=url;
  }
  const at=nowIso();
  await publish(message,({banco})=>{
    banco.medicos=banco.medicos||[];let e=banco.medicos.find(x=>x.id===id);const files=[];
    if(!e){e={id};banco.medicos.push(e);}
    if(newFile){if(e.arquivo)files.push({path:FOTOS_DIR+e.arquivo,delete:true});files.push({path:FOTOS_DIR+newFile,base64:b64});e.arquivo=newFile;}
    else if(!rec.src&&e.arquivo){files.push({path:FOTOS_DIR+e.arquivo,delete:true});e.arquivo="";}
    delete e.md;
    Object.assign(e,{nome:rec.name||"",tratamento:normTrat(rec.title),posicao_tratamento:rec.tpos==="depois"||rec.tpos==="nenhum"?rec.tpos:"antes",crm:rec.crm||"",rqe:normRQE(rec.rqe),arquivo:e.arquivo||"",enquadramento:{x:Math.round(rec.cx*1000)/1000,y:Math.round(rec.cy*1000)/1000,zoom:Math.round(rec.z*100)/100},atualizado:at});
    return{files};
  });
  return{at,src:newFile?fileSrc(FOTOS_DIR+newFile):rec.src};
}
async function saveDocToDb(doc){
  const sp=splitDocName(doc.name);doc.name=fmtName(sp.name);if(sp.title){doc.title=sp.title;doc.tpos=sp.tpos;}doc.title=normTrat(doc.title);{const cp=crmParts(doc.crm);doc.crm=cp.crm;doc.rqe=normRQE(doc.rqe)||cp.rqe;}
  if(!doc.name.trim()){toast("Informe o nome do doutor antes de salvar.");return;}
  toast(gh.on?"Salvando "+docDisplay(doc)+" no banco…":"Incluindo "+docDisplay(doc)+" no pedido…",8000);
  try{const id=doc.dbId||("d_"+slug(doc.name).slice(0,30)+"-"+uid());const r=await writeDoctor(id,doc,(doc.dbId?"Atualização de doutor: ":"Novo doutor: ")+doc.name);
    doc.dbId=id;doc.syncedAt=r.at;doc.src=r.src;renderDocs();save();toast(docDisplay(doc)+(gh.on?" salvo no banco.":" salvo neste navegador e incluído no pedido."),4000);}
  catch(e){console.error(e);toast(ghError(e),7000);}
}
async function deleteDoctor(d){
  if(!needAdmin())return;
  if(!await ask({title:"Excluir doutor",msg:"Excluir “"+(d.name||"")+"” do banco? Nas artes abertas ele continua, como doutor avulso.",yes:"Excluir"}))return;
  try{await publish("Remoção de doutor: "+d.name,({banco})=>{const i=(banco.medicos||[]).findIndex(x=>x.id===d.id);if(i<0)return{files:[]};
      const old=banco.medicos.splice(i,1)[0];return{files:old.arquivo?[{path:FOTOS_DIR+old.arquivo,delete:true}]:[]};});
    toast("Doutor excluído do banco.");}
  catch(e){console.error(e);toast(ghError(e),7000);}
}
let docDlgRec=null;
function openDocDlg(d){
  docDlgRec=d?{id:d.id,name:d.name,title:d.title||"",tpos:d.tpos||"antes",crm:d.crm,rqe:d.rqe||"",src:d.src,cx:d.cx,cy:d.cy,z:d.z}:{id:null,name:"",title:DEF_TITLE,tpos:DEF_TPOS,crm:"",rqe:"",src:null,cx:.5,cy:.42,z:1};
  $("docDlgTitle").textContent=d?"Editar doutor":"Novo doutor";$("docDlgName").value=docDlgRec.name;
  $("docDlgTrat").value=docDlgRec.title;$("docDlgPos").set(docDlgRec.title,docDlgRec.tpos);docDlgRec.tposSet=false;docDlgPreview();$("docDlgSave").textContent=gh.on?"Publicar no banco":"Salvar no pedido";$("docDlgCrm").value=docDlgRec.crm;$("docDlgRqe").value=showRQE(docDlgRec.rqe);$("docDlgZ").value=Math.round(docDlgRec.z*100);$("docDlgNote").textContent="";
  drawThumb($("docDlgPh"),docDlgRec);openDlg($("docDlg"));
}
/* Como o nome vai sair na arte */
function docDlgPreview(){const sp=splitDocName($("docDlgName").value);const own=$("docDlgTrat").value.trim();
  const t=docDisplay({name:sp.name,title:own||sp.title,tpos:own?docDlgRec.tpos:(sp.tpos||docDlgRec.tpos)});$("docDlgShow").textContent=t?"Na arte: "+t:"";}
function wireDocDlg(){
  const ph=$("docDlgPh");
  /* CRM colado com RQE junto: o RQE vai para o campo dele */
  const crmFix=t=>{const cp=crmParts(t);$("docDlgCrm").value=cp.crm;if(cp.rqe)$("docDlgRqe").value=showRQE(cp.rqe);};
  $("docDlgCrm").addEventListener("change",()=>crmFix($("docDlgCrm").value));
  $("docDlgCrm").addEventListener("paste",e=>{const t=(e.clipboardData||window.clipboardData).getData("text");if(!t)return;e.preventDefault();crmFix(t);});
  $("docDlgRqe").addEventListener("change",()=>{$("docDlgRqe").value=showRQE($("docDlgRqe").value);});
  ["docDlgName","docDlgTrat"].forEach(id=>$(id).addEventListener("input",docDlgPreview));
  const dseg=makeTposSeg($("docDlgPos"),v=>{
    docDlgRec.tpos=v;docDlgRec.tposSet=true;if(v!=="nenhum"&&!normTrat($("docDlgTrat").value))$("docDlgTrat").focus();
    dseg.set($("docDlgTrat").value,docDlgRec.tpos);docDlgPreview();});
  $("docDlgTrat").addEventListener("input",()=>dseg.set($("docDlgTrat").value,docDlgRec.tpos));
  $("docDlgTrat").addEventListener("change",()=>{const t=normTrat($("docDlgTrat").value);if(t&&!docDlgRec.tposSet&&docDlgRec.tpos!=="nenhum")docDlgRec.tpos=guessTpos(t);$("docDlgTrat").value=t;dseg.set(t,docDlgRec.tpos);docDlgPreview();});
  /* Digitou “Dra. …” ou “…, MD” no nome: vai para os campos certos */
  $("docDlgName").addEventListener("change",()=>{const sp=splitDocName($("docDlgName").value);$("docDlgName").value=sp.name;
    if(sp.title){$("docDlgTrat").value=sp.title;docDlgRec.tpos=sp.tpos;$("docDlgPos").set(sp.title,docDlgRec.tpos);}docDlgPreview();});
  wirePhotoThumb(ph,()=>docDlgRec,()=>{},()=>$("docDlgFile").click());
  const take=async f=>{try{const orig=await loadFileAsDataUrl(f);const out=await openCrop(orig);if(!out)return;docDlgRec.orig=orig;docDlgRec.src=out;docDlgRec.cx=.5;docDlgRec.cy=.5;docDlgRec.z=1;$("docDlgZ").value=100;
    const im=new Image();im.onload=()=>drawThumb(ph,docDlgRec);im.src=docDlgRec.src;img(docDlgRec.src);}catch(e){$("docDlgNote").textContent="Não foi possível abrir essa foto.";}};
  $("docDlgFile").addEventListener("change",()=>{const f=$("docDlgFile").files[0];if(f)take(f);$("docDlgFile").value="";});
  ph.addEventListener("dragover",e=>{e.preventDefault();ph.classList.add("over");});ph.addEventListener("dragleave",()=>ph.classList.remove("over"));
  ph.addEventListener("drop",e=>{e.preventDefault();ph.classList.remove("over");const f=[...e.dataTransfer.files].find(x=>/^image\//.test(x.type));if(f)take(f);});
  $("docDlgZ").addEventListener("input",e=>{docDlgRec.z=e.target.value/100;const im=img(docDlgRec.src);if(im)clampFrame(docDlgRec,{x:0,y:0,w:76,h:76},im);drawThumb(ph,docDlgRec);});
  const close=()=>closeDlg($("docDlg"));$("docDlgX").addEventListener("click",close);$("docDlgCancel").addEventListener("click",close);
  $("docDlgSave").addEventListener("click",async()=>{
    const sp=splitDocName($("docDlgName").value);
    docDlgRec.name=fmtName(sp.name);const own=normTrat($("docDlgTrat").value);docDlgRec.title=own||sp.title;if(!own&&sp.title)docDlgRec.tpos=sp.tpos;{const cp=crmParts($("docDlgCrm").value);docDlgRec.crm=cp.crm;docDlgRec.rqe=normRQE($("docDlgRqe").value)||cp.rqe;}
    if(!docDlgRec.name){$("docDlgNote").textContent="Informe o nome do doutor.";$("docDlgName").focus();return;}
    const btn=$("docDlgSave");btn.disabled=true;btn.textContent=gh.on?"Publicando…":"Salvando…";
    try{const isNew=!docDlgRec.id;await writeDoctor(docDlgRec.id||("d_"+slug(docDlgRec.name).slice(0,30)+"-"+uid()),docDlgRec,(isNew?"Novo doutor: ":"Atualização de doutor: ")+docDisplay(docDlgRec));close();
      toast(gh.on?"Doutor salvo no banco.":"Doutor salvo neste navegador e incluído no pedido.",4000);}
    catch(e){console.error(e);$("docDlgNote").textContent=ghError(e);}
    finally{btn.disabled=false;btn.textContent=gh.on?"Publicar no banco":"Salvar no pedido";}
  });
}

/* ---------- Logos ---------- */
let dbLogoFilter="all";
function renderDbLogos(){
  const box=$("dbLogos");if(!box)return;box.textContent="";
  libItems(dbLogoFilter,$("dbLogoQ").value).forEach(l=>{
    const t=logoTile(l,{onPick:l.builtin?()=>openLogoEd(l):null,draggable:false});
    if(l.builtin){const ed=document.createElement("button");ed.type="button";ed.className="edt";ed.textContent="✎";ed.title="Editar "+l.name;ed.setAttribute("aria-label","Editar "+l.name);
      ed.addEventListener("click",e=>{e.stopPropagation();openLogoEd(l);});t.append(ed);}
    box.append(t);});
}

/* ---------- Editar logo (nome e arquivo) ---------- */
let leRec=null;
function openLogoEd(l){
  if(!needAdmin())return;
  leRec=l;$("leTitle").textContent="Editar logo – "+l.name;$("leName").value=l.name;$("leImg").src=l.src||"";$("lePrev").hidden=!l.src;
  openDlg($("logoEdDlg"));setTimeout(()=>$("leName").select(),30);
}
async function saveLogoEd(){
  const l=leRec;if(!l)return;
  const name=$("leName").value.trim().replace(/\s+/g," ");
  if(!name){toast("Informe o nome do logo.");return;}
  if(name===l.name){closeDlg($("logoEdDlg"));return;}
  const folder=l.group==="grupo"?"grupo":"farmaceuticas";
  const newId=l.group==="grupo"?"g_"+slug(name).replace(/-/g,""):"f_"+slug(name);
  if(newId!==l.id&&lib.has(newId)){toast("Já existe um logo com esse nome.");return;}
  closeDlg($("logoEdDlg"));toast("Salvando “"+name+"”…",8000);
  try{
    await publish("Logo renomeado: "+l.name+" → "+name,({logos:m,banco})=>{
      const e=(m[folder]||[]).find(x=>slug(x.nome||"")===slug(l.name));if(!e)return{files:[]};
      e.nome=name;
      /* Templates guardam o nome; rodapés salvos guardam o id */
      (m.templates||[]).forEach(t=>{t.realizacao=(t.realizacao||[]).map(n=>slug(n)===slug(l.name)?name:n);});
      (banco.rodapes||[]).forEach(r=>(r.secoes||[]).forEach(s=>(s.logos||[]).forEach(x=>{if(x.logo===l.id)x.logo=newId;})));
      return{files:[]};
    });
    /* O rodapé em edição neste navegador também passa a usar o novo id */
    state.footer.sections.forEach(s=>s.logos.forEach(x=>{if(x.ref===l.id)x.ref=newId;}));footerChanged(true);
    toast("Logo renomeado para “"+name+"”.",4000);
  }catch(e){console.error(e);toast(ghError(e),7000);}
}
function wireLogoEd(){
  $("leX").addEventListener("click",()=>closeDlg($("logoEdDlg")));$("leCancel").addEventListener("click",()=>closeDlg($("logoEdDlg")));
  $("leSave").addEventListener("click",saveLogoEd);
  $("leName").addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();saveLogoEd();}});
  $("leSwap").addEventListener("click",()=>{const l=leRec;closeDlg($("logoEdDlg"));openUpload({replace:l,name:l.name,group:l.group});});
}

/* ---------- Rodapés salvos ---------- */
/* Miniatura de um rodapé salvo: a imagem PNG guardada no banco (proporção
   exata); se não houver, desenha a partir das seções */
function footerThumb(rec){
  if(rec.img){const im=document.createElement("img");im.src=rec.img;im.alt="Rodapé "+rec.name;im.className="fthumb checker";return im;}
  const L=fLayout({settings:{...FDEF,...rec.settings},sections:rec.sections||[]});if(!L)return null;const c=fCanvas(L);c.className="fthumb checker";return c;}
function renderDbFooters(){
  const box=$("dbFoots");if(!box)return;box.textContent="";
  $("dbSaveFoot").disabled=!gh.on;
  if(!bank.footers.length){const e=document.createElement("div");e.className="empty-box";e.textContent="Nenhum rodapé salvo. Monte um na aba Rodapé e clique em “Salvar no banco”.";box.append(e);return;}
  [...bank.footers].sort((a,b)=>(b.updatedAt||"").localeCompare(a.updatedAt||"")).forEach(r=>{
    const c=document.createElement("div");c.className="dbfoot";
    const meta=document.createElement("div");meta.className="meta";const b=document.createElement("b");b.textContent=r.name;
    const th=footerThumb(r);meta.append(b);if(th)meta.append(th);
    const row=document.createElement("div");row.className="row";
    const use=document.createElement("button");use.className="btn small";use.textContent="Usar";use.addEventListener("click",()=>applyFooterRec(r));
    row.append(use);
    if(gh.on)row.append(mkIco("×","Excluir rodapé "+r.name,async()=>{if(!await ask({title:"Excluir rodapé",msg:"Excluir “"+r.name+"” do banco?",yes:"Excluir"}))return;
      try{await publish("Remoção de rodapé: "+r.name,({banco})=>{const old=(banco.rodapes||[]).find(x=>x.id===r.id);banco.rodapes=(banco.rodapes||[]).filter(x=>x.id!==r.id);
        return{files:old&&old.imagem?[{path:"dados/rodapes/"+old.imagem,delete:true}]:[]};});toast("Rodapé excluído.");}
      catch(e){console.error(e);toast(ghError(e),7000);}},false,"del"));
    c.append(meta,row);box.append(c);
  });
}
function applyFooterRec(r){
  state.footer.sections=r.sections.map(s=>({id:"s"+uid(),title:s.title,logos:s.logos.map(l=>({ref:l.ref,scale:l.scale}))}));
  state.footer.settings={...FDEF,...r.settings};state.footer.useImport=false;state.footer.importSrc=null;state.footer.active=state.footer.sections[0]&&state.footer.sections[0].id;
  syncFtSettings();footerChanged(true);toast("Rodapé “"+r.name+"” aplicado em todas as abas.");
}
async function saveFooterToDb(){
  if(!needAdmin())return;
  const name=await ask({title:"Salvar rodapé no banco",msg:"Dê um nome para encontrar este rodapé depois.",input:BRAND_META[state.brand].name+" – "+new Date().toLocaleDateString("pt-BR"),yes:"Publicar"});
  if(!name)return;
  const secs=state.footer.sections.map(s=>({titulo:s.title,logos:s.logos.map(l=>({logo:l.ref,escala:l.scale}))}));
  /* Guarda também o PNG do rodapé em tamanho real (sem esticar) */
  await fontsReady();footerDirty=true;const L=footerLayout();
  const id="r_"+uid();const fn=L?(slug(name)||"rodape")+"-"+stamp()+".png":"";
  let b64=null;if(L){const url=fCanvas(L).toDataURL("image/png");b64=url.split(",")[1];pendingSrc["dados/rodapes/"+fn]=url;}
  try{await publish("Novo rodapé salvo: "+name,({banco})=>{banco.rodapes=banco.rodapes||[];
      banco.rodapes.push({id,nome:name,imagem:fn,largura:L?L.W:0,altura:L?L.H:0,secoes:secs,ajustes:{...state.footer.settings},atualizado:nowIso()});
      return{files:b64?[{path:"dados/rodapes/"+fn,base64:b64}]:[]};});
    toast("Rodapé “"+name+"” salvo no banco.");}
  catch(e){console.error(e);toast(ghError(e),7000);}
}

/* ---------- Seletor “Puxar do banco” ---------- */
let pickRender=null,pickFilter="all";
function openPick(title,render,withFilter){pickRender=render;$("pickTitle").textContent=title;$("pickQ").value="";$("pickF").hidden=!withFilter;pickRender();openDlg($("pickDlg"));setTimeout(()=>$("pickQ").focus(),30);}
function emptyPick(g,t){const e=document.createElement("div");e.className="empty-box";e.style.gridColumn="1/-1";e.textContent=t;g.append(e);}
function pickDoctor(){
  openPick("Puxar doutor do banco",()=>{
    const g=$("pickGrid");g.textContent="";const q=slug($("pickQ").value);
    const list=bank.doctors.filter(d=>!q||slug(docDisplay(d)+" "+d.crm).includes(q)).sort((a,b)=>(a.name||"").localeCompare(b.name||"","pt-BR"));
    if(!list.length){emptyPick(g,bank.doctors.length?"Nenhum doutor com esse nome.":"Nenhum doutor no banco ainda. Cadastre na aba Banco de dados ou use ⤒ em um doutor da arte.");return;}
    list.forEach(d=>{const b=document.createElement("button");b.type="button";b.className="pick";const cv=document.createElement("canvas");cv.width=140;cv.height=140;
      const x=cv.getContext("2d");x.scale(140/76,140/76);drawDocPhoto(x,d,38,38,38);
      const n=document.createElement("b");n.textContent=docDisplay(d);const s=document.createElement("span");s.textContent=d.crm;b.append(cv,n,s);
      b.addEventListener("click",()=>{if(addDbDocToNews(d))closeDlg($("pickDlg"));});g.append(b);});
  });
}
function pickFooter(){
  openPick("Puxar rodapé salvo",()=>{
    const g=$("pickGrid");g.textContent="";const q=slug($("pickQ").value);
    const list=bank.footers.filter(r=>!q||slug(r.name).includes(q));
    if(!list.length){emptyPick(g,"Nenhum rodapé salvo ainda. Use “Salvar no banco” na aba Rodapé.");return;}
    list.forEach(r=>{const b=document.createElement("button");b.type="button";b.className="pick pickfoot";const n=document.createElement("b");n.textContent=r.name;const th=footerThumb(r);
      b.append(n);if(th)b.append(th);b.addEventListener("click",()=>{applyFooterRec(r);closeDlg($("pickDlg"));});g.append(b);});
  });
}
function pickLogo(sec){
  openPick("Adicionar logo em “"+(sec.title||"seção")+"”",()=>{
    const g=$("pickGrid");g.textContent="";
    const items=libItems(pickFilter,$("pickQ").value).filter(l=>l.src);
    if(!items.length){emptyPick(g,"Nenhum logo com esse nome. Envie novos logos na aba Rodapé ou Banco de dados.");return;}
    items.forEach(l=>g.append(logoTile(l,{onPick:()=>{sec.logos.push({ref:l.id,scale:1});footerChanged(true);closeDlg($("pickDlg"));toast("“"+l.name+"” adicionado.",1800);},draggable:false})));
  },true);
}

/* ---------- Interface do administrador ---------- */
function setStatus(t){$("ftStatus").textContent=t;}
/* Três situações: GitHub conectado (site publicado), banco do artefato
   (dentro do Claude) ou somente leitura. O botão “Conectar GitHub” só
   aparece fora do artefato, onde a API do GitHub funciona. */
function renderAdminUI(saving){
  renderPedidoBar();
  const on=gh.on,git=ghk.on,inArt=!!cap.db||!!(window.claude&&typeof claude.use==="function");
  $("adminChip").classList.toggle("on",on);
  $("adminWho").textContent=saving?(git?"Gravando no GitHub…":"Salvando…")
    :git?(ghk.login?"@"+ghk.login+" · ":"")+ghk.repo:on?"Pode editar o banco":inArt?"Somente leitura":"Banco publicado";
  const showBtn=git||!inArt;
  ["adminBtn","dbBannerBtn"].forEach(id=>{$(id).hidden=!showBtn;$(id).textContent=git?"Desconectar GitHub":"Conectar GitHub";});
  $("dbBanner").classList.toggle("on",on);
  $("dbBannerTxt").textContent=git
    ?"Conectado ao GitHub como "+(ghk.login?"@"+ghk.login:"administrador")+" em "+ghk.repo+". Cada alteração vira um commit e aparece para todos em 1 a 2 minutos."
    :on?"Tudo o que você incluir, editar ou excluir aqui fica salvo neste artefato e aparece na hora para todos que o abrem."
    :"Sem a chave do GitHub. Você pode usar o banco nas artes e incluir ou alterar doutores e logos: as mudanças ficam neste navegador e viram um pedido para quem tem a chave aprovar.";
  if(dataLoaded)setStatus(git?"Logos enviados são publicados no GitHub, para todos.":on?"Logos enviados ficam salvos no artefato, para todos.":"Logos enviados por aqui ficam só neste navegador.");
}
function openAdminDlg(){
  /* Sem chave salva aqui: aproveita a do Gerador de rodapé (mesmo navegador), mas com este repositório */
  let tok=ghk.token;if(!tok){try{const r=JSON.parse(localStorage.getItem(RODAPE_KEY)||sessionStorage.getItem(RODAPE_KEY)||"null");if(r&&r.token)tok=r.token;}catch(e){}}
  $("admRepo").value=ghk.repo||guessRepo()||"rafaelrriva/GeradorNoticia";$("admBranch").value=ghk.branch||"main";$("admToken").value=tok||"";$("admNote").textContent="";
  $("admDlg").showModal();
}
async function adminToggle(){
  if(ghk.on){forgetAdmin();gh.on=false;colorDraft=lookDraft=null;base={logos:null,banco:null};renderAdminUI();await loadData();
    toast("GitHub desconectado. A chave foi apagada deste navegador.",4000);}
  else openAdminDlg();
}
function wireAdmin(){
  $("adminBtn").addEventListener("click",adminToggle);$("dbBannerBtn").addEventListener("click",adminToggle);
  const close=()=>$("admDlg").close();$("admCancel").addEventListener("click",close);$("admX").addEventListener("click",close);
  $("admConnect").addEventListener("click",async()=>{
    ghk.repo=$("admRepo").value.trim().replace(/^https?:\/\/github\.com\//,"").replace(/\.git$/,"").replace(/\/+$/,"");
    ghk.branch=$("admBranch").value.trim()||"main";ghk.token=$("admToken").value.trim();
    if(!/^[^/\s]+\/[^/\s]+$/.test(ghk.repo)){$("admNote").textContent="Informe o repositório no formato usuario/repositorio.";return;}
    if(!ghk.token){$("admNote").textContent="Cole a chave (token) do GitHub.";return;}
    const btn=$("admConnect");btn.disabled=true;btn.textContent="Conectando…";
    try{await verifyAdmin();storeAdmin($("admRemember").checked);close();renderAdminUI();await loadData();toast("GitHub conectado: as alterações do banco viram commits em "+ghk.repo+".",4000);}
    catch(e){ghk.on=false;gh.on=false;renderAdminUI();
      $("admNote").textContent=(e&&!e.status&&!e.msg&&cap.db)?"Dentro do artefato do Claude o GitHub fica bloqueado. Conecte pelo site publicado (GitHub Pages).":ghError(e);}
    finally{btn.disabled=false;btn.textContent="Conectar";}
  });
  $("draftPublish").addEventListener("click",publishLook);
  $("draftDiscard").addEventListener("click",()=>{colorDraft=lookDraft=null;renderColors();syncLookUI();colorsChanged();});
}

/* =========================================================
   Exportação
   ---------------------------------------------------------
   PNG de cada formato, .zip com todos os PNGs e um PSD único com uma
   prancheta (artboard) por formato e camadas nomeadas.
   ========================================================= */
async function fontsReady(){if(!document.fonts)return;await Promise.all([400,500,600,700,800].map(w=>document.fonts.load(`${w} 40px Montserrat`).catch(()=>{})));await document.fonts.ready;}
function renderFull(f){const c=document.createElement("canvas");c.width=f.w;c.height=f.h;const ctx=c.getContext("2d");buildLayers(f,false).forEach(L=>{ctx.save();L.draw(ctx);ctx.restore();});return c;}
const toBlob=c=>new Promise(r=>c.toBlob(r,"image/png"));
function fileBase(){return"arte-"+slug(BRAND_META[state.brand].name)+"-"+stamp();}
function loadScript(src,g){return new Promise((res,rej)=>{if(window[g])return res(window[g]);const s=document.createElement("script");s.src=src;s.onload=()=>res(window[g]);s.onerror=()=>rej(new Error("load"));document.head.append(s);});}
const JSZIP_URL="https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js";
const AGPSD_URL="https://cdn.jsdelivr.net/npm/ag-psd@30.2.0/dist/bundle.js";
async function busy(btn,label,fn){const h=btn.innerHTML;btn.disabled=true;btn.textContent=label;try{await fn();}catch(e){console.error(e);toast("Não foi possível gerar o arquivo. Verifique a conexão e tente de novo.",4500);}finally{btn.disabled=false;btn.innerHTML=h;}}
/* Nome do PNG = nome do layout (ex.: “Feed com CTA.png”) */
const fmtFile=f=>(String(f.name||f.id).replace(/[\\/:*?"<>|]+/g," ").replace(/\s+/g," ").trim()||f.id)+".png";
/* Com vários idiomas, o PNG avulso leva o código do idioma aberto (ex.: “Feed PT.png”) */
const langTag=()=>state.langs&&state.langs.list.length>1?" "+curLangCode():"";
async function downloadOne(f){await fontsReady();footerDirty=true;saveBlob(await toBlob(renderFull(f)),fmtFile(f).replace(/\.png$/,langTag()+".png"));}
function wireExport(){
  /* Um botão só: .zip com o PSD (camadas editáveis) e os PNGs de todos os formatos.
     Um idioma:  nome.psd + PNGs/…   ·   Vários: PT/nome-PT.psd + PT/PNGs/… (idem EN, ES) */
  $("psdBtn").addEventListener("click",()=>busy($("psdBtn"),"Gerando PSD e PNGs…",async()=>{
    const list=visibleFormats();if(!list.length){toast("Ative ao menos um formato.");return;}
    const [ag,JSZip]=await Promise.all([loadScript(AGPSD_URL,"agPsd"),loadScript(JSZIP_URL,"JSZip")]);
    await fontsReady();footerDirty=true;
    /* Vários idiomas: um PSD por idioma dentro do mesmo .zip */
    const zip=new JSZip(),name=fileBase();
    await forEachLang(async LG=>{
    const GAP=160,MAXROW=5600;const pos={};let x=0,y=0,rowH=0,PW=0;
    list.forEach(f=>{if(x>0&&x+f.w>MAXROW){x=0;y+=rowH+GAP;rowH=0;}pos[f.id]={x,y};x+=f.w+GAP;rowH=Math.max(rowH,f.h);PW=Math.max(PW,x-GAP);});
    const PH=y+rowH;
    const comp=document.createElement("canvas");comp.width=PW;comp.height=PH;const cc=comp.getContext("2d");
    const children=[];
    for(const f of list){
      const p=pos[f.id];cc.drawImage(renderFull(f),p.x,p.y);const kids=[];
      buildLayers(f,false).forEach(L=>{
        /* Rodapé montado no gerador: vira um grupo com os títulos editáveis */
        const FL=L.foot&&!(state.footer.useImport&&state.footer.importSrc)?footerLayout():null;
        if(FL){kids.push({name:"Rodapé",opened:false,children:footerPsdKids(FL,p.x+L.foot.x,p.y+L.foot.y,L.foot.w/FL.W)});return;}
        if(!L.textOnly){
          const bx=Math.max(0,Math.floor(L.box.x)),by=Math.max(0,Math.floor(L.box.y));
          const bx2=Math.min(f.w,Math.ceil(L.box.x+L.box.w)),by2=Math.min(f.h,Math.ceil(L.box.y+L.box.h));
          const w=bx2-bx,h=by2-by;
          if(w>0&&h>0){const c=document.createElement("canvas");c.width=w;c.height=h;const ctx=c.getContext("2d");ctx.translate(-bx,-by);ctx.save();
            /* PSD_SPLIT: a forma sai sem o texto, que vem logo acima como camada de texto */
            PSD_SPLIT=true;try{L.draw(ctx);}finally{PSD_SPLIT=false;}ctx.restore();
            kids.push({name:L.name,left:p.x+bx,top:p.y+by,canvas:c});}
        }
        (L.texts||[]).forEach(sp=>kids.push(psdTextLayer(sp,p.x,p.y)));
      });
      children.push({name:f.name+" "+f.w+"×"+f.h,opened:false,artboard:{rect:{top:p.y,left:p.x,bottom:p.y+f.h,right:p.x+f.w},guideIndices:[],presetName:"Custom",color:{r:255,g:255,b:255},backgroundType:1},children:kids});
    }
    const bytes=ag.writePsdUint8Array({width:PW,height:PH,canvas:comp,children},{generateThumbnail:true});
    const dir=LG?LG.code+"/":"";
    zip.file(dir+name+(LG?"-"+LG.code:"")+".psd",bytes);
    /* PNGs do mesmo idioma */
    const used=new Set();
    for(const f of list){let fn=fmtFile(f);for(let i=2;used.has(fn.toLowerCase());i++)fn=fmtFile(f).replace(/\.png$/," ("+i+").png");
      used.add(fn.toLowerCase());zip.file(dir+"PNGs/"+fn,await toBlob(renderFull(f)));}
    });
    /* O Claude não entrega arquivos .psd soltos: o PSD vai dentro de um .zip */
    await saveBlob(await zip.generateAsync({type:"blob"}),name+"-psd-pngs.zip");
  }));
}

/* =========================================================
   Abas e início
   ---------------------------------------------------------
   Troca de abas, ligação dos campos aos eventos e init(): carrega o
   trabalho salvo neste navegador, desenha a interface, lê o banco
   publicado e liga o banco do artefato.
   ========================================================= */
function showTab(t){
  state.tab=t;save();
  if(!$("tab-"+t))t="content";state.tab=t;
  ["content","foot","news","db"].forEach(k=>{$("tab-"+k).hidden=k!==t;$("t-"+k).setAttribute("aria-selected",k===t?"true":"false");$("t-"+k).tabIndex=k===t?0:-1;});
  if(t==="foot"){renderFtSecs();ftRender();}
  if(t==="news"){renderNewsFooterUI();sizeBoards();}
  if(t==="content"){renderNewsFooterUI();scheduleAll();}
  if(t==="db"){renderColors();renderDbDocs();renderDbLogos();renderDbFooters();}
}
function wireStatic(){
  document.querySelectorAll(".maintabs button").forEach(b=>{b.addEventListener("click",()=>showTab(b.dataset.tab));
    b.addEventListener("keydown",e=>{const tabs=[...document.querySelectorAll(".maintabs button")];const i=tabs.indexOf(b);
      if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();const n=tabs[(i+(e.key==="ArrowRight"?1:-1)+tabs.length)%tabs.length];n.focus();showTab(n.dataset.tab);}});});
  $("tagText").addEventListener("input",e=>{state.tagText=e.target.value;scheduleAll();save();});
  $("tagUpper").addEventListener("change",e=>{state.tagUpper=e.target.checked;scheduleAll();save();});
  $("eventTag").addEventListener("input",e=>{state.eventTag=e.target.value;scheduleAll();save();});
  wireReg($("eventTag"));wireReg($("tagText"));
  $("ctaText").addEventListener("input",e=>{state.cta=e.target.value;scheduleAll();save();});
  $("zoom").addEventListener("input",e=>{state.zoom=+e.target.value;sizeBoards();save();});
  wireDrop($("bgDrop"),$("bgFile"),setBg);
  $("bgZoom").addEventListener("input",e=>{state.bg.g.z=e.target.value/100;Object.values(state.bg.per).forEach(fr=>fr.z=state.bg.g.z);
    $("bgZoomO").textContent=e.target.value+"%";scheduleAll();syncInspector();save();});
  $("bgResetAll").addEventListener("click",()=>{state.bg.g={cx:.5,cy:.5,z:1};state.bg.per={};syncSideBg();scheduleAll();syncInspector();save();});
  $("bgRemove").addEventListener("click",()=>{state.bg.src=null;state.bg.per={};syncSideBg();scheduleAll();save();});
  $("dotsK").addEventListener("input",e=>{state.dotsK=e.target.value/100;$("dotsKO").textContent=e.target.value+"%";scheduleAll();save();});
  $("docGap").addEventListener("input",e=>{state.docGap=e.target.value/100;$("docGapO").textContent=e.target.value+"%";scheduleAll();save();});
  $("addDoc").addEventListener("click",()=>{if(state.docs.length>=MAXDOCS)return;state.docs.push({id:uid(),name:"Nome Sobrenome",title:DEF_TITLE,tpos:DEF_TPOS,crm:"CRM: 000000",src:null,cx:.5,cy:.42,z:1});renderDocs();scheduleAll();save();});
  $("pullDoc").addEventListener("click",pickDoctor);
  wireRte($("rte"),"headline");wireRte($("rteSub"),"subtitle");
  document.querySelectorAll(".boldBtn").forEach(b=>{b.addEventListener("mousedown",e=>e.preventDefault());
    b.addEventListener("click",()=>{const el=$(b.dataset.for);el.focus();document.execCommand("bold");el.dispatchEvent(new Event("input"));});});
  $("nfEdit").addEventListener("click",()=>showTab("foot"));$("nfPull").addEventListener("click",pickFooter);
  wireDrop($("fImpDrop"),$("fImpFile"),async file=>{try{state.footer.importSrc=await blobToDataUrl(file);state.footer.useImport=true;footerChanged(true);toast("Rodapé importado aplicado em todos os formatos.");}catch(e){toast("Não foi possível ler esse arquivo.");}});
  $("fImpClear").addEventListener("click",()=>{state.footer.useImport=false;state.footer.importSrc=null;footerChanged(true);});
  $("resetAll").addEventListener("click",async()=>{if(!await ask({title:"Começar do zero",msg:"Apagar textos, imagens, doutores e ajustes da arte e voltar ao modelo inicial? O banco de dados não é alterado.",yes:"Apagar"}))return;
    const keep={customFormats:state.customFormats,tab:state.tab};state=freshState();Object.assign(state,keep);sel=null;applyStateToUI();});
  const fb=$("fmtBase");BASE_FORMATS.forEach(f=>{const o=document.createElement("option");o.value=f.id;o.textContent=f.name+" ("+f.w+" × "+f.h+")";fb.append(o);});
  $("addFmt").addEventListener("click",()=>{$("fmtName").value="";$("fmtW").value=1080;$("fmtH").value=1080;$("fmtBase").value="feed";openDlg($("fmtDlg"));setTimeout(()=>$("fmtName").focus(),30);});
  const fclose=()=>closeDlg($("fmtDlg"));$("fmtX").addEventListener("click",fclose);$("fmtCancel").addEventListener("click",fclose);
  $("fmtSave").addEventListener("click",()=>{const w=Math.round(+$("fmtW").value),h=Math.round(+$("fmtH").value);
    if(!(w>=100&&w<=6000&&h>=100&&h<=6000)){toast("Use largura e altura entre 100 e 6000 px.");return;}
    const name=$("fmtName").value.trim()||("Personalizado "+w+" × "+h);
    state.customFormats.push({id:"c_"+uid(),name,w,h,base:$("fmtBase").value});fclose();formatsChanged();toast("Formato “"+name+"” criado.");});
  /* Banco */
  $("dbDocQ").addEventListener("input",renderDbDocs);$("dbAddDoc").addEventListener("click",()=>{if(needAdmin())openDocDlg(null);});
  $("dbLogoQ").addEventListener("input",renderDbLogos);
  document.querySelectorAll("#dbLogoF .tab").forEach(b=>b.addEventListener("click",()=>{dbLogoFilter=b.dataset.f;document.querySelectorAll("#dbLogoF .tab").forEach(x=>x.setAttribute("aria-pressed",x===b?"true":"false"));renderDbLogos();}));
  $("dbAddLogo").addEventListener("click",()=>openUpload({group:"farma"}));
  $("dbSaveFoot").addEventListener("click",saveFooterToDb);
  $("shadowA").addEventListener("input",e=>{lookDraft={shadow:e.target.value/100};syncLookUI();colorsChanged();});
  $("colorsReset").addEventListener("click",()=>{colorDraft=JSON.parse(JSON.stringify(DEFAULT_COLORS));lookDraft={...DEFAULT_LOOK};renderColors();syncLookUI();colorsChanged();toast("Cores padrão carregadas como rascunho. Clique em “Publicar” para valer para todos.",4500);});
  $("pickX").addEventListener("click",()=>closeDlg($("pickDlg")));$("pickQ").addEventListener("input",()=>pickRender&&pickRender());
  document.querySelectorAll("#pickF .tab").forEach(b=>b.addEventListener("click",()=>{pickFilter=b.dataset.f;document.querySelectorAll("#pickF .tab").forEach(x=>x.setAttribute("aria-pressed",x===b?"true":"false"));pickRender&&pickRender();}));
  window.addEventListener("resize",()=>{if(state.tab==="news")sizeBoards();});
}
function applyStateToUI(){
  $("tagText").value=state.tagText;$("tagUpper").checked=state.tagUpper;$("eventTag").value=state.eventTag;$("ctaText").value=state.cta;$("zoom").value=state.zoom;
  $("docGap").value=Math.round(state.docGap*100);$("docGapO").textContent=Math.round(state.docGap*100)+"%";
  $("dotsK").value=Math.round(state.dotsK*100);$("dotsKO").textContent=Math.round(state.dotsK*100)+"%";
  setRtes();syncSideBg();syncLookUI();renderBrands();renderDocs();syncFtSettings();renderSwatches();
  buildFormats();buildBoards();renderFmtChips();
  footerDirty=true;renderFtTemplates();renderFtLib();renderInspector();showTab(state.tab||"content");save();
  syncDisc();renderCpFmt();syncFlow();renderLangs();syncEvStroke();
}
function syncEvStroke(){const E=state.evStroke||(state.evStroke={...DEFAULT_EVSTROKE});
  $("evStrokeW").value=E.w;$("evStrokeWO").textContent=+E.w?String(E.w).replace(".",",")+" px":"sem contorno";
  $("evStrokeC").value=E.color;$("evStrokeHex").value=E.color;}
function wireEvStroke(){
  const ch=()=>{syncEvStroke();scheduleAll();save();};
  $("evStrokeW").addEventListener("input",e=>{state.evStroke.w=+e.target.value;ch();});
  $("evStrokeC").addEventListener("input",e=>{state.evStroke.color=e.target.value;ch();});
  $("evStrokeHex").addEventListener("change",e=>{let v=e.target.value.trim();if(!v.startsWith("#"))v="#"+v;
    if(/^#([0-9a-f]{3}){1,2}$/i.test(v)){if(v.length===4)v="#"+[...v.slice(1)].map(c=>c+c).join("");state.evStroke.color=v.toLowerCase();}ch();});
  $("evStrokeReset").addEventListener("click",()=>{state.evStroke={...DEFAULT_EVSTROKE};ch();});
}
/* Disclaimer: campos ⇄ estado */
function syncDisc(){const D=state.disc;$("discText").value=D.text;$("ftDiscText").value=D.text;$("discSize").value=D.size;$("discSizeO").textContent=D.size+" px";$("discWeight").value=D.weight;
  $("discColor").value=D.color;$("discItalic").checked=!!D.italic;}
/* Controles do alinhamento automático (aparecem na aba Gerar Imagem e
   em Conteúdo › Detalhes; os dois ficam sincronizados) e do tamanho do rodapé */
function syncFlow(){const F=state.flow;
  document.querySelectorAll('[data-flow="on"]').forEach(i=>i.checked=F.on);
  document.querySelectorAll('[data-flow="gap"]').forEach(i=>{i.value=Math.round(F.gap*100);i.disabled=!F.on;});
  document.querySelectorAll('[data-flow="shift"]').forEach(i=>{i.value=F.shift;i.disabled=!F.on;});
  document.querySelectorAll('[data-flowo="gap"]').forEach(o=>o.textContent=Math.round(F.gap*100)+"%");
  document.querySelectorAll('[data-flowo="shift"]').forEach(o=>o.textContent=(F.shift>0?"+":"")+F.shift+" px");
  $("footScale").value=Math.round((state.footScale||1)*100);$("footScaleO").textContent=Math.round((state.footScale||1)*100)+"%";
  $("headScale").value=Math.round((state.headScale||1)*100);$("headScaleO").textContent=Math.round((state.headScale||1)*100)+"%";
  $("shadeOn").checked=!!state.siteShade.on;$("shadeA").value=Math.round(state.siteShade.a*100);$("shadeAO").textContent=Math.round(state.siteShade.a*100)+"%";$("shadeA").disabled=!state.siteShade.on;}
function wireFlow(){
  const ch=()=>{syncFlow();scheduleAll();syncInspector();save();footerChanged(false,true);};
  document.querySelectorAll('[data-flow="on"]').forEach(i=>i.addEventListener("change",()=>{state.flow.on=i.checked;ch();}));
  document.querySelectorAll('[data-flow="gap"]').forEach(i=>i.addEventListener("input",()=>{state.flow.gap=i.value/100;ch();}));
  document.querySelectorAll('[data-flow="shift"]').forEach(i=>i.addEventListener("input",()=>{state.flow.shift=+i.value;ch();}));
  document.querySelectorAll('[data-flow="reset"]').forEach(b=>b.addEventListener("click",()=>{state.flow={...DEFAULT_FLOW};ch();}));
  $("footScale").addEventListener("input",e=>{state.footScale=e.target.value/100;ch();});
  $("headScale").addEventListener("input",e=>{state.headScale=e.target.value/100;ch();});
  $("shadeOn").addEventListener("change",e=>{state.siteShade.on=e.target.checked;ch();});
  $("shadeA").addEventListener("input",e=>{state.siteShade.a=e.target.value/100;ch();});
}
function wireDisc(){
  const ch=()=>{scheduleAll();save();footerChanged(false,true);};
  const discIn=e=>{state.disc.text=e.target.value;["discText","ftDiscText"].forEach(id=>{if($(id)!==e.target)$(id).value=state.disc.text;});ch();};
  $("discText").addEventListener("input",discIn);$("ftDiscText").addEventListener("input",discIn);
  $("discSize").addEventListener("input",e=>{state.disc.size=+e.target.value;$("discSizeO").textContent=e.target.value+" px";ch();});
  $("discWeight").addEventListener("change",e=>{state.disc.weight=e.target.value;ch();});
  $("discColor").addEventListener("change",e=>{state.disc.color=e.target.value;ch();});
  $("discItalic").addEventListener("change",e=>{state.disc.italic=e.target.checked;ch();});
  $("cpFmt").addEventListener("change",e=>{state.cpFmt=e.target.value;scheduleAll();save();});
  $("cpGo").addEventListener("click",()=>showTab("news"));
  $("idEditColors").addEventListener("click",()=>showTab("db"));
  window.addEventListener("resize",()=>{if(state.tab==="content")scheduleAll();});
}
/* Estado salvo (no navegador ou nas últimas notícias) → estado completo e atual */
function normalizeState(s){
  const d=freshState();
  const st={...d,...s,v:5,bg:{...d.bg,...s.bg},footer:{...d.footer,...s.footer,settings:{...FDEF,...(s.footer&&s.footer.settings)}},
    customFormats:s.customFormats||[],hiddenFormats:s.hiddenFormats||[],off:s.off||{},disc:{...DEFAULT_DISC,...(s.disc||{})},flow:{...DEFAULT_FLOW,...(s.flow||{})},footScale:s.footScale||1,headScale:s.headScale||1,siteShade:{on:false,a:.4,...(s.siteShade||{})},
    evStroke:{...DEFAULT_EVSTROKE,...(s.evStroke||{})},pid:s.pid||uid(),langs:s.langs&&Array.isArray(s.langs.list)&&s.langs.list.length?s.langs:null};
  delete st.colors;delete st.look;
  if(s.v<5)st.tab="content";   /* nova primeira aba */
  if(s.v<3)Object.values(st.off).forEach(a=>{if(a&&a.head)delete a.head.al;});
  if(st.langs)st.langs.cur=clamp(st.langs.cur|0,0,st.langs.list.length-1);
  return st;
}
async function restoreState(){
  try{
    const s=await IDB.get("state");
    if(s&&s.v>=1){state=normalizeState(s);return;}
  }catch(e){}
  /* Primeira vez neste site: aproveita o rodapé montado no Gerador de rodapé antigo */
  try{const old=JSON.parse(localStorage.getItem("rodape-logos-v1")||"null");
    if(old&&Array.isArray(old.sections)){state.footer.sections=old.sections;state.footer.settings={...FDEF,...old.settings};state.footer.active=old.active;}}catch(e){}
}
(async function init(){
  state=freshState();
  loadLocalLogos();rebuildLib();buildFormats();
  wireStatic();wireFooterTab();wireUpload();wireDocDlg();wireLogoEd();wireExport();wireAdmin();wireDisc();wireCrop();wireFlow();wireDocImport();wireHistory();wirePedido();wireEvStroke();
  await restoreState();
  applyStateToUI();renderAdminUI();
  fontsReady().then(()=>footerChanged(false,true));
  /* Chave salva? Confere em silêncio; depois lê o banco (do repositório
     com a chave, ou do site sem ela) */
  /* Chave do GitHub salva? Confere em silêncio antes de ler o banco */
  await loadPedido();
  loadAdmin();if(ghk.token&&ghk.repo){try{await verifyAdmin();}catch(e){ghk.on=false;gh.on=false;}renderAdminUI();}
  await loadData();connectStore();
  /* Rodapé ainda sem “Realização” preenchida: usa o template da marca */
  const r=realizacao();if(!r.logos.length){r.logos=brandLogos(state.brand).map(ref=>({ref,scale:1}));footerChanged(true);}
  histReady=true;
})();

/* =========================================================
   Idiomas
   ---------------------------------------------------------
   Uma notícia importada com PT, EN e ES vira três versões da mesma arte.
   Cada idioma guarda os próprios textos e ajustes (LANG_KEYS); marca,
   imagem de fundo, doutores, rodapé e formatos são os mesmos para todos.
   O idioma ativo fica no próprio estado (o resto do código não muda);
   os outros ficam em state.langs.list[i].v. Trocar de idioma guarda o
   ativo e carrega o escolhido.
   ========================================================= */
const LANG_KEYS=["tagText","eventTag","headline","subtitle","cta","disc","off","headScale","footScale","flow"];
const LANG_INFO=[{code:"PT",label:"Português"},{code:"EN",label:"Inglês"},{code:"ES",label:"Espanhol"}];
const pickLang=()=>Object.fromEntries(LANG_KEYS.map(k=>[k,clone(state[k])]));
const curLangCode=()=>state&&state.langs?state.langs.list[state.langs.cur].code:"PT";
function syncLangCur(){const L=state&&state.langs;if(L&&L.list[L.cur])L.list[L.cur].v=pickLang();}
function setLang(i,quiet){
  const L=state.langs;if(!L||i===L.cur||!L.list[i])return;
  syncLangCur();L.cur=i;Object.assign(state,clone(L.list[i].v));
  if(!quiet){sel=null;applyStateToUI();scheduleAll();}
}
/* Exporta cada idioma em sequência e volta ao idioma que estava aberto */
async function forEachLang(fn){
  const L=state.langs;if(!L||L.list.length<2){await fn(null);return;}
  const orig=L.cur;
  try{for(let i=0;i<L.list.length;i++){setLang(i,true);footerDirty=true;await fn(L.list[i]);}}
  finally{setLang(orig,true);footerDirty=true;scheduleAll();}
}
function renderLangs(){
  const L=state.langs,on=!!(L&&L.list.length>1);
  document.querySelectorAll("[data-langwrap]").forEach(w=>w.hidden=!on);
  document.querySelectorAll("[data-langs]").forEach(g=>{g.textContent="";if(!on)return;
    L.list.forEach((l,i)=>{const b=document.createElement("button");b.type="button";b.setAttribute("aria-pressed",i===L.cur?"true":"false");
      b.title=l.label;const c=document.createElement("b");c.textContent=l.code;b.append(c,document.createTextNode(" "+l.label));
      b.addEventListener("click",()=>setLang(i));g.append(b);});});
}
/* Traduções simples dos textos padrão (tag da marca e botão) */
const TAG_TR={"oncologia":{EN:"Oncology",ES:"Oncología"},"hematologia":{EN:"Hematology",ES:"Hematología"}};
const CTA_TR={"assista agora":{EN:"WATCH NOW",ES:"MIRA AHORA"},"saiba mais":{EN:"LEARN MORE",ES:"MÁS INFORMACIÓN"},"leia mais":{EN:"READ MORE",ES:"LEER MÁS"},
  "leia agora":{EN:"READ NOW",ES:"LEE AHORA"},"acesse agora":{EN:"ACCESS NOW",ES:"ACCEDE AHORA"},"acesse":{EN:"ACCESS",ES:"ACCEDE"},"inscreva-se":{EN:"SIGN UP",ES:"INSCRÍBETE"},
  "confira":{EN:"CHECK IT OUT",ES:"DESCÚBRELO"},"assista":{EN:"WATCH",ES:"MIRA"}};
function trFrom(map,t,code){const r=map[String(t||"").trim().toLocaleLowerCase("pt-BR")];return code!=="PT"&&r&&r[code]?r[code]:t;}
function trTag(t,code){const r=trFrom(TAG_TR,t,code);return r;}
function trCta(t,code){const r=trFrom(CTA_TR,t,code);return r;}

/* =========================================================
   Últimas notícias
   ---------------------------------------------------------
   As 5 notícias editadas por último ficam guardadas neste navegador
   (IndexedDB, chave “history”), cada uma com todos os idiomas, imagem,
   doutores, rodapé e ajustes. A notícia aberta é atualizada sozinha
   alguns segundos depois de cada alteração. Importar um .docx ou
   começar uma nova notícia abre um projeto novo; o anterior continua na lista.
   ========================================================= */
const HIST_MAX=5;let histT,histReady=false;
function histTitle(s){
  const h=String(s.headline||"").replace(/<[^>]*>/g,"").replace(/&nbsp;/g," ").replace(/&amp;/g,"&").replace(/\s+/g," ").trim();
  return(s.eventTag?s.eventTag+" – ":"")+(h||"Sem título");
}
function histThumb(){
  const f=FORMATS.find(x=>x.id==="feed")||FORMATS[0];if(!f)return null;
  const c=renderFull(f),t=document.createElement("canvas"),k=240/f.w;t.width=240;t.height=Math.round(f.h*k);
  const g=t.getContext("2d");g.imageSmoothingQuality="high";g.drawImage(c,0,0,t.width,t.height);return t.toDataURL("image/jpeg",.8);
}
async function histUpsert(){
  if(!histReady||!state)return;
  syncLangCur();const snap=clone(state);let thumb=null;try{thumb=histThumb();}catch(e){}
  const e={pid:state.pid,title:histTitle(state),at:Date.now(),langs:state.langs?state.langs.list.map(l=>l.code):[],brand:state.brand,thumb,s:snap};
  const list=(await IDB.get("history"))||[];
  await IDB.set("history",[e,...list.filter(x=>x.pid!==e.pid)].slice(0,HIST_MAX));
  if($("histDlg").open)renderHistory();
}
function histSchedule(){if(!histReady)return;clearTimeout(histT);histT=setTimeout(()=>histUpsert().catch(()=>{}),2500);}
async function histFlush(){clearTimeout(histT);await histUpsert().catch(()=>{});}
async function histOpen(pid){
  if(pid===state.pid){$("histDlg").close();return;}
  const list=(await IDB.get("history"))||[];const e=list.find(x=>x.pid===pid);if(!e){toast("Essa notícia não está mais na lista.");return;}
  await histFlush();
  state=normalizeState(clone(e.s));state.tab=state.tab==="db"||state.tab==="foot"?state.tab:"content";sel=null;
  applyStateToUI();footerChanged(true,true);scheduleAll();save();
  $("histDlg").close();toast("Notícia aberta: “"+e.title.slice(0,60)+"”.",3500);
}
/* Nova notícia: mantém marca, rodapé, disclaimer e formatos; zera texto, imagem e doutores */
async function histNew(){
  await histFlush();
  const d=freshState();
  state={...d,brand:state.brand,tagText:BRAND_META[state.brand].tag,tagUpper:state.tagUpper,cta:state.cta,footer:state.footer,disc:state.disc,flow:state.flow,
    customFormats:state.customFormats,hiddenFormats:state.hiddenFormats,siteShade:state.siteShade,zoom:state.zoom,cpFmt:state.cpFmt,
    headline:"",subtitle:"",eventTag:"",docs:[],tab:"content"};
  sel=null;applyStateToUI();footerChanged(true,true);scheduleAll();save();
  $("histDlg").close();toast("Nova notícia. A anterior continua em Últimas notícias.",3500);
}
async function histDelete(pid){
  const list=(await IDB.get("history"))||[];await IDB.set("history",list.filter(x=>x.pid!==pid));renderHistory();
}
async function renderHistory(){
  const box=$("histList");const list=(await IDB.get("history").catch(()=>null))||[];
  box.textContent="";
  if(!list.length){const p=document.createElement("p");p.className="note";p.textContent="Nenhuma notícia guardada ainda. Elas aparecem aqui conforme você edita.";box.append(p);return;}
  list.forEach(e=>{
    const cur=e.pid===state.pid;
    const it=document.createElement("div");it.className="hist-item"+(cur?" cur":"");
    const th=document.createElement("div");th.className="hist-th";
    if(e.thumb){const im=document.createElement("img");im.src=e.thumb;im.alt="";th.append(im);}
    const info=document.createElement("div");info.className="hist-info";
    const t=document.createElement("b");t.textContent=e.title;
    const m=document.createElement("small");
    m.textContent=(BRAND_META[e.brand]?BRAND_META[e.brand].name+" · ":"")+new Date(e.at).toLocaleString("pt-BR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"})+(e.langs&&e.langs.length>1?" · "+e.langs.join(" / "):"");
    info.append(t,m);
    if(cur){const c=document.createElement("span");c.className="hist-cur";c.textContent="Aberta agora";info.append(c);}
    const act=document.createElement("div");act.className="hist-act";
    if(!cur){const o=document.createElement("button");o.type="button";o.className="btn small primary";o.textContent="Abrir";o.addEventListener("click",()=>histOpen(e.pid));act.append(o);
      const x=document.createElement("button");x.type="button";x.className="ico del";x.setAttribute("aria-label","Tirar da lista");x.title="Tirar da lista";x.textContent="×";
      x.addEventListener("click",()=>histDelete(e.pid));act.append(x);}
    it.append(th,info,act);box.append(it);
  });
}
function wireHistory(){
  $("histBtn").addEventListener("click",async()=>{await histFlush();await renderHistory();$("histDlg").showModal();});
  $("histX").addEventListener("click",()=>$("histDlg").close());
  $("histNew").addEventListener("click",histNew);
}

/* =========================================================
   Importar notícia de um .docx
   ---------------------------------------------------------
   O documento segue o modelo da redação: “Sugestão de imagem” (com a
   imagem logo abaixo), “Título:” e “Subtítulo:”, repetidos em PT, EN e
   ES. Do bloco do idioma escolhido:
     título antes do travessão → tag do evento (ex.: “UEG® Week 2026”)
     título depois do travessão → texto da notícia (nome do estudo em
                                  negrito, quando vem antes de “:”)
     subtítulo                 → subtítulo (se marcado)
     imagem sugerida           → imagem de fundo
     nomes do banco de doutores citados no texto → doutores da arte
   ========================================================= */
const W_NS="http://schemas.openxmlformats.org/wordprocessingml/2006/main";
function docxParas(xml){
  const doc=new DOMParser().parseFromString(xml,"application/xml");
  return [...doc.getElementsByTagNameNS(W_NS,"p")].map(p=>{
    let text="";
    for(const n of p.getElementsByTagNameNS(W_NS,"*")){
      if(n.localName==="t")text+=n.textContent;
      else if(n.localName==="tab")text+=" ";
      else if(n.localName==="br")text+=" ";
    }
    const imgs=[...p.getElementsByTagName("*")].filter(n=>n.localName==="blip").map(n=>n.getAttribute("r:embed")||n.getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships","embed")).filter(Boolean);
    return{text:text.replace(/\s+/g," ").trim(),imgs};
  });
}
const stripLabel=(t,re)=>t.replace(re,"").replace(/^\s*[:：]\s*/,"").trim();
const safeTxt=t=>String(t).replace(/[<>]/g,"");
function headlineFrom(t){
  /* “PROFILE: seguimento…” → <b>PROFILE:</b> seguimento… */
  const m=t.match(/^([^:]{2,40}):\s+(.+)$/);
  return m?"<b>"+safeTxt(m[1])+":</b> "+safeTxt(m[2]):safeTxt(t);
}
async function importDocx(file){
  const note=$("docImpNote");note.textContent="Lendo “"+file.name+"”…";
  let JSZip;
  try{JSZip=await loadScript(JSZIP_URL,"JSZip");}catch(e){note.textContent="Não foi possível carregar o leitor de .docx. Verifique a conexão e tente de novo.";return;}
  let zip;
  try{zip=await JSZip.loadAsync(file);}catch(e){note.textContent="Esse arquivo não parece um .docx válido. Salve como Documento do Word (.docx) e tente de novo.";return;}
  const docXml=zip.file("word/document.xml");
  if(!docXml){note.textContent="Não encontrei o texto do documento. Confira se é um .docx do Word.";return;}
  const paras=docxParas(await docXml.async("string"));
  const relsF=zip.file("word/_rels/document.xml.rels");const rels={};
  if(relsF){const r=new DOMParser().parseFromString(await relsF.async("string"),"application/xml");
    [...r.getElementsByTagName("Relationship")].forEach(x=>rels[x.getAttribute("Id")]=x.getAttribute("Target"));}

  /* Blocos por idioma: cada “Título:” começa um bloco */
  const isTitle=t=>/^t[íi]tulo\s*[:：]/i.test(t),isSub=t=>/^subt[íi]tulo\s*[:：]/i.test(t);
  const starts=paras.map((p,i)=>isTitle(p.text)?i:-1).filter(i=>i>=0);
  if(!starts.length){note.textContent="Não encontrei “Título:” no documento. O modelo esperado tem “Título:” e “Subtítulo:”.";return;}
  const sel0=$("docImpLang").value,all=sel0==="all";
  /* Cada bloco: título (tag do evento + texto da notícia) e subtítulo */
  const blockAt=bi=>{
    const from=starts[bi],to=bi+1<starts.length?starts[bi+1]:paras.length;
    const block=paras.slice(from,to);
    const title=stripLabel(block[0].text,/^t[íi]tulo/i);
    const subP=block.find(p=>isSub(p.text));const subtitle=subP?stripLabel(subP.text,/^subt[íi]tulo/i):"";
    /* Título: “Evento – Estudo: texto” */
    const parts=title.split(/\s+[–—-]\s+/);
    let ev="",head=title;
    if(parts.length>1&&parts[0].length<=45){ev=parts[0];head=parts.slice(1).join(" – ");}
    return{ev,headline:headlineFrom(head),subtitle:$("docImpSub").checked&&subtitle?safeTxt(subtitle):"",body:block.map(p=>p.text).join(" ")};
  };
  const want=all?0:(+sel0||0),bi=Math.min(want,starts.length-1);
  const multi=all&&starts.length>1;
  const idx=multi?starts.slice(0,LANG_INFO.length).map((_,i)=>i):[bi];
  const blocks=idx.map(blockAt);

  /* Notícia nova: a anterior fica guardada em Últimas notícias */
  await histFlush();state.pid=uid();

  /* Imagem sugerida: a primeira depois de “Sugestão de imagem” (ou a primeira do documento) */
  const sug=paras.findIndex(p=>/sugest[ãa]o de imagem/i.test(p.text));
  const withImg=paras.slice(Math.max(0,sug)).find(p=>p.imgs.length)||paras.find(p=>p.imgs.length);
  let gotImg=false;
  if(withImg){const target=rels[withImg.imgs[0]];
    if(target){const path=target.startsWith("/")?target.slice(1):"word/"+target.replace(/^\.\//,"");
      const f=zip.file(path);
      if(f){const ext=path.split(".").pop().toLowerCase();const blob=new Blob([await f.async("uint8array")],{type:MIME[ext]||"image/jpeg"});
        try{state.bg.src=await fileToDataUrl(blob,3600,"image/jpeg",.92);state.bg.g={cx:.5,cy:.5,z:1};state.bg.per={};syncSideBg();gotImg=true;}catch(e){console.warn(e);}}}}

  /* Doutores do banco citados no texto de qualquer idioma (nome completo, sem acento e sem “Dr.”) */
  const plain=t=>" "+slug(t).replace(/-/g," ")+" ";
  const hay=plain(blocks.map(b=>b.body).join(" "));
  const found=bank.doctors.filter(d=>{const n=plain(String(d.name||"").replace(/^(dra?|prof[ae]?)\.?\s+/i,"")).trim();return n.split(" ").length>=2&&hay.includes(" "+n+" ");}).slice(0,MAXDOCS);
  if(found.length)state.docs=found.map(d=>({id:uid(),dbId:d.id,syncedAt:d.updatedAt,name:d.name,title:d.title,tpos:d.tpos,crm:d.crm,rqe:d.rqe,src:d.src,cx:d.cx,cy:d.cy,z:d.z}));

  /* Textos: um idioma só, ou uma versão por idioma (com os ajustes atuais como ponto de partida) */
  const ptTag=BRAND_META[state.brand].tag,ptCta=state.langs?(state.langs.list[0].v||{}).cta||state.cta:state.cta;
  if(multi){
    const base=pickLang();
    const list=blocks.map((b,i)=>{const L=LANG_INFO[i];
      return{code:L.code,label:L.label,v:{...clone(base),eventTag:b.ev,headline:b.headline,subtitle:b.subtitle,tagText:trTag(ptTag,L.code),cta:trCta(ptCta,L.code)}};});
    state.langs={cur:0,list};Object.assign(state,clone(list[0].v));
  }else{
    const b=blocks[0];state.langs=null;
    state.eventTag=b.ev;state.headline=b.headline;state.subtitle=b.subtitle;
  }
  sel=null;applyStateToUI();scheduleAll();save();

  const langs=["português","inglês","espanhol"];
  const msg=[multi?"Importado em "+blocks.length+" idiomas ("+idx.map(i=>LANG_INFO[i].code).join(", ")+"): troque o idioma nos botões PT / EN / ES"
    :"Importado ("+langs[bi]+(!all&&bi!==want?", o documento não tem "+langs[want]:"")+")"];
  msg.push(blocks[0].ev?"tag “"+blocks[0].ev+"”":"sem tag de evento");
  msg.push(gotImg?"imagem de fundo aplicada":"sem imagem no documento");
  msg.push(found.length?"doutores: "+found.map(docDisplay).join(", "):"nenhum doutor do banco citado no texto (os da arte foram mantidos)");
  note.textContent=msg.join(" · ")+". Revise o texto antes de exportar.";
  toast("Notícia importada de “"+file.name+"”"+(multi?" em "+blocks.length+" idiomas":"")+".",3500);
}
function wireDocImport(){
  const box=$("docImp"),inp=$("docImpFile");
  /* Chave nova (…-lang2): o padrão passa a ser “Todos os idiomas” */
  try{const l=localStorage.getItem("gerador-docimp-lang2");if(l!=null)$("docImpLang").value=l;$("docImpSub").checked=localStorage.getItem("gerador-docimp-sub")==="1";}catch(e){}
  $("docImpLang").addEventListener("change",()=>{try{localStorage.setItem("gerador-docimp-lang2",$("docImpLang").value);}catch(e){}});
  $("docImpSub").addEventListener("change",()=>{try{localStorage.setItem("gerador-docimp-sub",$("docImpSub").checked?"1":"0");}catch(e){}});
  $("docImpBtn").addEventListener("click",()=>inp.click());
  inp.addEventListener("change",()=>{const f=inp.files[0];inp.value="";if(f)importDocx(f);});
  box.addEventListener("dragover",e=>{if([...e.dataTransfer.types].includes("Files")){e.preventDefault();e.stopPropagation();box.classList.add("over");}});
  box.addEventListener("dragleave",()=>box.classList.remove("over"));
  box.addEventListener("drop",e=>{e.preventDefault();e.stopPropagation();box.classList.remove("over");
    const f=[...e.dataTransfer.files].find(f=>/\.docx$/i.test(f.name));if(f)importDocx(f);else toast("Solte um arquivo .docx.");});
}
