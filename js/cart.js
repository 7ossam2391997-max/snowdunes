// ===== Snow Dunes Cart System =====
var SD_CART_KEY = 'sd_cart';

function sdGetCart() {
  try {
    return JSON.parse(sessionStorage.getItem(SD_CART_KEY)) || [];
  } catch(e) { return []; }
}

function sdSaveCart(cart) {
  sessionStorage.setItem(SD_CART_KEY, JSON.stringify(cart));
  sdUpdateBadge();
}

function sdAddToCart(item) {
  var cart = sdGetCart();
  var existing = cart.find(function(c) { return c.name === item.name && c.price === item.price; });
  if (existing) {
    existing.qty += item.qty || 1;
  } else {
    cart.push({
      name: item.name,
      price: item.price,
      qty: item.qty || 1,
      date: item.date || '',
      time: item.time || '',
      image: item.image || ''
    });
  }
  sdSaveCart(cart);
}

function sdRemoveFromCart(index) {
  var cart = sdGetCart();
  cart.splice(index, 1);
  sdSaveCart(cart);
}

function sdUpdateQty(index, delta) {
  var cart = sdGetCart();
  if (cart[index]) {
    cart[index].qty += delta;
    if (cart[index].qty < 1) cart[index].qty = 1;
    if (cart[index].qty > 10) cart[index].qty = 10;
    sdSaveCart(cart);
  }
}

function sdGetTotalItems() {
  return sdGetCart().reduce(function(sum, item) { return sum + item.qty; }, 0);
}

function sdGetTotalPrice() {
  return sdGetCart().reduce(function(sum, item) { return sum + (item.price * item.qty); }, 0);
}

function sdUpdateBadge() {
  var badges = document.querySelectorAll('.sd-cart-badge');
  var count = sdGetTotalItems();
  badges.forEach(function(badge) {
    badge.textContent = count;
    badge.style.display = count > 0 ? 'flex' : 'none';
  });
}

// Green toast for add to cart
function sdShowGreenToast(msg) {
  var existing = document.querySelector('.sd-toast-green');
  if (existing) existing.remove();
  var t = document.createElement('div');
  t.className = 'sd-toast sd-toast-green';
  t.textContent = msg;
  document.body.appendChild(t);
  requestAnimationFrame(function() { t.classList.add('show'); });
  setTimeout(function() {
    t.classList.add('hide');
    setTimeout(function() { t.remove(); }, 300);
  }, 2000);
}

// ===== Cart Drawer =====
var sdProductImages = {
  'Snowy Tuesday': 'assets/images/product-snowy-tuesday.webp',
  'Regular Day Pass': 'assets/images/product-regular-pass.webp',
  'VIP Day Pass': 'assets/images/product-vip-pass.webp',
  'Unlimited Day Pass': 'assets/images/product-unlimited-pass.webp',
  'Gift Card – SD': 'assets/images/product-gift-card.webp'
};

function sdCreateCartDrawer() {
  if (document.getElementById('sdCartDrawer')) return;

  var drawer = document.createElement('div');
  drawer.id = 'sdCartDrawer';
  drawer.className = 'sd-cart-drawer';
  drawer.innerHTML =
    '<div class="sd-cart-overlay"></div>' +
    '<div class="sd-cart-panel">' +
      '<div class="sd-cart-panel-header">' +
        '<h2>Shopping Cart</h2>' +
        '<button class="sd-cart-close" onclick="sdCloseCart()"><span class="material-icons">close</span></button>' +
      '</div>' +
      '<div class="sd-cart-panel-body" id="sdCartDrawerBody"></div>' +
    '</div>';
  document.body.appendChild(drawer);
  drawer.querySelector('.sd-cart-overlay').addEventListener('click', sdCloseCart);
}

function sdRenderCartDrawer() {
  var drawer = document.getElementById('sdCartDrawer');
  if (!drawer) return;
  var body = drawer.querySelector('#sdCartDrawerBody');
  var cart = sdGetCart();

  if (cart.length === 0) {
    body.innerHTML = '<div class="sd-cart-empty"><p>Your cart is currently empty.</p><a href="index.html#tickets" class="sd-cart-empty-link">Browse Tickets</a></div>';
    return;
  }

  var subtotal = sdGetTotalPrice();

  // Table rows
  var rows = '';
  cart.forEach(function(item, i) {
    var img = sdProductImages[item.name] || 'assets/images/product-gift-card.webp';
    rows +=
      '<tr>' +
        '<td><div class="sd-cart-row-product">' +
          '<button class="sd-cart-row-remove" onclick="sdDrawerRemove(' + i + ')"><span class="material-icons">close</span></button>' +
          '<img src="' + img + '" class="sd-cart-row-img" alt="' + item.name + '">' +
          '<span class="sd-cart-row-name">' + item.name + (item.date && item.date !== 'gift' ? ' – ' + item.date : '') + (item.time ? ' – ' + item.time : '') + '</span>' +
        '</div></td>' +
        '<td style="text-align:center;">QAR' + item.price.toFixed(2) + '</td>' +
        '<td><div class="sd-cart-row-qty" style="justify-content:center;margin:0 auto;">' +
          '<button onclick="sdDrawerQty(' + i + ',-1)">−</button>' +
          '<span>' + item.qty + '</span>' +
          '<button onclick="sdDrawerQty(' + i + ',1)">+</button>' +
        '</div></td>' +
        '<td>QAR' + (item.price * item.qty).toFixed(2) + '</td>' +
      '</tr>';
  });

  body.innerHTML =
    '<div class="sd-cart-layout">' +
      '<div class="sd-cart-table-wrap">' +
        '<table class="sd-cart-table">' +
          '<thead><tr><th>Product</th><th style="text-align:center;">Price</th><th style="text-align:center;">Quantity</th><th style="text-align:right;">Subtotal</th></tr></thead>' +
          '<tbody>' + rows + '</tbody>' +
        '</table>' +
        '<div class="sd-cart-coupon">' +
          '<input type="text" placeholder="Coupon code">' +
          '<button>Apply coupon</button>' +
        '</div>' +
      '</div>' +
      '<div class="sd-cart-totals-wrap">' +
        '<div class="sd-cart-totals">' +
          '<h3>Cart Totals</h3>' +
          '<div class="sd-cart-total-row"><span class="label">Subtotal</span><span class="value">QAR' + subtotal.toFixed(2) + '</span></div>' +
          '<div class="sd-cart-total-row"><span class="label">Shipment</span><div><span class="sd-cart-shipment-note">Enter your address to view shipping options.<br><a href="#">Calculate shipping</a></span></div></div>' +
          '<div class="sd-cart-total-row grand"><span class="label">Total</span><span class="value">QAR' + subtotal.toFixed(2) + '</span></div>' +
          '<a href="secure-checkout.html" class="sd-cart-checkout-btn">Proceed to Checkout</a>' +
        '</div>' +
      '</div>' +
    '</div>';
}

function sdOpenCart() {
  sdCreateCartDrawer();
  sdRenderCartDrawer();
  var drawer = document.getElementById('sdCartDrawer');
  drawer.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function sdCloseCart() {
  var drawer = document.getElementById('sdCartDrawer');
  if (drawer) {
    drawer.classList.remove('open');
    document.body.style.overflow = '';
  }
}

function sdDrawerRemove(i) {
  sdRemoveFromCart(i);
  sdRenderCartDrawer();
  sdUpdateBadge();
}

function sdDrawerQty(i, d) {
  sdUpdateQty(i, d);
  sdRenderCartDrawer();
  sdUpdateBadge();
}

// Init badge on page load
document.addEventListener('DOMContentLoaded', function() {
  sdUpdateBadge();
  document.querySelectorAll('.sd-cart-link').forEach(function(link) {
    link.addEventListener('click', function(e) {
      e.preventDefault();
      sdOpenCart();
    });
  });
});
