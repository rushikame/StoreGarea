function note(t){const d=document.createElement('div');d.className='ov';d.innerHTML='<div class="card" style="max-width:320px"></div>';d.firstChild.textContent=t;d.onclick=()=>d.remove();document.body.appendChild(d)}
function ask(t,yes){note(t);const d=document.body.lastChild,c=d.firstChild,r=document.createElement('p');r.innerHTML='<button class="btn">Remove</button> <button class="btn g">Cancel</button>';c.appendChild(r);r.firstChild.onclick=yes}
let S={acc:null,products:[],invoices:[],user:false},tab='home',cart=[],msg='';
try{const d=JSON.parse(localStorage.getItem('garea')||'null');if(d)S=Object.assign(S,d)}catch(e){}
const save=()=>{try{localStorage.setItem('garea',JSON.stringify(S))}catch(e){}sync()};
const $=s=>document.querySelector(s),esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const m=n=>'$'+(+n).toFixed(2),uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,5);
const go=t=>{tab=t;msg='';render()};
function render(){
 const a=$('#app');
 if(!S.acc||!S.user){a.innerHTML=authView();return}
 const tabs=[['home','Home'],['invoice','Invoice'],['stock','Stock'],['report','Report'],['account','Account']];
 a.innerHTML=`<header><span class="logo">Garea</span><nav>${tabs.map(t=>`<button title="${t[1]}" class="${tab==t[0]?'on':''}" onclick="go('${t[0]}')">${t[1]}</button>`).join('')}</nav>${themeSwitch()}</header><main>${{home,invoice,stock,report,account}[tab]()}</main>`;
 paint();avatar();
}
let reg=false;
function authView(){
 const su=!S.acc||reg,f=(id,label,type)=>`<input id="${id}" type="${type||'text'}" placeholder="${label}" aria-label="${label}">`;
 return `<div class="lg"><div class="lf" onkeydown="if(event.key=='Enter'&&event.target.tagName=='INPUT')this.querySelector('.go').click()">
 <h1>${su?'Create your store':'Welcome back!'}</h1><p class="sub">Manage your stock and invoices with <b>Garea</b>.</p>
 ${su?f('sn','Store name')+f('ph','Telephone','tel')+f('lo','Location'):f('ph','Telephone','tel')}
 <div class="pw">${f('pw','Password','password')}<button type="button" onclick="const i=$('#pw');i.type=i.type=='password'?'text':'password';this.textContent=i.type=='password'?'Show':'Hide'">Show</button></div>
 <div class="err">${msg}</div><button class="go" onclick="${su?'signup()':'signin()'}">${su?'Register':'Login'}</button>
 ${S.acc?`<p class="sw2">${reg?'Already have an account?':'Not a member?'} <button type="button" onclick="reg=!reg;msg='';render()">${reg?'Log in':'Register now'}</button></p>`:''}
 <p class="sub">The page owner can see your store name, telephone and login times.</p></div>
 <div class="rt"><div class="art"><div class="mini"><b>Today’s invoice</b><span></span><span></span><span></span><em>Paid</em></div></div><p>Make your selling easier and organized<br>with <b>Garea</b></p></div></div>`;
}
function signup(){
 const v=i=>$('#'+i).value.trim();
 if(!v('sn')||!v('ph')||!v('pw')){msg='Please fill store name, telephone and password.';return render()}
 const make=()=>{if(reg){S.products=[];S.invoices=[];cart=[];reg=false}
 S.acc={name:v('sn'),phone:v('ph'),loc:v('lo'),pw:v('pw')};S.user=true;msg='';save();render();track('in');};
 if(reg)ask('A new account removes the current store, its products and invoices. Continue?',()=>{make();document.querySelectorAll('.ov').forEach(e=>e.remove())});else make();
}
async function signin(){
 if($('#ph').value.trim()==S.acc.phone&&(S.acc.pw?$('#pw').value==S.acc.pw:await sha($('#pw').value)==S.acc.h)){S.acc.pw=$('#pw').value;S.user=true;msg='';save();render();track('in')}
 else{msg='Wrong telephone or password.';render()}
}
function home(){
 const I=S.invoices,low=S.products.filter(p=>p.qty<=lim(p)),today=isoD(new Date());
 const sum=l=>l.reduce((s,i)=>s+i.total,0);
 const td=sumOf(I.filter(i=>ik(i)==today)),month=sum(I.filter(i=>ik(i).slice(0,7)==today.slice(0,7)));
 const sold={};I.forEach(i=>i.items.forEach(c=>sold[c.name]=(sold[c.name]||0)+c.qty));
 const best=Object.entries(sold).sort((x,y)=>y[1]-x[1]).slice(0,5);
 return `<h1>Welcome, ${esc(S.acc.name)}</h1>
 <div class="act"><button class="btn" onclick="tab='invoice';render()">+ New invoice</button><button class="btn g" onclick="tab='stock';render()">+ Add product</button></div>
 <div class="tiles">${[['Sales today',m(sum(I.filter(i=>ik(i)==today))),'#a8f3fd'],['Total sales',m(sum(I)),'#d8fca8'],['Invoices today',td.n,'#e9bd72'],['Items sold today',td.items,'#e79dfc'],['This month',m(month),'#a8f3fd'],['Stock value',m(S.products.reduce((a,p)=>a+p.qty*p.price,0)),'#d8fca8']].map(t=>`<div style="background:${t[2]}"><b>${t[1]}</b>${t[0]}</div>`).join('')}</div>
 <div class="box"><b>Products</b><input placeholder="Search price and stock by name" aria-label="Product name" oninput="const q=this.value.trim().toLowerCase(),g=this.nextElementSibling;g.classList.toggle('find',!!q);g.querySelectorAll('.pc').forEach(c=>c.hidden=!c.dataset.n.includes(q))"><div class="pg">${S.products.map(p=>`<div class="pc" data-n="${esc(p.name.toLowerCase())}">${p.img?`<img class="im" src="${p.img}" alt="${esc(p.name)}" onclick="showPh(this.src)">`:'<span class="im"></span>'}<div>${esc(p.name)}</div><div class="q">${m(p.price)}</div><small class="${p.qty<=lim(p)?'low':'mu'}">${p.qty} left</small></div>`).join('')||'<p class="mu">No products yet. Tap “+ Add product”.</p>'}</div>${S.products.length>4?`<button type="button" class="btn g more" onclick="this.textContent=this.previousElementSibling.classList.toggle('all')?'View less':'View more'">View more</button>`:''}</div>
 ${best.length?`<div class="box"><b>Best sellers</b>${best.map(([n,q])=>`<div class="tr"><div>${esc(n)}</div><span>${q} sold</span></div>`).join('')}</div>`:''}
 <div class="box"><b>Latest invoices</b>${I.slice(-5).reverse().map(i=>`<div class="tr"><div><b>${esc(i.cust||'Invoice #'+i.no)}</b><small>${esc(dm(ik(i))||i.date)}</small></div><span class="up">${m(i.total)}</span><button class="btn g" onclick="dl('pdf',${i.no})">PDF</button><button class="btn g" onclick="dl('png',${i.no})">Photo</button></div>`).join('')||'<p class="mu">No invoices yet.</p>'}</div>
 ${low.length?`<div class="box"><b>Low stock</b>${low.map(p=>`<div class="tr"><div>${esc(p.name)}</div><span class="low">${p.qty} left</span></div>`).join('')}</div>`:''}`;
}
function stockTable(del){
 return `<div class="tw"><table><tr><th></th><th>Product</th><th class="r">Price</th><th class="r">Qty</th>${del?'<th>Remind at</th>':''}${del?'<th></th>':''}</tr>
 ${S.products.map(p=>`<tr><td>${p.img?`<img class="th" src="${p.img}" alt="" onclick="showPh(this.src)">`:'<span class="th"></span>'}</td><td>${esc(p.name)}</td><td class="r">${m(p.price)}${p.khr!=null?`<br><small class="mu">${p.khr.toLocaleString()} KHR</small>`:''}</td><td class="r ${p.qty<=lim(p)?'low':''}">${p.qty}</td>${del?`<td><input type="number" min="0" style="width:80px" aria-label="Remind at, for ${esc(p.name)}" value="${p.low??''}" placeholder="${lim()}" onchange="setPL('${p.id}',this.value)"></td>`:''}${del?`<td class="r"><button class="btn g" onclick="chgPhoto('${p.id}')">Photo</button> <span style="display:inline-flex;gap:4px;vertical-align:middle"><button class="btn g" aria-label="Remove from stock" onclick="adj('${p.id}',-(parseInt(this.nextElementSibling.value)||0))">−</button><input type="number" min="1" value="1" aria-label="Amount for ${esc(p.name)}" style="width:70px;text-align:center"><button class="btn g" aria-label="Add to stock" onclick="adj('${p.id}',Math.abs(parseInt(this.previousElementSibling.value)||0))">+</button></span> <button class="btn d" onclick="rem('${p.id}')">Remove</button></td>`:''}</tr>`).join('')||`<tr><td colspan="5" class="mu">No products yet. Add them in Stock.</td></tr>`}</table></div>`;
}
const lim=p=>p?.low??S.acc.low??5;
function setPL(id,v){const p=S.products.find(x=>x.id==id),n=parseInt(v);if(n>=0)p.low=n;else delete p.low;save();render()}
function setLow(){const v=parseInt($('#lw').value);if(!(v>=0)){note('Enter 0 or more.');return}S.acc.low=v;save();render();note('Saved. You will be reminded at '+v+' or fewer.')}
function stock(){
 return `<div class="card"><h2>Add product</h2><div class="row"><div><label>Name</label><input id="pn"></div><div><label for="pp">Price</label><input id="pp" type="number" min="0" step="any"></div><div><label for="pc">Currency</label><select id="pc"><option>USD</option><option>KHR</option></select></div><div><label for="pr">KHR per 1 USD</label><input id="pr" type="number" min="1" value="${S.acc.rate||4100}"></div><div><label>Quantity</label><input id="pq" type="number" min="0" step="1"></div><div><label for="pl">Low stock reminder</label><input id="pl" type="number" min="0" placeholder="${lim()}"></div><div><label>Photo (optional)</label><input id="pi" type="file" accept="image/*"></div></div><button class="btn" style="width:100%;margin-top:12px" onclick="addP()">Set</button><div class="err">${msg}</div></div>
 <input type="file" id="chg" accept="image/*" hidden onchange="setPhoto(this)"><div class="card"><h2>Stock</h2>${stockTable(true)}</div>`;
}
async function addP(){
 const n=$('#pn').value.trim(),a=parseFloat($('#pp').value),q=parseInt($('#pq').value),kh=$('#pc').value=='KHR',rate=parseFloat($('#pr').value)||4100,p=kh?a/rate:a,low=parseInt($('#pl').value);
 if(!n||isNaN(p)||isNaN(q)||p<0||q<0){msg='Enter a name, price and quantity.';return render()}
 const ex=S.products.find(x=>x.name.toLowerCase()==n.toLowerCase());
 const f=$('#pi').files[0],img=f?await readImg(f):'';
 if(f&&!img){note('Could not read this photo. Try another picture.');return}
 S.acc.rate=rate;
 const extra={khr:kh?a:null};if(low>=0)extra.low=low;
 if(ex){Object.assign(ex,extra);ex.qty+=q;ex.price=p;if(img)ex.img=img}else S.products.push({id:uid(),name:n,price:p,qty:q,img,...extra});
 msg='';save();render();
}
function adj(id,d){if(!d)return;const p=S.products.find(x=>x.id==id);if(p){p.qty=Math.max(0,p.qty+d);save();render()}}
function rem(id){ask('Remove this product from stock?',()=>{S.products=S.products.filter(x=>x.id!=id);cart=cart.filter(c=>c.id!=id);save();render()})}
function addI(){
 const p=S.products.find(x=>x.id==$('#ip').value),q=parseInt($('#iq').value);
 if(!p||!q||q<1){msg='Choose a product and quantity.';return render()}
 const c=cart.find(x=>x.id==p.id),have=(c?c.qty:0)+q;
 if(have>p.qty){msg='Only '+p.qty+' of '+p.name+' in stock.';return render()}
 if(c)c.qty=have;else cart.push({id:p.id,name:p.name,price:p.price,qty:q});
 msg='';render();
}
function toPdf(c){
 const bin=atob(c.toDataURL('image/jpeg',0.92).split(',')[1]),n=bin.length,img=new Uint8Array(n);
 for(let i=0;i<n;i++)img[i]=bin.charCodeAt(i);
 const W=c.width,H=c.height,pw=595,ph=Math.round(595*H/W),enc=new TextEncoder(),ch=[],xr=[];let off=0;
 const add=d=>{const b=typeof d=='string'?enc.encode(d):d;ch.push(b);off+=b.length};
 add('%PDF-1.4\n');
 xr[1]=off;add('1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n');
 xr[2]=off;add('2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n');
 xr[3]=off;add('3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 '+pw+' '+ph+']/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R>>endobj\n');
 xr[4]=off;add('4 0 obj<</Type/XObject/Subtype/Image/Width '+W+'/Height '+H+'/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length '+n+'>>stream\n');add(img);add('\nendstream endobj\n');
 const cs='q '+pw+' 0 0 '+ph+' 0 0 cm /I Do Q';
 xr[5]=off;add('5 0 obj<</Length '+cs.length+'>>stream\n'+cs+'\nendstream endobj\n');
 const xo=off;add('xref\n0 6\n0000000000 65535 f \n'+[1,2,3,4,5].map(k=>String(xr[k]).padStart(10,'0')+' 00000 n \n').join('')+'trailer<</Size 6/Root 1 0 R>>\nstartxref\n'+xo+'\n%%EOF');
 return new Blob(ch,{type:'application/pdf'});
}
async function dl(kind,no){
 const inv=no?S.invoices.find(x=>x.no==no):cur();
 if(!inv||!inv.items.length){note('Add at least one item first.');return}
 const canvas=drawInv(inv),name='Garea-invoice-'+inv.no;
 await saveFile(kind,canvas,name);
}
async function saveFile(kind,canvas,name){
 try{
  const blob=kind==='pdf'?toPdf(canvas):await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('Image export failed')),'image/png'));
  const d=window.claude?await claude.use('downloads'):null;
  if(!d){const l=document.createElement('a');l.href=URL.createObjectURL(blob);l.download=name+(kind==='pdf'?'.pdf':'.png');l.click();return}
  await d.save({filename:name+(kind==='pdf'?'.pdf':'.png'),data:blob});
 }catch(e){console.error(e);note('Could not create the file. Please try again or use Export.');}
}
function isoD(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
const dm=v=>/^\d{4}-\d\d(-\d\d)?$/.test(v)?v.split('-').reverse().join('/'):v;
function pd2(t){const x=/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(t.trim());if(!x)return'';const d=new Date(x[3],x[2]-1,x[1]);return d.getDate()==x[1]&&d.getMonth()==x[2]-1?isoD(d):''}
function ik(i){return i.iso||(isNaN(new Date(i.date))?'':isoD(new Date(i.date)))}
let rp={d:isoD(new Date()),m:isoD(new Date()).slice(0,7)};
function sumOf(l){return{n:l.length,items:l.reduce((s,i)=>s+i.items.reduce((a,c)=>a+c.qty,0),0),tax:l.reduce((s,i)=>s+(i.tax||0),0),total:l.reduce((s,i)=>s+i.total,0)}}
function sumHtml(s){return `<div class="grid"><div class="stat"><small>Invoices</small><b>${s.n}</b></div><div class="stat"><small>Items sold</small><b>${s.items}</b></div><div class="stat"><small>Tax</small><b>${m(s.tax)}</b></div><div class="stat"><small>Total sales</small><b>${m(s.total)}</b></div></div>`}
function prodTable(l){const o={};l.forEach(i=>i.items.forEach(c=>{o[c.name]=o[c.name]||{q:0,a:0};o[c.name].q+=c.qty;o[c.name].a+=c.qty*c.price}));const a=Object.entries(o);return `<div class="tw"><table><tr><th>Product</th><th class="r">Qty sold</th><th class="r">Amount</th></tr>${a.map(([n,v])=>`<tr><td>${esc(n)}</td><td class="r">${v.q}</td><td class="r">${m(v.a)}</td></tr>`).join('')||'<tr><td colspan="3" class="mu">No sales.</td></tr>'}</table></div>`}
function report(){
 const p=rp.p||'day',[y,mo,d]=rp.d.split('-').map(Number),mon=new Date(y,mo-1,d-(new Date(y,mo-1,d).getDay()+6)%7),
 from=p=='week'?isoD(mon):rp.d,to=p=='week'?isoD(new Date(mon.getFullYear(),mon.getMonth(),mon.getDate()+6)):rp.d,
 len=p=='month'?7:4,list=S.invoices.filter(i=>p=='month'||p=='year'?ik(i).slice(0,len)==rp.d.slice(0,len):ik(i)>=from&&ik(i)<=to),
 label=p=='day'?dm(rp.d):p=='week'?dm(from)+' to '+dm(to):p=='month'?dm(rp.d.slice(0,7)):rp.d.slice(0,4),bd={};
 rdata={p,label,list,bd};
 list.forEach(i=>{const k=p=='year'?ik(i).slice(0,7):ik(i);bd[k]=bd[k]||{n:0,t:0};bd[k].n++;bd[k].t+=i.total});
 return `<div class="card noprint"><div class="row"><div><label for="rt">Report type</label><select id="rt" onchange="rp.p=this.value;render()">${['day','week','month','year'].map(k=>`<option value="${k}" ${k==p?'selected':''}>${k[0].toUpperCase()+k.slice(1)}</option>`).join('')}</select></div><div><label for="rd">Any date in the period</label><input id="rd" type="text" inputmode="numeric" placeholder="dd/mm/yyyy" value="${dm(rp.d)}" onchange="const v=pd2(this.value);if(v){rp.d=v;render()}else{note('Use dd/mm/yyyy, for example 31/12/2026.')}"></div></div></div>
 <div class="card"><h2>Report: ${label}</h2>${sumHtml(sumOf(list))}
 ${p=='day'?'':`<div class="tw"><table><tr><th>${p=='year'?'Month':'Date'}</th><th class="r">Invoices</th><th class="r">Total</th></tr>${Object.keys(bd).sort().map(k=>`<tr><td>${dm(k)}</td><td class="r">${bd[k].n}</td><td class="r">${m(bd[k].t)}</td></tr>`).join('')||'<tr><td colspan="3" class="mu">No sales.</td></tr>'}</table></div>`}
 <h2 style="margin-top:16px">Products sold</h2>${prodTable(list)}</div>
 <div class="row" style="justify-content:center"><div style="flex:0"><button class="btn g" onclick="preview('rep')">Preview</button></div><div style="flex:0"><button class="btn g" onclick="dlR('pdf')">Save PDF</button></div><div style="flex:0"><button class="btn g" onclick="dlR('png')">Save photo</button></div></div>`;
}
let rdata;
function preview(k){
 if(k=='inv'&&!cart.length){note('Add at least one item first.');return}
 const d=document.createElement('div');d.className='ov pv';
 d.innerHTML='<div class="card"><div class="row" style="justify-content:center;margin-bottom:12px"><button class="btn g">Save PDF</button><button class="btn g">Save photo</button><button class="btn">Close</button></div><img alt="Preview"></div>';
 d.querySelector('img').src=(k=='inv'?drawInv(cur()):drawReport()).toDataURL();
 const b=d.querySelectorAll('button'),save=t=>k=='inv'?dl(t):dlR(t);
 b[0].onclick=()=>save('pdf');b[1].onclick=()=>save('png');b[2].onclick=()=>d.remove();d.onclick=e=>{if(e.target==d)d.remove()};document.body.appendChild(d);
}
function drawReport(){
 const{p,label,list,bd}=rdata,t=sumOf(list),o={},rows=[];
 list.forEach(i=>i.items.forEach(c=>{o[c.name]=o[c.name]||{q:0,a:0};o[c.name].q+=c.qty;o[c.name].a+=c.qty*c.price}));
 const head=x=>rows.push(['h',x]),line=(x,y)=>rows.push(['l',x,y]);
 head('Summary');line('Invoices',t.n);line('Items sold',t.items);line('Tax',m(t.tax));line('Total sales',m(t.total));
 if(p!='day'){head(p=='year'?'Sales by month':'Sales by date');Object.keys(bd).sort().forEach(k=>line(dm(k)+'  ('+bd[k].n+')',m(bd[k].t)))}
 head('Products sold');Object.entries(o).forEach(([n,v])=>line(n+'  × '+v.q,m(v.a)));
 if(!list.length)line('No sales.','');
 const c=document.createElement('canvas'),H=230+rows.reduce((a,r)=>a+(r[0]=='h'?64:36),0);c.width=1600;c.height=H*2;
 const x=c.getContext('2d');x.scale(2,2);x.fillStyle='#fafaf8';x.fillRect(0,0,800,H);x.fillStyle='#111';
 const text=(v,px,y,size,right,max)=>{x.font=size+'px system-ui,sans-serif';x.textAlign=right?'right':'left';x.fillText(String(v),px,y,max)};
 text(S.acc.name,60,90,28,false,420);text('REPORT',740,95,44,true);text(label,60,140,18);
 let y=170;rows.forEach(r=>{if(r[0]=='h'){y+=64;text(r[1],60,y-18,24);x.fillRect(60,y-6,680,1)}else{y+=36;text(r[1],60,y-8,18,false,480);text(r[2],740,y-8,18,true)}});
 return c;
}
function dlR(kind){saveFile(kind,drawReport(),'Garea-report-'+rdata.label.replace(/\//g,'-').replace(/ /g,'_'))}
let meta={cu:'',tx:0,du:'',dc:0,pd:'',pc:'USD'};
const khr=v=>(Math.round(v/100)*100).toLocaleString('en-US')+' KHR';
function cur(){const sub=cart.reduce((s,c)=>s+c.qty*c.price,0),t=parseFloat(meta.tx)||0,dp=Math.min(100,Math.max(0,parseFloat(meta.dc)||0)),disc=sub*dp/100,tax=(sub-disc)*t/100,total=sub-disc+tax,rate=S.acc.rate||4100,got=parseFloat(meta.pd),paid=got>=0?(meta.pc=='KHR'?got/rate:got):null;return{no:S.invoices.length+1,date:dm(isoD(new Date())),iso:isoD(new Date()),cust:meta.cu,due:meta.du,taxPct:t,items:cart,sub,discPct:dp,disc,tax,total,rate,paid}}
function invoice(){
 const v=cur(),opts=S.products.filter(p=>p.qty>0),pd=String(v.no).padStart(5,'0'),bank=S.acc.bank||'',terms=S.acc.terms||'';
 return `<div class="card noprint"><h2>Add item</h2><div class="row"><div style="flex:2"><label>Product (from stock)</label><select id="ip">${opts.map(p=>`<option value="${p.id}">${esc(p.name)} – ${m(p.price)} (${p.qty} in stock)</option>`).join('')||'<option value="">No products in stock</option>'}</select></div><div><label>Qty</label><input id="iq" type="number" min="1" value="1"></div><div style="flex:0"><button class="btn" onclick="addI()">Add</button></div></div>
 <div class="row" style="margin-top:12px"><div><label>Customer</label><input value="${esc(meta.cu)}" onchange="meta.cu=this.value;render()"></div><div><label>Discount (%)</label><input type="number" min="0" max="100" step="any" value="${meta.dc}" onchange="meta.dc=this.value;render()"></div><div><label>Tax (%)</label><input type="number" min="0" step="0.1" value="${meta.tx}" onchange="meta.tx=this.value;render()"></div><div><label>Due date</label><input type="text" inputmode="numeric" placeholder="dd/mm/yyyy" value="${esc(dm(meta.du))}" onchange="const v=pd2(this.value);if(this.value&&!v){note('Use dd/mm/yyyy, for example 31/12/2026.')}meta.du=v;render()"></div></div><div class="row" style="margin-top:12px"><div><label>Money received</label><input type="number" min="0" step="any" value="${meta.pd}" onchange="meta.pd=this.value;render()"></div><div><label>Currency</label><select onchange="meta.pc=this.value;render()">${['USD','KHR'].map(c=>`<option ${meta.pc==c?'selected':''}>${c}</option>`).join('')}</select></div></div><div class="err">${msg}</div></div>
 <div class="paper"><div class="ph"><div class="nm">${esc(S.acc.name)}</div><div class="big">INVOICE</div></div>
 <div class="pi"><div>${esc(S.acc.phone)}<br>${esc(S.acc.loc||'')}</div><div>${v.cust?'Billed to: '+esc(v.cust):'&nbsp;'}<br>${dm(v.iso)}</div><div style="text-align:right;font-size:18px">#${pd}</div></div>
 <h3 class="dh">Description</h3><div class="ln"></div>
 ${v.items.map((c,i)=>`<div class="it"><span>${esc(c.name)} <span class="mu">× ${c.qty} @ ${m(c.price)}</span></span><span>${m(c.qty*c.price)} <button class="btn d noprint" onclick="cart.splice(${i},1);render()">✕</button></span></div>`).join('')||'<div class="it mu">No items yet.</div>'}
 <div class="ln"></div><div class="sm"><div><span>Subtotal</span><span>${m(v.sub)}</span></div>${v.disc?`<div><span>Discount (${v.discPct}%)</span><span>-${m(v.disc)}</span></div>`:''}<div><span>Tax (${v.taxPct}%)</span><span>${m(v.tax)}</span></div><div><b>Total</b><b>${m(v.total)}</b></div><div><span>Total in riel</span><span>${khr(v.total*v.rate)}</span></div>${v.paid!=null?`<div><span>Received</span><span>${m(v.paid)}</span></div><div class="${v.paid<v.total-.005?'low':''}"><span>${v.paid<v.total-.005?'Still owed':'Change'}</span><span>${m(Math.abs(v.paid-v.total))} / ${khr(Math.abs(v.paid-v.total)*v.rate)}</span></div>`:''}${v.due?`<div class="ln" style="margin:6px 0"></div><div><span>Due Date</span><span>${esc(dm(v.due))}</span></div>`:''}</div>
 ${bank||terms?`<div class="bt"><div><h3>Bank Details</h3><p>${esc(bank)}</p></div><div><h3>Terms</h3><p>${esc(terms)}</p></div></div>`:''}</div>
 <div class="row noprint" style="justify-content:center"><div style="flex:0"><button class="btn g" onclick="preview('inv')">Preview</button></div><div style="flex:0"><button class="btn g" onclick="dl('pdf')">Save PDF</button></div><div style="flex:0"><button class="btn g" onclick="dl('png')">Save photo</button></div><div style="flex:0"><button class="btn" onclick="saveI()">Save invoice</button></div></div>`;
}
function saveI(){
 if(!cart.length){msg='Add at least one item.';return render()}
 const inv=cur();inv.items=cart.map(c=>({...c}));
 cart.forEach(c=>{const p=S.products.find(x=>x.id==c.id);if(p)p.qty-=c.qty});
 S.invoices.push(inv);cart=[];meta={cu:'',tx:meta.tx,du:'',dc:0,pd:'',pc:meta.pc};save();go('home');
 const out=S.products.filter(p=>p.qty<=lim(p)&&inv.items.some(c=>c.id==p.id||c.name==p.name));
 if(out.length)note('Restock soon: '+out.map(p=>p.name+' ('+p.qty+' left)').join(', '));
}
function wrap(x,t,w){const out=[];t.split('\n').forEach(p=>{let l='';p.split(' ').forEach(wd=>{const n=l?l+' '+wd:wd;if(x.measureText(n).width>w&&l){out.push(l);l=wd}else l=n});out.push(l)});return out}
function drawInv(inv){
 inv=Object.assign({sub:inv.total,tax:0,taxPct:0,due:''},inv);
 const W=800,c=document.createElement('canvas');c.width=W;c.height=2400;
 const x=c.getContext('2d'),F=(s,b)=>x.font=(b?'500 ':'')+s+'px system-ui,sans-serif',L=(a,b,y)=>{x.fillStyle='#bbb';x.fillRect(a,y,b-a,1)},K='#111',G='#666';
 x.fillStyle='#fafaf8';x.fillRect(0,0,W,2400);
 x.fillStyle=K;F(26,1);x.textAlign='left';x.fillText(S.acc.name.slice(0,22),60,95);
 x.textAlign='right';F(54);x.fillText('INVOICE',740,100);
 F(16);x.textAlign='left';x.fillStyle=G;x.fillText(S.acc.phone,60,175);x.fillText(S.acc.loc||'',60,205);
 x.fillText(inv.cust?'Billed to: '+inv.cust:'',330,175);x.fillText(dm(ik(inv))||inv.date,330,205);
 x.fillStyle=K;F(24);x.textAlign='right';x.fillText('#'+String(inv.no).padStart(5,'0'),740,178);
 x.textAlign='left';F(34);x.fillText('Description',60,300);L(60,740,325);
 let y=365;x.fillStyle=K;F(18);
 inv.items.forEach(it=>{x.textAlign='left';x.fillText(it.name.slice(0,34)+'  × '+it.qty,60,y);x.textAlign='right';x.fillText(m(it.qty*it.price),740,y);y+=38});
 L(60,740,y-14);y+=28;
 const row=(a,b,bold)=>{x.fillStyle=K;x.textAlign='left';F(18,bold);x.fillText(a,470,y);x.textAlign='right';x.fillText(b,740,y);y+=38};
 row('Subtotal',m(inv.sub));if(inv.disc)row('Discount ('+inv.discPct+'%)','-'+m(inv.disc));row('Tax ('+inv.taxPct+'%)',m(inv.tax));row('Total',m(inv.total),1);if(inv.rate)row('Total in riel',khr(inv.total*inv.rate));if(inv.paid!=null){row('Received',m(inv.paid));row(inv.paid<inv.total-.005?'Still owed':'Change',m(Math.abs(inv.paid-inv.total)))}
 if(inv.due){L(470,740,y-16);y+=18;row('Due Date',dm(inv.due))}
 const bank=(S.acc.bank||'').split('\n').filter(Boolean),terms=S.acc.terms||'';
 if(bank.length||terms){
  y+=6;L(60,740,y);y+=48;x.fillStyle=K;x.textAlign='left';F(26);x.fillText('Bank Details',60,y);x.fillText('Terms',420,y);y+=34;F(15);x.fillStyle=G;
  let yb=y;bank.forEach(l=>{x.fillText(l.slice(0,40),60,yb);yb+=26});
  let yt=y;wrap(x,terms,320).forEach(l=>{x.fillText(l,420,yt);yt+=24});
  y=Math.max(yb,yt);
 }
 const o=document.createElement('canvas');o.width=W;o.height=y+50;o.getContext('2d').drawImage(c,0,0);return o;
}
function account(){
 const f=(id,label,v)=>`<input id="${id}" placeholder="${label}" aria-label="${label}" title="${label}" value="${esc(v||'')}">`;
 return `<div class="card prof"><button type="button" class="avb" aria-label="Change profile photo" onclick="pickAv()" ${S.acc.photo?`style="background-image:url(${S.acc.photo})"`:''}></button>
 <input id="af" type="file" accept="image/*" hidden onchange="setAv(this)"><input id="ac" type="file" accept="image/*" capture="user" hidden onchange="setAv(this)">
 ${f('ao','Name',S.acc.owner)}${f('an','Store name',S.acc.name)}${f('ap','Telephone',S.acc.phone)}${f('al','Location',S.acc.loc)}
 <details><summary>Invoice details and password</summary><label for="ab">Bank details (one per line)</label><textarea id="ab">${esc(S.acc.bank||'')}</textarea><label for="at">Terms</label><textarea id="at">${esc(S.acc.terms||'')}</textarea><label for="aw">Password</label><input id="aw" type="password" value="${esc(S.acc.pw)}"></details>
 <div class="err">${msg}</div>
 <div class="row"><div style="flex:0"><button class="btn" onclick="saveA()">Save</button></div><div style="flex:0"><button class="btn g" onclick="track('out');S.user=false;save();render()">Sign out</button></div></div></div><div id="adm"></div>`;
}
function pickAv(){const d=document.createElement('div');d.className='ov';d.innerHTML='<div class="card pick"><button class="btn">Upload photo</button><button class="btn">Take photo</button><button class="btn g">Cancel</button></div>';const b=d.querySelectorAll('button');b[0].onclick=()=>$('#af').click();b[1].onclick=()=>$('#ac').click();d.onclick=()=>d.remove();document.body.appendChild(d)}
async function setAv(el){const f=el.files[0];if(!f)return;const img=await readImg(f);if(!img){note('Could not read this photo. Try another picture.');return}S.acc.photo=img;save();avatar();const a=$('.avb');if(a)a.style.backgroundImage=`url(${img})`}
function avatar(){const b=document.querySelector('nav button:nth-child(5)');if(b&&S.acc.photo)b.style.backgroundImage=`url(${S.acc.photo})`}
function saveA(){
 const n=$('#an').value.trim(),p=$('#ap').value.trim(),w=$('#aw').value;
 if(!n||!p||!w){msg='Name, telephone and password are required.';return render()}
 S.acc={photo:S.acc.photo,owner:$('#ao').value.trim(),rate:S.acc.rate,low:S.acc.low,name:n,phone:p,loc:$('#al').value.trim(),bank:$('#ab').value.trim(),terms:$('#at').value.trim(),pw:w};msg='Saved.';save();render();
}
function readImg(f){return new Promise(r=>{const fr=new FileReader();fr.onload=()=>{const i=new Image();i.onload=()=>{const k=Math.min(1,480/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);c.getContext('2d').drawImage(i,0,0,c.width,c.height);r(c.toDataURL('image/jpeg',0.8))};i.onerror=()=>r('');i.src=fr.result};fr.onerror=()=>r('');fr.readAsDataURL(f)})}
function showPh(s){const d=document.createElement('div'),img=document.createElement('img');d.className='ov';img.alt='Product photo';img.src=s;d.appendChild(img);d.onclick=()=>d.remove();document.body.appendChild(d)}
let pid=null;
function chgPhoto(id){pid=id;$('#chg').click()}
async function setPhoto(el){const f=el.files[0],p=S.products.find(x=>x.id==pid);if(f&&p){p.img=await readImg(f);save();render()}}
let T=null;try{T=localStorage.getItem('garea-theme')}catch(e){}
function applyTheme(){if(T)document.documentElement.dataset.theme=T;else delete document.documentElement.dataset.theme}
function eff(){return T||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')}
function themeLabel(){return eff()=='dark'?'☀ Light':'🌙 Dark'}
function themeSwitch(){const d=eff()=='dark';return `<button class="sw ${d?'on':''}" role="switch" aria-checked="${d}" aria-label="Dark mode" onclick="toggleTheme()"><i></i></button>`}
function toggleTheme(){T=eff()=='dark'?'light':'dark';try{localStorage.setItem('garea-theme',T)}catch(e){}applyTheme();render()}
let DB=null,me=null,owner=false,rows=[];
function track(ev){
 const now=Date.now();
 if(ev=='in'){S.lastIn=now;S.lastOut=null}
 if(ev=='out')S.lastOut=now;
 save();
 if(DB&&me&&S.acc)DB.doc('visits/'+me).set({store:S.acc.name,phone:S.acc.phone,in:S.lastIn||now,out:S.lastOut||null,seen:now}).catch(()=>{});
}
function paint(){
 const el=$('#adm');if(!el||!owner)return;
 const t=v=>v?esc(new Date(v).toLocaleString('en-GB')):'-';
 el.innerHTML=`<div class="card"><h2>Users: ${rows.length}</h2><div class="tw"><table><tr><th>Store</th><th>Telephone</th><th>Logged in</th><th>Logged out</th></tr>${rows.map(r=>`<tr><td>${esc(r.store)}</td><td>${esc(r.phone)}</td><td>${t(r.in)}</td><td>${t(r.out)}</td></tr>`).join('')||'<tr><td colspan="4" class="mu">No logins yet.</td></tr>'}</table></div></div>`;
}
async function start(){
 if(!window.claude)return;
 const user=await claude.use('user');DB=await claude.use('db');
 if(!user||!DB)return;
 me=await user.id();owner=await user.isOwner();
 await load();
 if(S.user&&S.acc){if(!S.lastIn||S.lastOut){S.lastIn=Date.now();S.lastOut=null}track()}
 setInterval(()=>{if(S.user&&!document.hidden)track();paint()},60000);
 if(owner)DB.collection('visits').onSnapshot(q=>{rows=q.docs.map(d=>d.data());paint()});
}
/* Online copy of the store, private to each signed-in Claude user */
let known=null,base='',queue=Promise.resolve();
async function sha(t){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('garea:'+t));return Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('')}
const flag=v=>{try{v?localStorage.setItem('garea-dirty','1'):localStorage.removeItem('garea-dirty')}catch(e){}};
async function docs(){
 const o={};
 if(S.acc){const a={...S.acc};if(a.pw)a.h=await sha(a.pw);delete a.pw;o[base+'/store']=a}
 S.products.forEach(x=>o[base+'/lists/products/'+x.id]=x);
 S.invoices.forEach(x=>o[base+'/lists/invoices/'+x.no]=x);
 return o;
}
function sync(){
 flag(1);
 if(!known)return;
 queue=queue.then(async()=>{
  const o=await docs();
  for(const k in o){const j=JSON.stringify(o[k]);if(known[k]!==j){await DB.doc(k).set(o[k]);known[k]=j}}
  for(const k in known)if(!(k in o)){await DB.doc(k).delete();delete known[k]}
  flag(0);
 }).catch(()=>note('Could not save online. Your change is kept in this browser.'));
}
async function load(){
 base='data/users/'+me;
 const acc=await DB.doc(base+'/store').get(),pr=await DB.collection(base+'/lists/products').get(),iv=await DB.collection(base+'/lists/invoices').get();
 const found={};
 if(acc.exists)found[base+'/store']=JSON.stringify(acc.data());
 pr.docs.forEach(d=>found[base+'/lists/products/'+d.data().id]=JSON.stringify(d.data()));
 iv.docs.forEach(d=>found[base+'/lists/invoices/'+d.data().no]=JSON.stringify(d.data()));
 let dirty=false;try{dirty=!!localStorage.getItem('garea-dirty')}catch(e){}
 if(acc.exists&&!(dirty&&S.acc)){
  const a={...acc.data()},local=S.acc;
  a.pw=local&&local.pw&&await sha(local.pw)==a.h?local.pw:'';
  S.acc=a;S.products=pr.docs.map(d=>({...d.data()}));S.invoices=iv.docs.map(d=>({...d.data()})).sort((x,y)=>x.no-y.no);
 }
 known=found;save();render();
}
let lastY=0,wait=0;
addEventListener('scroll',()=>{const y=scrollY,a=$('#app');if(y<40){a.classList.remove('hide');lastY=y;return}if(Date.now()<wait||Math.abs(y-lastY)<12)return;const h=y>lastY;lastY=y;if(a.classList.contains('hide')!=h){a.classList.toggle('hide',h);wait=Date.now()+350}},{passive:true});
applyTheme();
render();
start().catch(()=>note('Online saving is unavailable right now.'));
