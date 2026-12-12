// RASA RANTAU — Digital Food Ordering
// Ganti nomor WhatsApp admin di bawah ini (format 62xxxxxxxxxxx).
const ADMIN_WHATSAPP = "6281234567890";

const menu = [
 {id:1,name:"Nasi Box Ayam",category:"Paket Catering",desc:"Nasi putih, ayam goreng, lalapan, sambal dan kerupuk.",price:22000,unit:"box",image:"assets/nasi-box.jpg"},
 {id:2,name:"Paket Catering Komplit",category:"Paket Catering",desc:"Nasi, lauk pilihan, sayur, pelengkap dan buah.",price:28000,unit:"porsi",image:"assets/nasi-box.jpg"},
 {id:3,name:"Paket Premium",category:"Paket Catering",desc:"Menu spesial untuk rapat, syukuran dan acara keluarga.",price:35000,unit:"porsi",image:"assets/nasi-box.jpg"},
 {id:4,name:"Snack Box Tradisional",category:"Snack Box",desc:"Aneka jajanan pasar dalam kemasan snack box.",price:15000,unit:"box",image:"assets/snack-box.jpg"},
 {id:5,name:"Snack Box Premium",category:"Snack Box",desc:"Pilihan kudapan manis dan gurih untuk tamu acara.",price:22000,unit:"box",image:"assets/gorengan.jpg"},
 {id:6,name:"Aneka Gorengan",category:"Snack",desc:"Risol dan pastel untuk teman berkumpul.",price:3000,unit:"pcs",image:"assets/gorengan.jpg"},
 {id:7,name:"Puding Cup",category:"Dessert",desc:"Puding lembut dalam cup, cocok untuk hidangan penutup.",price:5000,unit:"cup",image:"assets/dessert.jpg"},
 {id:8,name:"Chocolate",category:"Minuman",desc:"Minuman cokelat dingin dengan rasa creamy.",price:10000,unit:"cup",image:"assets/chocolate.jpg"},
 {id:9,name:"Matcha Latte",category:"Minuman",desc:"Matcha latte dingin dengan perpaduan creamy.",price:12000,unit:"cup",image:"assets/matcha.jpg"}
];

let cart = JSON.parse(localStorage.getItem("rr_cart") || "[]");
let activeCategory = "Semua";
const rupiah = n => new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(n);
const byId = id => document.getElementById(id);

function renderMenu(){
 const query = byId("search").value.trim().toLowerCase();
 const shown = menu.filter(item => (activeCategory==="Semua" || item.category===activeCategory) &&
   (item.name.toLowerCase().includes(query) || item.desc.toLowerCase().includes(query)));
 byId("products").innerHTML = shown.length ? shown.map(item => `
 <article class="product">
  <div class="product-photo"><img src="${item.image}" alt="${item.name}" loading="lazy"><span class="tag">${item.category}</span></div>
  <div class="product-body"><h4>${item.name}</h4><div class="description">${item.desc}</div>
  <div class="price">${rupiah(item.price)} <small>/ ${item.unit}</small></div>
  <div class="product-actions"><div class="stepper"><button type="button" aria-label="Kurangi" onclick="adjustPick(${item.id},-1)">−</button><span id="pick-${item.id}">1</span><button type="button" aria-label="Tambah" onclick="adjustPick(${item.id},1)">+</button></div>
  <button class="add" type="button" onclick="addToCart(${item.id})">+ Tambah</button></div></div></article>`).join("") : "<p>Menu tidak ditemukan. Coba kata kunci lain.</p>";
}
const picked = {};
function adjustPick(id,delta){picked[id]=Math.max(1,(picked[id]||1)+delta);byId(`pick-${id}`).textContent=picked[id];}
function addToCart(id){const qty=picked[id]||1;const found=cart.find(x=>x.id===id);if(found)found.qty+=qty;else cart.push({id,qty});picked[id]=1;renderCart();const label=byId(`pick-${id}`);if(label)label.textContent="1";}
function changeQty(id,delta){const item=cart.find(x=>x.id===id);if(!item)return;item.qty+=delta;if(item.qty<=0)cart=cart.filter(x=>x.id!==id);renderCart();}
function saveCart(){localStorage.setItem("rr_cart",JSON.stringify(cart));}
function cartTotal(){return cart.reduce((sum,line)=>{const item=menu.find(x=>x.id===line.id);return sum+(item?item.price*line.qty:0)},0);}
function renderCart(){
 saveCart();const count=cart.reduce((s,x)=>s+x.qty,0);byId("cart-count").textContent=count;byId("total-qty").textContent=count;byId("subtotal").textContent=rupiah(cartTotal());byId("checkout-btn").disabled=!cart.length;
 byId("cart-items").innerHTML=cart.length?cart.map(line=>{const item=menu.find(x=>x.id===line.id);return `<div class="cart-item"><img src="${item.image}" alt=""><div><b>${item.name}</b><small>${rupiah(item.price)} / ${item.unit}</small><div class="cart-controls"><button onclick="changeQty(${item.id},-1)">−</button>${line.qty}<button onclick="changeQty(${item.id},1)">+</button></div></div><button class="remove" onclick="changeQty(${item.id},-${line.qty})">Hapus</button></div>`}).join(""):'<div class="cart-empty">Keranjang masih kosong.<br>Pilih paket untuk mulai memesan.</div>';
}
function openOrder(){if(!cart.length)return;const details=cart.map(line=>{const item=menu.find(x=>x.id===line.id);return `${item.name} — ${line.qty} ${item.unit} — ${rupiah(item.price*line.qty)}`}).join("<br>");byId("order-summary").innerHTML=`<b>Ringkasan pesanan</b><br>${details}<hr><b>Subtotal: ${rupiah(cartTotal())}</b><br><small>Ongkos kirim dikonfirmasi admin.</small>`;byId("order-modal").classList.add("open");}
function closeOrder(){byId("order-modal").classList.remove("open");}
function submitOrder(event){
 event.preventDefault();if(!cart.length)return;
 const order={orderId:"RR-"+Date.now().toString().slice(-7),createdAt:new Date().toISOString(),name:byId("customer-name").value.trim(),phone:byId("customer-phone").value.trim(),address:byId("customer-address").value.trim(),date:byId("delivery-date").value,time:byId("delivery-time").value,eventType:byId("event-type").value,payment:byId("payment").value,note:byId("customer-note").value.trim(),items:cart.map(x=>({...x})),total:cartTotal()};
 const history=JSON.parse(localStorage.getItem("rr_order_history")||"[]");history.push(order);localStorage.setItem("rr_order_history",JSON.stringify(history));
 const lines=order.items.map(line=>{const item=menu.find(x=>x.id===line.id);return `• ${item.name}: ${line.qty} ${item.unit} = ${rupiah(item.price*line.qty)}`}).join("\n");
 const message=`Halo Rasa Rantau, saya ingin memesan katering.\n\nNomor pesanan: ${order.orderId}\nNama: ${order.name}\nNo. WhatsApp: ${order.phone}\nAlamat: ${order.address}\nTanggal kirim: ${order.date}\nJam kirim: ${order.time}\nJenis acara: ${order.eventType}\n\nDETAIL PESANAN\n${lines}\n\nSUBTOTAL: ${rupiah(order.total)}\nPembayaran: ${order.payment}\nCatatan: ${order.note||"-"}\n\nMohon konfirmasi pesanan dan ongkos kirim. Terima kasih.`;
 if(ADMIN_WHATSAPP==="6281234567890"){alert("Silakan ganti ADMIN_WHATSAPP pada file js/app.js dengan nomor admin yang benar sebelum digunakan.");return;}
 window.open(`https://wa.me/${ADMIN_WHATSAPP}?text=${encodeURIComponent(message)}`,"_blank","noopener");
 cart=[];renderCart();byId("order-form").reset();closeOrder();
}
function showOrderHistory(){const history=JSON.parse(localStorage.getItem("rr_order_history")||"[]");if(!history.length){alert("Belum ada pesanan tersimpan pada browser ini.");return;}alert(history.slice().reverse().slice(0,10).map(o=>`${o.orderId} | ${o.name} | ${o.date} ${o.time} | ${rupiah(o.total)}`).join("\n\n"));}
document.querySelectorAll(".category").forEach(button=>button.addEventListener("click",()=>{document.querySelectorAll(".category").forEach(b=>b.classList.remove("active"));button.classList.add("active");activeCategory=button.dataset.category;renderMenu();}));
byId("search").addEventListener("input",renderMenu);
byId("order-form").addEventListener("submit",submitOrder);
byId("menu-toggle").addEventListener("click",()=>byId("navlinks").classList.toggle("show"));
document.querySelectorAll("#navlinks a").forEach(a=>a.addEventListener("click",()=>byId("navlinks").classList.remove("show")));
byId("history-link").addEventListener("click",e=>{e.preventDefault();showOrderHistory();});
byId("year").textContent=new Date().getFullYear();
byId("delivery-date").min=new Date().toLocaleDateString("en-CA");
renderMenu();renderCart();
