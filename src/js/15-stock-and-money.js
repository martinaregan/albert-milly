/* 15-stock-and-money: Stock and order-by dates, the Money tab, repeating costs, insurance claims. */
  function costWiz() {
    var x = ui.cs,
      steps = ["cat", "who", "amount", "done"],
      st = steps[x.step];
    var body =
      st === "cat"
        ? wizBig(
            CC.map(function (c) {
              return [c, CI[c] + " " + c];
            }),
            x.cat,
            "ccx",
            "cat"
          )
        : st === "who"
          ? wizBig(
              [
                ["albert", S.cats.albert.name],
                ["milly", S.cats.milly.name],
                ["both", "Both"]
              ],
              x.who,
              "ccx",
              "who"
            )
          : st === "amount"
            ? '<label class="l">Amount (€)</label><input data-cs="amount" inputmode="decimal" value="' +
              esc(x.amount) +
              '" placeholder="0.00" style="font-size:24px;font-weight:900"><label class="l">What for</label><input data-cs="desc" value="' +
              esc(x.desc) +
              '" placeholder="e.g. 3 kg z/d, zooplus"><button class="b p w u-mt12 u-p14" data-a="cnext">Next</button>'
            : sumRow("What kind?", CI[x.cat] + " " + x.cat, "cgo", 0) +
              sumRow("Which cat?", { albert: S.cats.albert.name, milly: S.cats.milly.name, both: "Both" }[x.who], "cgo", 1) +
              sumRow("How much?", x.amount ? "€" + x.amount + (x.desc ? " · " + x.desc : "") : "", "cgo", 2) +
              '<label class="l">Date</label><input type="date" data-cs="d" value="' +
              esc(x.d) +
              '"><label class="l">What was on the receipt (optional)</label><textarea rows="4" data-cs="itemsTxt" placeholder="One thing per line, price at the end&#10;z/d wet food, 48 cans 111.99&#10;Discount -16.80">' +
              esc(x.itemsTxt || "") +
              '</textarea><label class="l">Insurance paid back (€, optional)</label><input data-cs="reimb" inputmode="decimal" value="' +
              esc(x.reimb || "") +
              '"><label class="l">Notes (optional)</label><input data-cs="n" value="' +
              esc(x.n || "") +
              '">' +
              '<div class="chips u-mt10"><button class="chip' +
              (x.planned ? " on" : "") +
              '" data-a="ccx" data-k="planned" data-v="1">📅 Not paid yet (planned)</button><button class="chip' +
              (x.rep === "monthly" ? " on" : "") +
              '" data-a="ccx" data-k="rep" data-v="1">🔁 Every month from this date</button></div>' +
              (x.cat === "Vet" || x.cat === "Insurance" || x.reimb
                ? '<label class="l">Insurance claim</label><div class="chips">' +
                  [
                    ["", "Not claimed"],
                    ["claimed", "Claimed, waiting"],
                    ["paid", "Paid out"],
                    ["rejected", "Rejected"]
                  ]
                    .map(function (o) {
                      return (
                        '<button class="chip' +
                        ((x.claim || "") === o[0] ? " on" : "") +
                        '" data-a="ccx" data-k="claim" data-v="' +
                        o[0] +
                        '">' +
                        o[1] +
                        "</button>"
                      );
                    })
                    .join("")
                : "<div>") +
              "</div>" +
              '<button class="b p w u-mt14 u-p16 u-fs17" data-a="csave">Save cost</button>';
    return wizFrame(
      "Add a cost",
      x.step,
      steps.length,
      { cat: "What kind of cost?", who: "Which cat?", amount: "How much was it?", done: "All good?" }[st],
      body,
      "cback"
    );
  }

  function orderBy(k, f) {
    var st = stockOf(k, f);
    if (!st || st.days == null) return null;
    var t = today(),
      out = addDays(t, st.days),
      nm = S.cats[k].name,
      by = out,
      why = "";
    ((S.info && S.info.bookings) || []).forEach(function (b) {
      if (!b.from || !b.to || b.to < t) return;
      if ((b.cats || []).length && (b.cats || []).indexOf(nm) < 0) return;
      if (b.from <= out && b.to > out && b.from < by) {
        by = b.from;
        why =
          " (to cover " +
          (b.place || "the booking").split(" ")[0] +
          " " +
          short(b.from) +
          " to " +
          short(b.to) +
          ")";
      }
    });
    var ob = addDays(by, -3);
    if (ob < t) ob = t;
    return { by: ob, days: daysBetween(t, ob), out: out, why: why };
  }

  function addMon(ds, n) {
    var p = parse(ds),
      y = p.getFullYear(),
      m = p.getMonth() + n,
      last = new Date(y, m + 1, 0).getDate();
    return iso(new Date(y, m, Math.min(p.getDate(), last)));
  }

  function allCosts() {
    var t = today(),
      out = [];
    (S.costs || []).forEach(function (x) {
      if (x.rep !== "monthly") {
        out.push(x);
        return;
      }
      var i = 0,
        d = x.d,
        stop = x.until || "9999";
      while (d <= t && d <= stop && i < 240) {
        out.push(Object.assign({}, x, { id: x.id + "@" + d, d: d, tpl: x.id, planned: false }));
        i++;
        d = addMon(x.d, i);
      }
      if (d <= stop) out.push(Object.assign({}, x, { id: x.id + "@" + d, d: d, tpl: x.id, planned: true }));
    });
    return out;
  }

  // At the cat hotel on day d (drop-off day counts as away, pick-up day as home): nothing comes out of home stock.
  function atHotel(k, d) {
    var nm = S.cats[k].name;
    return ((S.info && S.info.bookings) || []).some(function (b) {
      return (
        b.from && b.to && b.from <= d && d < b.to && (!(b.cats || []).length || (b.cats || []).indexOf(nm) >= 0)
      );
    });
  }

  function kindOf(c, fid) {
    for (var i = 0; i < c.foods.length; i++) if (c.foods[i].id === fid) return c.foods[i].kind;
    return "";
  }

  // What the plan says this food uses a day: the cat's dry or wet allowance, shared between its main foods of that kind.
  function planDaily(k, f) {
    var c = S.cats[k];
    if (!f.main) return 0;
    var n = c.foods.filter(function (x) {
      return x.main && x.kind === f.kind;
    }).length;
    return ((f.kind === "dry" ? c.dryAllowance : c.wetAllowance) || 0) / (n || 1);
  }

  // Used on one day. Days before today count as fed to plan unless something of that kind was logged
  // (then the log is right) or they were at the hotel. Today and the day the stock was counted use the log only.
  function dayUse(k, f, d, logOnly) {
    var c = S.cats[k],
      x = c.days[d],
      logged = x ? ((x.f || {})[f.id] || 0) + ((x.waste || {})[f.id] || 0) : 0;
    if (logOnly || atHotel(k, d)) return logged;
    var kindLogged =
      x &&
      Object.keys(x.f || {}).some(function (fid) {
        return (x.f[fid] || 0) > 0 && kindOf(c, fid) === f.kind;
      });
    return kindLogged ? logged : planDaily(k, f);
  }

  function stockOf(k, f) {
    var c = S.cats[k],
      st = S.stock[f.id],
      t = today();
    if (!st || st.qty === "") return null;
    var used = 0,
      d = st.on,
      i = 0;
    while (d <= t && i < 800) {
      used += dayUse(k, f, d, d === st.on || d === t);
      d = addDays(d, 1);
      i++;
    }
    var rem = Math.max(0, st.qty - (used - (st.usedAtSet || 0)));
    var daily = planDaily(k, f),
      n = 0;
    if (!daily) {
      for (var j = 1; j <= 7; j++) {
        var px = peek(c, addDays(t, -j));
        if (px && px.f && px.f[f.id]) {
          daily += px.f[f.id];
          n++;
        }
      }
      daily = n ? daily / n : 0;
    }
    if (!daily) return { rem: rem, daily: 0, days: null };
    // Walk forward: what's left of today's plan, then a full day each day, skipping hotel days.
    var r = rem - Math.max(0, daily - dayUse(k, f, t, true)),
      days = 0;
    while (r >= 0 && days < 400) {
      days++;
      if (!atHotel(k, addDays(t, days))) r -= daily;
    }
    return { rem: rem, daily: daily, days: Math.max(0, days - 1) };
  }

  function extraRem(x) {
    if (x.qty === "" || x.qty == null) return null;
    if (!x.check) return +x.qty;
    var u = 0;
    (x.cat === "both" ? ["albert", "milly"] : [x.cat || "albert"]).forEach(function (ck) {
      var c = S.cats[ck];
      Object.keys(c.days).forEach(function (d) {
        if (d >= x.on && c.days[d].checks && c.days[d].checks[x.check]) u++;
      });
    });
    return Math.max(0, x.qty - (u - (x.usedAtSet || 0)));
  }

  function vStock() {
    var ed = editing("stock");
    function info(k, f) {
      var st = stockOf(k, f),
        left = st
          ? f.kind === "dry"
            ? st.rem >= 1000
              ? (st.rem / 1000).toFixed(2) + " kg"
              : Math.round(st.rem) + " g"
            : fmt(st.rem) + " left"
          : "Not set";
      return { st: st, left: left, days: st && st.days != null ? st.days : null };
    }
    function pill(days) {
      if (days == null) return '<span class="dpill">-</span>';
      var c = days < 7 ? "bad" : days < 14 ? "warn" : "ok";
      return '<span class="dpill ' + c + '">' + days + "d</span>";
    }
    function row(k, f, showCat) {
      var o = info(k, f),
        pct = o.days != null ? Math.min(100, (o.days / 30) * 100) : 0;
      return (
        '<div class="srow">' +
        (showCat
          ? spot(k).replace('class="spot"', 'class="spot" style="width:24px;height:24px;flex:none"')
          : "") +
        '<div class="u-flex1 u-minw0"><div class="ell u-fw700">' +
        esc(f.name) +
        '</div><div class="small mute">' +
        o.left +
        (o.days != null ? " · runs out ~" + short(addDays(today(), o.days)) : "") +
        "</div>" +
        (o.st && o.days != null
          ? '<div class="bar' +
            (o.days < 7 ? " over" : "") +
            '" style="margin-top:5px;height:5px"><div style="width:' +
            Math.max(pct, 2) +
            '%"></div></div>'
          : "") +
        "</div>" +
        (ed
          ? '<input class="amt" inputmode="decimal" data-stock="' +
            k +
            "|" +
            f.id +
            '" placeholder="' +
            (f.kind === "dry" ? "g" : "count") +
            '" value="' +
            (o.st ? Math.round(o.st.rem * 10) / 10 : "") +
            '">'
          : pill(o.days) +
            '<button class="b s ghost" style="flex:none" data-a="restock" data-v="' +
            k +
            "|" +
            f.id +
            '">+</button>') +
        "</div>"
      );
    }
    var shop = S.shop || [];
    var h =
      '<div class="card"><div class="row between u-nowrap"><h2 class="u-m0">📝 Need to buy</h2>' +
      editBtn("stock") +
      "</div>" +
      shop
        .map(function (x) {
          return (
            '<div class="srow"><div class="u-flex1 u-minw0"><div class="u-fw700">' +
            esc(x.t) +
            '</div><div class="small mute">' +
            esc(x.by || "") +
            (x.by ? " · " : "") +
            short(x.at) +
            '</div></div><button class="b s" style="flex:none" data-a="shopdone" data-v="' +
            esc(x.id) +
            '">✓ Got it</button></div>'
          );
        })
        .join("") +
      '<div class="row u-mt8 u-gap8"><input id="shopin" placeholder="e.g. litter, Whiskas pouches" class="u-flex1"><button class="b s p" style="flex:none" data-a="shopadd">Add</button></div></div>';
    ["albert", "milly"].forEach(function (k) {
      var c = S.cats[k],
        mains = c.foods.filter(function (f) {
          return f.main;
        }),
        others = c.foods.filter(function (f) {
          return !f.main;
        });
      var sub =
        mains
          .map(function (f) {
            var o = info(k, f);
            return (
              (f.kind === "dry" ? "Dry" : "Wet") +
              ": " +
              (o.days != null ? "lasts to ~" + short(addDays(today(), o.days)) : o.left)
            );
          })
          .join(" · ") || "Tap to add food";
      h +=
        '<details class="catcard catd" data-open="stk-' +
        k +
        '"' +
        (ed ? " open" : isOpen("stk-" + k, false)) +
        '><summary class="head" style="--g:var(--g-' +
        k +
        ')">' +
        spot(k) +
        "<div><b>" +
        esc(c.name) +
        "'s food</b><span>" +
        esc(sub) +
        "</span></div></summary>" +
        mains
          .map(function (f) {
            return row(k, f);
          })
          .join("");
      if (others.length)
        h +=
          '<details class="nf" data-open="sto' +
          k +
          '"' +
          (ed ? " open" : isOpen("sto" + k, false)) +
          '><summary><span>🥫 Other food in the cupboard <span class="nfc">' +
          others.length +
          "</span></span></summary>" +
          others
            .map(function (f) {
              return row(k, f);
            })
            .join("") +
          "</details>";
      h +=
        '<button class="b s ghost" style="margin-top:10px" data-a="addfood2" data-k="' +
        k +
        '">+ New food</button></details>';
    });
    var G = [
      ["supp", "💊", "Supplements", "#ffffff,#e7e5e4"],
      ["treat", "🍬", "Treats", "#f6a25e,#d4622a"],
      ["home", "🏠", "Household", "#52525b,#18181b"]
    ];
    G.forEach(function (g) {
      var xs = S.extraStock
        .map(function (x, i) {
          return [x, i];
        })
        .filter(function (p) {
          return (p[0].group || "home") === g[0];
        });
      if (!xs.length) return;
      var lowN = xs.filter(function (p) {
        var r = extraRem(p[0]);
        return r != null && r <= (p[0].unit === "sticks" || p[0].unit === "scoops" || p[0].unit === "doses" ? 5 : 0);
      }).length;
      h +=
        '<details class="catcard catd icard" data-open="sg' +
        g[0] +
        '"' +
        (ed ? " open" : isOpen("sg" + g[0], false)) +
        '><summary class="head"><span class="ihic" style="background:linear-gradient(135deg,' +
        g[3] +
        ')">' +
        g[1] +
        "</span><div><b>" +
        g[2] +
        "</b><span>" +
        xs.length +
        " item" +
        (xs.length > 1 ? "s" : "") +
        (lowN ? " · " + lowN + " low" : " · all fine") +
        "</span></div></summary>" +
        xs
          .map(function (p) {
            var x = p[0],
              i = p[1],
              r = extraRem(x),
              lw =
                r != null && r <= (x.unit === "sticks" || x.unit === "scoops" || x.unit === "doses" ? 5 : 0);
            return (
              '<div class="srow"><div class="u-flex1 u-minw0"><div class="ell u-fw700">' +
              esc(x.name) +
              '</div><div class="small mute">' +
              (r == null ? "Not set" : r + " " + esc(x.unit || "") + " left") +
              (x.check ? " · counts down when ticked" : "") +
              "</div>" +
              (x.prev && x.prev.at === today()
                ? '<button class="b s ghost" style="margin-top:6px" data-a="xundo" data-v="' +
                  i +
                  '">↩ Undo "Bought"</button>'
                : "") +
              "</div>" +
              (ed
                ? '<input class="amt" inputmode="decimal" data-xstock="' +
                  i +
                  '" placeholder="how many" value="' +
                  (r == null ? "" : r) +
                  '">'
                : lw
                  ? '<span class="dpill bad">' + (r === 0 ? "Out" : "Low") + "</span>"
                  : "") +
              "</div>"
            );
          })
          .join("") +
        "</details>";
    });
    return h;
  }

  function restockSheet() {
    var p = ui.rs,
      f = S.cats[p.k].foods.filter(function (x) {
        return x.id === p.id;
      })[0];
    return (
      '<div class="modal" data-a="close"><div class="sheet" data-stop="1"><h2 class="u-mt0">Bought more ' +
      esc(f.name) +
      '</h2><label class="l">' +
      (f.kind === "dry"
        ? "How much did you buy? (grams, e.g. 1500 for a 1.5 kg bag)"
        : "How many cans/pouches?") +
      '</label><input id="rsamt" inputmode="decimal"><div class="grid3 u-mt8">' +
      (f.kind === "dry"
        ? [1500, 3000, 8000]
            .map(function (g) {
              return '<button class="b s" data-a="rsq" data-v="' + g + '">' + g / 1000 + " kg</button>";
            })
            .join("")
        : [12, 24, 48]
            .map(function (n) {
              return '<button class="b s" data-a="rsq" data-v="' + n + '">' + n + "</button>";
            })
            .join("")) +
      '</div><label class="l">Price (€, optional: adds it to Money)</label><input id="rsprice" inputmode="decimal"><div class="row u-mt14"><button class="b p" data-a="rssave">Add to stock</button><button class="b" data-a="close">Cancel</button></div></div></div>'
    );
  }

  function setStock(k, fid, qty) {
    var c = S.cats[k],
      f = c.foods.filter(function (x) {
        return x.id === fid;
      })[0],
      t = today();
    S.stock[fid] = { qty: qty, on: t, usedAtSet: ((peek(c, t) || {}).f || {})[fid] || 0 };
  }

  var CC = [
    "Food",
    "Vet",
    "Insurance",
    "Litter",
    "Supplements",
    "Worm & flea",
    "Hotel / sitter",
    "Toys & kit",
    "Other"
  ];

  var CI = {
    Food: "🍽️",
    Vet: "🏥",
    Insurance: "🛡️",
    Litter: "🧻",
    Supplements: "💊",
    "Worm & flea": "🐛",
    "Hotel / sitter": "🏨",
    "Toys & kit": "🧶",
    Other: "🧾"
  };

  function eur(n) {
    try {
      return new Intl.NumberFormat(LOC(), { style: "currency", currency: "EUR" }).format(Math.round(n * 100) / 100);
    } catch (e) {
      return "€" + (Math.round(n * 100) / 100).toFixed(2);
    }
  }

  function moneyPeriods(who, share) {
    var t = today(),
      per = ui.fper || "year",
      dow = (parse(t).getDay() + 6) % 7,
      start = {
        day: t,
        week: addDays(t, -dow),
        month: t.slice(0, 7) + "-01",
        year: t.slice(0, 4) + "-01-01"
      }[per],
      L = { day: "Today", week: "This week", month: "This month", year: "This year" },
      sp = 0,
      bk = 0,
      n = 0;
    allCosts().forEach(function (x) {
      if (x.planned || x.d < start || x.d > t || !(who === "both" || x.who === who || x.who === "both"))
        return;
      sp += x.amount * share(x);
      bk += (x.reimb || 0) * share(x);
      n++;
    });
    return (
      '<div class="card"><div class="row between u-nowrap"><h2 class="u-m0">Spent so far</h2><span class="mute small">' +
      n +
      " cost" +
      (n !== 1 ? "s" : "") +
      '</span></div><div class="seg pseg">' +
      ["day", "week", "month", "year"]
        .map(function (k) {
          return (
            '<button class="' +
            (per === k ? "on" : "") +
            '" data-a="fper" data-v="' +
            k +
            '">' +
            { day: "Day", week: "Week", month: "Month", year: "Year" }[k] +
            "</button>"
          );
        })
        .join("") +
      '</div><div class="mute small u-m2-0-8">' +
      L[per] +
      (per === "day" ? "" : " · since " + short(start)) +
      '</div><div class="grid3"><div class="stat"><span class="mute">Spent</span><b>' +
      eur(sp) +
      '</b></div><div class="stat"><span class="mute">Back</span><b>' +
      eur(bk) +
      '</b></div><div class="stat"><span class="mute">You paid</span><b>' +
      eur(sp - bk) +
      "</b></div></div></div>"
    );
  }

  // Receipt lines: "items" on a cost, as [{ t: "what", a: amount or null }]. Typed one per line, price at the end.
  function parseItems(txt) {
    return String(txt || "")
      .split("\n")
      .map(function (l) {
        l = l.replace(/\u2212/g, "-").trim();
        if (!l) return null;
        var m = l.match(/^(.*?)\s*(-?)(?:€\s*)?(\d+(?:[.,]\d{1,2})?)\s*(?:€|eur)?$/i);
        if (!m || !m[1].replace(/[\s:\-–€]+$/, "")) return { t: l, a: null };
        return {
          t: m[1].replace(/[\s:\-–€]+$/, ""),
          a: (m[2] ? -1 : 1) * parseFloat(m[3].replace(",", "."))
        };
      })
      .filter(Boolean);
  }

  function itemsText(items) {
    return (items || [])
      .map(function (i) {
        return i.t + (i.a == null ? "" : " " + i.a.toFixed(2));
      })
      .join("\n");
  }

  function itemsSum(items) {
    return (items || []).reduce(function (m, i) {
      return m + (i.a || 0);
    }, 0);
  }

  function rRow(label, val, cls) {
    return (
      '<div class="ri' + (cls ? " " + cls : "") + '"><span>' + label + "</span><i></i><b>" + val + "</b></div>"
    );
  }

  // One purchase on the receipt: a line you can open to see what was on it.
  function receiptLine(x) {
    var its = x.items || [],
      who = x.who === "both" ? "Both" : S.cats[x.who].name,
      sum = itemsSum(its),
      body =
        its
          .map(function (i) {
            return rRow(esc(i.t), i.a == null ? "" : eur(i.a), i.a < 0 ? "rneg" : "");
          })
          .join("") +
        (its.length && Math.abs(sum - x.amount) > 0.005
          ? '<div class="small rwarn">Items add up to ' + eur(sum) + ", not " + eur(x.amount) + "</div>"
          : "") +
        (!its.length
          ? '<div class="small mute u-m2-0-8">No breakdown yet. Tap Edit to add what was on the receipt.</div>'
          : "") +
        (x.reimb ? rRow("Insurance back", "−" + eur(x.reimb), "rok") : "") +
        '<div class="small mute u-mt6">' +
        (CI[x.cat] || "🧾") +
        " " +
        esc(x.cat || "Other") +
        " · " +
        who +
        (x.claim
          ? ' · <span class="clm ' +
            x.claim +
            '">' +
            { claimed: "Claim waiting", paid: "Claim paid", rejected: "Claim rejected" }[x.claim] +
            "</span>"
          : "") +
        (x.rep === "monthly" ? " · 🔁 monthly" : "") +
        "</div>" +
        (x.n ? '<div class="small mute u-mt4">' + esc(x.n) + "</div>" : "") +
        '<div class="row u-jc-flex-end"><button class="x" data-a="cedit" data-v="' +
        x.id +
        '">Edit</button><button class="x" data-a="cdel" data-v="' +
        x.id +
        '">✕</button></div>';
    return (
      '<details class="rl" data-open="rl-' +
      esc(x.id) +
      '"' +
      isOpen("rl-" + x.id, false) +
      '><summary><span class="rd">' +
      short(x.d) +
      '</span><span class="rt">' +
      esc(x.desc || x.cat) +
      "<small>" +
      who +
      (its.length ? " · " + its.length + " item" + (its.length > 1 ? "s" : "") : "") +
      "</small></span><b>" +
      eur(x.amount) +
      '</b></summary><div class="rb">' +
      body +
      "</div></details>"
    );
  }

  function vMoney() {
    var m = ui.fmonth || today().slice(0, 7),
      first = parse(m + "-01"),
      mon = first.toLocaleDateString(LOC(), { month: "long" });
    var inM = allCosts().filter(function (x) {
      return x.d.slice(0, 7) === m;
    });
    function share() {
      return 1;
    }
    var paid = inM
        .filter(function (x) {
          return !x.planned;
        })
        .sort(function (a, b) {
          return a.d < b.d ? 1 : a.d > b.d ? -1 : 0;
        }),
      notYet = inM.filter(function (x) {
        return x.planned;
      }),
      spent = 0,
      back = 0,
      byc = {};
    paid.forEach(function (x) {
      spent += x.amount;
      back += x.reimb || 0;
      byc[x.cat] = (byc[x.cat] || 0) + x.amount;
    });
    var h =
      '<div class="hero money"><div class="row between"><button class="rnd u-bg-rgba-255-255-255-_2 u-c-fff" data-a="fmon" data-v="-1">‹</button><div class="u-ta-center"><div class="sub">' +
      first.toLocaleDateString(LOC(), { month: "long", year: "numeric" }) +
      '</div><div class="wt u-mt4">' +
      eur(spent - back) +
      '</div><div class="sub">you paid after insurance</div></div><button class="rnd' +
      (m >= today().slice(0, 7) ? " off" : "") +
      '" style="background:rgba(255,255,255,.2);color:#fff" data-a="fmon" data-v="1">›</button></div>' +
      '<div class="ends u-mt12"><span>Spent ' +
      eur(spent) +
      "</span><span>Insurance back " +
      eur(back) +
      "</span></div></div>";
    var wait = allCosts().filter(function (x) {
      return x.claim === "claimed";
    });
    if (wait.length)
      h +=
        '<div class="card u-p12-16"><b>Waiting on insurance</b><div class="small mute">' +
        wait.length +
        " claim" +
        (wait.length > 1 ? "s" : "") +
        " · " +
        wait
          .map(function (x) {
            return esc(x.desc || x.cat) + " (" + eur(x.amount) + ")";
          })
          .join(", ") +
        "</div></div>";
    h += '<button class="b p w u-mb12 u-p14" data-a="cnew">+ Add a cost</button>';
    if (Object.keys(byc).length) {
      var mx = Math.max.apply(
        0,
        Object.keys(byc).map(function (k) {
          return byc[k];
        })
      );
      h +=
        '<div class="card"><h2>Where it went</h2>' +
        Object.keys(byc)
          .sort(function (a, b) {
            return byc[b] - byc[a];
          })
          .map(function (k) {
            return (
              '<div class="hbar"><span>' +
              (CI[k] || "🧾") +
              " " +
              k +
              '</span><div class="bar"><div style="width:' +
              (byc[k] / mx) * 100 +
              '%"></div></div><b>' +
              eur(byc[k]) +
              "</b></div>"
            );
          })
          .join("") +
        "</div>";
    }
    h +=
      '<details class="card list mlist rcpt" data-open="rcpt"' +
      isOpen("rcpt", true) +
      "><summary><span><b>🧾 " +
      mon +
      '</b><span class="mute small"> · ' +
      paid.length +
      " cost" +
      (paid.length !== 1 ? "s" : "") +
      "</span></span><b>" +
      eur(spent) +
      "</b></summary>" +
      (paid.length
        ? paid.map(receiptLine).join("") +
          '<div class="rtot">' +
          rRow("Spent", eur(spent)) +
          (back ? rRow("Insurance back", "−" + eur(back), "rok") : "") +
          rRow("You paid", eur(spent - back), "rbig") +
          "</div>"
        : emptyState(
            "",
            "Nothing spent this month",
            "Nice.",
            '<button class="b s p" data-a="cnew">Add a cost</button>'
          )) +
      (notYet.length
        ? '<div class="rplan"><div class="small mute">Not paid yet, so not in the total</div>' +
          notYet.map(receiptLine).join("") +
          "</div>"
        : "") +
      "</details>";
    h += moneyPeriods("both", share);
    return h;
  }

  function costSheet() {
    var x = ui.cs;
    if (!x.id && x.step != null) return costWiz();
    function chips(list, key) {
      return (
        '<div class="chips">' +
        list
          .map(function (o) {
            var v = o[0] || o,
              lab = o[1] || o;
            return (
              '<button class="chip' +
              (x[key] === v ? " on" : "") +
              '" data-a="ccx" data-k="' +
              key +
              '" data-v="' +
              esc(v) +
              '">' +
              lab +
              "</button>"
            );
          })
          .join("") +
        "</div>"
      );
    }
    return (
      '<div class="modal" data-a="close"><div class="sheet" data-stop="1"><h2 class="u-mt0">' +
      (x.id ? "Edit cost" : "Add a cost") +
      "</h2>" +
      '<div class="grid2"><div><label class="l">Amount (€)</label><input data-cs="amount" inputmode="decimal" value="' +
      esc(x.amount) +
      '" placeholder="0.00"></div><div><label class="l">Date</label><input type="date" data-cs="d" value="' +
      esc(x.d) +
      '"></div></div>' +
      '<label class="l">What for</label><input data-cs="desc" value="' +
      esc(x.desc) +
      '" placeholder="e.g. 3 kg z/d, zooplus">' +
      '<label class="l">What was on the receipt (optional)</label><textarea rows="4" data-cs="itemsTxt" placeholder="One thing per line, price at the end&#10;z/d wet food, 48 cans 111.99&#10;Discount -16.80">' +
      esc(x.itemsTxt || "") +
      '</textarea>' +
      '<label class="l">Category</label>' +
      chips(
        CC.map(function (c) {
          return [c, CI[c] + " " + c];
        }),
        "cat"
      ) +
      '<label class="l">Which cat</label>' +
      chips(
        [
          ["albert", S.cats.albert.name],
          ["milly", S.cats.milly.name],
          ["both", "Both"]
        ],
        "who"
      ) +
      '<label class="l">Insurance paid back (€, optional)</label><input data-cs="reimb" inputmode="decimal" value="' +
      esc(x.reimb || "") +
      '">' +
      '<label class="l">Notes</label><input data-cs="n" value="' +
      esc(x.n || "") +
      '">' +
      '<div class="chips u-mt10"><button class="chip' +
      (x.planned ? " on" : "") +
      '" data-a="ccx" data-k="planned" data-v="1">📅 Not paid yet (planned)</button><button class="chip' +
      (x.rep === "monthly" ? " on" : "") +
      '" data-a="ccx" data-k="rep" data-v="1">🔁 Every month from this date</button></div>' +
      (x.cat === "Vet" || x.cat === "Insurance" || x.reimb
        ? '<label class="l">Insurance claim</label><div class="chips">' +
          [
            ["", "Not claimed"],
            ["claimed", "Claimed, waiting"],
            ["paid", "Paid out"],
            ["rejected", "Rejected"]
          ]
            .map(function (o) {
              return (
                '<button class="chip' +
                ((x.claim || "") === o[0] ? " on" : "") +
                '" data-a="ccx" data-k="claim" data-v="' +
                o[0] +
                '">' +
                o[1] +
                "</button>"
              );
            })
            .join("")
        : "<div>") +
      "</div>" +
      '<div class="row u-mt14"><button class="b p" data-a="csave">Save</button><button class="b" data-a="close">Cancel</button></div></div></div>'
    );
  }
