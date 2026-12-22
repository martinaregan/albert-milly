/* 19-actions-stock: button actions for the Food list, Need to buy and foods. Each ACT["name"] runs when a data-a="name" button is tapped. */
ACT["addfood"] = function (e, t, a, v, c) {
  c.foods.push({ id: uid(), name: "New food", kind: "dry", kcal: 370 });
  change();
};

ACT["delfood"] = function (e, t, a, v, c) {
  if (c.foods.length > 1) {
    c.foods.splice(+v, 1);
    change();
  }
};

// Food list: add to or remove from a cat's vet food, likes or dislikes.
ACT["fadd"] = function (e, t, a, v, c) {
  var k = t.dataset.k,
    key = t.dataset.l,
    inp = document.getElementById("fl-" + k + "-" + key),
    txt = inp && inp.value.trim();
  if (!txt) {
    flash("fl-" + k + "-" + key);
    return;
  }
  var ck = S.cats[k],
    x = { id: uid(), t: txt };
  if (key === "vetFood") {
    var li = document.getElementById("fl-" + k + "-link"),
      lv = li && li.value.trim();
    if (lv) x.link = /^https?:\/\//i.test(lv) ? lv : "https://" + lv;
    if (li) li.value = "";
  }
  ck[key] = ck[key] || [];
  ck[key].push(x);
  inp.value = "";
  change();
};

ACT["fdel"] = function (e, t, a, v, c) {
  var ck = S.cats[t.dataset.k],
    key = t.dataset.l;
  ck[key] = (ck[key] || []).filter(function (x) {
    return x.id !== v;
  });
  change();
};

// Get soon: puts the vet food on Need to buy, with its link.
ACT["fsoon"] = function (e, t, a, v, c) {
  var k = t.dataset.k,
    ck = S.cats[k],
    x = (ck.vetFood || []).filter(function (f) {
      return f.id === v;
    })[0];
  if (!x) return;
  S.shop = S.shop || [];
  S.shop.push({ id: uid(), t: ck.name + ": " + x.t, at: today(), by: (GH && GH.who) || "", src: k + "|" + x.id, link: x.link || "" });
  change();
};

// Enter in a box with data-enter="action" taps that action's button next to it.
document.addEventListener("keydown", function (e) {
  var t = e.target;
  if (e.key !== "Enter" || !t || !t.dataset || !t.dataset.enter) return;
  var box = t.closest(".fsec, .card"),
    b = box && box.querySelector('[data-a="' + t.dataset.enter + '"]');
  if (b) {
    e.preventDefault();
    b.click();
  }
});

// Need to buy: a plain list you add to and tick off. Nothing is worked out for you.
ACT["shopadd"] = function (e, t, a, v, c) {
  var inp = document.getElementById("shopin"),
    txt = inp && inp.value.trim();
  if (!txt) return;
  S.shop = S.shop || [];
  S.shop.push({ id: uid(), t: txt, at: today(), by: (GH && GH.who) || "" });
  change();
};

ACT["shopdone"] = function (e, t, a, v, c) {
  S.shop = (S.shop || []).filter(function (x) {
    return x.id !== v;
  });
  change();
};

ACT["boughtdel"] = function (e, t, a, v, c) {
  S.bought = (S.bought || []).filter(function (x) {
    return x.id !== v;
  });
  change();
};
