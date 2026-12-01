/* =====================================================================
   IMPORTAR RODAPÉ — recria um rodapé a partir de uma imagem
   ---------------------------------------------------------------------
   Aceita um PNG/JPG só do rodapé ou a arte inteira: o gerador procura a
   caixa clara do rodapé sozinho (e dá para redesenhar arrastando).
     1. acha a caixa do rodapé, a cor de fundo e o arredondamento
     2. separa títulos, logos e linhas divisórias
     3. compara cada logo com a biblioteca (forma, cor e proporção)
     4. lê os títulos comparando com os mais usados (Realização…)
     5. revisão: para cada logo não encontrado, “Importar agora” (abre
        o envio já com o recorte) ou “Importar depois” (o recorte fica
        no rodapé como logo provisório, marcado “Pendente” na biblioteca)
   Tudo roda neste navegador; a imagem não é enviada para lugar nenhum.
   Usa as funções e o estado de script.js (lib, state, openUpload…).
   ===================================================================== */

/* Títulos de seção conhecidos (a leitura escolhe o mais parecido) */
const IR_TITLES=["Realização","Patrocínio","Apoio educacional","Apoio","Apoio científico","Apoio institucional",
  "Apoio cultural","Organização","Promoção","Parceria","Parceiros","Correalização","Oferecimento","Iniciativa",
  "Produção","Coordenação","Patrocinador","Patrocínio master","Chancela","Apoio acadêmico"];
const IR_MATCH=.70;        /* nota mínima para dar um logo como reconhecido */
const IR_WORK_H=160;       /* altura da caixa durante a análise (px) */
const IR_GW=48,IR_GH=20;   /* grade da “impressão digital” de cada logo */

const ir={src:null,box:null,res:null,sections:[],busy:false,drag:null,file:null};

/* ---------- utilidades de imagem ---------- */
const irCanvas=(w,h)=>{const c=document.createElement("canvas");c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c;};
const irCtx=c=>c.getContext("2d",{willReadFrequently:true});
const irHex=([r,g,b])=>"#"+[r,g,b].map(v=>clamp(Math.round(v),0,255).toString(16).padStart(2,"0")).join("");
const irDist=(r,g,b,c)=>Math.sqrt((r-c[0])**2+(g-c[1])**2+(b-c[2])**2);
const irMedian=a=>{const s=a.slice().sort((x,y)=>x-y);return s.length?s[s.length>>1]:0;};
function irLoadImage(src){return new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=src;});}

/* Arquivo → canvas (lado maior até 3200 px) */
async function irFileCanvas(file){
  const url=URL.createObjectURL(file);
  try{const im=await irLoadImage(url);const s=Math.min(1,3200/Math.max(im.naturalWidth,im.naturalHeight));
    const c=irCanvas(im.naturalWidth*s,im.naturalHeight*s);c.getContext("2d").drawImage(im,0,0,c.width,c.height);return c;}
  finally{URL.revokeObjectURL(url);}
}

/* ---------- 1. Caixa do rodapé ---------- */
/* PNG com transparência → caixa = parte opaca. Imagem cheia → procura
   faixas largas de cor clara e uniforme (as margens de cima e de baixo
   da caixa) e escolhe a maior, dando preferência à parte de baixo. */
function irDetectBox(cv){
  const s=Math.min(1,1000/cv.width),w=Math.round(cv.width*s),h=Math.round(cv.height*s);
  const c=irCanvas(w,h),x=irCtx(c);x.drawImage(cv,0,0,w,h);const d=x.getImageData(0,0,w,h).data;
  let tr=0;for(let i=3;i<d.length;i+=4)if(d[i]<16)tr++;
  if(tr>=8){
    let x0=w,y0=h,x1=-1,y1=-1;
    for(let y=0;y<h;y++)for(let xx=0;xx<w;xx++)if(d[(y*w+xx)*4+3]>128){if(xx<x0)x0=xx;if(xx>x1)x1=xx;if(y<y0)y0=y;if(y>y1)y1=y;}
    if(x1>=0)return{x:x0/s,y:y0/s,w:(x1-x0+1)/s,h:(y1-y0+1)/s};
  }
  const rows=[];
  for(let y=0;y<h;y++){
    let best=0,bx=0,cur=0,cx=0,ref=null,prev=null;
    for(let xx=0;xx<w;xx++){const i=(y*w+xx)*4,r=d[i],g=d[i+1],b=d[i+2],mn=Math.min(r,g,b),mx=Math.max(r,g,b);
      const light=d[i+3]>200&&mn>140&&mx-mn<60;
      /* tolera degradê suave: compara com o pixel anterior e, com folga, com o início */
      if(light&&ref&&Math.abs(r-prev[0])+Math.abs(g-prev[1])+Math.abs(b-prev[2])<24&&Math.abs(r-ref[0])+Math.abs(g-ref[1])+Math.abs(b-ref[2])<120)cur++;
      else if(light){ref=[r,g,b];cur=1;cx=xx;}else{cur=0;ref=null;}
      prev=[r,g,b];
      if(cur>best){best=cur;bx=cx;}}
    if(best>=w*.22)rows.push({y,x0:bx,x1:bx+best-1});
  }
  if(!rows.length)return{x:0,y:0,w:cv.width,h:cv.height};
  const groups=[];let g=null;
  rows.forEach(r=>{
    if(g){const gx0=irMedian(g.rows.map(q=>q.x0)),gx1=irMedian(g.rows.map(q=>q.x1));
      const ov=(Math.min(gx1,r.x1)-Math.max(gx0,r.x0))/Math.max(1,Math.min(gx1-gx0,r.x1-r.x0));
      /* mesma largura (margem de cima e de baixo da mesma caixa) ou bem perto */
      const same=Math.abs(r.x0-gx0)<w*.03&&Math.abs(r.x1-gx1)<w*.03&&r.y-g.y1<=h*.5;
      if(same||(r.y-g.y1<=Math.max(4,h*.12)&&ov>.6)){g.y1=r.y;g.rows.push(r);return;}}
    g={y0:r.y,y1:r.y,rows:[r]};groups.push(g);});
  let best=null,bs=-1;
  const pct=(a,p)=>{const q=a.slice().sort((x,y)=>x-y);return q[Math.min(q.length-1,Math.floor(q.length*p))];};
  groups.forEach(G=>{const x0=pct(G.rows.map(q=>q.x0),.1),x1=pct(G.rows.map(q=>q.x1),.9);
    const sc=(x1-x0)*(G.y1-G.y0+1)*(1+.6*G.y1/h);if(G.y1-G.y0>=2&&sc>bs){bs=sc;best={x0,x1,y0:G.y0,y1:G.y1};}});
  if(!best)return{x:0,y:0,w:cv.width,h:cv.height};
  /* estende para cima e para baixo pelas laterais da caixa (que são só fundo) */
  const px=(X,Y)=>{const i=(Y*w+X)*4;return[d[i],d[i+1],d[i+2]];};
  const cxs=[Math.round(best.x0+(best.x1-best.x0)*.02),Math.round(best.x1-(best.x1-best.x0)*.02)];
  const ref=px(cxs[0],Math.round((best.y0+best.y1)/2));
  const okAt=Y=>cxs.some(X=>{const c=px(X,Y);return Math.abs(c[0]-ref[0])+Math.abs(c[1]-ref[1])+Math.abs(c[2]-ref[2])<45;});
  while(best.y0>0&&okAt(best.y0-1))best.y0--;
  while(best.y1<h-1&&okAt(best.y1+1))best.y1++;
  const pad=0;
  return{x:Math.max(0,(best.x0-pad)/s),y:Math.max(0,(best.y0-pad)/s),
    w:Math.min(cv.width,(best.x1-best.x0+1+2*pad)/s),h:Math.min(cv.height,(best.y1-best.y0+1+2*pad)/s)};
}

/* ---------- impressão digital (forma + cor + proporção) ---------- */
/* Desenha a região sobre a cor de fundo numa grade pequena e mede
   quanto cada ponto difere do fundo. */
function irFeat(srcCv,sx,sy,sw,sh,bg){
  const mid=irCanvas(IR_GW*4,IR_GH*4),mx=mid.getContext("2d");
  mx.fillStyle=irHex(bg);mx.fillRect(0,0,mid.width,mid.height);mx.imageSmoothingQuality="high";
  mx.drawImage(srcCv,sx,sy,sw,sh,0,0,mid.width,mid.height);
  const sm=irCanvas(IR_GW,IR_GH),sx2=irCtx(sm);sx2.imageSmoothingQuality="high";sx2.drawImage(mid,0,0,IR_GW,IR_GH);
  const d=sx2.getImageData(0,0,IR_GW,IR_GH).data,n=IR_GW*IR_GH,v=new Float32Array(n);
  let cr=0,cg=0,cb=0,cw=0,mean=0;
  for(let i=0;i<n;i++){const r=d[i*4],g=d[i*4+1],b=d[i*4+2],k=irDist(r,g,b,bg)/441;v[i]=k;mean+=k;
    if(k>.12){cr+=r*k;cg+=g*k;cb+=b*k;cw+=k;}}
  /* perfil por coluna (ajuda a ler palavras) */
  const cp=new Float32Array(IR_GW);for(let i=0;i<n;i++)cp[i%IR_GW]+=v[i];
  const norm=a=>{let m=0;for(const x of a)m+=x;m/=a.length;let q=0;for(let i=0;i<a.length;i++){a[i]-=m;q+=a[i]*a[i];}q=Math.sqrt(q)||1;for(let i=0;i<a.length;i++)a[i]/=q;};
  mean/=n;for(let i=0;i<n;i++)v[i]-=mean;norm(v);norm(cp);
  return{v,cp,ar:sw/Math.max(1,sh),col:cw>.5?[cr/cw,cg/cw,cb/cw]:null};
}
function irScore(a,b,useColor=true){
  let ncc=0;for(let i=0;i<a.v.length;i++)ncc+=a.v[i]*b.v[i];
  const ar=Math.exp(-Math.abs(Math.log(a.ar/b.ar))*1.5);
  if(!useColor){let nc=0;for(let i=0;i<a.cp.length;i++)nc+=a.cp[i]*b.cp[i];return .45*Math.max(0,ncc)+.30*Math.max(0,nc)+.25*ar;}
  const col=a.col&&b.col?1-Math.min(1,irDist(a.col[0],a.col[1],a.col[2],b.col)/200):.5;
  return .62*Math.max(0,ncc)+.18*ar+.20*col;
}

/* Logos da biblioteca já recortados (cache por endereço) */
const irTrimCache=new Map();
async function irTrimmed(src){
  if(irTrimCache.has(src))return irTrimCache.get(src);
  const p=(async()=>{const im=await irLoadImage(src);const s=Math.min(1,600/Math.max(im.naturalWidth,im.naturalHeight));
    const c=irCanvas(im.naturalWidth*s,im.naturalHeight*s),x=irCtx(c);x.drawImage(im,0,0,c.width,c.height);
    const d=x.getImageData(0,0,c.width,c.height).data;let x0=c.width,y0=c.height,x1=-1,y1=-1;
    for(let y=0;y<c.height;y++)for(let xx=0;xx<c.width;xx++)if(d[(y*c.width+xx)*4+3]>24){if(xx<x0)x0=xx;if(xx>x1)x1=xx;if(y<y0)y0=y;if(y>y1)y1=y;}
    return x1<0?null:{c,x:x0,y:y0,w:x1-x0+1,h:y1-y0+1};})().catch(()=>null);
  irTrimCache.set(src,p);return p;
}
async function irLibFeats(bg){
  const out=[];
  for(const l of lib.values()){if(!l.src||l.pending)continue;const t=await irTrimmed(l.src);if(!t)continue;
    out.push({id:l.id,name:l.name,ar:t.w/t.h,f:irFeat(t.c,t.x,t.y,t.w,t.h,bg)});}
  return out;
}
function irRank(f,libF){return libF.map(L=>({id:L.id,score:irScore(f,L.f)})).sort((a,b)=>b.score-a.score);}

/* Título: compara com os títulos conhecidos desenhados em Montserrat */
const irTitleCache=new Map();
function irTitleFeat(lines,upper,align,wt){
  const key=lines.join("|")+(upper?"U":"")+align+wt;if(irTitleCache.has(key))return irTitleCache.get(key);
  const fs=40,lh=fs*1.2,c=irCanvas(1400,lh*lines.length+20),x=c.getContext("2d");
  x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.fillStyle="#2a2a2a";x.font=wt+" "+fs+"px "+FONT;x.textBaseline="middle";
  try{x.letterSpacing=upper?(fs*.08)+"px":"0px";}catch(e){}
  x.textAlign=align==="center"?"center":"left";
  lines.forEach((t,i)=>x.fillText(upper?t.toLocaleUpperCase("pt-BR"):t,align==="center"?700:10,10+lh*(i+.5)));
  const d=irCtx(c).getImageData(0,0,c.width,c.height).data;let x0=c.width,y0=c.height,x1=-1,y1=-1;
  for(let y=0;y<c.height;y++)for(let xx=0;xx<c.width;xx++){const i=(y*c.width+xx)*4;if(d[i]<160){if(xx<x0)x0=xx;if(xx>x1)x1=xx;if(y<y0)y0=y;if(y>y1)y1=y;}}
  const f=x1<0?null:irFeat(c,x0,y0,x1-x0+1,y1-y0+1,[255,255,255]);irTitleCache.set(key,f);return f;
}
function irReadTitle(f,nLines,align,prior){
  let best={t:"",upper:false,score:0};
  for(const t of IR_TITLES){
    const words=t.split(" ");const splits=nLines>=2?words.slice(1).map((_,i)=>[words.slice(0,i+1).join(" "),words.slice(i+1).join(" ")]):[[t]];
    if(nLines>=2&&!splits.length)continue;
    for(const up of[false,true])for(const lines of splits)for(const wt of[400,600]){const g=irTitleFeat(lines,up,align,wt);if(!g)continue;
      /* leve preferência pelo título mais comum naquela posição */
      const sc=irScore(f,g,false)+(prior&&prior.includes(t)?.04:0);if(sc>best.score)best={t,upper:up,score:sc};}
  }
  return best;
}

/* ---------- 2–4. Análise da caixa ---------- */
function irAnalyze(src,box){
  let sc=IR_WORK_H/box.h;if(box.w*sc>2600)sc=2600/box.w;
  const W=Math.round(box.w*sc),H=Math.round(box.h*sc);
  /* cor de fundo: margens de cima e de baixo, no meio da largura */
  const raw=irCanvas(W,H),rx=irCtx(raw);rx.drawImage(src,box.x,box.y,box.w,box.h,0,0,W,H);
  const rd=rx.getImageData(0,0,W,H).data;const R=[],G=[],B=[];let transp=0,tot=0;
  [2,3,4,H-5,H-4,H-3].forEach(y=>{if(y<0||y>=H)return;for(let x=Math.round(W*.25);x<W*.75;x++){const i=(y*W+x)*4;tot++;if(rd[i+3]<128){transp++;continue;}R.push(rd[i]);G.push(rd[i+1]);B.push(rd[i+2]);}});
  const bg=transp>tot*.5||!R.length?[255,255,255]:[irMedian(R),irMedian(G),irMedian(B)];
  /* imagem de trabalho já sobre o fundo (transparência vira fundo) */
  const wc=irCanvas(W,H),wx=irCtx(wc);wx.fillStyle=irHex(bg);wx.fillRect(0,0,W,H);wx.drawImage(raw,0,0);
  const d=wx.getImageData(0,0,W,H).data;
  /* arredondamento: recuo da borda 3 px abaixo do topo */
  let ins=0;for(let x=0;x<W/2;x++){const i=(3*W+x)*4;if(rd[i+3]>128&&irDist(rd[i],rd[i+1],rd[i+2],bg)<40)break;ins++;}
  /* também mede descendo pela lateral (vale quando o topo da caixa ficou cortado) */
  let insV=0;for(let y=0;y<H/2;y++){const i=(y*W+3)*4;if(rd[i+3]>128&&irDist(rd[i],rd[i+1],rd[i+2],bg)<40)break;insV++;}
  const est=v=>v>0?(v+3)+Math.sqrt(6*v):0;
  const rad=transp>tot*.5?0:clamp(Math.max(est(ins),est(insV)),0,H/2);
  const m=2,inside=(x,y)=>{if(x<m||y<m||x>W-1-m||y>H-1-m)return false;const r=rad;if(r<=m)return true;
    const cx=x<r?r:x>W-1-r?W-1-r:x,cy=y<r?r:y>H-1-r?H-1-r:y;return(x-cx)**2+(y-cy)**2<=(r-m)**2;};
  /* máscara de “tinta” */
  const ink=new Uint8Array(W*H),col=new Uint32Array(W),row=new Uint32Array(H);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(!inside(x,y))continue;const i=(y*W+x)*4;
    if(irDist(d[i],d[i+1],d[i+2],bg)>48)ink[y*W+x]=1;}
  /* tira faixas finas grudadas na borda (sobra do fundo de fora da caixa) */
  const seen=new Uint8Array(W*H),stack=[];
  const fill=(sx,sy)=>{const pts=[];stack.push(sy*W+sx);seen[sy*W+sx]=1;let x0=sx,x1=sx,y0=sy,y1=sy;
    while(stack.length){const p=stack.pop();pts.push(p);const x=p%W,y=(p-x)/W;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;
      for(const q of[p-1,p+1,p-W,p+W]){if(q<0||q>=W*H||seen[q]||!ink[q])continue;if((q%W===0&&x===W-1)||(x===0&&q%W===W-1))continue;seen[q]=1;stack.push(q);}}
    return{pts,w:x1-x0+1,h:y1-y0+1};};

  /* pontos colados na borda útil (a máscara já corta 2 px) */
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(!ink[y*W+x]||seen[y*W+x])continue;
    let border=false;for(const [dx,dy] of[[-1,0],[1,0],[0,-1],[0,1]]){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=W||Y>=H||!inside(X,Y)){border=true;break;}}
    if(!border)continue;const c=fill(x,y);if(c.h<=H*.12||c.w<=W*.03&&c.h>=H*.5&&(c.pts[0]%W<W*.05||c.pts[0]%W>W*.95))c.pts.forEach(p=>ink[p]=0);}
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(ink[y*W+x]){col[x]++;row[y]++;}
  const blobsIn=(ya,yb,G)=>{
    const cc=new Uint32Array(W);for(let y=ya;y<=yb;y++)for(let x=0;x<W;x++)if(ink[y*W+x])cc[x]++;
    const runs=[];let s=-1,last=-99;
    for(let x=0;x<W;x++){if(cc[x]){if(s<0||x-last>G){if(s>=0)runs.push([s,last]);s=x;}last=x;}}
    if(s>=0)runs.push([s,last]);
    return runs.map(([x0,x1])=>{let y0=H,y1=-1,n=0,cr=0,cg=0,cb=0,cn=0,ch=0;
      for(let y=ya;y<=yb;y++)for(let x=x0;x<=x1;x++)if(ink[y*W+x]){if(y<y0)y0=y;if(y>y1)y1=y;n++;const i=(y*W+x)*4;
        ch+=Math.max(d[i],d[i+1],d[i+2])-Math.min(d[i],d[i+1],d[i+2]);
        if(irDist(d[i],d[i+1],d[i+2],bg)>110){cr+=d[i];cg+=d[i+1];cb+=d[i+2];cn++;}}
      return{x0,x1,y0,y1,w:x1-x0+1,h:y1-y0+1,n,chroma:n?ch/n:0,color:cn?[cr/cn,cg/cn,cb/cn]:null};}).filter(b=>b.n>=6);
  };
  /* título acima? uma faixa curta de texto separada do resto */
  const bands=[];let s=-1,last=-9;
  for(let y=0;y<H;y++){if(row[y]){if(s<0||y-last>2){if(s>=0)bands.push([s,last]);s=y;}last=y;}}
  if(s>=0)bands.push([s,last]);
  let above=false,topBand=null;
  if(bands.length>=2){const span=bands[bands.length-1][1]-bands[0][0]+1,b0=bands[0];
    if(b0[1]-b0[0]+1<span*.32&&bands[1][0]-b0[1]>=3){
      const tb=blobsIn(b0[0],b0[1],Math.round(H*.08));
      if(tb.length&&tb.every(b=>b.chroma<40))above=true,topBand=b0;}}
  const logoY0=above?bands[1][0]:0,logoY1=H-1;
  const blobs=blobsIn(logoY0,logoY1,Math.max(4,Math.round(H*.07)));
  const titleBlobs=above?blobsIn(topBand[0],topBand[1],Math.round(H*.08)):[];
  const innerH=H-2*m;
  const dividers=[],marks=[];
  blobs.forEach(b=>{if(b.w<=Math.max(3,H*.045)&&b.h>=innerH*.4)dividers.push(b);else marks.push(b);});
  /* título acima: as linhas atravessam título e logos; procura na altura toda */
  if(above){const thin=b=>b.w<=Math.max(3,H*.045)&&b.h>=innerH*.4;
    blobsIn(0,H-1,2).filter(thin).forEach(dv=>{if(!dividers.some(x=>Math.abs(x.x0-dv.x0)<4))dividers.push(dv);});
    for(let k=marks.length-1;k>=0;k--){const b=marks[k];if(b.w<=Math.max(3,H*.045)&&dividers.some(dv=>Math.abs(dv.x0-b.x0)<4))marks.splice(k,1);}}
  return{W,H,sc,bg,rad,wc,ink,above,titleBlobs,dividers,marks,box};
}

function irLinesOf(A,b){let n=0,inRun=false;for(let y=b.y0;y<=b.y1;y++){let has=false;for(let x=b.x0;x<=b.x1&&!has;x++)if(A.ink[y*A.W+x])has=true;
  if(has&&!inRun)n++;inRun=has;}return n;}

/* Monta as seções a partir da análise */
async function irBuild(A){
  const libF=await irLibFeats(A.bg);
  const featOf=b=>irFeat(A.wc,b.x0,b.y0,b.w,b.h,A.bg);
  const union=list=>{const x0=Math.min(...list.map(b=>b.x0)),x1=Math.max(...list.map(b=>b.x1)),y0=Math.min(...list.map(b=>b.y0)),y1=Math.max(...list.map(b=>b.y1));
    return{x0,x1,y0,y1,w:x1-x0+1,h:y1-y0+1,n:list.reduce((a,b)=>a+b.n,0),chroma:list.reduce((a,b)=>a+b.chroma*b.n,0)/Math.max(1,list.reduce((a,b)=>a+b.n,0)),color:list.find(b=>b.color)?.color||null};};
  const innerH=A.H-4;
  /* sequência de elementos da esquerda para a direita */
  const marks=A.marks.slice().sort((a,b)=>a.x0-b.x0);
  const els=[];let i=0;
  while(i<marks.length){
    let best=null;
    for(let k=1;k<=3&&i+k-1<marks.length;k++){
      const part=marks.slice(i,i+k);if(k>1&&part[k-1].x0-part[k-2].x1>A.H*.6)break;
      const u=union(part),rank=irRank(featOf(u),libF);if(!rank.length)break;
      const sc=rank[0].score;if(!best||sc>best.score+(k>1?.015:0)||(k>1&&sc>=best.score-.015&&sc>=IR_MATCH))best={k,u,rank,score:sc};
    }
    if(best&&best.score>=IR_MATCH){els.push({kind:"logo",b:best.u,ref:best.rank[0].id,score:best.score,cands:best.rank.slice(0,6)});i+=best.k;continue;}
    const b=marks[i],rank=best?best.rank:[];
    const textish=!A.above&&b.chroma<40&&b.h<=innerH*.6&&b.w<A.W*.3;
    if(textish){const f=featOf(b);const nl=irLinesOf(A,b);const nT=els.filter(x=>x.kind==="title").length;
      const rt=irReadTitle(f,nl,"left",nT?["Patrocínio","Apoio educacional","Apoio"]:["Realização"]);
      els.push({kind:"title",b,text:rt.score>=.55?rt.t:"",upper:rt.upper,score:rt.score,color:b.color});i++;continue;}
    /* desconhecido: junta pedaços próximos que também não são títulos */
    let j=i+1;const parts=[b];
    while(j<marks.length&&marks[j].x0-parts[parts.length-1].x1<=A.H*.16&&!(marks[j].chroma<40&&marks[j].h<=innerH*.6&&marks[j].w<A.W*.3&&!A.above)){parts.push(marks[j]);j++;}
    const u=union(parts);const r2=irRank(featOf(u),libF);
    els.push({kind:"unknown",b:u,cands:r2.slice(0,6),score:r2[0]?r2[0].score:0});i=j;
  }
  A.dividers.forEach(b=>els.push({kind:"div",b}));
  els.sort((a,b)=>a.b.x0-b.b.x0);

  /* seções */
  const secs=[];
  if(A.above){
    const titles=A.titleBlobs.slice().sort((a,b)=>a.x0-b.x0).map((b,k)=>{const f=irFeat(A.wc,b.x0,b.y0,b.w,b.h,A.bg);const rt=irReadTitle(f,irLinesOf(A,b),"center",k?["Patrocínio","Apoio educacional","Apoio"]:["Realização"]);return{b,text:rt.score>=.55?rt.t:"",upper:rt.upper,color:b.color};});
    titles.forEach(t=>secs.push({title:t.text,raw:t,items:[]}));
    const bounds=titles.slice(1).map((t,k)=>(titles[k].b.x1+t.b.x0)/2);
    els.filter(e=>e.kind==="logo"||e.kind==="unknown").forEach(e=>{const cx=(e.b.x0+e.b.x1)/2;let k=bounds.findIndex(x=>cx<x);if(k<0)k=bounds.length;
      if(!secs[k])secs[k]={title:"",items:[]};secs[k].items.push(e);});
  }else{
    let cur=null;
    els.forEach(e=>{
      if(e.kind==="div"){cur=null;return;}
      if(e.kind==="title"){if(!cur||cur.hasTitle||cur.items.length){cur={title:"",items:[]};secs.push(cur);}cur.title=e.text;cur.hasTitle=true;cur.raw=e;return;}
      if(!cur){cur={title:"",items:[]};secs.push(cur);}cur.items.push(e);});
  }
  /* títulos que não deu para ler: nomes mais comuns pela posição */
  const deflt=secs.length===1?["Realização"]:secs.length===2?["Realização","Apoio educacional"]:["Realização","Patrocínio","Apoio educacional"];
  secs.forEach((s,k)=>{if(s.raw&&!s.title)s.title=deflt[k]||("Seção "+(k+1));});
  /* tamanho relativo de cada logo */
  const S={...FDEF,...state.footer.settings};
  const ratios=[];
  secs.forEach(s=>s.items.forEach(e=>{const ar=e.b.w/e.b.h;let h=S.logoH,w=h*ar;if(w>S.maxW){w=S.maxW;h=w/ar;}e.ratio=e.b.h/h;ratios.push(e.ratio);}));
  const med=irMedian(ratios)||1;
  secs.forEach(s=>s.items.forEach(e=>{e.scale=clamp(Math.round(e.ratio/med*10)/10,.5,2);if(Math.abs(e.scale-1)<.2)e.scale=1;}));
  /* estado de revisão */
  secs.forEach(s=>s.items.forEach(e=>{
    if(e.kind==="logo"){e.mode="lib";e.pick=e.ref;}
    else{e.mode="later";e.name="";e.group="farma";e.pick=null;}
    e.keep=true;}));
  /* ajustes do rodapé */
  const anyTitle=secs.some(s=>s.raw);
  const tcol=secs.map(s=>s.raw&&s.raw.color).filter(Boolean);
  const dcol=A.dividers.map(b=>b.color).filter(Boolean);
  const near=c=>c.every(v=>v>=246)?[255,255,255]:c;
  A.settings={
    layout:anyTitle?(A.above?"row":"inline"):state.footer.settings.layout,
    bg:irHex(near(A.bg)),
    titleColor:tcol.length?irHex(tcol[0]):undefined,
    upper:secs.some(s=>s.raw&&s.raw.upper),
    lineColor:dcol.length?irHex(dcol[0]):undefined,
    lineW:A.dividers.length?Math.max(1,state.footer.settings.lineW||1):(secs.length>1&&!A.above?0:undefined),
    radRatio:A.rad/A.H
  };
  return secs;
}

/* Recorte de um elemento direto da imagem original, com o fundo
   removido (vira PNG transparente) */
async function irCropDataUrl(A,b){
  const k=1/A.sc,pad=2;
  const sx=A.box.x+(b.x0-pad)*k,sy=A.box.y+(b.y0-pad)*k,sw=(b.w+2*pad)*k,sh=(b.h+2*pad)*k;
  const s=Math.min(1,900/sw);const c=irCanvas(sw*s,sh*s),x=irCtx(c);
  x.fillStyle=irHex(A.bg);x.fillRect(0,0,c.width,c.height);
  x.imageSmoothingQuality="high";x.drawImage(ir.src,sx,sy,sw,sh,0,0,c.width,c.height);
  const id=x.getImageData(0,0,c.width,c.height),d=id.data,bg=A.bg;
  let x0=c.width,y0=c.height,x1=-1,y1=-1;
  for(let y=0;y<c.height;y++)for(let xx=0;xx<c.width;xx++){const i=(y*c.width+xx)*4;
    const a=clamp((irDist(d[i],d[i+1],d[i+2],bg)-18)/50,0,1);
    if(a>0&&a<1)for(let q=0;q<3;q++)d[i+q]=clamp((d[i+q]-bg[q]*(1-a))/a,0,255);
    d[i+3]=Math.round(a*255);if(a>.05){if(xx<x0)x0=xx;if(xx>x1)x1=xx;if(y<y0)y0=y;if(y>y1)y1=y;}}
  x.putImageData(id,0,0);if(x1<0)return null;
  const o=irCanvas(x1-x0+1,y1-y0+1);o.getContext("2d").drawImage(c,x0,y0,o.width,o.height,0,0,o.width,o.height);
  return o.toDataURL("image/png");
}

/* ---------- Interface ---------- */
async function irRun(){
  if(!ir.src||!ir.box)return;
  $("irStatus").textContent="Analisando o rodapé…";$("irApply").disabled=true;ir.busy=true;
  try{
    await fontsReady();
    const A=irAnalyze(ir.src,ir.box);ir.res=A;
    ir.sections=await irBuild(A);
    for(const s of ir.sections)for(const e of s.items)if(e.kind==="unknown")e.crop=await irCropDataUrl(A,e.b);
    irDraw();irRenderReview();
  }catch(e){console.error(e);$("irStatus").textContent="Não foi possível analisar essa imagem. Tente marcar a área do rodapé arrastando sobre ela.";}
  finally{ir.busy=false;}
}
function irDraw(){
  const cv=$("irCv");if(!ir.src)return;
  const maxW=Math.min(900,cv.parentElement.clientWidth||900);
  /* mostra a caixa com uma folga em volta */
  const bx=ir.box||{x:0,y:0,w:ir.src.width,h:ir.src.height};
  const padY=bx.h*1.2,padX=bx.w*.04;
  const vx=Math.max(0,bx.x-padX),vy=Math.max(0,bx.y-padY),vw=Math.min(ir.src.width-vx,bx.w+2*padX),vh=Math.min(ir.src.height-vy,bx.h+2*padY);
  ir.view=ir.full?{x:0,y:0,w:ir.src.width,h:ir.src.height}:{x:vx,y:vy,w:vw,h:vh};
  const V=ir.view,s=maxW/V.w;cv.width=Math.round(V.w*s);cv.height=Math.round(V.h*s);ir.vs=s;
  const x=cv.getContext("2d");x.clearRect(0,0,cv.width,cv.height);x.drawImage(ir.src,V.x,V.y,V.w,V.h,0,0,cv.width,cv.height);
  const toV=(X,Y)=>[(X-V.x)*s,(Y-V.y)*s];
  if(ir.box){const [a,b]=toV(ir.box.x,ir.box.y);x.strokeStyle="#563f99";x.lineWidth=2;x.setLineDash([6,4]);x.strokeRect(a,b,ir.box.w*s,ir.box.h*s);x.setLineDash([]);}
  const A=ir.res;if(!A||ir.drag)return;
  const k=1/A.sc;
  const rect=(b,color)=>{const [a,c]=toV(A.box.x+b.x0*k,A.box.y+b.y0*k);x.strokeStyle=color;x.lineWidth=2;x.strokeRect(a-1,c-1,b.w*k*s+2,b.h*k*s+2);};
  ir.sections.forEach(sec=>{if(sec.raw)rect(sec.raw.b,"#7f7f7f");sec.items.forEach(e=>{if(e.keep)rect(e.b,e.mode==="lib"?"#1f9d55":"#e08a00");});});
}
function irThumb(src){const t=document.createElement("div");t.className="ir-th checker";if(src){const im=document.createElement("img");im.src=src;im.alt="";t.append(im);}return t;}
function irRenderReview(){
  const box=$("irSecs");box.textContent="";
  let ok=0,miss=0;
  ir.sections.forEach((sec,si)=>{
    const card=document.createElement("section");card.className="ir-sec";
    const top=document.createElement("div");top.className="ir-sec-top";
    const inp=document.createElement("input");inp.className="txt";inp.value=sec.title;inp.placeholder="Título (opcional)";inp.setAttribute("aria-label","Título da seção "+(si+1));
    inp.addEventListener("input",()=>sec.title=inp.value);
    top.append(inp,mkIco("×","Ignorar esta seção",()=>{ir.sections.splice(si,1);irRenderReview();irDraw();},false,"del"));
    const row=document.createElement("div");row.className="ir-items";
    if(!sec.items.length){const n=document.createElement("p");n.className="note";n.textContent="Nenhum logo nesta seção.";row.append(n);}
    sec.items.forEach((e,ei)=>{
      const it=document.createElement("div");it.className="ir-item "+(e.mode==="lib"?"ok":"miss");
      const l=e.mode==="lib"?lib.get(e.pick):null;
      it.append(irThumb(l?l.src:e.crop));
      if(e.mode==="lib")ok++;else miss++;
      const chip=document.createElement("span");chip.className="ir-chip";chip.textContent=e.mode==="lib"?(e.kind==="logo"&&e.pick===e.ref?"Reconhecido":"Escolhido"):"Não encontrado";it.append(chip);
      /* escolher entre os mais parecidos da biblioteca */
      const sel=document.createElement("select");sel.setAttribute("aria-label","Logo");
      const add=(v,t)=>{const o=document.createElement("option");o.value=v;o.textContent=t;sel.append(o);};
      const ids=new Set();(e.cands||[]).forEach(c=>{const L=lib.get(c.id);if(L&&!ids.has(c.id)){ids.add(c.id);add(c.id,L.name);}});
      if(e.pick&&!ids.has(e.pick)){const L=lib.get(e.pick);if(L)add(e.pick,L.name);}
      add("__other","Outro da biblioteca…");add("__new","Não está na biblioteca");
      sel.value=e.mode==="lib"?e.pick:"__new";
      sel.addEventListener("change",()=>{
        if(sel.value==="__other"){irPickFromLib(e);sel.value=e.mode==="lib"?e.pick:"__new";return;}
        if(sel.value==="__new"){e.mode="later";}else{e.mode="lib";e.pick=sel.value;}
        if(e.mode!=="lib"&&!e.crop)irCropDataUrl(ir.res,e.b).then(u=>{e.crop=u;irRenderReview();});
        irRenderReview();irDraw();});
      it.append(sel);
      if(e.mode!=="lib"){
        const nm=document.createElement("input");nm.className="txt";nm.placeholder="Nome do logo";nm.value=e.name||"";nm.setAttribute("aria-label","Nome do logo");
        nm.addEventListener("input",()=>e.name=nm.value);
        const gr=document.createElement("select");gr.setAttribute("aria-label","Categoria");
        [["farma","Farmacêuticas"],["grupo","Grupo"]].forEach(([v,t])=>{const o=document.createElement("option");o.value=v;o.textContent=t;gr.append(o);});
        gr.value=e.group;gr.addEventListener("change",()=>e.group=gr.value);
        const seg=document.createElement("div");seg.className="seg ir-seg";
        [["now","Importar agora"],["later","Importar depois"]].forEach(([v,t])=>{const b=document.createElement("button");b.type="button";b.textContent=t;
          b.setAttribute("aria-pressed",e.mode===v?"true":"false");b.addEventListener("click",()=>{e.mode=v;irRenderReview();});seg.append(b);});
        it.append(nm,gr,seg);
      }
      const sc=document.createElement("div");sc.className="ir-scale";
      const lab=document.createElement("span");lab.className="note";lab.textContent="Tamanho "+Math.round(e.scale*100)+"%";
      sc.append(mkIco("−","Diminuir",()=>{e.scale=clamp(Math.round((e.scale-.1)*10)/10,.4,2);lab.textContent="Tamanho "+Math.round(e.scale*100)+"%";}),lab,
        mkIco("+","Aumentar",()=>{e.scale=clamp(Math.round((e.scale+.1)*10)/10,.4,2);lab.textContent="Tamanho "+Math.round(e.scale*100)+"%";}),
        mkIco("×","Ignorar este logo",()=>{sec.items.splice(ei,1);irRenderReview();irDraw();},false,"del"));
      it.append(sc);
      row.append(it);
    });
    card.append(top,row);box.append(card);
  });
  const n=ir.sections.reduce((a,s)=>a+s.items.length,0);
  $("irStatus").textContent=!n?"Nenhum logo encontrado. Arraste sobre a imagem para marcar só a área do rodapé."
    :ok+(ok===1?" logo reconhecido":" logos reconhecidos")+(miss?" · "+miss+(miss===1?" não encontrado":" não encontrados"):"")+". Confira antes de recriar.";
  $("irApply").disabled=!n;
}
function irPickFromLib(e){
  openPick("Escolher logo da biblioteca",()=>{
    const g=$("pickGrid");g.textContent="";
    const items=libItems(pickFilter,$("pickQ").value).filter(l=>l.src&&!l.pending);
    if(!items.length){emptyPick(g,"Nenhum logo com esse nome.");return;}
    items.forEach(l=>g.append(logoTile(l,{onPick:()=>{e.mode="lib";e.pick=l.id;e.cands=[{id:l.id,score:1},...(e.cands||[])];closeDlg($("pickDlg"));irRenderReview();irDraw();},draggable:false})));
  },true);
}

/* ---------- Aplicar no rodapé ---------- */
async function irApply(){
  const A=ir.res;if(!A)return;
  const queue=[];
  const sections=[];
  for(const sec of ir.sections){
    const out={id:"s"+uid(),title:sec.title.trim(),logos:[]};
    for(const e of sec.items){
      if(e.mode==="lib"){out.logos.push({ref:e.pick,scale:e.scale});continue;}
      /* não encontrado: vira um logo provisório (recorte) marcado “Pendente” */
      const url=e.crop||await irCropDataUrl(A,e.b);if(!url)continue;
      const name=(e.name||"").trim()||"Logo pendente "+(localLogos.filter(d=>d.pending).length+1);
      const id="p_"+uid();localLogos.push({id,name,group:e.group,dataUrl:url,pending:true});
      out.logos.push({ref:id,scale:e.scale});
      if(e.mode==="now")queue.push(id);
    }
    sections.push(out);
  }
  const ok=saveLocalLogos();
  const F=state.footer,S=A.settings;
  F.sections=sections;F.active=sections[0]&&sections[0].id;F.useImport=false;F.importSrc=null;
  F.settings.layout=S.layout;F.settings.bg=S.bg;F.settings.upper=!!S.upper;
  if(S.titleColor)F.settings.titleColor=S.titleColor;if(S.lineColor)F.settings.lineColor=S.lineColor;if(S.lineW!==undefined)F.settings.lineW=S.lineW;
  libChanged();syncFtSettings();footerChanged(true);
  /* arredondamento proporcional à altura do rodapé recriado */
  footerDirty=true;const L=footerLayout();
  if(L){F.settings.radius=S.radRatio>=.45?100:clamp(Math.round(S.radRatio*L.H),0,100);syncFtSettings();footerChanged(false);}
  closeDlg($("irDlg"));
  if(state.tab!=="foot")showTab("foot");
  const pend=sections.reduce((a,s)=>a+s.logos.filter(l=>l.ref.startsWith("p_")).length,0);
  toast("Rodapé recriado"+(pend?" · "+pend+(pend===1?" logo pendente":" logos pendentes")+" (marcados na biblioteca)":"")+(ok?"":" · armazenamento do navegador cheio"),5000);
  irImportQueue(queue);
}
/* “Importar agora”: abre o envio de cada logo, um depois do outro */
function irImportQueue(q){
  const id=q.shift();if(!id)return;
  const l=lib.get(id);if(!l){irImportQueue(q);return;}
  irOpenPendingUpload(l);
  $("upDlg").addEventListener("close",()=>setTimeout(()=>irImportQueue(q),80),{once:true});
}
function irOpenPendingUpload(l){
  openUpload({group:l.group,name:l.name.startsWith("Logo pendente")?"":l.name,pendingId:l.id,presetUrl:l.src,onDone:newId=>irResolvePending(l.id,newId)});
}
/* Troca o logo provisório pelo logo importado em todo o rodapé */
function irResolvePending(pid,newId){
  if(!newId||newId===pid)return;
  state.footer.sections.forEach(s=>s.logos.forEach(it=>{if(it.ref===pid)it.ref=newId;}));

  localLogos=localLogos.filter(d=>d.id!==pid);saveLocalLogos();
  libChanged();footerChanged(true);
}

/* ---------- Arrastar para marcar a área ---------- */
function irWire(){
  const dlg=$("irDlg");
  $("ftImportBtn").addEventListener("click",irOpen);
  $("irX").addEventListener("click",()=>closeDlg(dlg));$("irCancel").addEventListener("click",()=>closeDlg(dlg));
  wireDrop($("irDrop"),$("irFile"),irTakeFile);
  $("irSwap").addEventListener("click",()=>$("irFile").click());
  $("irFull").addEventListener("click",()=>{ir.full=!ir.full;$("irFull").textContent=ir.full?"Aproximar do rodapé":"Ver imagem inteira";irDraw();});
  $("irApply").addEventListener("click",()=>irApply().catch(e=>{console.error(e);toast("Não foi possível recriar o rodapé.",4000);}));
  const cv=$("irCv");
  const pt=e=>{const r=cv.getBoundingClientRect(),V=ir.view;return{x:V.x+(e.clientX-r.left)/r.width*V.w,y:V.y+(e.clientY-r.top)/r.height*V.h};};
  cv.addEventListener("pointerdown",e=>{if(!ir.src||ir.busy)return;ir.drag={a:pt(e),old:ir.box};cv.setPointerCapture(e.pointerId);});
  cv.addEventListener("pointermove",e=>{if(!ir.drag)return;const p=pt(e),a=ir.drag.a;
    ir.box={x:Math.max(0,Math.min(a.x,p.x)),y:Math.max(0,Math.min(a.y,p.y)),w:Math.abs(p.x-a.x),h:Math.abs(p.y-a.y)};irDraw();});
  cv.addEventListener("pointerup",()=>{if(!ir.drag)return;const old=ir.drag.old;ir.drag=null;
    if(!ir.box||ir.box.w<20||ir.box.h<10){ir.box=old;irDraw();return;}
    ir.full=false;$("irFull").textContent="Ver imagem inteira";irRun();});
  window.addEventListener("resize",()=>{if(dlg.open)irDraw();});
}
function irOpen(){
  ir.src=null;ir.box=null;ir.res=null;ir.sections=[];ir.full=false;
  $("irDrop").hidden=false;$("irWork").hidden=true;$("irSecs").textContent="";$("irStatus").textContent="";$("irApply").disabled=true;
  openDlg($("irDlg"));
}
async function irTakeFile(file){
  if(!/^image\//.test(file.type)){toast("Use uma imagem PNG, JPG ou WEBP.");return;}
  try{
    ir.src=await irFileCanvas(file);ir.box=irDetectBox(ir.src);ir.res=null;ir.sections=[];ir.full=false;
    $("irDrop").hidden=true;$("irWork").hidden=false;$("irFull").textContent="Ver imagem inteira";
    irDraw();await irRun();
  }catch(e){console.error(e);toast("Não foi possível ler essa imagem.",4000);}
}
irWire();
