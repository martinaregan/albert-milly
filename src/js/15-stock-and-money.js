/* 15-stock-and-money: the Food list (food at home, vet food, likes, dislikes, Need to buy), the Money tab, repeating costs, insurance claims. */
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

  // Food list: for each cat, what the vet recommends (with a link to buy it), likes and dislikes.
  // Typed in by hand.
  var FL = {
    vetFood: ["🩺", "What the vet recommends", "e.g. Hill's z/d wet, 1 can a day"],
    likes: ["😋", "Likes", "e.g. Whiskas fish in jelly"],
    dislikes: ["🙅", "Doesn't like", "e.g. pâté"]
  };

  function shopName(link) {
    try {
      return new URL(link).hostname.replace(/^www\./, "");
    } catch (e) {
      return "Link";
    }
  }

  function onShop(k, id) {
    return (S.shop || []).some(function (x) {
      return x.src === k + "|" + id;
    });
  }

  function foodList(k, key) {
    var xs = S.cats[k][key] || [],
      m = FL[key],
      vf = key === "vetFood";
    return (
      '<div class="fsec"><h3>' +
      m[0] +
      " " +
      m[1] +
      "</h3>" +
      xs
        .map(function (x) {
          return (
            '<div class="srow"><div class="u-flex1 u-minw0"><div class="u-fw700">' +
            esc(x.t) +
            "</div>" +
            (x.link
              ? '<a class="small flink" href="' +
                esc(x.link) +
                '" target="_blank" rel="noopener">Buy on ' +
                esc(shopName(x.link)) +
                " ↗</a>"
              : "") +
            "</div>" +
            (vf
              ? onShop(k, x.id)
                ? '<span class="dpill ok">On the list</span>'
                : '<button class="b s" style="flex:none" data-a="fsoon" data-k="' +
                  k +
                  '" data-v="' +
                  esc(x.id) +
                  '">🛒 Get soon</button>'
              : "") +
            '<button class="x" data-a="fdel" data-k="' +
            k +
            '" data-l="' +
            key +
            '" data-v="' +
            esc(x.id) +
            '" aria-label="Remove ' +
            esc(x.t) +
            '">✕</button></div>'
          );
        })
        .join("") +
      (xs.length ? "" : '<div class="small mute">Nothing yet.</div>') +
      (vf
        ? '<input id="fl-' +
          k +
          '-vetFood" class="u-mt8" data-enter="fadd" placeholder="' +
          esc(m[2]) +
          '"><div class="row u-mt6 u-gap8"><input id="fl-' +
          k +
          '-link" class="u-flex1" data-enter="fadd" inputmode="url" placeholder="Link to buy it (optional)">'
        : '<div class="row u-mt8 u-gap8"><input id="fl-' +
          k +
          "-" +
          key +
          '" class="u-flex1" data-enter="fadd" placeholder="' +
          esc(m[2]) +
          '">') +
      '<button class="b s p" style="flex:none" data-a="fadd" data-k="' +
      k +
      '" data-l="' +
      key +
      '">Add</button></div></div>'
    );
  }

  // At home: how much of each food is left (S.stock, kept up to date outside the app) and roughly how long it
  // lasts at the cat's daily amount. Counts from long before the latest one are left out. Orders on their way
  // with a food and qty (S.bought) are added to how long it lasts.
  function homeFoods(k) {
    var c = S.cats[k],
      xs = c.foods
        .map(function (f) {
          var s = S.stock[f.id] || {};
          return { id: f.id, t: f.name, kind: f.kind, qty: +s.qty || 0, on: s.on || "", unit: f.kind === "dry" ? "g" : /can\b/.test(f.name) ? "can" : "pouch" };
        })
        .concat(
          (S.extraStock || [])
            .filter(function (x) {
              return x.cat === k && x.kind;
            })
            .map(function (x) {
              return { id: x.id, t: x.name.replace(/^[^:]*: ./, function (y) {
                return y.slice(-1).toUpperCase();
              }), kind: x.kind, qty: +x.qty || 0, on: x.on || "", unit: "tin" };
            })
        )
        .filter(function (x) {
          return x.qty > 0 && x.on;
        }),
      last = xs.reduce(function (m, x) {
        return x.on > m ? x.on : m;
      }, "");
    return {
      last: last,
      xs: xs.filter(function (x) {
        return daysBetween(x.on, last) <= 30;
      })
    };
  }

  function foodAmt(n, u) {
    return u === "g"
      ? n >= 1000
        ? fmt(Math.round(n / 10) / 100) + " kg"
        : Math.round(n) + " g"
      : fmt(n) + " " + (n === 1 ? u : u === "pouch" ? "pouches" : u + "s");
  }

  // One line for the closed card, e.g. "33 cans · 1.9 kg dry at home".
  function homeLine(k) {
    var by = {};
    homeFoods(k).xs.forEach(function (x) {
      by[x.unit] = (by[x.unit] || 0) + x.qty;
    });
    var parts = ["can", "pouch", "tin", "g"]
      .filter(function (u) {
        return by[u];
      })
      .map(function (u) {
        return foodAmt(by[u], u) + (u === "g" ? " dry" : "");
      });
    return parts.length ? parts.join(" · ") + " at home" : "";
  }

  function atHome(k) {
    var c = S.cats[k],
      H = homeFoods(k),
      xs = H.xs,
      last = H.last;
    if (!xs.length) return "";
    var until = function (kind, a) {
        var mine = xs.filter(function (x) {
            return x.kind === kind;
          }),
          way = (S.bought || []).filter(function (b) {
            return (
              b.food &&
              b.qty &&
              (b.st === "Ordered" || b.st === "Sent") &&
              c.foods.some(function (f) {
                return f.id === b.food && f.kind === kind;
              })
            );
          }),
          sum = function (l) {
            return l.reduce(function (n, x) {
              return n + +x.qty;
            }, 0);
          },
          n = sum(mine),
          w = sum(way);
        if (!(a > 0) || !(n + w)) return "";
        return (
          '<div class="small mute">' +
          (kind === "dry" ? "Dry" : "Wet") +
          " food lasts until about " +
          short(addDays(last, Math.floor((n + w) / a))) +
          (w ? ", with the " + fmt(w) + " on the way" : "") +
          "</div>"
        );
      };
    return (
      '<div class="fsec" data-home="' +
      k +
      '"><h3>🏠 At home</h3>' +
      xs
        .map(function (x) {
          return (
            '<div class="srow"><div class="u-flex1 u-minw0 u-fw700">' +
            esc(x.t) +
            '</div><b style="flex:none">' +
            esc(foodAmt(x.qty, x.unit)) +
            "</b></div>"
          );
        })
        .join("") +
      '<div class="u-mt8">' +
      until("dry", +c.dryAllowance) +
      until("wet", +c.wetAllowance) +
      '<div class="small mute">Counted ' +
      short(last) +
      "</div></div></div>"
    );
  }

  // Orders: filled in from the shop emails (S.bought), newest first. A closed drop-down that says what's on its way.
  var ORD = { Ordered: ["way", "Ordered"], Sent: ["way", "On the way"], Collected: ["got", "Collected"], Delivered: ["got", "Delivered"] };

  function boughtList() {
    var xs = (S.bought || []).slice().sort(function (a, b) {
        return a.d < b.d ? 1 : -1;
      }),
      isWay = function (x) {
        return (ORD[x.st] || [])[0] === "way";
      },
      way = xs.filter(isWay),
      got = xs.filter(function (x) {
        return !isWay(x);
      }),
      row = function (x) {
        var due = x.again && x.again <= addDays(today(), 7),
          o = ORD[x.st] || ["got", x.st || ""];
        return (
          '<div class="ordr"><span class="ordf">' +
          (x.who === "albert" || x.who === "milly" ? spot(x.who) : spot("albert") + spot("milly")) +
          '</span><div class="u-flex1 u-minw0"><b>' +
          esc(x.t).replace(/(\d) (l|g|kg)\b/g, "$1&nbsp;$2") +
          "</b><small>" +
          esc([x.shop, short(x.d)].filter(Boolean).join(" · ")) +
          "</small>" +
          (x.again ? '<small class="orda' + (due ? " due" : "") + '">🔁 Again by ' + short(x.again) + "</small>" : "") +
          "</div>" +
          (o[1] ? '<span class="opill ' + o[0] + '">' + esc(o[1]) + "</span>" : "") +
          '<button class="x" data-a="boughtdel" data-v="' +
          esc(x.id) +
          '" aria-label="Remove ' +
          esc(x.t) +
          '">✕</button></div>'
        );
      };
    if (!xs.length) return "";
    return dropCard(
      "orders",
      "📦",
      "Orders",
      way.length ? way.length + " on the way" : "Nothing on the way",
      (way.length ? '<h3 class="ordh">On the way</h3>' + way.map(row).join("") : "") +
        (got.length ? '<h3 class="ordh">Arrived</h3>' + got.slice(0, 4).map(row).join("") : "") +
        (got.length > 4
          ? '<details data-open="bought-old"' +
            isOpen("bought-old", false) +
            '><summary class="small mute u-mt6">Older orders</summary>' +
            got.slice(4).map(row).join("") +
            "</details>"
          : "")
    );
  }

  // A plain drop-down card in the same style as the cards on Info. Starts closed.
  function dropCard(key, icon, title, sub, body) {
    return (
      '<details class="catcard catd icard dcard" data-open="' +
      key +
      '"' +
      isOpen(key, false) +
      '><summary class="head"><span class="ihic">' +
      icon +
      "</span><div><b>" +
      esc(title) +
      "</b><span>" +
      esc(sub) +
      "</span></div></summary>" +
      body +
      "</details>"
    );
  }

  function vStock() {
    var shop = S.shop || [];
    var h =
      '<div class="card fsec"><h2 class="u-m0">📝 Need to buy</h2>' +
      shop
        .map(function (x) {
          return (
            '<div class="srow"><div class="u-flex1 u-minw0"><div class="u-fw700">' +
            esc(x.t) +
            '</div><div class="small mute">' +
            esc(x.by || "") +
            (x.by ? " · " : "") +
            short(x.at) +
            (x.link
              ? ' · <a class="flink" href="' + esc(x.link) + '" target="_blank" rel="noopener">Buy ↗</a>'
              : "") +
            '</div></div><button class="b s" style="flex:none" data-a="shopdone" data-v="' +
            esc(x.id) +
            '">✓ Got it</button></div>'
          );
        })
        .join("") +
      (shop.length ? "" : '<div class="small mute u-mt6">Nothing to get. Tap Get soon on a food, or type it here.</div>') +
      '<div class="row u-mt8 u-gap8"><input id="shopin" data-enter="shopadd" placeholder="e.g. litter, Whiskas pouches" class="u-flex1"><button class="b s p" style="flex:none" data-a="shopadd">Add</button></div></div>';
    ["albert", "milly"].forEach(function (k) {
      var c = S.cats[k],
        vf = c.vetFood || [],
        lk = (c.likes || []).length,
        dl = (c.dislikes || []).length,
        sub =
          homeLine(k) ||
          [
            vf.length
              ? "Vet: " +
                vf
                  .map(function (x) {
                    return x.t;
                  })
                  .join(", ")
              : "",
            lk ? lk + (lk > 1 ? " likes" : " like") : "",
            dl ? dl + " doesn't like" : ""
          ]
            .filter(Boolean)
            .join(" · ") || "Add what the vet recommends, likes and dislikes";
      h +=
        '<details class="catcard catd" data-open="fl-' +
        k +
        '"' +
        isOpen("fl-" + k, false) +
        '><summary class="head" style="--g:var(--g-' +
        k +
        ')">' +
        spot(k) +
        "<div><b>" +
        esc(c.name) +
        "'s food</b><span>" +
        esc(sub) +
        "</span></div></summary>" +
        atHome(k) +
        foodList(k, "vetFood") +
        foodList(k, "likes") +
        foodList(k, "dislikes") +
        "</details>";
    });
    return h + boughtList();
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
      (x.reimb ? " · " + eur(x.amount) + " bill, " + eur(x.reimb) + " back" : "") +
      "</small></span><b>" +
      eur(x.amount - (x.reimb || 0)) +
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
      byc[x.cat] = (byc[x.cat] || 0) + x.amount - (x.reimb || 0);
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
              (mx > 0 ? (byc[k] / mx) * 100 : 0) +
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
      isOpen("rcpt", false) +
      "><summary><span><b>🧾 " +
      mon +
      '</b><span class="mute small"> · ' +
      paid.length +
      " cost" +
      (paid.length !== 1 ? "s" : "") +
      "</span></span><b>" +
      eur(spent - back) +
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
