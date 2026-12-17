/* 19-actions-issues: button actions for Issues on Health. Each ACT["name"] runs when a data-a="name" button is tapped. */
ACT["issnew"] = function (e, t, a, v, c) {
  ui.modal = issNewSheet;
  render();
};

ACT["isssave"] = function (e, t, a, v, c) {
  var k = document.getElementById("issK").value,
    tt = document.getElementById("issT").value.trim(),
    d = document.getElementById("issD").value || today();
  if (!tt) {
    flash("issT");
    return;
  }
  var ck = S.cats[k];
  ck.issues = ck.issues || [];
  var id = uid();
  ck.issues.push({ id: id, t: tt, from: d, to: "" });
  ui.open = ui.open || {};
  ui.open["iss-" + id] = true;
  ui.modal = null;
  change();
};

ACT["issupd"] = function (e, t, a, v, c) {
  ui.iu = v;
  ui.modal = issUpdSheet;
  render();
};

ACT["iusave"] = function (e, t, a, v, c) {
  var f = issFind(ui.iu),
    n = document.getElementById("iuN").value.trim();
  if (!f) return;
  if (!n) {
    flash("iuN");
    return;
  }
  S.cats[f.k].health.push({
    id: uid(),
    t: f.is.t,
    d: document.getElementById("iuD").value || today(),
    m: document.getElementById("iuM").value || "",
    n: n,
    att: [],
    iss: f.is.id
  });
  ui.modal = null;
  change();
};

ACT["issdone"] = function (e, t, a, v, c) {
  var f = issFind(v);
  if (!f) return;
  f.is.to = today();
  change();
  toast(S.cats[f.k].name + ": " + f.is.t + " moved to Past issues", function () {
    var g = issFind(v);
    if (g) {
      g.is.to = "";
      change();
    }
  });
};

ACT["issopen"] = function (e, t, a, v, c) {
  var f = issFind(v);
  if (!f) return;
  f.is.to = "";
  change();
};

ACT["isscopy"] = function (e, t, a, v, c) {
  var f = issFind(v);
  if (!f) return;
  var tx = issText(f.k, f.is);
  if (navigator.share) navigator.share({ title: S.cats[f.k].name + ": " + f.is.t, text: tx }).catch(function () {});
  else if (navigator.clipboard)
    navigator.clipboard.writeText(tx).then(function () {
      toast("Copied");
    });
};
