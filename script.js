/* ==========================================================
   script.js : kolchi f fichier wa7ed (panier + WhatsApp + formulaire)
   A MODIFIER: ghir CONFIG li lta7t. L'prix kaynin f les pages
   dyal les catégories (data-price / data-old f kol carte).
   ========================================================== */

var CONFIG = {
  whatsapp: "212779084860",        // 212 + ra9m bla 0
  phoneDisplay: "07 79 08 48 60",
  brand: "RoyalMedia",
  // Base de données des commandes (Supabase) : voir SETUP-COMMANDES.txt
  supabaseUrl: "",                 // ex: https://abcd1234.supabase.co
  supabaseKey: ""                  // clé "anon" / "publishable"
};

(function () {
  var ROOT = document.body.getAttribute('data-root') || '';
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function wa(text) { return 'https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(text); }
  function dh(n) { return n + ' DH'; }

  /* ---------- Smiya, ra9m w links ---------- */
  document.querySelectorAll('[data-brand]').forEach(function (e) { e.textContent = CONFIG.brand; });
  var wlink = $('wlink');
  if (wlink) { wlink.textContent = CONFIG.phoneDisplay; wlink.href = wa('Bonjour, j’ai une question.'); }
  var fab = $('fab');
  if (fab) fab.href = wa('Bonjour, je voudrais commander un accessoire.');

  /* ---------- Prix + badge -% dyal les cartes (mn data-price / data-old) ---------- */
  document.querySelectorAll('.card[data-price]').forEach(function (c) {
    var p = +c.dataset.price, o = +c.dataset.old || 0;
    var box = c.querySelector('.price');
    if (box) box.innerHTML = dh(p) + (o > p ? '<s>' + dh(o) + '</s>' : '');
    var off = c.querySelector('.off');
    if (off) {
      if (o > p) off.textContent = '-' + Math.round((o - p) / o * 100) + '%';
      else off.remove();
    }
  });

  /* ---------- Panier ---------- */
  var cart = [];
  try {
    cart = JSON.parse(localStorage.getItem('rm_cart') || '[]');
    if (!Array.isArray(cart)) cart = [];
  } catch (e) { cart = []; }

  function save() { try { localStorage.setItem('rm_cart', JSON.stringify(cart)); } catch (e) {} }
  function count() { return cart.reduce(function (s, i) { return s + i.qty; }, 0); }
  function total() { return cart.reduce(function (s, i) { return s + i.qty * i.price; }, 0); }

  function rows() {
    if (!cart.length) {
      return '<p class="empty">Votre panier est vide. <a href="' + ROOT + 'index.html#produits">Voir les produits</a></p>';
    }
    return cart.map(function (i, k) {
      return '<div class="ci"><img src="' + esc(ROOT + i.img) + '" alt="">' +
        '<div class="t">' + esc(i.name) +
        (i.opt ? '<small>' + esc(i.opt) + '</small>' : '') +
        '<small>' + dh(i.price) + '</small></div>' +
        '<div class="qty"><button type="button" data-act="minus" data-k="' + k + '" aria-label="Moins">−</button>' +
        '<span>' + i.qty + '</span>' +
        '<button type="button" data-act="plus" data-k="' + k + '" aria-label="Plus">+</button></div></div>';
    }).join('');
  }

  document.body.insertAdjacentHTML('beforeend',
    '<div id="cartOverlay" hidden></div>' +
    '<aside id="cartPanel" hidden aria-label="Panier">' +
      '<div class="cp-head"><strong>Mon panier</strong><button type="button" id="cartClose" class="x" aria-label="Fermer">✕</button></div>' +
      '<div class="cp-items" id="cpItems"></div>' +
      '<div class="cp-foot"><p class="ship">🚚 Livraison gratuite</p><div class="cp-total"><span>Total</span><span id="cpTotal">0 DH</span></div>' +
      '<a class="btn" id="cpGo" href="' + ROOT + 'reservation.html">Commander</a></div>' +
    '</aside><div id="toast" hidden></div>');

  function render() {
    var badge = $('cartCount');
    if (badge) badge.textContent = count();
    $('cpItems').innerHTML = rows();
    $('cpTotal').textContent = dh(total());
    var si = $('sum-items');
    if (si) { si.innerHTML = rows(); $('sum-total').textContent = dh(total()); }
    save();
  }

  var tt;
  function toast(m) {
    var t = $('toast');
    t.textContent = m; t.hidden = false;
    clearTimeout(tt);
    tt = setTimeout(function () { t.hidden = true; }, 2000);
  }
  function panel(open) { $('cartPanel').hidden = !open; $('cartOverlay').hidden = !open; }

  document.addEventListener('click', function (e) {
    var t = e.target;

    var add = t.closest('.add-btn');
    if (add) {
      var c = add.closest('.card');
      var sels = c.querySelectorAll('select.opt');
      var parts = [];
      for (var i = 0; i < sels.length; i++) {
        if (!sels[i].value) { sels[i].focus(); toast('Choisissez : ' + sels[i].getAttribute('aria-label')); return; }
        parts.push(sels[i].value);
      }
      var opt = parts.join(' · '), id = c.dataset.id;
      var found = cart.find(function (x) { return x.id === id && x.opt === opt; });
      if (found) found.qty = Math.min(20, found.qty + 1);
      else cart.push({ id: id, name: c.dataset.name, opt: opt, price: +c.dataset.price, qty: 1, img: c.dataset.img });
      render();
      toast('Ajouté au panier ✔');
      return;
    }

    var b = t.closest('[data-act]');
    if (b) {
      var it = cart[+b.dataset.k];
      if (!it) return;
      it.qty += b.dataset.act === 'plus' ? 1 : -1;
      if (it.qty > 20) it.qty = 20;
      if (it.qty <= 0) cart.splice(+b.dataset.k, 1);
      render();
      return;
    }

    var th = t.closest('.thumbs img');
    if (th) {
      var card = th.closest('.card');
      card.querySelector('.main').src = th.src;
      card.querySelectorAll('.thumbs img').forEach(function (x) { x.classList.toggle('on', x === th); });
      return;
    }

    if (t.closest('#cartBtn')) { panel($('cartPanel').hidden); return; }
    if (t.closest('#cartClose') || t === $('cartOverlay') || t.closest('#cpGo')) panel(false);
  });

  render();

  /* ---------- Bouton "Ma position" ---------- */
  var btnPosition = $('btn-position');
  if (btnPosition) {
    btnPosition.addEventListener('click', function () {
      var champ = $('localisation'), msg = $('position-msg');
      if (!window.isSecureContext) { msg.textContent = "La localisation exige HTTPS. Écrivez l'adresse à la main."; return; }
      if (!navigator.geolocation) { msg.textContent = "Votre navigateur ne supporte pas la géolocalisation."; return; }
      msg.textContent = 'Recherche de votre position...';
      navigator.geolocation.getCurrentPosition(
        function (pos) {
          champ.value = 'https://www.google.com/maps?q=' + pos.coords.latitude.toFixed(6) + ',' + pos.coords.longitude.toFixed(6);
          msg.textContent = 'Position détectée ✔';
        },
        function (err) {
          if (err.code === 1) msg.textContent = "Autorisation refusée. Écrivez l'adresse à la main.";
          else if (err.code === 2) msg.textContent = 'Position indisponible. Activez le GPS.';
          else msg.textContent = 'Délai dépassé. Réessayez.';
        }
      );
    });
  }

  /* ---------- Tsjil l'commande f la base (ila kayna), 3 secondes max ---------- */
  function saveOrder(o) {
    if (!CONFIG.supabaseUrl || !CONFIG.supabaseKey) return Promise.resolve();
    var ctl = new AbortController();
    var to = setTimeout(function () { ctl.abort(); }, 3000);
    return fetch(CONFIG.supabaseUrl + '/rest/v1/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'apikey': CONFIG.supabaseKey, 'Prefer': 'return=minimal' },
      body: JSON.stringify(o),
      signal: ctl.signal
    }).catch(function () {}).then(function () { clearTimeout(to); });
  }

  /* ---------- Formulaire de commande -> WhatsApp (kol l'panier) ---------- */
  var form = $('form-commande');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var err = $('err'), tel = $('tel');
      if (!cart.length) { err.textContent = 'Votre panier est vide. Ajoutez un produit avant de commander.'; return; }
      var req = form.querySelectorAll('[required]');
      for (var i = 0; i < req.length; i++) {
        if (!req[i].value.trim()) { err.textContent = 'Remplissez tous les champs obligatoires.'; req[i].focus(); return; }
      }
      if (tel.value.replace(/\D/g, '').length < 9) {
        err.textContent = 'Le numéro de téléphone doit avoir au moins 9 chiffres.'; tel.focus(); return;
      }
      err.textContent = '';

      var d = new FormData(form);
      var msg = 'Nouvelle commande ' + CONFIG.brand + '\n\n';
      cart.forEach(function (i) {
        msg += '• ' + i.name + (i.opt ? ' (' + i.opt + ')' : '') + ' x' + i.qty + ' = ' + dh(i.qty * i.price) + '\n';
      });
      msg += '\nLivraison : gratuite\nTotal à payer : ' + dh(total()) + '\n\n';
      ['Nom', 'Téléphone', 'Ville', 'Adresse', 'Remarque'].forEach(function (n) {
        var v = (d.get(n) || '').toString().trim();
        if (v) msg += n + ' : ' + v + '\n';
      });
      msg += '\nPaiement à la livraison.';

      var order = {
        nom: (d.get('Nom') || '').toString().trim(),
        telephone: (d.get('Téléphone') || '').toString().trim(),
        ville: (d.get('Ville') || '').toString().trim(),
        adresse: (d.get('Adresse') || '').toString().trim(),
        remarque: (d.get('Remarque') || '').toString().trim(),
        items: cart.map(function (i) { return { name: i.name, opt: i.opt, qty: i.qty, price: i.price }; }),
        total: total()
      };
      var sendBtn = form.querySelector('button[type="submit"]');
      sendBtn.disabled = true; sendBtn.textContent = 'Envoi en cours...';

      saveOrder(order).then(function () {
        cart = [];
        render();
        window.location.href = wa(msg);
      });
    });
  }

  /* ---------- Menu mobile (burger) ---------- */
  var menuToggle = $('menuToggle'), navMenu = $('navMenu');
  if (menuToggle && navMenu) {
    menuToggle.addEventListener('click', function () {
      navMenu.classList.toggle('open');
      var isOpen = navMenu.classList.contains('open');
      menuToggle.textContent = isOpen ? '✕' : '☰';
      menuToggle.setAttribute('aria-expanded', String(isOpen));
    });
    navMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        navMenu.classList.remove('open');
        menuToggle.textContent = '☰';
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------- FAQ ---------- */
  document.querySelectorAll('.faq-question').forEach(function (button) {
    button.addEventListener('click', function () {
      var item = button.closest('.faq-item');
      var isActive = item.classList.contains('active');
      document.querySelectorAll('.faq-item').forEach(function (f) { f.classList.remove('active'); });
      if (!isActive) item.classList.add('active');
    });
  });
})();
