/* VIVABIOLOGY · Media soal (dipakai E-Module dan Portal Guru)
   - Stimulus soal: gambar dan/atau tabel yang dimasukkan guru secara manual.
   - Pilihan jawaban: teks, gambar (foto, diagram, grafik), atau tabel.
   - Tombol "Buat model 3D": gambar/tabel milik guru ditampilkan sebagai model 3D relief yang dapat diputar
     (bagian gambar yang berbeda dari latar dibuat timbul). Semua model memakai satu konteks WebGL bersama
     sehingga tetap ringan walaupun satu halaman memuat banyak soal.
   Data soal: q.img (gambar stimulus), q.ia (keterangan gambar), q.stbl (tabel stimulus, teks), q.s3d (stimulus 3D),
   q.om = [{img, tbl, d3, auto}, …] media untuk pilihan A–E (auto = teks pilihan dibuat otomatis, dipakai sebagai keterangan). */
(function(){'use strict';
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LT='ABCDE';
/* ---------- tabel: baris per baris, sel dipisah "|" atau tab; baris pertama = judul kolom ---------- */
function parseTbl(t){let rows=String(t||'').split(/\r?\n/).map(r=>r.trim()).filter(Boolean).map(r=>{const tab=r.includes('\t')&&!r.includes('|');r=r.replace(/^\|/,'').replace(/\|$/,'');return (tab?r.split('\t'):r.split('|')).map(c=>c.trim());});
  rows=rows.filter(r=>!r.every(c=>/^:?-{2,}:?$/.test(c)));const head=rows.length>1?rows.shift():null;return {head,rows};}
function tblHtml(t,cap){const T=parseTbl(t);if(!T.rows.length&&!T.head)return '';const n=Math.max(T.head?T.head.length:0,...T.rows.map(r=>r.length));const pad=r=>{r=r.slice();while(r.length<n)r.push('');return r;};
  return '<div class="vm-tblw"><table class="vm-tbl">'+(cap?'<caption>'+E(cap)+'</caption>':'')+(T.head?'<thead><tr>'+pad(T.head).map(c=>'<th scope="col">'+E(c)+'</th>').join('')+'</tr></thead>':'')+'<tbody>'+T.rows.map(r=>'<tr>'+pad(r).map(c=>'<td>'+E(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';}
function tblCanvas(t){const T=parseTbl(t),all=(T.head?[T.head]:[]).concat(T.rows),n=Math.max(1,...all.map(r=>r.length));const c=document.createElement('canvas'),x=c.getContext('2d');const F=30,P=18,RH=F+P*1.4;
  x.font='600 '+F+'px system-ui,Segoe UI,Arial,sans-serif';const W=[];for(let j=0;j<n;j++)W[j]=Math.max(60,...all.map(r=>x.measureText(r[j]||'').width+P*2));
  let tw=W.reduce((a,b)=>a+b,0);const sc=tw>1800?1800/tw:1;c.width=Math.ceil(tw*sc)+8;c.height=Math.ceil(all.length*RH*sc)+8;x.scale(sc,sc);x.translate(4/sc,4/sc);
  x.fillStyle='#fff';x.fillRect(-4,-4,tw+8,all.length*RH+8);x.textBaseline='middle';
  all.forEach((r,i)=>{const hd=T.head&&i===0;if(hd){x.fillStyle='#cfe9e3';x.fillRect(0,0,tw,RH);}let xx=0;for(let j=0;j<n;j++){x.fillStyle='#0f2e2b';x.font=(hd?'700 ':'500 ')+F+'px system-ui,Segoe UI,Arial,sans-serif';x.fillText(r[j]||'',xx+P,i*RH+RH/2);xx+=W[j];}});
  x.strokeStyle='#14524b';x.lineWidth=3;x.strokeRect(0,0,tw,all.length*RH);for(let i=1;i<all.length;i++){x.beginPath();x.moveTo(0,i*RH);x.lineTo(tw,i*RH);x.stroke();}let xx=0;for(let j=0;j<n-1;j++){xx+=W[j];x.beginPath();x.moveTo(xx,0);x.lineTo(xx,all.length*RH);x.stroke();}
  return c;}
/* ---------- registri sumber (gambar data URL atau teks tabel) ---------- */
const REG=new Map();let RID=0;const RKEY=new Map();
function reg(kind,src,alt,mini){const k=kind+(mini?'\u0001':'\u0000')+src;let id=RKEY.get(k);if(!id){id='vm'+(++RID);RKEY.set(k,id);REG.set(id,{kind,src,alt:alt||''});}else if(alt)REG.get(id).alt=alt;
  return '<div class="vm3d'+(mini?' mini':'')+'" data-vm="'+id+'"></div>';}
/* ---------- WebGL bersama ---------- */
let GL=null,GC=null,PR=null,A={},U={};
function gl(){if(GL!==null)return GL;GC=document.createElement('canvas');GC.width=GC.height=8;let g=null;try{g=GC.getContext('webgl',{preserveDrawingBuffer:true,antialias:true,alpha:true,premultipliedAlpha:false});}catch(e){}
  if(!g){GL=false;return GL;}
  const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);return o;};
  const vs='attribute vec3 p;attribute vec3 n;attribute vec2 t;attribute float s;uniform mat4 M;uniform mat3 R;varying vec3 vn;varying vec2 vt;varying float vs;void main(){vn=R*n;vt=t;vs=s;gl_Position=M*vec4(p,1.0);}';
  const fs='precision mediump float;uniform sampler2D X;uniform vec4 C;uniform float HT;varying vec3 vn;varying vec2 vt;varying float vs;void main(){vec3 n=normalize(vn);if(!gl_FrontFacing)n=-n;vec3 L=normalize(vec3(-0.35,0.55,0.85));float d=max(dot(n,L),0.0);float sp=pow(max(dot(reflect(-L,n),vec3(0.0,0.0,1.0)),0.0),24.0)*0.18;'
    +'vec4 tx=HT>0.5?texture2D(X,vt):vec4(1.0);vec3 base=vs>0.5?vec3(0.80,0.88,0.86):(tx.rgb*C.rgb);gl_FragColor=vec4(base*(0.42+0.68*d)+sp,1.0);}';
  PR=g.createProgram();g.attachShader(PR,sh(g.VERTEX_SHADER,vs));g.attachShader(PR,sh(g.FRAGMENT_SHADER,fs));g.linkProgram(PR);
  if(!g.getProgramParameter(PR,g.LINK_STATUS)){GL=false;return GL;}
  g.useProgram(PR);['p','n','t','s'].forEach(k=>A[k]=g.getAttribLocation(PR,k));['M','R','X','C','HT'].forEach(k=>U[k]=g.getUniformLocation(PR,k));g.enable(g.DEPTH_TEST);GL=g;GL.U32=!!g.getExtension('OES_element_index_uint');return g;}
const MESH=new Map();
function loadSrc(r){return new Promise((ok,no)=>{if(r.kind==='tbl'){ok(tblCanvas(r.src));return;}const im=new Image();im.onload=()=>ok(im);im.onerror=()=>no(new Error('gambar'));im.src=r.src;});}
async function mesh(id){if(MESH.has(id))return MESH.get(id);const p=(async()=>{const g=gl();if(!g)return null;const r=REG.get(id);if(r.kind==='glb')return glbMesh(r);const src=await loadSrc(r);
  const iw=src.naturalWidth||src.width,ih=src.naturalHeight||src.height,asp=iw/ih;const GW=asp>=1?120:Math.max(24,Math.round(120*asp)),GH=asp>=1?Math.max(24,Math.round(120/asp)):120;
  const sc=document.createElement('canvas');sc.width=GW;sc.height=GH;const sx=sc.getContext('2d');sx.fillStyle='#fff';sx.fillRect(0,0,GW,GH);sx.drawImage(src,0,0,GW,GH);const px=sx.getImageData(0,0,GW,GH).data;
  const lum=new Float32Array(GW*GH);for(let i=0;i<GW*GH;i++)lum[i]=(0.299*px[i*4]+0.587*px[i*4+1]+0.114*px[i*4+2])/255;
  let bg=0,nb=0;for(let x=0;x<GW;x++){bg+=lum[x]+lum[(GH-1)*GW+x];nb+=2;}for(let y=0;y<GH;y++){bg+=lum[y*GW]+lum[y*GW+GW-1];nb+=2;}bg/=nb;
  let H=new Float32Array(GW*GH);for(let i=0;i<H.length;i++)H[i]=Math.min(1,Math.abs(lum[i]-bg)*1.6);
  for(let pass=0;pass<2;pass++){const o=new Float32Array(H.length);for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){let s=0,c=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const xx=x+dx,yy=y+dy;if(xx>=0&&yy>=0&&xx<GW&&yy<GH){s+=H[yy*GW+xx];c++;}}o[y*GW+x]=s/c;}H=o;}
  const W=asp>=1?2:2*asp,Hh=asp>=1?2/asp:2,BASE=0.07;
  const P=[],N=[],T=[],S=[],I=[];let v=0;
  const hz=(x,y)=>H[Math.max(0,Math.min(GH-1,y))*GW+Math.max(0,Math.min(GW-1,x))];
  const DEP=r.kind==='tbl'?0.05:0.16;
  for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){const X=-W/2+W*x/(GW-1),Y=Hh/2-Hh*y/(GH-1),Z=hz(x,y)*DEP;P.push(X,Y,Z);
    const dx=(hz(x+1,y)-hz(x-1,y))*DEP/(2*W/(GW-1)),dy=(hz(x,y-1)-hz(x,y+1))*DEP/(2*Hh/(GH-1));const l=Math.hypot(dx,dy,1);N.push(-dx/l,-dy/l,1/l);T.push(x/(GW-1),y/(GH-1));S.push(0);v++;}
  for(let y=0;y<GH-1;y++)for(let x=0;x<GW-1;x++){const a=y*GW+x;I.push(a,a+GW,a+1,a+1,a+GW,a+GW+1);}
  const wall=(pts,nx,ny)=>{const s0=v;pts.forEach(([X,Y,Z,u,t])=>{P.push(X,Y,Z);N.push(nx,ny,0);T.push(u,t);S.push(1);v++;P.push(X,Y,-BASE);N.push(nx,ny,0);T.push(u,t);S.push(1);v++;});for(let k=0;k<pts.length-1;k++){const a=s0+k*2;I.push(a,a+1,a+2,a+2,a+1,a+3);}};
  const top=[],bot=[],lef=[],rig=[];for(let x=0;x<GW;x++){top.push([-W/2+W*x/(GW-1),Hh/2,hz(x,0)*DEP,x/(GW-1),0]);bot.push([-W/2+W*x/(GW-1),-Hh/2,hz(x,GH-1)*DEP,x/(GW-1),1]);}
  for(let y=0;y<GH;y++){lef.push([-W/2,Hh/2-Hh*y/(GH-1),hz(0,y)*DEP,0,y/(GH-1)]);rig.push([W/2,Hh/2-Hh*y/(GH-1),hz(GW-1,y)*DEP,1,y/(GH-1)]);}
  wall(top,0,1);wall(bot,0,-1);wall(lef,-1,0);wall(rig,1,0);
  const b0=v;[[-W/2,Hh/2],[W/2,Hh/2],[-W/2,-Hh/2],[W/2,-Hh/2]].forEach(([X,Y])=>{P.push(X,Y,-BASE);N.push(0,0,-1);T.push(0,0);S.push(1);v++;});I.push(b0,b0+1,b0+2,b0+1,b0+3,b0+2);
  const buf=(arr,T2)=>{const b=g.createBuffer();g.bindBuffer(T2,b);g.bufferData(T2,arr,g.STATIC_DRAW);return b;};
  const tex=g.createTexture();g.bindTexture(g.TEXTURE_2D,tex);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);
  const tc=document.createElement('canvas');const tw=Math.min(1024,iw),th=Math.max(1,Math.round(tw/asp));tc.width=tw;tc.height=th;const tx=tc.getContext('2d');tx.fillStyle='#fff';tx.fillRect(0,0,tw,th);tx.drawImage(src,0,0,tw,th);
  g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,tc);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);
  return {p:buf(new Float32Array(P),g.ARRAY_BUFFER),n:buf(new Float32Array(N),g.ARRAY_BUFFER),t:buf(new Float32Array(T),g.ARRAY_BUFFER),s:buf(new Float32Array(S),g.ARRAY_BUFFER),groups:[{i:buf(new Uint16Array(I),g.ELEMENT_ARRAY_BUFFER),cnt:I.length,type:g.UNSIGNED_SHORT,tex,col:[1,1,1,1]}],W,H:Hh};})();
  MESH.set(id,p);return p;}
/* ---------- model GLB (glTF biner) dari guru: mesh, warna material, dan tekstur dasar ---------- */
function glbParse(buf){const dv=new DataView(buf);if(buf.byteLength<20||dv.getUint32(0,true)!==0x46546C67)throw new Error('Berkas bukan GLB (glTF biner).');let off=12,json=null,bin=null;
  while(off+8<=buf.byteLength){const len=dv.getUint32(off,true),typ=dv.getUint32(off+4,true);if(typ===0x4E4F534A)json=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,off+8,len)));else if(typ===0x004E4942)bin=new Uint8Array(buf,off+8,len);off+=8+len;}
  if(!json)throw new Error('Isi GLB tidak terbaca.');const ext=json.extensionsRequired||[];if(ext.some(e=>/draco|meshopt|quantiz/i.test(e)))throw new Error('Model GLB memakai kompresi ('+ext.join(', ')+') yang belum didukung. Ekspor ulang tanpa kompresi Draco/Meshopt.');
  if(!bin)throw new Error('Data biner GLB tidak ditemukan (gunakan GLB, bukan glTF berkas terpisah).');return {json,bin};}
const NCOMP={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16};
function acc(G,i){const a=G.json.accessors[i];if(a.bufferView==null)return new Float32Array(a.count*NCOMP[a.type]);const bv=G.json.bufferViews[a.bufferView],n=NCOMP[a.type],ct=a.componentType,sz={5126:4,5125:4,5123:2,5122:2,5121:1,5120:1}[ct];
  const base=(bv.byteOffset||0)+(a.byteOffset||0),stride=bv.byteStride||n*sz,out=new Float32Array(a.count*n),dv=new DataView(G.bin.buffer,G.bin.byteOffset,G.bin.byteLength);
  const rd={5126:o=>dv.getFloat32(o,true),5125:o=>dv.getUint32(o,true),5123:o=>dv.getUint16(o,true),5122:o=>dv.getInt16(o,true),5121:o=>dv.getUint8(o),5120:o=>dv.getInt8(o)}[ct];
  const nm=a.normalized?({5123:65535,5122:32767,5121:255,5120:127}[ct]||1):1;
  for(let k=0;k<a.count;k++)for(let c=0;c<n;c++)out[k*n+c]=rd(base+k*stride+c*sz)/nm;return out;}
const m4=()=>[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
const m4mul=(a,b)=>{const o=new Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s;}return o;};
function trs(n){if(n.matrix)return n.matrix.slice();const t=n.translation||[0,0,0],r=n.rotation||[0,0,0,1],s=n.scale||[1,1,1],[x,y,z,w]=r;
  return [(1-2*(y*y+z*z))*s[0],(2*(x*y+z*w))*s[0],(2*(x*z-y*w))*s[0],0,(2*(x*y-z*w))*s[1],(1-2*(x*x+z*z))*s[1],(2*(y*z+x*w))*s[1],0,(2*(x*z+y*w))*s[2],(2*(y*z-x*w))*s[2],(1-2*(x*x+y*y))*s[2],0,t[0],t[1],t[2],1];}
async function glbMesh(r){const g=gl();if(!g)return null;const buf=await (await fetch(r.src)).arrayBuffer(),G=glbParse(buf),J=G.json;
  const P=[],N=[],T=[],groups=new Map();let v=0;const sc=J.scenes&&J.scenes[J.scene||0],roots=sc&&sc.nodes?sc.nodes:(J.nodes||[]).map((_,i)=>i);
  const walk=(ni,parent,depth)=>{const n=J.nodes[ni];if(!n||depth>64)return;const M=m4mul(parent,trs(n));
    if(n.mesh!=null&&J.meshes[n.mesh])(J.meshes[n.mesh].primitives||[]).forEach(pr=>{if(pr.mode!=null&&pr.mode!==4)return;const at=pr.attributes||{};if(at.POSITION==null)return;
      const pos=acc(G,at.POSITION),cnt=pos.length/3,nor=at.NORMAL!=null?acc(G,at.NORMAL):null,uv=at.TEXCOORD_0!=null?acc(G,at.TEXCOORD_0):null;
      const idx=pr.indices!=null?Array.from(acc(G,pr.indices)):Array.from({length:cnt},(_,k)=>k);
      const b0=v;for(let k=0;k<cnt;k++){const x=pos[k*3],y=pos[k*3+1],z=pos[k*3+2];P.push(M[0]*x+M[4]*y+M[8]*z+M[12],M[1]*x+M[5]*y+M[9]*z+M[13],M[2]*x+M[6]*y+M[10]*z+M[14]);
        if(nor){const a=nor[k*3],b=nor[k*3+1],c=nor[k*3+2];const nx=M[0]*a+M[4]*b+M[8]*c,ny=M[1]*a+M[5]*b+M[9]*c,nz=M[2]*a+M[6]*b+M[10]*c,l=Math.hypot(nx,ny,nz)||1;N.push(nx/l,ny/l,nz/l);}else N.push(0,0,0);
        T.push(uv?uv[k*2]:0,uv?uv[k*2+1]:0);v++;}
      if(!nor)for(let k=0;k+2<idx.length;k+=3){const ia=b0+idx[k],ib=b0+idx[k+1],ic=b0+idx[k+2],A=[P[ia*3],P[ia*3+1],P[ia*3+2]],B=[P[ib*3],P[ib*3+1],P[ib*3+2]],Cc=[P[ic*3],P[ic*3+1],P[ic*3+2]];
        const u=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],w=[Cc[0]-A[0],Cc[1]-A[1],Cc[2]-A[2]],nn=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];[ia,ib,ic].forEach(q=>{N[q*3]+=nn[0];N[q*3+1]+=nn[1];N[q*3+2]+=nn[2];});}
      const key=pr.material==null?-1:pr.material;if(!groups.has(key))groups.set(key,[]);const L=groups.get(key);for(const k of idx)L.push(b0+k);});
    (n.children||[]).forEach(c=>walk(c,M,depth+1));};
  roots.forEach(n=>walk(n,m4(),0));
  if(!v)throw new Error('Model GLB tidak berisi permukaan (mesh) yang dapat ditampilkan.');
  for(let k=0;k<N.length;k+=3){const l=Math.hypot(N[k],N[k+1],N[k+2]);if(l>0){N[k]/=l;N[k+1]/=l;N[k+2]/=l;}}
  const mn=[1e30,1e30,1e30],mx=[-1e30,-1e30,-1e30];for(let k=0;k<P.length;k+=3)for(let c=0;c<3;c++){mn[c]=Math.min(mn[c],P[k+c]);mx[c]=Math.max(mx[c],P[k+c]);}
  const ce=[0,1,2].map(c=>(mn[c]+mx[c])/2),rad=Math.max(1e-6,Math.hypot(mx[0]-mn[0],mx[1]-mn[1],mx[2]-mn[2])/2);for(let k=0;k<P.length;k+=3)for(let c=0;c<3;c++)P[k+c]=(P[k+c]-ce[c])/rad;
  if(v>65535&&!g.U32)throw new Error('Model terlalu rinci untuk perangkat ini (lebih dari 65.535 titik).');
  const bf=(arr,T2)=>{const b=g.createBuffer();g.bindBuffer(T2,b);g.bufferData(T2,arr,g.STATIC_DRAW);return b;};
  const texOf=async ti=>{try{const t=J.textures[ti],im=J.images[t.source];let url;
      if(im.bufferView!=null){const bv=J.bufferViews[im.bufferView];url=URL.createObjectURL(new Blob([new Uint8Array(G.bin.buffer,G.bin.byteOffset+(bv.byteOffset||0),bv.byteLength)],{type:im.mimeType||'image/png'}));}
      else if(/^data:/.test(im.uri||''))url=im.uri;else return null;
      const img=await new Promise((ok,no)=>{const x=new Image();x.onload=()=>ok(x);x.onerror=no;x.src=url;});const pw=n=>{let p=1;while(p<n&&p<2048)p*=2;return p;},tc=document.createElement('canvas');tc.width=pw(img.naturalWidth);tc.height=pw(img.naturalHeight);tc.getContext('2d').drawImage(img,0,0,tc.width,tc.height);
      const tx=g.createTexture();g.bindTexture(g.TEXTURE_2D,tx);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,tc);g.generateMipmap(g.TEXTURE_2D);
      g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.REPEAT);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.REPEAT);return tx;}catch(e){return null;}};
  const out=[],big=v>65535;for(const [mi,idx] of groups){const mat=mi>=0&&J.materials&&J.materials[mi]?J.materials[mi]:{},pb=mat.pbrMetallicRoughness||{},col=pb.baseColorFactor||[0.82,0.84,0.86,1],tex=pb.baseColorTexture?await texOf(pb.baseColorTexture.index):null;
    out.push({i:bf(big?new Uint32Array(idx):new Uint16Array(idx),g.ELEMENT_ARRAY_BUFFER),cnt:idx.length,type:big?g.UNSIGNED_INT:g.UNSIGNED_SHORT,tex,col});}
  return {p:bf(new Float32Array(P),g.ARRAY_BUFFER),n:bf(new Float32Array(N),g.ARRAY_BUFFER),t:bf(new Float32Array(T),g.ARRAY_BUFFER),s:bf(new Float32Array(v),g.ARRAY_BUFFER),groups:out,W:2,H:2,glb:true};}

/* matriks */
const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s;}return o;};
const persp=(fy,as,n,f)=>{const t=1/Math.tan(fy/2);return new Float32Array([t/as,0,0,0,0,t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0]);};
function rot(yaw,pitch,roll){const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),cr=Math.cos(roll),sr=Math.sin(roll);
  const Rz=[[cr,-sr,0],[sr,cr,0],[0,0,1]],Ry=[[cy,0,sy],[0,1,0],[-sy,0,cy]],Rx=[[1,0,0],[0,cp,-sp],[0,sp,cp]];
  const m=(a,b)=>[0,1,2].map(r=>[0,1,2].map(c=>a[r][0]*b[0][c]+a[r][1]*b[1][c]+a[r][2]*b[2][c]));return m(Rx,m(Ry,Rz));}
const STATE=new Map();
const VIEWS={depan:[0,0,0],miring:[-0.55,-0.62,0],samping:[-1.25,-0.15,0]};
const I3=[[1,0,0],[0,1,0],[0,0,1]],m3=(a,b)=>[0,1,2].map(r=>[0,1,2].map(c=>a[r][0]*b[0][c]+a[r][1]*b[1][c]+a[r][2]*b[2][c]));
function draw(V){const g=gl(),m=V.mesh;if(!g||!m)return;const cw=V.cv.clientWidth,ch=V.cv.clientHeight;if(!cw||!ch)return;const dpr=Math.min(2,window.devicePixelRatio||1),w=Math.round(cw*dpr),h=Math.round(ch*dpr);
  if(V.cv.width!==w||V.cv.height!==h){V.cv.width=w;V.cv.height=h;}if(GC.width!==w||GC.height!==h){GC.width=w;GC.height=h;}
  g.viewport(0,0,w,h);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
  const st=V.st,R=m3(rot(st.yaw,st.pitch,st.roll),st.F||I3),as=w/h,fov=0.62;const dist=m.glb?(0.95/Math.tan(fov/2)/Math.min(1,as))*st.zoom:(Math.max(m.W/as,m.H)*0.5+0.25)/Math.tan(fov/2)*st.zoom+0.3;
  const Mm=new Float32Array([R[0][0],R[1][0],R[2][0],0,R[0][1],R[1][1],R[2][1],0,R[0][2],R[1][2],R[2][2],0,0,0,-dist,1]);
  g.uniformMatrix4fv(U.M,false,mul(persp(fov,as,0.05,50),Mm));g.uniformMatrix3fv(U.R,false,new Float32Array([R[0][0],R[1][0],R[2][0],R[0][1],R[1][1],R[2][1],R[0][2],R[1][2],R[2][2]]));
  const at=(b,a,n)=>{g.bindBuffer(g.ARRAY_BUFFER,b);g.enableVertexAttribArray(a);g.vertexAttribPointer(a,n,g.FLOAT,false,0,0);};at(m.p,A.p,3);at(m.n,A.n,3);at(m.t,A.t,2);at(m.s,A.s,1);
  g.activeTexture(g.TEXTURE0);g.uniform1i(U.X,0);m.groups.forEach(G=>{g.bindTexture(g.TEXTURE_2D,G.tex||null);g.uniform1f(U.HT,G.tex?1:0);g.uniform4fv(U.C,G.col);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,G.i);g.drawElements(g.TRIANGLES,G.cnt,G.type,0);});
  const x=V.ctx;x.clearRect(0,0,w,h);x.drawImage(GC,0,0);if(V.gz)gzSet(V.gz,camAxes(R));}
function mount(el){if(el.dataset.vmOn)return;const id=el.dataset.vm,r=REG.get(id);if(!r)return;el.dataset.vmOn='1';const mini=el.classList.contains('mini');
  const fallback=err=>{el.classList.add('vm-2d');if(r.kind==='glb'){el.innerHTML='<p class="vm-note" role="note"><b>Model 3D (GLB) tidak dapat ditampilkan.</b> '+E(err&&err.message?err.message:'Perangkat ini tidak mendukung WebGL.')+'</p>';return;}el.innerHTML=(r.kind==='tbl'?tblHtml(r.src):'<img src="'+r.src+'" alt="'+E(r.alt||'Gambar')+'">')+'<p class="vm-note">Tampilan 3D tidak didukung perangkat ini; ditampilkan sebagai gambar biasa.</p>';};
  if(!gl()){fallback();return;}
  const label=(r.alt?r.alt+'. ':'')+(r.kind==='glb'?'Model 3D':'Model 3D dari '+(r.kind==='tbl'?'tabel':'gambar'))+'. '+(mini?'Seret untuk memutar.':'Seret atau gunakan tombol panah untuk memutar.');
  el.innerHTML='<canvas class="vm-cv" role="img" aria-label="'+E(label)+'"'+(mini?'':' tabindex="0"')+'></canvas>'+(mini?'<span class="vm-hint" aria-hidden="true">3D · seret</span>'+ROTM:'<div class="vm-bar"><button type="button" data-v="depan">Depan</button><button type="button" data-v="miring">Miring</button><button type="button" data-v="samping">Samping</button><button type="button" data-v="putar" title="Putar model 90° searah jarum jam">↻ 90° searah jarum jam</button><button type="button" data-v="putarL" title="Putar model 90° berlawanan arah jarum jam">↺ 90° berlawanan jarum jam</button><button type="button" data-v="fy" title="Putar model 180° pada sumbu Y (hijau)">⇆ 180° sumbu Y</button><button type="button" data-v="fx" title="Putar model 180° pada sumbu X (merah)">⇅ 180° sumbu X</button><button type="button" data-v="zin" aria-label="Perbesar">＋</button><button type="button" data-v="zout" aria-label="Perkecil">－</button><button type="button" data-v="reset">Atur ulang</button></div>');
  const st0=r.kind==='glb'?{yaw:-0.6,pitch:-0.35,roll:0,zoom:1}:{yaw:VIEWS.miring[0],pitch:VIEWS.miring[1],roll:0,zoom:1};
  const cv=el.querySelector('canvas');let st=STATE.get(id);if(!st){st=r.kind==='glb'?{yaw:-0.6,pitch:-0.35,roll:0,zoom:1}:{yaw:VIEWS.miring[0],pitch:VIEWS.miring[1],roll:0,zoom:1};STATE.set(id,st);}
  if(!mini){el.insertAdjacentHTML('beforeend',gzHtml());}const V={cv,ctx:cv.getContext('2d'),st,mesh:null,gz:el.querySelector('.vm-gz')};gzSet(V.gz);
  mesh(id).then(m=>{if(!m){fallback();return;}V.mesh=m;draw(V);}).catch(e=>{MESH.delete(id);fallback(e);});
  const ang=el.querySelector('.vm-ang');const redraw=()=>{if(ang)ang.textContent='Rotasi '+degOf(st.roll)+'°';if(V.mesh)requestAnimationFrame(()=>draw(V));};
  const rb=el.querySelector('.vm-rotm');if(rb){const f=e=>{e.preventDefault();e.stopPropagation();st.roll=(st.roll+Math.PI/2)%(Math.PI*2);rb.setAttribute('aria-label','Putar 90° searah jarum jam (sekarang '+degOf(st.roll)+'°)');redraw();};
    rb.addEventListener('click',f);rb.addEventListener('pointerdown',e=>e.stopPropagation());rb.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')f(e);});}
  let drag=null,moved=false;
  cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,yaw:st.yaw,pitch:st.pitch};moved=false;try{cv.setPointerCapture(e.pointerId);}catch(_){}if(mini)e.stopPropagation();});
  cv.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>4)moved=true;st.yaw=drag.yaw+dx*0.012;st.pitch=Math.max(-1.5,Math.min(1.5,drag.pitch+dy*0.012));redraw();if(moved)e.preventDefault();});
  const up=()=>{drag=null;};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  cv.addEventListener('click',e=>{if(moved){e.preventDefault();e.stopPropagation();moved=false;}},true);
  cv.style.touchAction='none';
  if(!mini){cv.addEventListener('keydown',e=>{const k=e.key;if(!/^Arrow/.test(k)&&k!=='+'&&k!=='-')return;e.preventDefault();if(k==='ArrowLeft')st.yaw-=0.2;if(k==='ArrowRight')st.yaw+=0.2;if(k==='ArrowUp')st.pitch=Math.max(-1.5,st.pitch-0.2);if(k==='ArrowDown')st.pitch=Math.min(1.5,st.pitch+0.2);if(k==='+')st.zoom=Math.max(0.5,st.zoom*0.88);if(k==='-')st.zoom=Math.min(2.2,st.zoom/0.88);redraw();});
    el.querySelector('.vm-bar').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;e.preventDefault();e.stopPropagation();const a=b.dataset.v;
      if(VIEWS[a]){[st.yaw,st.pitch]=VIEWS[a];st.roll=0;}else if(a==='putar')st.roll=(st.roll+Math.PI/2)%(Math.PI*2);else if(a==='putarL')st.roll=(st.roll+Math.PI*1.5)%(Math.PI*2);else if(a==='fy')st.F=m3(st.F||I3,[[-1,0,0],[0,1,0],[0,0,-1]]);else if(a==='fx')st.F=m3(st.F||I3,[[1,0,0],[0,-1,0],[0,0,-1]]);else if(a==='reset'){Object.assign(st,st0);st.F=I3;}else if(a==='zin')st.zoom=Math.max(0.5,st.zoom*0.85);else if(a==='zout')st.zoom=Math.min(2.2,st.zoom/0.85);redraw();});}
  if(!mini)cv.addEventListener('wheel',e=>{if(!(e.ctrlKey||e.metaKey))return;e.preventDefault();const dy=Math.max(-60,Math.min(60,e.deltaY));st.zoom=Math.max(0.5,Math.min(2.2,st.zoom*Math.exp(dy*0.004)));redraw();},{passive:false});
  if(window.ResizeObserver){const ro=new ResizeObserver(redraw);ro.observe(cv);}else addEventListener('resize',redraw);}
const ROTBTN='<button type="button" data-v="putarL" title="Putar 90° berlawanan arah jarum jam pada bidang layar">↺ 90°</button><button type="button" data-v="putar" title="Putar 90° searah jarum jam pada bidang layar">↻ 90°</button>';
const ROTM='<span class="vm-rotm" role="button" tabindex="0" aria-label="Putar 90° searah jarum jam" title="Putar 90° searah jarum jam">↻ 90°</span>';
const degOf=r=>Math.round(((r%(Math.PI*2))+Math.PI*2)%(Math.PI*2)*180/Math.PI)%360;
/* Penunjuk sumbu X (merah, kanan), Y (hijau, atas), Z (biru, ke arah pengamat) di pojok kiri bawah tampilan 3D.
   A = arah sumbu X, Y, Z dalam ruang kamera: [kanan, atas, ke arah pengamat]. */
const GZC=['#e0483e','#22a05a','#3b5bdb'],GZT=['X','Y','Z'];
function gzHtml(){return '<svg class="vm-gz" viewBox="0 0 100 100" aria-hidden="true" focusable="false"></svg>';}
function gzSet(svg,A){if(!svg)return;A=A||[[1,0,0],[0,1,0],[0,0,1]];const O=[50,52],L=27,k=0.42;
  const it=A.map((v,i)=>({i,x:v[0]-k*v[2],y:v[1]-k*v[2],d:v[2]})).sort((a,b)=>a.d-b.d);let h='';
  it.forEach(a=>{const ex=O[0]+a.x*L,ey=O[1]-a.y*L,len=Math.hypot(a.x,a.y),c=GZC[a.i];
    if(len>0.08){h+='<line x1="'+O[0]+'" y1="'+O[1]+'" x2="'+ex.toFixed(1)+'" y2="'+ey.toFixed(1)+'" stroke="'+c+'" stroke-width="2.6" stroke-linecap="round"/>';
      if(a.d>0.55)h+='<circle cx="'+ex.toFixed(1)+'" cy="'+ey.toFixed(1)+'" r="3.6" fill="'+c+'"/>';
      else{const ux=a.x/len,uy=-a.y/len,px=-uy,py=ux,b1x=ex-ux*7+px*4,b1y=ey-uy*7+py*4,b2x=ex-ux*7-px*4,b2y=ey-uy*7-py*4;h+='<path d="M'+ex.toFixed(1)+' '+ey.toFixed(1)+'L'+b1x.toFixed(1)+' '+b1y.toFixed(1)+'L'+b2x.toFixed(1)+' '+b2y.toFixed(1)+'Z" fill="'+c+'"/>';}}
    else h+='<circle cx="'+O[0]+'" cy="'+O[1]+'" r="4" fill="'+c+'"/>';
    const lx=O[0]+a.x*(L+11)+(len>0.08?0:9),ly=O[1]-a.y*(L+11)+(len>0.08?0:-9);
    h+='<text x="'+lx.toFixed(1)+'" y="'+(ly+5).toFixed(1)+'" text-anchor="middle" font-size="15" font-weight="800" font-family="system-ui,sans-serif" fill="'+c+'">'+GZT[a.i]+'</text>';});
  svg.innerHTML=h;}
const camAxes=M=>[0,1,2].map(i=>[M[0][i],M[1][i],M[2][i]]);
const HASMAP={cw:'[data-hr="90"]',ccw:'[data-hr="-90"]',fy:'[data-hr="fy"]',fx:'[data-hr="fx"]',zin:'[data-hr="zin"]',zout:'[data-hr="zout"]',reset:'[data-hr="0"]',hint:'.vm-hint2'};
if(!window.__vmHasMsg){window.__vmHasMsg=1;addEventListener('message',e=>{const d=e.data;if(!d||!Array.isArray(d.vivaHas))return;
  document.querySelectorAll('.vm-hbox iframe').forEach(f=>{if(f.contentWindow!==e.source)return;const bar=f.closest('.vm-html').querySelector(':scope > .vm-bar');if(!bar)return;
    Object.keys(HASMAP).forEach(k=>{const el=bar.querySelector(HASMAP[k]);if(el)el.hidden=d.vivaHas.indexOf(k)>=0;});
    bar.hidden=![...bar.querySelectorAll('button')].some(b=>!b.hidden);});});}
if(!window.__vmGzMsg){window.__vmGzMsg=1;addEventListener('message',e=>{const d=e.data;if(!d||!Array.isArray(d.vivaAx))return;
  document.querySelectorAll('.vm-hbox iframe').forEach(f=>{if(f.contentWindow===e.source)gzSet(f.closest('.vm-html').querySelector('.vm-gz'),d.vivaAx);});});}
function mountAll(root){(root||document).querySelectorAll('.vm3d[data-vm]').forEach(mount);}
/* ---------- HTML untuk soal ---------- */
/* halaman HTML 3D dari guru: dijalankan dalam bingkai terisolasi (tidak dapat membaca data E-Module) */
/* Skrip kecil yang disisipkan ke halaman HTML 3D guru agar tombol ↺/↻ 90° memutar MODEL 3D-nya saja (bukan layar/tombol/label halaman).
   three.js: menangkap Scene & WebGLRenderer lewat kait __THREE_DEVTOOLS__, lalu memutar scene 90° pada sumbu arah pandang kamera.
   Halaman lain: kanvas 3D terbesar (atau <model-viewer>) yang diputar. */
function hrotMain(){var RS=[],cam=null,roll=0,css=0,init=null,fl=null,sx=1,sy=1,good=null,T0=Date.now();
  function hook(o){if(!o||!o.domElement||typeof o.render!=="function"||o.__vv)return;o.__vv=1;var r=o.render;
    o.render=function(s,c){if(c&&c.isCamera){cam=c;if(!init&&Date.now()-T0>800&&c.position&&c.quaternion&&c.position.clone)init={p:c.position.clone(),q:c.quaternion.clone(),z:c.zoom,u:c.up&&c.up.clone?c.up.clone():null};}
      o.__vl=[s,c];
      if(c&&c===cam&&c.position&&c.quaternion&&c.position.clone){var P=c.position,Q=c.quaternion,bad=!isFinite(P.x+P.y+P.z+Q.x+Q.y+Q.z+Q.w)||(c.zoom!==undefined&&!(c.zoom>0&&isFinite(c.zoom)));
        if(!bad&&init&&init.p.length){var d=P.length(),d0=init.p.length();if(d0>1e-6&&(d<d0*0.3||d>d0*6))bad=true;if(c.isOrthographicCamera&&init.z&&(c.zoom<init.z*0.2||c.zoom>init.z*3.5))bad=true;}
        if(bad&&good){P.copy(good.p);Q.copy(good.q);if(good.z!==undefined&&c.zoom!==undefined){c.zoom=good.z;if(c.updateProjectionMatrix)c.updateProjectionMatrix();}if(c.updateMatrixWorld)c.updateMatrixWorld(true);}
        else if(!bad)good={p:P.clone(),q:Q.clone(),z:c.zoom};}
      if((roll||fl)&&c&&c.isCamera&&c.quaternion&&c.quaternion.clone&&!c.__vr){var q0=c.quaternion.clone(),p0=c.position&&c.position.clone?c.position.clone():null;c.__vr=1;
        if(fl&&p0&&p0.applyQuaternion){var iv=fl.clone();iv=iv.invert?iv.invert():iv.inverse();c.position.applyQuaternion(iv);c.quaternion.premultiply(iv);}
        if(roll)c.quaternion.multiply(q0.clone().setFromAxisAngle({x:0,y:0,z:1},roll*Math.PI/180));if(c.updateMatrixWorld)c.updateMatrixWorld(true);
        queueMicrotask(function(){c.quaternion.copy(q0);if(p0)c.position.copy(p0);if(c.updateMatrixWorld)c.updateMatrixWorld(true);c.__vr=0;});}
      var out=r.apply(this,arguments);if(c&&c.matrixWorld)sendAx(c.matrixWorld.elements);return out;};RS.push(o);}
  var lastAx="";function sendAx(m){for(var i=0;i<11;i++)if(!isFinite(m[i]))return;var a=[[m[0],m[4],m[8]],[m[1],m[5],m[9]],[m[2],m[6],m[10]]].map(function(v){return v.map(function(n){return Math.round(n*100)/100;});}),k=JSON.stringify(a);if(k===lastAx)return;lastAx=k;try{parent.postMessage({vivaAx:a},"*");}catch(_){}}
  try{var D=window.__THREE_DEVTOOLS__;if(!D||!D.addEventListener){D=new EventTarget();window.__THREE_DEVTOOLS__=D;}D.addEventListener("observe",function(e){hook(e.detail);});}catch(e){}
  var scl=1;function dolly(f){if(RS.length&&cam&&cam.position&&cam.position.multiplyScalar){if(cam.isOrthographicCamera){cam.zoom=cam.zoom/f;if(cam.updateProjectionMatrix)cam.updateProjectionMatrix();}else cam.position.multiplyScalar(f);redraw();return;}
    var c0=big();if(!c0)return;scl=Math.max(0.5,Math.min(3,scl/f));var t0=c0;while(t0.parentElement&&t0.parentElement!==document.body&&!t0.parentElement.querySelector("button,input,select,textarea,a[href]"))t0=t0.parentElement;t0.style.transformOrigin="50% 50%";t0.style.transform="rotate("+css+"deg) scale("+(sx*scl)+","+(sy*scl)+")";}
  addEventListener("wheel",function(e){if(window.vivaNative){if(e.ctrlKey||e.metaKey)e.preventDefault();else e.stopImmediatePropagation();return;}e.stopImmediatePropagation();if(!(e.ctrlKey||e.metaKey))return;e.preventDefault();var dy=Math.max(-60,Math.min(60,e.deltaY));dolly(Math.exp(dy*0.004));},{capture:true,passive:false});
  function redraw(){RS.forEach(function(r){if(r.__vl)try{r.render(r.__vl[0],r.__vl[1]);}catch(_){}});}
  function big(){var b=null,a=0;[].forEach.call(document.querySelectorAll("canvas,model-viewer"),function(c){var r=c.getBoundingClientRect(),s=r.width*r.height;if(s>a){a=s;b=c;}});return b;}
  function home(){var bs=document.querySelectorAll("button,[role=button]");for(var i=0;i<bs.length;i++){var t=(bs[i].textContent||"").trim().toLowerCase();if(/^(tampak depan|depan|reset|atur ulang|posisi awal|reset view|front)$/.test(t)){try{bs[i].click();}catch(_){}return;}}}
  addEventListener("message",function(e){if(window.vivaNative)return;var d=e.data;if(d&&d.vivaZoom){dolly(d.vivaZoom==="in"?0.85:1/0.85);return;}if(d&&d.vivaFlip){if(RS.length&&cam&&cam.quaternion&&cam.quaternion.clone){var a=d.vivaFlip==="y"?{x:0,y:1,z:0}:{x:1,y:0,z:0},r=cam.quaternion.clone().setFromAxisAngle(a,Math.PI);fl=fl?fl.multiply(r):r;redraw();}
      else{var c0=big();if(!c0)return;if(d.vivaFlip==="y")sx=-sx;else sy=-sy;var t0=c0;while(t0.parentElement&&t0.parentElement!==document.body&&!t0.parentElement.querySelector("button,input,select,textarea,a[href]"))t0=t0.parentElement;t0.style.transformOrigin="50% 50%";t0.style.transform="rotate("+css+"deg) scale("+(sx*scl)+","+(sy*scl)+")";}return;}
    if(!d||d.vivaRot===undefined)return;var reset=d.vivaRot==="reset";if(reset){fl=null;sx=1;sy=1;}
    if(RS.length&&cam){if(reset){roll=0;if(init){try{cam.position.copy(init.p);cam.quaternion.copy(init.q);if(init.u&&cam.up)cam.up.copy(init.u);if(init.z!==undefined&&cam.zoom!==undefined){cam.zoom=init.z;if(cam.updateProjectionMatrix)cam.updateProjectionMatrix();}}catch(_){}}home();}
      else roll=((roll+d.vivaRot)%360+360)%360;redraw();return;}
    var c=big();if(!c)return;var t=c;while(t.parentElement&&t.parentElement!==document.body&&!t.parentElement.querySelector("button,input,select,textarea,a[href]"))t=t.parentElement;
    css=reset?0:css+d.vivaRot;t.style.transformOrigin="50% 50%";if(reset)scl=1;t.style.transform="rotate("+css+"deg) scale("+(sx*scl)+","+(sy*scl)+")";var r=css*Math.PI/180,co=Math.cos(r),si=Math.sin(r);try{parent.postMessage({vivaAx:[[co,-si,0],[si,co,0],[0,0,1]]},"*");}catch(_){}if(reset)home();});}
/* Skrip kecil yang disisipkan ke halaman HTML 3D guru: ↻ 90° memutar hanya gambar model 3D (kamera three.js diputar pada sumbu pandangnya
   selama satu bingkai gambar, jadi tombol/label halaman tidak ikut); Atur ulang mengembalikan kamera ke posisi awal halaman. */
function hasMain(){function scan(){var has={},t=[].map.call(document.querySelectorAll('button,[role=button],input[type=button]'),function(b){return String(b.textContent||b.value||'').replace(/\s+/g,' ').trim().toLowerCase();});
    t.forEach(function(x){if(/90/.test(x)&&(/\u21bb|searah jarum/.test(x))&&!/sumbu/.test(x))has.cw=1;if(/90/.test(x)&&/\u21ba|berlawanan/.test(x)&&!/sumbu/.test(x))has.ccw=1;
      if(/180/.test(x)&&/sumbu\s*y/.test(x))has.fy=1;if(/180/.test(x)&&/sumbu\s*x/.test(x))has.fx=1;if(/^(\+|\uff0b|perbesar|zoom in)$/.test(x))has.zin=1;if(/^(-|\u2212|\u2013|\uff0d|perkecil|zoom out)$/.test(x))has.zout=1;if(/atur ulang|^reset/.test(x))has.reset=1;});
    if(/ctrl\s*\+\s*scroll/i.test(document.body?document.body.innerText:''))has.hint=1;try{parent.postMessage({vivaHas:Object.keys(has)},'*');}catch(_){}}
  addEventListener('DOMContentLoaded',scan);addEventListener('load',function(){scan();setTimeout(scan,800);setTimeout(scan,2000);});}
const HROT_JS='('+hrotMain.toString()+')();('+hasMain.toString()+')();';
function gzSet0(){const t=document.createElement('div');t.innerHTML=gzHtml();gzSet(t.firstChild);return t.innerHTML;}
function withRot(html){const tag='<script>'+HROT_JS+'<\/script>';html=String(html||'');let m;
  if((m=/<head[^>]*>/i.exec(html)))return html.slice(0,m.index+m[0].length)+tag+html.slice(m.index+m[0].length);
  if((m=/<html[^>]*>/i.exec(html)))return html.slice(0,m.index+m[0].length)+tag+html.slice(m.index+m[0].length);
  if((m=/<!doctype[^>]*>/i.exec(html)))return html.slice(0,m.index+m[0].length)+tag+html.slice(m.index+m[0].length);
  return tag+html;}
function htmlFrame(html,alt,mini){const fr='<iframe sandbox="allow-scripts allow-pointer-lock" referrerpolicy="no-referrer" loading="lazy" title="'+E(alt||'Model 3D interaktif')+'" srcdoc="'+E(withRot(html))+'"></iframe>';
  return '<div class="vm-html'+(mini?' mini':'')+'" data-rot="0"><div class="vm-hbox">'+fr+(mini?ROTM:gzSet0())+'</div>'+(mini?'':'<div class="vm-bar"><button type="button" data-hr="90" title="Putar model 90° searah jarum jam">↻ 90° searah jarum jam</button><button type="button" data-hr="-90" title="Putar model 90° berlawanan arah jarum jam">↺ 90° berlawanan jarum jam</button><button type="button" data-hr="fy" title="Putar model 180° pada sumbu Y (hijau)">⇆ 180° sumbu Y</button><button type="button" data-hr="fx" title="Putar model 180° pada sumbu X (merah)">⇅ 180° sumbu X</button><button type="button" data-hr="zin" aria-label="Perbesar" title="Perbesar">＋</button><button type="button" data-hr="zout" aria-label="Perkecil" title="Perkecil">－</button><button type="button" data-hr="0" title="Kembalikan model 3D ke posisi awal">Atur ulang</button><span class="vm-hint2">Ctrl + scroll untuk zoom</span></div>')+'</div>';}
/* kirim perintah putar ke halaman HTML; hanya model 3D di dalamnya yang berputar */
function hRot(box,delta){const f=box.querySelector('.vm-hbox iframe');if(!f||!f.contentWindow)return;const cur=+box.dataset.rot||0,deg=delta==='reset'?0:(((cur+delta)%360)+360)%360;box.dataset.rot=deg;
  try{f.contentWindow.postMessage({vivaRot:delta},'*');}catch(e){}
  const a=box.querySelector('.vm-ang');if(a)a.textContent='Rotasi '+deg+'°';const m=box.querySelector('.vm-rotm');if(m)m.setAttribute('aria-label','Putar 90° searah jarum jam (sekarang '+deg+'°)');}
if(!window.__vmHRot){window.__vmHRot=1;
  document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.vm-html [data-hr], .vm-html .vm-rotm');if(!b)return;e.preventDefault();e.stopPropagation();const box=b.closest('.vm-html');
    const v=b.dataset.hr;if(v==='zin'||v==='zout'){const f=box.querySelector('.vm-hbox iframe');try{f.contentWindow.postMessage({vivaZoom:v==='zin'?'in':'out'},'*');}catch(_){}return;}if(v==='fy'||v==='fx'){const f=box.querySelector('.vm-hbox iframe');try{f.contentWindow.postMessage({vivaFlip:v==='fy'?'y':'x'},'*');}catch(_){}return;}
    hRot(box,b.classList.contains('vm-rotm')?90:(v==='0'?'reset':+v));},true);
  document.addEventListener('keydown',e=>{const b=e.target.closest&&e.target.closest('.vm-html .vm-rotm');if(!b||(e.key!=='Enter'&&e.key!==' '))return;e.preventDefault();e.stopPropagation();hRot(b.closest('.vm-html'),90);},true);}
function m3dHtml(m,alt){if(!m)return '';if(m.type==='glb'&&/^data:/.test(m.data||''))return '<figure class="vm-fig">'+reg('glb',m.data,alt||m.name||'Model 3D')+(alt?'<figcaption>'+E(alt)+'</figcaption>':'')+'</figure>';
  if(m.type==='html'&&m.html)return '<figure class="vm-fig">'+htmlFrame(m.html,alt||m.name)+(alt?'<figcaption>'+E(alt)+'</figcaption>':'')+'</figure>';return '';}
function stim(q,opt){opt=opt||{};let h=q.m3d?m3dHtml(q.m3d,q.ia)+(Array.isArray(q.m3dx)?q.m3dx.map((m,j)=>m3dHtml(m,'Model 3D '+(j+2)+(m.name?' · '+m.name:''))).join(''):''):'';const s3=!!q.s3d;
  if(q.img&&/^data:image\//.test(q.img)&&s3)h+='<figure class="vm-fig">'+reg('img',q.img,q.ia||'Gambar stimulus')+(q.ia?'<figcaption>'+E(q.ia)+'</figcaption>':'')+'</figure>';
  else if(q.img&&/^data:image\//.test(q.img)&&opt.img2d)h+='<figure class="tx-qfig vm-fig"><img src="'+q.img+'" alt="'+E(q.ia||'Gambar referensi soal')+'">'+(q.ia?'<figcaption>'+E(q.ia)+'</figcaption>':'')+'</figure>';
  if(q.stbl&&String(q.stbl).trim())h+=s3?'<figure class="vm-fig">'+reg('tbl',q.stbl,'Tabel stimulus')+'</figure>':tblHtml(q.stbl);
  return h?'<div class="vm-stim">'+h+'</div>':'';}
const om=(q,k)=>q&&Array.isArray(q.om)?q.om[k]||null:null;
const okM3d=m=>!!(m&&((m.type==='glb'&&/^data:/.test(m.data||''))||(m.type==='html'&&m.html)));
function hasMedia(q,k){const m=om(q,k);return !!(m&&((m.img&&/^data:image\//.test(m.img))||(m.tbl&&String(m.tbl).trim())||okM3d(m.m3d)));}
function optMedia(q,k){const m=om(q,k);if(!hasMedia(q,k))return '';const alt=(q.o&&q.o[k])||('Pilihan '+LT[k]);
  if(okM3d(m.m3d))return '<span class="vm-opt">'+(m.m3d.type==='glb'?reg('glb',m.m3d.data,alt,true):htmlFrame(m.m3d.html,alt,true))+'</span>';
  if(m.d3)return '<span class="vm-opt">'+(m.img?reg('img',m.img,alt,true):reg('tbl',m.tbl,alt,true))+'</span>';
  return '<span class="vm-opt">'+(m.img?'<img src="'+m.img+'" alt="'+E(alt)+'">':tblHtml(m.tbl))+'</span>';}
const showText=(q,k)=>{const m=om(q,k);return !(m&&m.auto&&hasMedia(q,k));};
/* ---------- gaya ---------- */
const css=`.vm-stim{display:grid;gap:10px;margin:10px 0}.vm-fig{margin:0}.vm-fig figcaption{font-size:13px;color:#4a5d59;margin-top:4px}
.vm3d{position:relative;width:100%;border:1px solid #cfe0dc;border-radius:12px;background:radial-gradient(circle at 50% 35%,#ffffff,#e8f3f0);overflow:hidden}
.vm3d:not(.mini){display:flex;flex-direction:column}.vm3d:not(.mini) .vm-bar{order:-1;border-top:0;border-bottom:1px solid #d7e6e2}.vm3d .vm-cv{display:block;width:100%;height:clamp(340px,60vh,620px);cursor:grab}.vm3d .vm-cv:active{cursor:grabbing}.vm3d .vm-cv:focus-visible{outline:3px solid #0d6b61;outline-offset:-3px}
.vm3d.mini{display:block;min-width:150px;border-radius:10px}.vm3d.mini .vm-cv{height:150px}
.vm-hint{position:absolute;right:6px;bottom:5px;font-size:11px;font-weight:700;color:#0d6b61;background:#ffffffd9;border-radius:999px;padding:1px 7px;pointer-events:none}
.vm-bar{display:flex;flex-wrap:wrap;gap:6px;padding:6px 8px;border-top:1px solid #d7e6e2;background:#f7fbfa}
.vm-bar button{font:inherit;font-size:13px;font-weight:600;padding:5px 10px;border-radius:999px;border:1px solid #9cc7be;background:#fff;color:#0d4f48;cursor:pointer}.vm-bar button:hover{background:#0d6b61;color:#fff}
.vm-opt{display:block;margin-top:6px;max-width:100%}.vm-opt img{display:block;max-width:100%;max-height:200px;border-radius:8px;border:1px solid #d7e6e2;background:#fff}
.vm-tblw{overflow-x:auto;max-width:100%}.vm-tbl{border-collapse:collapse;font-size:14px;background:#fff;margin:2px 0}.vm-tbl caption{text-align:left;font-weight:700;padding:2px 0 4px}
.vm-tbl th,.vm-tbl td{border:1px solid #8fb5ae;padding:5px 9px;text-align:left;vertical-align:top}.vm-tbl th{background:#dff3ef}
.vm-html.mini{display:block;min-width:180px}.vm-html.mini .vm-hbox{height:200px}.vm-html{border:1px solid #cfe0dc;border-radius:12px;overflow:hidden;background:#fff}.vm-html:not(.mini){display:flex;flex-direction:column}.vm-html:not(.mini) .vm-bar{order:-1;border-top:0;border-bottom:1px solid #d7e6e2}.vm-hbox{position:relative;overflow:hidden;height:clamp(380px,66vh,700px)}.vm-html iframe{display:block;position:absolute;left:0;top:0;width:100%;height:100%;border:0;transform-origin:50% 50%}
.vm-gz{position:absolute;left:6px;bottom:4px;width:96px;height:96px;pointer-events:none;z-index:2;filter:drop-shadow(0 0 2px rgba(255,255,255,.9))}.vm3d:not(.mini){position:relative}
.vm-bar[hidden],.vm-bar [hidden]{display:none!important}.vm-hint2{align-self:center;margin-left:auto;font-size:12px;color:#55706b}
.vm-ang{align-self:center;font-size:12.5px;font-weight:700;color:#0d4f48;margin-left:auto}
.vm-rotm{position:absolute;left:6px;top:6px;z-index:2;font-size:11.5px;font-weight:700;color:#0d4f48;background:#fff;border:1px solid #9cc7be;border-radius:999px;padding:2px 8px;cursor:pointer;user-select:none}.vm-rotm:hover,.vm-rotm:focus-visible{background:#0d6b61;color:#fff;outline:none}
.vm-2d img{display:block;max-width:100%;max-height:360px;margin:auto}.vm-note{font-size:12px;color:#4a5d59;margin:4px 8px}
html.a-dark .vm3d,body.a-dark .vm3d{background:radial-gradient(circle at 50% 35%,#2c3a38,#1b2523)}`;
function addCss(){if(document.getElementById('vm-css'))return;const s=document.createElement('style');s.id='vm-css';s.textContent=css;(document.head||document.documentElement).appendChild(s);}
addCss();
window.VivaMedia={gzHtml,gzSet,E,parseTbl,tblHtml,stim,m3dHtml,glbParse,optMedia,hasMedia,showText,mountAll,reg,
  /* teks pengganti untuk pilihan yang hanya berupa media (dipakai sebagai keterangan untuk pembaca layar) */
  autoText:(m,k)=>(m&&okM3d(m.m3d)?'Model 3D pilihan ':m&&m.img?'Gambar pilihan ':'Tabel pilihan ')+LT[k]};
})();
