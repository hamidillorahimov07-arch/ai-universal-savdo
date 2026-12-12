const $=id=>document.getElementById(id),KEY='au_savdo_v1';
let db;try{db=JSON.parse(localStorage.getItem(KEY))||{products:[],orders:[]}}catch{db={products:[],orders:[]}}
if(!Array.isArray(db.products))db.products=[];if(!Array.isArray(db.orders))db.orders=[];
let cart=[],cat='Barchasi',pendingImages=[];
const cats=['Barchasi','Kosmetika','Atir','Bijuteriya','Zakolka','Ayollar ichki kiyimi','Boshqa'];
function money(n){return new Intl.NumberFormat('uz-UZ').format(n||0)+' so‘m'}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function save(){try{localStorage.setItem(KEY,JSON.stringify(db));render()}catch(e){msg('Xotira to‘ldi. Kichikroq rasm tanlang yoki zaxira oling.')}}
function msg(s){$('toast').textContent=s;$('toast').classList.add('show');setTimeout(()=>$('toast').classList.remove('show'),2600)}
function go(id){document.querySelectorAll('.page').forEach(x=>x.classList.toggle('active',x.id===id));document.querySelectorAll('nav button').forEach(x=>x.classList.toggle('selected',x.dataset.page===id));if(id==='sales')saleOptions();if(id==='reports')reports();scrollTo(0,0)}
document.querySelectorAll('[data-page]').forEach(x=>x.onclick=()=>go(x.dataset.page));
document.querySelectorAll('[data-go]').forEach(x=>x.onclick=()=>go(x.dataset.go));
$('today').textContent=new Intl.DateTimeFormat('uz-UZ',{dateStyle:'full'}).format(new Date());
$('filters').innerHTML=cats.map(c=>`<button class="filter ${c==='Barchasi'?'on':''}" data-cat="${c}">${c}</button>`).join('');
$('filters').onclick=e=>{let b=e.target.closest('[data-cat]');if(!b)return;cat=b.dataset.cat;document.querySelectorAll('.filter').forEach(x=>x.classList.toggle('on',x===b));products()};
function render(){dashboard();products();saleOptions();reports()}
function dashboard(){
 let d=new Date().toLocaleDateString('sv-SE'),os=db.orders.filter(o=>(o.date||'').slice(0,10)===d);
 $('todaySales').textContent=money(os.reduce((a,o)=>a+o.total,0));$('todayOrders').textContent=os.length+' ta sotuv';
 $('productCount').textContent=db.products.length;$('stockCount').textContent=db.products.reduce((a,p)=>a+(+p.stock||0),0);
 $('todayProfit').textContent=money(os.reduce((a,o)=>a+(+o.profit||0),0));
 let low=db.products.filter(p=>(+p.stock||0)<=(+p.min||0));
 $('low').className='card '+(!low.length?'empty':'');
 $('low').innerHTML=low.length?low.slice(0,7).map(p=>`<div class="row"><span><b>${esc(p.name)}</b><small>${esc(p.variant||p.category)}</small></span><span class="tag low">${p.stock} dona</span></div>`).join(''):'Kam qolgan mahsulot yo‘q.'
}
function products(){
 let q=$('search').value.toLowerCase();
 let a=db.products.filter(p=>(cat==='Barchasi'||p.category===cat)&&`${p.name} ${p.sku||''} ${p.brand||''} ${p.variant||''}`.toLowerCase().includes(q));
 $('productList').innerHTML=a.length?a.map(p=>{
  let imgs=Array.isArray(p.images)?p.images:(p.image?[p.image]:[]);
  let photo=imgs[0]?`<img class="product-photo" src="${imgs[0]}" alt="${esc(p.name)}">`:'<div class="product-photo placeholder">Rasm yo‘q</div>';
  return `<div class="product">${photo}<div class="info"><b>${esc(p.name)}</b><small>${esc(p.category)} ${p.brand?'· '+esc(p.brand):''} ${p.variant?'· '+esc(p.variant):''} ${p.sku?'· '+esc(p.sku):''}</small><strong>${money(p.price)}</strong></div><span class="tag ${p.stock<=p.min?'low':''}">${p.stock} dona</span><button class="mini" onclick="edit('${p.id}')">Tahrir</button><button class="mini" onclick="del('${p.id}')">✕</button></div>`
 }).join(''):'<div class="empty">Mahsulot topilmadi.</div>'
}
$('search').oninput=products;
function showPreviews(){
 $('imagePreview').innerHTML=pendingImages.map((src,i)=>`<div class="preview-item"><img src="${src}" alt="Mahsulot rasmi ${i+1}"><button type="button" data-remove-image="${i}" aria-label="Rasmni olib tashlash">×</button></div>`).join('');
}
function open(p){
 $('form').reset();$('pid').value=p?.id||'';$('dlgTitle').textContent=p?'Mahsulotni tahrirlash':'Yangi mahsulot';
 ['name','category','brand','variant','sku','cost','price','stock','min','desc'].forEach(k=>$(k).value=p?.[k]??(k==='category'?'Kosmetika':k==='min'?3:k==='stock'?0:''));
 pendingImages=Array.isArray(p?.images)?[...p.images]:(p?.image?[p.image]:[]);
 showPreviews();$('dlg').showModal();
}
$('add').onclick=()=>open();$('close').onclick=()=>$('dlg').close();
$('images').addEventListener('change',async e=>{
 const files=[...e.target.files];if(!files.length)return;
 if(pendingImages.length+files.length>5){msg('Eng ko‘pi bilan 5 ta rasm tanlang');e.target.value='';return}
 for(const file of files){
  if(!file.type.startsWith('image/')){msg('Faqat rasm faylini tanlang');continue}
  try{pendingImages.push(await compressImage(file))}catch{msg('Rasmni o‘qib bo‘lmadi')}
 }
 showPreviews();e.target.value='';
});
$('imagePreview').addEventListener('click',e=>{
 const b=e.target.closest('[data-remove-image]');if(!b)return;
 pendingImages.splice(+b.dataset.removeImage,1);showPreviews();
});
function compressImage(file){
 return new Promise((resolve,reject)=>{
  const reader=new FileReader();reader.onerror=reject;
  reader.onload=()=>{
   const img=new Image();img.onerror=reject;
   img.onload=()=>{
    const max=1000,scale=Math.min(1,max/Math.max(img.width,img.height));
    const canvas=document.createElement('canvas');canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale);
    canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
    resolve(canvas.toDataURL('image/jpeg',0.78));
   };img.src=reader.result;
  };reader.readAsDataURL(file);
 });
}
$('form').onsubmit=e=>{
 e.preventDefault();
 let id=$('pid').value,old=db.products.find(x=>x.id===id);
 let p={id:id||crypto.randomUUID(),name:$('name').value.trim(),category:$('category').value,brand:$('brand').value.trim(),variant:$('variant').value.trim(),sku:$('sku').value.trim(),cost:+$('cost').value,price:+$('price').value,stock:+$('stock').value,min:+$('min').value,desc:$('desc').value,images:[...pendingImages]};
 if(id)db.products=db.products.map(x=>x.id===id?p:x);else db.products.push(p);
 try{localStorage.setItem(KEY,JSON.stringify(db));$('dlg').close();render();msg('Mahsulot va rasmlari saqlandi')}
 catch(err){msg('Xotira yetarli emas. Kamroq yoki kichikroq rasm tanlang.')}
};
window.edit=id=>open(db.products.find(p=>p.id===id));
window.del=id=>{let p=db.products.find(x=>x.id===id);if(confirm(p.name+' o‘chirilsinmi?')){db.products=db.products.filter(x=>x.id!==id);save();msg('Mahsulot o‘chirildi')}};
function saleOptions(){$('saleProduct').innerHTML='<option value="">Mahsulot tanlang</option>'+db.products.filter(p=>p.stock>0).map(p=>`<option value="${p.id}">${esc(p.name)} ${p.variant?'· '+esc(p.variant):''} — ${money(p.price)} (qoldiq ${p.stock})</option>`).join('')}
$('addCart').onclick=()=>{
 let p=db.products.find(x=>x.id===$('saleProduct').value),n=+$('qty').value;
 if(!p||!Number.isInteger(n)||n<1){msg('Mahsulot va miqdorni tekshiring');return}
 let c=cart.find(x=>x.id===p.id),have=c?.qty||0;if(have+n>p.stock){msg('Omborda buncha mahsulot yo‘q');return}
 if(c)c.qty+=n;else cart.push({id:p.id,name:p.name,price:p.price,cost:p.cost,qty:n});$('qty').value=1;drawCart()
};
function drawCart(){
 $('cart').className='card '+(!cart.length?'empty':'');
 $('cart').innerHTML=cart.length?cart.map(x=>`<div class="row"><span><b>${esc(x.name)}</b><small>${x.qty} dona × ${money(x.price)}</small></span><b>${money(x.qty*x.price)}</b><button class="mini" onclick="removeItem('${x.id}')">✕</button></div>`).join(''):'Savat bo‘sh.';
 $('total').textContent=money(cart.reduce((a,x)=>a+x.qty*x.price,0))
}
window.removeItem=id=>{cart=cart.filter(x=>x.id!==id);drawCart()};
$('clear').onclick=()=>{cart=[];drawCart()};
$('checkout').onclick=()=>{
 if(!cart.length){msg('Savat bo‘sh');return}
 if(cart.some(x=>!db.products.find(p=>p.id===x.id)||db.products.find(p=>p.id===x.id).stock<x.qty)){msg('Qoldiqni tekshiring');return}
 let total=cart.reduce((a,x)=>a+x.qty*x.price,0),cost=cart.reduce((a,x)=>a+x.qty*x.cost,0);
 cart.forEach(x=>db.products.find(p=>p.id===x.id).stock-=x.qty);
 db.orders.unshift({id:crypto.randomUUID(),date:new Date().toISOString(),items:cart.map(x=>({...x})),total,profit:total-cost,payment:$('payment').value});
 cart=[];save();drawCart();go('reports');msg('Sotuv saqlandi')
};
function reports(){
 let rev=db.orders.reduce((a,o)=>a+o.total,0),pr=db.orders.reduce((a,o)=>a+o.profit,0),u=db.orders.reduce((a,o)=>a+o.items.reduce((b,x)=>b+x.qty,0),0);
 $('revenue').textContent=money(rev);$('profit').textContent=money(pr);$('orders').textContent=db.orders.length;$('units').textContent=u;
 $('orderList').className='card '+(!db.orders.length?'empty':'');
 $('orderList').innerHTML=db.orders.length?db.orders.slice(0,30).map(o=>`<div class="row"><span><b>${new Date(o.date).toLocaleString('uz-UZ')}</b><small>${o.items.map(x=>esc(x.name)+' ×'+x.qty).join(', ')} · ${esc(o.payment)}</small></span><span><b>${money(o.total)}</b><small>Foyda: ${money(o.profit)}</small></span></div>`).join(''):'Sotuvlar yo‘q.'
}
function dl(n,s,t){let a=document.createElement('a'),u=URL.createObjectURL(new Blob([s],{type:t}));a.href=u;a.download=n;a.click();URL.revokeObjectURL(u)}
$('backup').onclick=()=>dl('ai-universal-savdo-zaxira.json',JSON.stringify(db,null,2),'application/json');
$('csv').onclick=()=>{let rows=[['Sana','Mahsulotlar','Tushum UZS','Foyda UZS','To‘lov'],...db.orders.map(o=>[o.date,o.items.map(x=>x.name+' x'+x.qty).join('; '),o.total,o.profit,o.payment])];dl('savdo-hisoboti.csv','\uFEFF'+rows.map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\n'),'text/csv;charset=utf-8')};
render();drawCart();
if('serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
