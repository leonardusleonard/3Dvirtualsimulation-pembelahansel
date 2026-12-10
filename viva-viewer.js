/* VIVABIOLOGY · penampil berkas bersama (Portal Guru & E-Module):
   PDF per halaman, gambar, video, teks, Word (.docx), PowerPoint (.pptx), Excel (.xlsx),
   Aktivitas 3D interaktif (.html) dan tautan (YouTube, PhET, situs lain). */
(function(){
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function unzipEntry(buf,name){const u=new Uint8Array(buf),dv=new DataView(buf);let e=u.length-22;while(e>=0&&dv.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw new Error('Berkas Word tidak valid');
  let p=dv.getUint32(e+16,true);const cnt=dv.getUint16(e+10,true),td=new TextDecoder();
  for(let i=0;i<cnt;i++){const m=dv.getUint16(p+10,true),cs=dv.getUint32(p+20,true),nl=dv.getUint16(p+28,true),el=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),lo=dv.getUint32(p+42,true),nm=td.decode(u.subarray(p+46,p+46+nl));
    if(nm===name){const l2=dv.getUint16(lo+26,true),x2=dv.getUint16(lo+28,true),data=u.subarray(lo+30+l2+x2,lo+30+l2+x2+cs);if(m===0)return td.decode(data);
      if(typeof DecompressionStream==='undefined')throw new Error('Browser ini belum dapat membaca berkas Word. Gunakan Chrome/Edge terbaru.');
      const ds=new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));return await new Response(ds).text();}
    p+=46+nl+el+cl;}throw new Error('Isi dokumen Word tidak ditemukan');}
async function xlsxRows(buf){const P=new DOMParser(),rd=async n=>{try{return await unzipEntry(buf,n);}catch(e){return '';}};
  const ss=await rd('xl/sharedStrings.xml'),SS=[];if(ss){const d=P.parseFromString(ss,'application/xml');[...d.getElementsByTagName('si')].forEach(si=>SS.push([...si.getElementsByTagName('t')].map(t=>t.textContent).join('')));}
  let sheet='xl/worksheets/sheet1.xml';const wb=await rd('xl/workbook.xml'),wr=await rd('xl/_rels/workbook.xml.rels');
  if(wb&&wr){const d=P.parseFromString(wb,'application/xml'),s0=d.getElementsByTagName('sheet')[0];if(s0){const id=s0.getAttribute('r:id')||s0.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id');
    const rr=[...P.parseFromString(wr,'application/xml').getElementsByTagName('Relationship')].find(r=>r.getAttribute('Id')===id);if(rr){const t=rr.getAttribute('Target').replace(/^\/?(xl\/)?/,'');sheet='xl/'+t;}}}
  const xml=await rd(sheet);if(!xml)throw new Error('Lembar kerja Excel tidak ditemukan.');
  const d=P.parseFromString(xml,'application/xml'),out=[];
  [...d.getElementsByTagName('row')].forEach(r=>{const row=[];[...r.getElementsByTagName('c')].forEach(c=>{const ref=c.getAttribute('r')||'',m=ref.match(/^[A-Z]+/);let ci=row.length;
      if(m){ci=0;for(const ch of m[0])ci=ci*26+(ch.charCodeAt(0)-64);ci--;}
      const t=c.getAttribute('t'),v=c.getElementsByTagName('v')[0];let val='';
      if(t==='s'&&v)val=SS[+v.textContent]||'';else if(t==='inlineStr')val=[...c.getElementsByTagName('t')].map(x=>x.textContent).join('');else if(v)val=v.textContent;
      row[ci]=val;});out.push([...row].map(x=>x==null?'':String(x).trim()));});
  return out;}

function zipNames(buf){const u=new Uint8Array(buf),dv=new DataView(buf);let e=u.length-22;while(e>=0&&dv.getUint32(e,true)!==0x06054b50)e--;if(e<0)return[];let p=dv.getUint32(e+16,true);const cnt=dv.getUint16(e+10,true),td=new TextDecoder(),out=[];
  for(let i=0;i<cnt;i++){const nl=dv.getUint16(p+28,true),el=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true);out.push(td.decode(u.subarray(p+46,p+46+nl)));p+=46+nl+el+cl;}return out;}

async function docxHtml(buf){const W='http://schemas.openxmlformats.org/wordprocessingml/2006/main',xml=await unzipEntry(buf,'word/document.xml'),d=new DOMParser().parseFromString(xml,'application/xml');
  const ch=(n,l)=>[...n.childNodes].filter(x=>x.namespaceURI===W&&x.localName===l);
  const runs=p=>{let h='';p.getElementsByTagNameNS(W,'r').length;[...p.getElementsByTagNameNS(W,'r')].forEach(r=>{const pr=ch(r,'rPr')[0],b=pr&&ch(pr,'b').length,it=pr&&ch(pr,'i').length,u=pr&&ch(pr,'u').length;let t='';[...r.childNodes].forEach(x=>{if(x.localName==='t')t+=esc(x.textContent);else if(x.localName==='tab')t+=' &nbsp; ';else if(x.localName==='br')t+='<br>';});if(!t)return;if(b)t='<b>'+t+'</b>';if(it)t='<i>'+t+'</i>';if(u)t='<u>'+t+'</u>';h+=t;});return h;};
  const para=p=>{const pr=ch(p,'pPr')[0],st=pr&&ch(pr,'pStyle')[0],sv=st?(st.getAttributeNS(W,'val')||st.getAttribute('w:val')||''):'',num=pr&&ch(pr,'numPr').length,h=runs(p);if(!h)return '';
    const m=/(heading|judul|title)\s*(\d)?/i.exec(sv);if(m){const lv=Math.min(4,Math.max(1,+m[2]||1));return '<h'+(lv+1)+'>'+h+'</h'+(lv+1)+'>';}return (num||/list|daftar|bullet/i.test(sv))?'<p style="margin:2px 0 2px 18px">• '+h+'</p>':'<p style="margin:4px 0">'+h+'</p>';};
  const tbl=t=>'<table>'+ch(t,'tr').map(tr=>'<tr>'+ch(tr,'tc').map(tc=>'<td>'+[...tc.childNodes].map(x=>x.localName==='p'?para(x):x.localName==='tbl'?tbl(x):'').join('')+'</td>').join('')+'</tr>').join('')+'</table>';
  const body=d.getElementsByTagNameNS(W,'body')[0];if(!body)return '<p>(dokumen kosong)</p>';
  return [...body.childNodes].map(x=>x.localName==='p'?para(x):x.localName==='tbl'?tbl(x):'').join('')||'<p>(dokumen tidak berisi teks)</p>';}

async function pptxHtml(buf){const A='http://schemas.openxmlformats.org/drawingml/2006/main';const sl=zipNames(buf).map(n=>/^ppt\/slides\/slide(\d+)\.xml$/.exec(n)).filter(Boolean).sort((a,b)=>a[1]-b[1]);
  if(!sl.length)return '<div class="empty">Tidak ada slide yang terbaca.</div>';let h='';
  for(const m of sl){const d=new DOMParser().parseFromString(await unzipEntry(buf,m[0]),'application/xml');const ps=[...d.getElementsByTagNameNS(A,'p')].map(p=>[...p.getElementsByTagNameNS(A,'t')].map(t=>t.textContent).join('')).filter(t=>t.trim());
    h+='<div class="pa-slide"><b>Slide '+m[1]+'</b>'+(ps.length?ps.map((t,i)=>i?'<div>'+esc(t)+'</div>':'<div style="font-weight:700;font-size:16px;margin:4px 0">'+esc(t)+'</div>').join(''):'<div class="note">(slide tanpa teks)</div>')+'</div>';}
  return h;}

function kind(it){const n=String(it.nama||'').toLowerCase(),t=String(it.tipe||'');
  if(it.url)return'link';
  if(/pdf/.test(t)||n.endsWith('.pdf'))return'pdf';if(/^image\//.test(t)||/\.(png|jpe?g|webp|gif|bmp|svg)$/.test(n))return'img';if(/^video\//.test(t)||/\.(mp4|webm|ogg|m4v|mov)$/.test(n))return'video';
  if(/^audio\//.test(t)||/\.(mp3|wav|m4a|oga)$/.test(n))return'audio';if(/\.html?$/.test(n)||/html/.test(t))return'html';
  if(n.endsWith('.docx'))return'docx';if(n.endsWith('.pptx'))return'pptx';if(n.endsWith('.xlsx'))return'xlsx';if(/^text\//.test(t)||/\.(txt|csv|md)$/.test(n))return'txt';return'lain';}
function embedUrl(u){let m=/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([\w-]{6,})/i.exec(u);if(m)return'https://www.youtube-nocookie.com/embed/'+m[1];
  m=/drive\.google\.com\/file\/d\/([\w-]+)/i.exec(u);if(m)return'https://drive.google.com/file/d/'+m[1]+'/preview';return u;}
/* body: elemen tujuan · it: data berkas · bl: Blob (null untuk tautan) · url: objectURL · alive(): false bila tampilan sudah ditutup */
async function render(body,it,bl,url,alive){alive=alive||(()=>true);const k=kind(it);
  try{
    if(k==='link'){const e=embedUrl(it.url);body.innerHTML='<div class="vv-frame"><iframe src="'+esc(e)+'" title="'+esc(it.judul)+'" allow="fullscreen; autoplay; encrypted-media" allowfullscreen loading="lazy"></iframe></div><p class="note">Tautan: <a href="'+esc(it.url)+'" target="_blank" rel="noopener">'+esc(it.url)+'</a> · membutuhkan internet. Bila tidak tampil, tekan tautan untuk membukanya di tab baru.</p>';return;}
    if(k==='pdf'){let lib;try{lib=await import(new URL('lib/pdf.min.mjs',location.href).href);lib.GlobalWorkerOptions.workerSrc=new URL('lib/pdf.worker.min.mjs',location.href).href;}catch(e){body.innerHTML='<iframe src="'+url+'" title="'+esc(it.judul)+'" style="width:100%;height:75vh;border:0"></iframe>';return;}
      const pdf=await lib.getDocument({data:new Uint8Array(await bl.arrayBuffer())}).promise;body.innerHTML='<p class="note">'+pdf.numPages+' halaman</p>';const W=Math.max(260,Math.min(1100,(body.clientWidth||800)-10));
      for(let n=1;n<=pdf.numPages;n++){if(!alive())return;const pg=await pdf.getPage(n),v1=pg.getViewport({scale:1}),sc=W/v1.width*(window.devicePixelRatio||1),vp=pg.getViewport({scale:sc});const c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;c.style.width=W+'px';c.setAttribute('role','img');c.setAttribute('aria-label',(it.judul||'Dokumen')+' halaman '+n);body.appendChild(c);await pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;}return;}
    if(k==='img'){body.innerHTML='<img src="'+url+'" alt="'+esc(it.ket||it.judul)+'">';return;}
    if(k==='video'){body.innerHTML='<video src="'+url+'" controls playsinline></video>';return;}
    if(k==='audio'){body.innerHTML='<audio src="'+url+'" controls style="width:100%"></audio>';return;}
    if(k==='html'){body.innerHTML='<div class="vv-frame tall"><iframe src="'+url+'" title="'+esc(it.judul)+'" sandbox="allow-scripts allow-pointer-lock allow-popups" allow="fullscreen" allowfullscreen></iframe></div><p class="note">Aktivitas interaktif berjalan di dalam bingkai ini. Gunakan tombol layar penuh bila tersedia.</p>';return;}
    if(k==='txt'){body.innerHTML='<pre>'+esc(await bl.text())+'</pre>';return;}
    if(k==='docx'){body.innerHTML='<p class="note">Tampilan teks dan tabel dari berkas Word.</p><div class="pa-doc">'+await docxHtml(await bl.arrayBuffer())+'</div>';return;}
    if(k==='pptx'){body.innerHTML='<p class="note">Tampilan teks setiap slide. Agar tampilan slide lengkap (gambar, warna), unggah juga versi PDF dari presentasi.</p>'+await pptxHtml(await bl.arrayBuffer());return;}
    if(k==='xlsx'){const rows=await xlsxRows(await bl.arrayBuffer());body.innerHTML=rows.length?'<div class="pa-doc"><table>'+rows.slice(0,500).map(r=>'<tr>'+r.map(c=>'<td>'+esc(c)+'</td>').join('')+'</tr>').join('')+'</table></div>':'<div class="empty">Lembar kerja kosong.</div>';return;}
    body.innerHTML='<div class="empty">Berkas <b>'+esc(it.nama)+'</b> tidak dapat ditampilkan langsung di browser. Gunakan tombol unduh lalu buka dengan aplikasinya.</div>';}
  catch(e){body.innerHTML='<div class="empty">Berkas tidak dapat ditampilkan: '+esc(e.message)+'.</div>';}}
window.VivaView={kind,render,embedUrl,docxHtml,pptxHtml,esc};
})();
