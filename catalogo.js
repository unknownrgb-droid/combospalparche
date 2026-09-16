let productos = [];
let visibles = [];
let carrito = [];
const money = value => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(value);

async function cargar() {
  const response = await fetch('catalog-data.json');
  productos = (await response.json()).productos;
  visibles = productos;
  render();
}

function render() {
  const container = document.getElementById('catalogo-container');
  container.innerHTML = visibles.map(producto => `
    <article class="product-card">
      <div class="product-image"><img src="${producto.imagen}" alt="${producto.nombre}" loading="lazy"><span class="product-tag">Listo para cocinar</span></div>
      <div class="product-body">
        <h3>${producto.nombre}</h3>
        <div class="product-meta"><span>${producto.peso}</span><span>${producto.id}</span></div>
        <p class="product-description">${producto.descripcion}</p>
        <div class="product-footer"><span class="product-price">${money(producto.precio)}</span></div>
        <div class="catalog-actions">
          <button class="btn btn-primary" onclick="agregar('${producto.id}')">🛒 Add to Cart</button>
          <button class="btn share-btn" onclick="compartir('${producto.id}')">↗ Share with Friends</button>
        </div>
      </div>
    </article>`).join('') || '<p>No encontramos ese antojo. Prueba otra búsqueda.</p>';
}

function filtrar() {
  const term = document.getElementById('searchInput').value.toLowerCase();
  const category = document.querySelector('.filter-btn.active').dataset.filter;
  visibles = productos.filter(producto => (category === 'todos' || producto.categoria === category) && `${producto.nombre} ${producto.descripcion}`.toLowerCase().includes(term));
  render();
}

function agregar(id) {
  const producto = productos.find(item => item.id === id);
  if (!producto) return;
  carrito.push(producto);
  const total = carrito.reduce((sum, item) => sum + item.precio, 0);
  document.getElementById('cartSummary').textContent = `${carrito.length} ${carrito.length === 1 ? 'producto' : 'productos'} · ${money(total)}`;
  document.getElementById('cartBar').classList.add('visible');
}

function pedir() {
  if (!carrito.length) return openWhatsApp();
  const lines = carrito.map(producto => `- ${producto.nombre}: ${money(producto.precio)}`).join('\n');
  window.open(`https://wa.me/${PHONE_NUMBER}?text=${encodeURIComponent(`Hola, quiero pedir:\n${lines}`)}`, '_blank');
}

async function compartir(id) {
  const producto = productos.find(item => item.id === id);
  const text = `${producto.nombre} ${producto.peso}: ${money(producto.precio)}. El parche empieza con mecato.`;
  if (navigator.share) {
    await navigator.share({ title: producto.nombre, text, url: location.href });
  } else {
    await navigator.clipboard.writeText(`${text} ${location.href}`);
    alert('Listo, copiado para compartir con tus amigos.');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  cargar();
  document.querySelectorAll('.filter-btn[data-filter]').forEach(button => button.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn[data-filter]').forEach(item => item.classList.remove('active'));
    button.classList.add('active');
    filtrar();
  }));
  document.getElementById('searchInput').addEventListener('input', filtrar);
  document.getElementById('checkoutBtn').addEventListener('click', pedir);
});
