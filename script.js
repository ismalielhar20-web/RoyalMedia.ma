
var CONFIG = {
  whatsapp: "212779084860",
  phoneDisplay: "07 79 08 48 60",
  brand: "RoyalMedia",
  supabaseUrl: "https://jegnbuvfnfejbyuaxrta.supabase.co",
  supabaseKey: "sb_publishable_R8euomvPCTbeKWy8WPuHOQ_SAC3nHIq"
};

(function () {
  "use strict";

  var ROOT = document.body.getAttribute("data-root") || "";

  function $(id) {
    return document.getElementById(id);
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      }[c];
    });
  }

  function wa(text) {
    return "https://wa.me/" + CONFIG.whatsapp +
      "?text=" + encodeURIComponent(text);
  }

  function dh(n) {
    return Number(n || 0) + " DH";
  }

  /* ---------- Brand and links ---------- */

  document.querySelectorAll("[data-brand]").forEach(function (e) {
    e.textContent = CONFIG.brand;
  });

  var wlink = $("wlink");

  if (wlink) {
    wlink.textContent = CONFIG.phoneDisplay;
    wlink.href = wa("Bonjour, j’ai une question.");
  }

  var fab = $("fab");

  if (fab) {
    fab.href = wa("Bonjour, je voudrais commander un accessoire.");
  }

  /* ---------- Product prices and discounts ---------- */

  document.querySelectorAll(".card[data-price]").forEach(function (c) {
    var p = Number(c.dataset.price) || 0;
    var o = Number(c.dataset.old) || 0;

    var box = c.querySelector(".price");

    if (box) {
      box.innerHTML = dh(p) +
        (o > p ? "<s>" + dh(o) + "</s>" : "");
    }

    var off = c.querySelector(".off");

    if (off) {
      if (o > p) {
        off.textContent =
          "-" + Math.round((o - p) / o * 100) + "%";
      } else {
        off.remove();
      }
    }
  });

  /* ---------- Cart ---------- */

  var cart = [];

  try {
    var storedCart = JSON.parse(
      localStorage.getItem("rm_cart") || "[]"
    );

    if (Array.isArray(storedCart)) {
      cart = storedCart.filter(function (i) {
        return i &&
          typeof i === "object" &&
          typeof i.name === "string" &&
          Number(i.qty) > 0 &&
          Number.isFinite(Number(i.price));
      }).map(function (i) {
        return {
          id: String(i.id || ""),
          name: i.name,
          opt: String(i.opt || ""),
          price: Number(i.price),
          qty: Math.min(20, Math.max(1, Number(i.qty))),
          img: String(i.img || "")
        };
      });
    }
  } catch (e) {
    cart = [];
  }

  function save() {
    try {
      localStorage.setItem("rm_cart", JSON.stringify(cart));
    } catch (e) {
      console.error("Cart storage failed:", e);
    }
  }

  function count() {
    return cart.reduce(function (s, i) {
      return s + i.qty;
    }, 0);
  }

  function total() {
    return cart.reduce(function (s, i) {
      return s + i.qty * i.price;
    }, 0);
  }

  function rows() {
    if (!cart.length) {
      return '<p class="empty">Votre panier est vide. ' +
        '<a href="' + esc(ROOT) +
        'index.html#produits">Voir les produits</a></p>';
    }

    return cart.map(function (i, k) {
      return '<div class="ci">' +
        '<img src="' + esc(ROOT + i.img) + '" alt="">' +
        '<div class="t">' +
          esc(i.name) +
          (i.opt ? "<small>" + esc(i.opt) + "</small>" : "") +
          "<small>" + dh(i.price) + "</small>" +
        "</div>" +
        '<div class="qty">' +
          '<button type="button" data-act="minus" data-k="' + k +
          '" aria-label="Moins">−</button>' +
          "<span>" + i.qty + "</span>" +
          '<button type="button" data-act="plus" data-k="' + k +
          '" aria-label="Plus">+</button>' +
        "</div>" +
      "</div>";
    }).join("");
  }

  /* ---------- Cart HTML ---------- */

  document.body.insertAdjacentHTML(
    "beforeend",

    '<div id="cartOverlay" hidden></div>' +

    '<aside id="cartPanel" hidden aria-label="Panier">' +

      '<div class="cp-head">' +
        "<strong>Mon panier</strong>" +
        '<button type="button" id="cartClose" class="x" ' +
        'aria-label="Fermer">✕</button>' +
      "</div>" +

      '<div class="cp-items" id="cpItems"></div>' +

      '<div class="cp-foot">' +
        '<p class="ship">🚚 Livraison gratuite</p>' +

        '<div class="cp-total">' +
          "<span>Total</span>" +
          '<span id="cpTotal">0 DH</span>' +
        "</div>" +

        '<a class="btn" id="cpGo" href="' +
          esc(ROOT) + 'reservation.html">Commander</a>' +

      "</div>" +

    "</aside>" +

    '<div id="toast" hidden></div>'
  );

  /* ---------- Render cart ---------- */

  function render() {
    var badge = $("cartCount");

    if (badge) {
      badge.textContent = count();
    }

    var cpItems = $("cpItems");
    var cpTotal = $("cpTotal");

    if (cpItems) {
      cpItems.innerHTML = rows();
    }

    if (cpTotal) {
      cpTotal.textContent = dh(total());
    }

    var si = $("sum-items");
    var st = $("sum-total");

    if (si) {
      si.innerHTML = rows();

      if (st) {
        st.textContent = dh(total());
      }
    }

    save();
  }

  var tt;

  function toast(m) {
    var t = $("toast");

    if (!t) return;

    t.textContent = m;
    t.hidden = false;

    clearTimeout(tt);

    tt = setTimeout(function () {
      t.hidden = true;
    }, 2000);
  }

  function panel(open) {
    var cartPanel = $("cartPanel");
    var overlay = $("cartOverlay");

    if (!cartPanel || !overlay) return;

    cartPanel.hidden = !open;
    overlay.hidden = !open;
  }

  /* ---------- Cart click events ---------- */

  document.addEventListener("click", function (e) {
    var t = e.target;

    if (!t || typeof t.closest !== "function") {
      return;
    }

    /* Add product */

    var add = t.closest(".add-btn");

    if (add) {
      var c = add.closest(".card");

      if (!c) return;

      var sels = c.querySelectorAll("select.opt");
      var parts = [];

      for (var i = 0; i < sels.length; i++) {
        if (!sels[i].value) {
          sels[i].focus();
          toast("Choisissez : " + sels[i].getAttribute("aria-label"));
          return;
        }

        parts.push(sels[i].value);
      }

      var opt = parts.join(" · ");
      var id = c.dataset.id || "";
      var price = Number(c.dataset.price);

      if (!Number.isFinite(price) || price < 0) {
        toast("Prix du produit invalide.");
        return;
      }

      var found = cart.find(function (x) {
        return x.id === id && x.opt === opt;
      });

      if (found) {
        found.qty = Math.min(20, found.qty + 1);
      } else {
        cart.push({
          id: id,
          name: c.dataset.name || "Produit",
          opt: opt,
          price: price,
          qty: 1,
          img: c.dataset.img || ""
        });
      }

      render();
      toast("Ajouté au panier ✔");
      return;
    }

    /* Increase or decrease quantity */

    var b = t.closest("[data-act]");

    if (b) {
      var index = Number(b.dataset.k);
      var it = cart[index];

      if (!it) return;

      it.qty += b.dataset.act === "plus" ? 1 : -1;

      if (it.qty > 20) {
        it.qty = 20;
      }

      if (it.qty <= 0) {
        cart.splice(index, 1);
      }

      render();
      return;
    }

    /* Product thumbnails */

    var th = t.closest(".thumbs img");

    if (th) {
      var card = th.closest(".card");

      if (!card) return;

      var main = card.querySelector(".main");

      if (main) {
        main.src = th.src;
      }

      card.querySelectorAll(".thumbs img").forEach(function (x) {
        x.classList.toggle("on", x === th);
      });

      return;
    }

    /* Cart panel */

    if (t.closest("#cartBtn")) {
      panel($("cartPanel").hidden);
      return;
    }

    if (
      t.closest("#cartClose") ||
      t === $("cartOverlay")
    ) {
      panel(false);
      return;
    }

    if (t.closest("#cpGo")) {
      panel(false);
    }
  });

  render();

  /* ---------- Geolocation ---------- */

  var btnPosition = $("btn-position");

  if (btnPosition) {
    btnPosition.addEventListener("click", function () {
      var champ = $("localisation");
      var msg = $("position-msg");

      if (!champ || !msg) return;

      if (!window.isSecureContext) {
        msg.textContent =
          "La localisation exige HTTPS. Écrivez l'adresse à la main.";
        return;
      }

      if (!navigator.geolocation) {
        msg.textContent =
          "Votre navigateur ne supporte pas la géolocalisation.";
        return;
      }

      msg.textContent = "Recherche de votre position...";

      navigator.geolocation.getCurrentPosition(
        function (pos) {
          champ.value =
            "https://www.google.com/maps?q=" +
            pos.coords.latitude.toFixed(6) + "," +
            pos.coords.longitude.toFixed(6);

          msg.textContent = "Position détectée ✔";
        },

        function (err) {
          if (err.code === 1) {
            msg.textContent =
              "Autorisation refusée. Écrivez l'adresse à la main.";
          } else if (err.code === 2) {
            msg.textContent =
              "Position indisponible. Activez le GPS.";
          } else {
            msg.textContent = "Délai dépassé. Réessayez.";
          }
        },

        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 0
        }
      );
    });
  }

  /* ---------- Save order to Supabase ---------- */

  function saveOrder(o) {
    if (!CONFIG.supabaseUrl || !CONFIG.supabaseKey) {
      return Promise.reject(
        new Error("Configuration Supabase manquante.")
      );
    }

    var ctl = new AbortController();

    var timeout = setTimeout(function () {
      ctl.abort();
    }, 10000);

    return fetch(CONFIG.supabaseUrl + "/rest/v1/orders", {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
        "apikey": CONFIG.supabaseKey,
        "Prefer": "return=minimal"
      },

      body: JSON.stringify(o),
      signal: ctl.signal
    })
    .then(function (res) {
      if (!res.ok) {
        return res.text().then(function (responseText) {
          var detail = responseText;

          try {
            var data = JSON.parse(responseText);

            detail =
              (data.code ? data.code + ": " : "") +
              (data.message || responseText) +
              (data.hint ? " — " + data.hint : "");

          } catch (e) {}

          console.error("Supabase error:", res.status, detail);

          throw new Error(
            "Supabase (" + res.status + "): " + detail
          );
        });
      }

      return true;
    })
    .catch(function (error) {
      if (error.name === "AbortError") {
        throw new Error("Délai dépassé. Réessayez.");
      }

      throw error;
    })
    .finally(function () {
      clearTimeout(timeout);
    });
  }

  /* ---------- Styled order modal ---------- */

  function showOrderModal(options) {
    var modal = $("orderModal");
    var title = $("orderModalTitle");
    var message = $("orderModalMessage");
    var icon = $("orderModalIcon");
    var primary = $("orderModalPrimary");
    var secondary = $("orderModalSecondary");

    if (!modal || !title || !message ||
        !icon || !primary || !secondary) {
      return false;
    }

    title.textContent = options.title;
    message.textContent = options.message;
    icon.textContent = options.icon;
    primary.textContent = options.primaryText;
    secondary.textContent = options.secondaryText;

    primary.onclick = function () {
      if (typeof options.onPrimary === "function") {
        options.onPrimary();
      }
    };

    secondary.onclick = function () {
      modal.hidden = true;

      if (typeof options.onSecondary === "function") {
        options.onSecondary();
      }
    };

    modal.onclick = function (event) {
      if (
        event.target === modal ||
        (event.target &&
          event.target.hasAttribute("data-close-order-modal"))
      ) {
        modal.hidden = true;

        if (typeof options.onSecondary === "function") {
          options.onSecondary();
        }
      }
    };

    modal.hidden = false;
    primary.focus();

    return true;
  }

  /* ---------- Submit order ---------- */

  var form = $("form-commande");

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();

      var err = $("err");
      var tel = $("tel");

      if (!cart.length) {
        if (err) {
          err.textContent =
            "Votre panier est vide. Ajoutez un produit avant de commander.";
        }

        return;
      }

      var req = form.querySelectorAll("[required]");

      for (var i = 0; i < req.length; i++) {
        if (!String(req[i].value || "").trim()) {
          if (err) {
            err.textContent =
              "Remplissez tous les champs obligatoires.";
          }

          req[i].focus();
          return;
        }
      }

      if (
        !tel ||
        tel.value.replace(/\D/g, "").length < 9
      ) {
        if (err) {
          err.textContent =
            "Le numéro de téléphone doit avoir au moins 9 chiffres.";
        }

        if (tel) tel.focus();
        return;
      }

      if (err) {
        err.textContent = "";
      }

      var d = new FormData(form);

      /* WhatsApp message */

      var msg = "Nouvelle commande " + CONFIG.brand + "\n\n";

      cart.forEach(function (i) {
        msg +=
          "• " + i.name +
          (i.opt ? " (" + i.opt + ")" : "") +
          " x" + i.qty +
          " = " + dh(i.qty * i.price) + "\n";
      });

      msg +=
        "\nLivraison : gratuite" +
        "\nTotal à payer : " + dh(total()) +
        "\n\n";

      ["Nom", "Téléphone", "Ville", "Adresse", "Remarque"].forEach(
        function (n) {
          var v = (d.get(n) || "").toString().trim();

          if (v) {
            msg += n + " : " + v + "\n";
          }
        }
      );

      msg += "\nPaiement à la livraison.";

      /* Data matching Supabase orders table */

      var order = {
        name: (d.get("Nom") || "").toString().trim(),

        phone: (d.get("Téléphone") || "").toString().trim(),

        details: JSON.stringify({
          ville: (d.get("Ville") || "").toString().trim(),

          adresse: (d.get("Adresse") || "").toString().trim(),

          remarque: (d.get("Remarque") || "").toString().trim(),

          items: cart.map(function (i) {
            return {
              name: i.name,
              opt: i.opt,
              qty: i.qty,
              price: i.price
            };
          }),

          total: total()
        })
      };

      var sendBtn = form.querySelector('button[type="submit"]');

      if (sendBtn) {
        sendBtn.disabled = true;
        sendBtn.textContent = "Envoi en cours...";
      }

      /* Save first, then show styled confirmation */

      saveOrder(order)
        .then(function () {
          cart = [];
          render();

          if (sendBtn) {
            sendBtn.disabled = true;
            sendBtn.textContent = "Commande enregistrée";
          }

          var modalShown = showOrderModal({
            icon: "✓",

            title: "Votre commande est enregistrée !",

            message:
              "Merci pour votre confiance. Votre commande a bien été enregistrée chez RoyalMedia.",

            primaryText: "Confirmer sur WhatsApp",

            secondaryText: "Continuer sur le site",

            onPrimary: function () {
              window.location.href = wa(msg);
            },

            onSecondary: function () {
              form.reset();

              if (sendBtn) {
                sendBtn.disabled = false;
                sendBtn.textContent = "Commander";
              }
            }
          });

          if (!modalShown) {
            if (err) {
              err.textContent =
                "Commande enregistrée. Ajoutez le HTML de confirmation dans reservation.html.";
            }

            if (sendBtn) {
              sendBtn.disabled = false;
              sendBtn.textContent = "Commande enregistrée";
            }
          }
        })
        .catch(function (error) {
          console.error("Order error:", error);

          var modalShown = showOrderModal({
            icon: "!",

            title: "Enregistrement non confirmé",
message:
  "Nous n'avons pas pu confirmer l'enregistrement de votre commande. Vous pouvez nous contacter sur WhatsApp pour continuer.",})();
String(error && error.message ? error.message : error).slice(0, 500)

            primaryText: "Envoyer via WhatsApp",

            secondaryText: "Fermer",

            onPrimary: function () {
              window.location.href = wa(msg);
            },

            onSecondary: function () {
              if (sendBtn) {
                sendBtn.disabled = false;
                sendBtn.textContent = "Réessayer";
              }
            }
          });

          if (!modalShown) {
            if (err) {
              err.textContent =
                error.message || "Impossible d'enregistrer la commande.";
            }

            if (sendBtn) {
              sendBtn.disabled = false;
              sendBtn.textContent = "Réessayer";
            }
          }
        });
    });
  }

  /* ---------- Mobile menu ---------- */

  var menuToggle = $("menuToggle");
  var navMenu = $("navMenu");

  if (menuToggle && navMenu) {
    menuToggle.addEventListener("click", function () {
      navMenu.classList.toggle("open");

      var isOpen = navMenu.classList.contains("open");

      menuToggle.textContent = isOpen ? "✕" : "☰";

      menuToggle.setAttribute(
        "aria-expanded",
        String(isOpen)
      );
    });

    navMenu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        navMenu.classList.remove("open");

        menuToggle.textContent = "☰";

        menuToggle.setAttribute(
          "aria-expanded",
          "false"
        );
      });
    });
  }

  /* ---------- FAQ ---------- */

  document.querySelectorAll(".faq-question").forEach(
    function (button) {
      button.addEventListener("click", function () {
        var item = button.closest(".faq-item");

        if (!item) return;

        var isActive = item.classList.contains("active");

        document.querySelectorAll(".faq-item").forEach(
          function (f) {
            f.classList.remove("active");
          }
        );

        if (!isActive) {
          item.classList.add("active");
        }
      });
    }
  );

})();
