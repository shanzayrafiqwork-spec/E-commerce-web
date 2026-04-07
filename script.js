let cart = JSON.parse(localStorage.getItem('shanzayCart')) || [];

function saveCart() {
  localStorage.setItem('shanzayCart', JSON.stringify(cart));
  updateCartCount();
}

function updateCartCount() {
  const count = cart.reduce((s, i) => s + i.qty, 0);
  document.querySelectorAll('#cartCount').forEach(el => {
    el.textContent = count;
    el.style.display = count > 0 ? 'flex' : 'none';
  });
}

function addToCart(name, price, size = 'M', icon = '🌸') {
  const existing = cart.find(i => i.name === name && i.size === size);
  if (existing) { existing.qty += 1; }
  else { cart.push({ name, price, size, qty: 1, icon }); }
  saveCart();
  showToast(`"${name}" added to your bag 🌸`);
}

function removeFromCart(index) {
  cart.splice(index, 1);
  saveCart();
  renderCartPage();
}

function updateQty(index, delta) {
  cart[index].qty += delta;
  if (cart[index].qty <= 0) cart.splice(index, 1);
  saveCart();
  renderCartPage();
}

function clearCart() {
  if (confirm('Clear your entire cart?')) {
    cart = [];
    saveCart();
    renderCartPage();
  }
}

function showToast(msg) {
  let t = document.getElementById('toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'toast';
    t.style.cssText = `
      position:fixed;bottom:28px;right:28px;
      background:var(--text);color:var(--blush);
      padding:13px 22px;font-family:'Jost',sans-serif;
      font-size:.72rem;letter-spacing:1.5px;z-index:9999;
      box-shadow:0 8px 28px rgba(61,37,48,.25);opacity:0;
      transition:opacity .3s;pointer-events:none;
      border-left:3px solid var(--rose);
    `;
    document.body.appendChild(t);
  }
  t.textContent = '✓ ' + msg;
  t.style.opacity = '1';
  setTimeout(() => { t.style.opacity = '0'; }, 2800);
}

function renderCartPage() {
  const tbody = document.getElementById('cartTableBody');
  const emptyCart = document.getElementById('emptyCart');
  const cartContent = document.getElementById('cartContent');
  if (!tbody) return;

  updateCartCount();

  if (cart.length === 0) {
    if (emptyCart) emptyCart.style.display = 'block';
    if (cartContent) cartContent.style.display = 'none';
    return;
  }

  if (emptyCart) emptyCart.style.display = 'none';
  if (cartContent) cartContent.style.display = 'grid';

  tbody.innerHTML = '';
  let subtotal = 0;
  cart.forEach((item, i) => {
    const lineTotal = item.price * item.qty;
    subtotal += lineTotal;
    tbody.innerHTML += `
      <tr class="cart-item">
        <td>
          <div class="cart-product">
            <div class="cart-product-img">${item.icon || '🌸'}</div>
            <div class="cart-product-info">
              <h4>${item.name}</h4>
              <span>Size: ${item.size}</span>
            </div>
          </div>
        </td>
        <td style="font-family:'Jost',sans-serif;font-size:.78rem;color:var(--soft-text);">${item.size}</td>
        <td>
          <div class="qty-control">
            <button onclick="updateQty(${i},-1)">−</button>
            <span>${item.qty}</span>
            <button onclick="updateQty(${i},1)">+</button>
          </div>
        </td>
        <td class="cart-price">PKR ${lineTotal.toLocaleString()}</td>
        <td><button class="remove-btn" onclick="removeFromCart(${i})">✕</button></td>
      </tr>`;
  });

  const shipping = subtotal >= 5000 ? 0 : 200;
  const total = subtotal + shipping;
  const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  set('itemCount', cart.reduce((s, i) => s + i.qty, 0));
  set('summarySubtotal', 'PKR ' + subtotal.toLocaleString());
  set('shippingCost', shipping === 0 ? 'FREE 🌸' : 'PKR ' + shipping.toLocaleString());
  set('summaryTotal', 'PKR ' + total.toLocaleString());
}


const COUPONS = { 'SHANZAY10': 10, 'MODEST20': 20, 'EID25': 25 };

function applyCoupon() {
  const code = document.getElementById('couponInput')?.value.trim().toUpperCase();
  const msg = document.getElementById('couponMsg');
  if (!msg) return;
  if (COUPONS[code]) {
    const pct = COUPONS[code];
    msg.style.cssText = 'display:block;color:#3d8b3d;font-family:Jost,sans-serif;';
    msg.textContent = `✓ ${pct}% discount applied!`;
    const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
    const discount = Math.round(subtotal * pct / 100);
    const dr = document.getElementById('discountRow');
    const da = document.getElementById('discountAmt');
    if (dr) dr.style.display = 'flex';
    if (da) da.textContent = '- PKR ' + discount.toLocaleString();
    const shipping = subtotal >= 5000 ? 0 : 200;
    const st = document.getElementById('summaryTotal');
    if (st) st.textContent = 'PKR ' + (subtotal - discount + shipping).toLocaleString();
  } else {
    msg.style.cssText = 'display:block;color:#c97c82;font-family:Jost,sans-serif;';
    msg.textContent = '✗ Invalid coupon code';
  }
}

function checkout() {
  if (cart.length === 0) { alert('Your cart is empty!'); return; }
  alert('🌸 Order placed successfully!\nThank you for shopping at Shanzay Modest Wear.\nWe will WhatsApp you shortly to confirm your order.\n📞 0333 2231320');
  cart = [];
  saveCart();
  window.location.href = 'index.html';
}

const allProducts = [
  { name:'Classic Black Abaya',     fabric:'Nida Fabric',          price:7500,  oldPrice:null,  badge:'New',  img:'images/abaya-black.jpg',      colors:['#1a1410','#2c4a6e'] },
  { name:'Ivory Lace Abaya',        fabric:'Chiffon & Lace',       price:12000, oldPrice:16000, badge:'Sale', img:'images/abaya-ivory.jpg',      colors:['#f5f0e8','#d4c5b0'] },
  { name:'Dusty Rose Abaya',        fabric:'Japanese Crepe',       price:9500,  oldPrice:null,  badge:null,   img:'images/abaya-pink.jpg',       colors:['#e8b4b8','#f5f0e8'] },
  { name:'Camel Embroidered Abaya', fabric:'Imported Nida',        price:8800,  oldPrice:null,  badge:'New',  img:'images/abaya-camel.jpg',      colors:['#c19a6b','#1a1410'] },
  { name:'Navy Cape Abaya',         fabric:'Premium Crepe',        price:10500, oldPrice:13000, badge:'Sale', img:'images/abaya-navy.jpg',       colors:['#1a2c6e','#3d2530'] },
  { name:'Forest Green Abaya',      fabric:'Pure Linen',           price:8200,  oldPrice:null,  badge:null,   img:'images/abaya-green.jpg',      colors:['#1e5c3e','#3d2530'] },
  { name:'Mauve Casual Abaya',      fabric:'Korean Chiffon',       price:7800,  oldPrice:null,  badge:'New',  img:'images/abaya-mauve.jpg',      colors:['#9b7fa6','#e8b4b8'] },
  { name:'Steel Grey Abaya',        fabric:'Japanese Crepe',       price:8500,  oldPrice:null,  badge:null,   img:'images/abaya-grey.jpg',       colors:['#8a9ba8','#f5f0e8'] },
  { name:'Champagne Bridal Abaya',  fabric:'Premium Silk + Lace',  price:22000, oldPrice:null,  badge:null,   img:'images/abaya-champagne.jpg',  colors:['#d4c5a0','#c9a84c'] },
];


function renderProductsGrid() {
  const grid = document.getElementById('productsGrid');
  if (!grid) return;
  grid.innerHTML = allProducts.map((p) => `
    <div class="product-card">
      ${p.badge ? `<span class="product-badge ${p.badge==='Sale'?'sale':'new'}">${p.badge}</span>` : ''}
      <div class="product-img" style="padding:0;overflow:hidden;">
        <img src="${p.img}" alt="${p.name}" style="width:100%;height:100%;object-fit:cover;display:block;"/>
        <div class="product-actions">
          <button class="btn-cart" onclick="addToCart('${p.name}',${p.price},'M','🌸')">Add to Cart</button>
          <button class="btn-wish">♡</button>
        </div>
      </div>
      <div class="product-info">
        <h3>${p.name}</h3>
        <p class="fabric">${p.fabric}</p>
        <div class="price-row">
          <span class="price">PKR ${p.price.toLocaleString()}</span>
          ${p.oldPrice ? `<span class="price-old">PKR ${p.oldPrice.toLocaleString()}</span>` : ''}
        </div>
        <div class="colors">
          ${p.colors.map(c=>`<div class="color-dot" style="background:${c}"></div>`).join('')}
        </div>
      </div>
    </div>
  `).join('');
}


window.addEventListener('scroll', () => {
  document.getElementById('navbar')?.classList.toggle('scrolled', window.scrollY > 50);
});


document.addEventListener('DOMContentLoaded', () => {
  updateCartCount();


  const ham = document.getElementById('hamburger');
  const links = document.querySelector('.nav-links');
  if (ham && links) {
    ham.addEventListener('click', () => {
      const open = links.style.display === 'flex';
      links.style.display = open ? 'none' : 'flex';
      if (!open) {
        Object.assign(links.style,{flexDirection:'column',position:'fixed',top:'72px',left:'0',right:'0',background:'var(--cream)',padding:'20px',gap:'18px',borderBottom:'1px solid var(--border)',zIndex:'999'});
      }
    });
  }

  
  document.querySelectorAll('.color-swatch').forEach(s => {
    s.addEventListener('click', () => {
      document.querySelectorAll('.color-swatch').forEach(x => x.classList.remove('active'));
      s.classList.add('active');
    });
  });


  const btn = document.querySelector('.newsletter-form button');
  if (btn) {
    btn.addEventListener('click', () => {
      const inp = document.querySelector('.newsletter-form input');
      if (inp?.value) { showToast('Subscribed! Welcome to Shanzay Modest Wear 🌸'); inp.value = ''; }
    });
  }
});
