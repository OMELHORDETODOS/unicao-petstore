// Unicão PetStore — Loja simples com carrinho + checkout via WhatsApp
const state = {
  products: [
    { id:'coleira', name:'Coleira Antialérgica', price:49.9, image:'assets/coleira.svg' },
    { id:'arranhador', name:'Arranhador Compacto', price:139.9, image:'assets/arranhador.svg' },
    { id:'caminha', name:'Caminha Confort Plus', price:199.9, image:'assets/caminha.svg' },
    { id:'snack', name:'Snack Natural 100%', price:21.9, image:'assets/snack.svg' },
    { id:'areia', name:'Areia Higiênica Premium', price:39.9, image:'assets/areia.svg' },
    { id:'brinquedo', name:'Brinquedo Mordedor', price:29.9, image:'assets/brinquedo.svg' },
  ],
  cart: JSON.parse(localStorage.getItem('cart')||'[]'),
  whatsapp: '55' + (localStorage.getItem('whats') || ''), // ex: 5591999999999
  instagram: localStorage.getItem('instagram') || 'https://instagram.com/',
};

// Utils
const formatBRL = (v)=> v.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const saveCart = ()=> localStorage.setItem('cart', JSON.stringify(state.cart));
const subtotal = ()=> state.cart.reduce((s,i)=> s + i.price * i.qty, 0);

// Init
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('year').textContent = new Date().getFullYear();
  setupSocial();
  renderProducts();
  updateCartCount();
  bindCartDrawer();
});

function setupSocial(){
  const whatsUrl = state.whatsapp.length > 4
    ? `https://wa.me/${state.whatsapp}?text=${encodeURIComponent('Olá! Vim do site da Unicão PetStore. Tenho uma dúvida 🙂')}`
    : 'https://wa.me/';
  const insta = state.instagram;

  ['whatsHeader','whatsBtn'].forEach(id => {
    const el = document.getElementById(id);
    if(el){ el.href = whatsUrl; el.target = '_blank'; el.rel='noopener'; }
  });
  ['instaHeader','instaBtn'].forEach(id => {
    const el = document.getElementById(id);
    if(el){ el.href = insta; }
  });
}

function renderProducts(){
  const list = document.getElementById('productList');
  list.innerHTML = '';
  state.products.forEach(p => {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <img src="${p.image}" alt="${p.name}">
      <h3>${p.name}</h3>
      <div class="price">${formatBRL(p.price)}</div>
      <div class="actions">
        <div class="qty">
          <button aria-label="Diminuir" data-act="dec">-</button>
          <span data-role="qty">1</span>
          <button aria-label="Aumentar" data-act="inc">+</button>
        </div>
        <button class="btn primary" data-act="add">Adicionar</button>
      </div>
    `;
    let qty = 1;
    const qtySpan = card.querySelector('[data-role="qty"]');
    card.querySelector('[data-act="inc"]').onclick = () => { qty++; qtySpan.textContent = qty; };
    card.querySelector('[data-act="dec"]').onclick = () => { qty = Math.max(1, qty-1); qtySpan.textContent = qty; };
    card.querySelector('[data-act="add"]').onclick = () => addToCart(p, qty);
    list.appendChild(card);
  });
}

function addToCart(product, qty){
  const found = state.cart.find(i => i.id === product.id);
  if(found){ found.qty += qty; } else { state.cart.push({ ...product, qty }); }
  saveCart();
  updateCartCount();
  openCart();
  renderCart();
}

function updateCartCount(){
  const count = state.cart.reduce((s,i)=> s + i.qty, 0);
  const el = document.getElementById('cartCount');
  if(el) el.textContent = count;
}

function bindCartDrawer(){
  const drawer = document.getElementById('cartDrawer');
  const openBtn = document.getElementById('openCart');
  const closeBtn = document.getElementById('closeCart');
  const backdrop = document.getElementById('drawerBackdrop');
  openBtn.addEventListener('click', openCart);
  closeBtn.addEventListener('click', closeCart);
  backdrop.addEventListener('click', closeCart);
  document.getElementById('checkoutBtn').addEventListener('click', checkoutWhatsApp);
  renderCart();
}
function openCart(){ document.getElementById('cartDrawer').classList.add('open'); }
function closeCart(){ document.getElementById('cartDrawer').classList.remove('open'); }

function renderCart(){
  const wrap = document.getElementById('cartItems');
  wrap.innerHTML = '';
  state.cart.forEach((item, idx) => {
    const row = document.createElement('div');
    row.className = 'cart-row';
    row.innerHTML = `
      <img src="${item.image}" alt="${item.name}">
      <div>
        <h4>${item.name}</h4>
        <div class="line">${item.qty} x ${formatBRL(item.price)}</div>
      </div>
      <div style="display:flex; flex-direction:column; gap:6px; align-items:flex-end">
        <strong>${formatBRL(item.price*item.qty)}</strong>
        <button class="icon-btn" aria-label="Remover">🗑️</button>
      </div>
    `;
    row.querySelector('button').onclick = () => {
      state.cart.splice(idx,1);
      saveCart();
      updateCartCount();
      renderCart();
    };
    wrap.appendChild(row);
  });
  document.getElementById('cartSubtotal').textContent = formatBRL(subtotal());
}

function checkoutWhatsApp(){
  if(!state.cart.length){ alert('Seu carrinho está vazio.'); return; }
  if(state.whatsapp.length < 5){
    const num = prompt('Informe o número do seu WhatsApp (apenas números, com DDI e DDD). Ex: 5591999999999');
    if(num){ state.whatsapp = num; localStorage.setItem('whats', num.replace(/\D/g,'')); setupSocial(); }
    else return;
  }
  const lines = state.cart.map(i => `• ${i.qty}x ${i.name} — ${formatBRL(i.price*i.qty)}`);
  const total = formatBRL(subtotal());
  const msg = `Olá! Quero finalizar meu pedido na Unicão PetStore:%0A%0A${lines.join('%0A')}%0A%0ATotal: ${total}`;
  const url = `https://wa.me/${state.whatsapp}?text=${msg}`;
  window.open(url, '_blank');
}

// (Opcional) Integração Mercado Pago
// Depois criamos um checkout MP com preferência de pagamento via SDK JS
// e substituímos o checkoutWhatsApp por redirecionamento de pagamento.
