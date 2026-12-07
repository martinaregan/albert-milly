/* 08-today: The Food & play (Today) tab, the weekly check-in card and the 7-day summary. */
  function checkinCard(force) {
    var t = today(),
      ks = ["albert", "milly"].filter(function (k) {
        var w = sorted(S.cats[k]);
        return w.length && daysBetween(w[w.length - 1].d, t) <= 2;
      });
    if (!force) {
      if (!ks.length) return "";
      try {
        if (localStorage.getItem(LS + "-ci") === t) return "";
      } catch (e) {}
    } else ks = ["albert", "milly"];
    return (
      '<div class="card ci2"><div class="row between u-nowrap"><h2 class="u-m0">⚖️ Weekly check-in</h2>' +
      (force ? "" : '<button class="x" data-a="cidone" aria-label="Hide">✕</button>') +
      "</div>" +
      ks
        .map(function (k) {
          var o = checkin(k);
          if (!o) return "";
          return (
            '<div class="cir ' +
            o.tone +
            '">' +
            spot(k).replace('class="spot"', 'class="spot" style="width:34px;height:34px;flex:none"') +
            '<div class="u-flex1"><b>' +
            esc(o.head) +
            '</b><div class="small">' +
            esc(o.tx) +
            "</div>" +
            (o.apply
              ? '<button class="b s p" style="margin-top:8px" data-a="ciapply" data-k="' +
                k +
                '" data-v="' +
                o.apply +
                '">Change to ' +
                o.apply +
                " g</button>"
              : "") +
            "</div></div>"
          );
        })
        .join("") +
      "</div>"
    );
  }

  function weekSummary() {
    var t = today(),
      s0 = addDays(t, -6),
      p0 = addDays(t, -13),
      ks = ["albert", "milly"];
    function inW(d, a, b) {
      return d >= a && d <= b;
    }
    var rows = [];
    ks.forEach(function (k) {
      var c = S.cats[k],
        w = sorted(c),
        wk = w.filter(function (x) {
          return inW(x.d, s0, t);
        }),
        prev = w.filter(function (x) {
          return x.d < s0;
        }),
        lw = wk[wk.length - 1],
        pw = prev[prev.length - 1];
      var meals = 0,
        home = 0,
        kc = 0,
        kn = 0,
        pl = 0;
      for (var i = 0; i < 7; i++) {
        var d = addDays(s0, i),
          x = peek(c, d);
        if (!awayAt(k, d)) home++;
        if (!x) continue;
        var tt = dayTotals(c, x);
        if (tt.dry > 0 && tt.wet > 0) meals++;
        if (tt.kcal > 0) {
          kc += tt.kcal;
          kn++;
        }
        pl += tt.play;
      }
      var poo = (S.litter || []).filter(function (x) {
          return x.who === c.name && x.type === "Poo" && inW(x.d, s0, t);
        }),
        soft = poo.filter(function (x) {
          return /mushy|liquid|soft/i.test(x.cons || "");
        }).length;
      var rr = (c.rr || []).filter(function (x) {
          return inW(x.d, s0, t);
        }),
        ra = rr.length
          ? Math.round(
              rr.reduce(function (m, x) {
                return m + x.bpm;
              }, 0) / rr.length
            )
          : null;
      rows.push(
        '<div class="wsum"><div class="wsh2">' +
          spot(k).replace('class="spot"', 'class="spot" style="width:26px;height:26px"') +
          "<b>" +
          esc(c.name) +
          "</b></div><ul>" +
          "<li>Weight: " +
          (lw
            ? wt(lw.kg) + (pw ? " (" + (lw.kg <= pw.kg ? "−" : "+") + wg((lw.kg - pw.kg) * 1000) + ")" : "")
            : "no weigh-in this week") +
          "</li>" +
          "<li>Both meals logged on " +
          meals +
          " of " +
          home +
          (home < 7 ? " days at home" : " days") +
          (kn ? ", about " + Math.round(kc / kn) + " kcal a day" : "") +
          "</li>" +
          "<li>Play: " +
          (pl ? Math.round(pl / 7) + " min a day on average" : "none logged") +
          "</li>" +
          "<li>Poo: " +
          (poo.length ? poo.length + " logged, " + soft + " soft" : "none logged") +
          "</li>" +
          (ra != null
            ? "<li>Sleeping breathing: " + ra + "/min average (" + rr.length + " counts)</li>"
            : "") +
          "</ul></div>"
      );
    });
    var fw = S.fights.filter(function (f) {
        return inW(f.d, s0, t);
      }).length,
      fp = S.fights.filter(function (f) {
        return inW(f.d, p0, addDays(s0, -1));
      }).length,
      cm = (S.calm || []).filter(function (x) {
        return inW(x.d, s0, t);
      }).length,
      bn = Object.keys(S.bed || {}).filter(function (d) {
        return inW(d, s0, t);
      }).length;
    rows.push(
      '<div class="wsum"><div class="wsh2"><b>Together</b></div><ul><li>' +
        fw +
        " fight" +
        (fw !== 1 ? "s" : "") +
        " this week, " +
        (fw < fp ? "down from " : fw > fp ? "up from " : "same as ") +
        fp +
        "</li><li>" +
        cm +
        " calm moment" +
        (cm !== 1 ? "s" : "") +
        " logged</li><li>Bedtime routine on " +
        bn +
        " of 7 nights</li></ul></div>"
    );
    var nx = [],
      e7 = addDays(t, 7);
    ks.forEach(function (k) {
      ["Worming", "Flea", "Nails"].forEach(function (ty) {
        var du = treatDue(S.cats[k], ty);
        if (du && du.next <= e7)
          nx.push((ty === "Nails" ? "Nail cut" : ty) + " for " + S.cats[k].name + " " + short(du.next));
      });
      S.cats[k].foods
        .filter(function (f) {
          return f.main;
        })
        .forEach(function (f) {
          var o = orderBy(k, f);
          if (o && o.by <= e7) nx.push("Order " + f.name.split(" (")[0] + " by " + short(o.by));
        });
      var q = (S.cats[k].vq || []).filter(function (x) {
        return !x.done;
      }).length;
      if (q) nx.push(q + " question" + (q > 1 ? "s" : "") + " for the vet about " + S.cats[k].name);
    });
    ((S.info && S.info.bookings) || []).forEach(function (b) {
      if (b.from && b.from >= t && b.from <= e7)
        nx.push((b.place || "Booking") + " drop-off " + short(b.from));
    });
    (S.todos || []).forEach(function (x) {
      if (!x.done && x.due && x.due <= e7)
        nx.push(x.text + (x.due < t ? " (overdue)" : " by " + short(x.due)));
    });
    rows.push(
      '<div class="wsum"><div class="wsh2"><b>Next 7 days</b></div>' +
        (nx.length
          ? "<ul>" +
            nx
              .map(function (x) {
                return "<li>" + esc(x) + "</li>";
              })
              .join("") +
            "</ul>"
          : '<div class="small mute">Nothing due.</div>') +
        "</div>"
    );
    return rows.join("");
  }

  function weekCard(force) {
    var dow = new Date().getDay(),
      t = today();
    if (!force) {
      if (!(dow === 0 || (dow === 1 && new Date().getHours() < 14))) return "";
      try {
        if (localStorage.getItem(LS + "-ws") === t) return "";
      } catch (e) {}
    }
    return (
      '<details class="card wkc" data-open="wkc"' +
      (force ? "" : isOpen("wkc", true)) +
      '><summary><h2 class="u-d-inline">📊 Your week · ' +
      short(addDays(t, -6)) +
      " to " +
      short(t) +
      "</h2></summary>" +
      weekSummary() +
      (force
        ? ""
        : '<button class="b s ghost u-mt8" data-a="wsdone">Hide until next Sunday</button>') +
      "</details>"
    );
  }

  function vToday() {
    // Food & play shows both cats together: one card each for the plan, today's totals, meals, notes.
    var CS = ["albert", "milly"].map(function (k) {
      var c = S.cats[k],
        d = day(c);
      return { k: k, c: c, d: d, t: dayTotals(c, d), fd: feed(c) };
    });
    // Today: the headline, then only what needs you now. Everything else about the week folds away.
    var isT = ui.day === today();
    var h =
      (isT
        ? headline() +
          fightHeadsUp() +
          (DEMO ? "" : GH.local ? localNudge() : notesCard()) +
          (tabOn("weight") ? checkinCard() : "") +
          '<details class="nf" data-open="tweek" data-lazy' +
          isOpen("tweek", false) +
          "><summary><span>📅 This week · who did what</span></summary>" +
          (isOpen("tweek", false)
            ? weekStrip() +
              whoCard() +
              '<div class="card"><h2>📊 Last 7 days</h2>' +
              weekSummary() +
              "</div>"
            : "") +
          "</details>"
        : "") +
      '<div class="datebar"><button class="b" data-a="day" data-v="-1">‹</button><b>' +
      nice(ui.day) +
      '</b><button class="b" data-a="day" data-v="1" ' +
      (ui.day >= today() ? 'disabled style="opacity:.3"' : "") +
      ">›</button></div>";
    var RXL = { all: ["😋", "Ate it all"], some: ["😐", "Some"], no: ["🙅", "Refused"] };
    function cell(o, kind, val, max, txt) {
      return (
        '<button class="tile tap" data-a="mopen" data-v="' +
        kind +
        '" data-cat="' +
        o.k +
        '" aria-label="Add ' +
        kind +
        " food for " +
        esc(o.c.name) +
        '"><span class="tgv"><b>' +
        txt +
        '</b><span class="tplus">＋</span></span>' +
        bar(val, max) +
        "</button>"
      );
    }
    function row(lbl, fn) {
      return '<span class="tgl">' + lbl + "</span>" + CS.map(fn).join("");
    }
    if (ui.day !== today()) {
      var has0 = CS.some(function (o) {
        var dx0 = peek(o.c, ui.day);
        return (
          (S.litter || []).some(function (x) {
            return x.d === ui.day && x.who === o.c.name;
          }) ||
          (dx0 &&
            (Object.keys(dx0.f || {}).some(function (q) {
              return dx0.f[q];
            }) ||
              Object.keys(dx0.play || {}).some(function (q) {
                return dx0.play[q];
              }) ||
              (dx0.meals || []).length ||
              dx0.treats ||
              dx0.note ||
              (dx0.photos || []).length))
        );
      });
      if (!has0)
        h +=
          '<div class="card">' +
          emptyState(
            bowlArt(),
            "Nothing logged on " + parse(ui.day).toLocaleDateString(LOC(), { weekday: "long" }),
            "Fill it in if you remember: tap Dry or Wet below. Every day helps the averages."
          ) +
          "</div>";
    }
    var plans = CS.filter(function (o) {
      return o.c.plan;
    });
    if (plans.length)
      h +=
        '<details class="card" data-open="fplan"' +
        isOpen("fplan", false) +
        '><summary><h2 class="u-d-inline">🍽️ Feeding plan</h2></summary>' +
        plans
          .map(function (o) {
            return (
              (plans.length > 1 ? '<div class="tcat">' + spot(o.k) + "<b>" + esc(o.c.name) + "</b></div>" : "") +
              profText(o.c.plan)
            );
          })
          .join("") +
        "</details>";
    // Meals from both cats in one list, in time order.
    var meals = [];
    CS.forEach(function (o) {
      (o.d.meals || []).forEach(function (m) {
        meals.push({ o: o, m: m });
      });
    });
    meals.sort(function (x, y) {
      var a1 = x.m.t || "",
        b1 = y.m.t || "";
      return a1 < b1 ? -1 : a1 > b1 ? 1 : 0;
    });
    h +=
      '<div class="card"><h2>' +
      (ui.day === today() ? "Today so far" : "That day") +
      '</h2><div class="tgrid"><span></span>' +
      CS.map(function (o) {
        return '<span class="tgh">' + spot(o.k) + "<b>" + esc(o.c.name) + "</b></span>";
      }).join("") +
      row("Dry", function (o) {
        return cell(
          o,
          "dry",
          o.t.dry,
          o.c.dryAllowance,
          fmt(o.t.dry) + (o.c.dryAllowance ? "<small>/" + o.c.dryAllowance + " g</small>" : "<small> g</small>")
        );
      }) +
      row("Wet", function (o) {
        return cell(o, "wet", o.t.wet, o.c.wetAllowance, fmt(o.t.wet) + "<small>/" + o.c.wetAllowance + "</small>");
      }) +
      row("kcal", function (o) {
        return (
          '<div class="tile"><b>' +
          Math.round(o.t.kcal) +
          "<small>/" +
          Math.round(o.fd.lo) +
          "-" +
          Math.round(o.fd.hi) +
          "</small></b>" +
          bar(o.t.kcal, o.fd.hi) +
          "</div>"
        );
      }) +
      row("Treats", function (o) {
        return (
          '<div class="tile trt"><b>' +
          (o.d.treats || 0) +
          '</b><button class="b s" data-a="treat" data-v="1" data-cat="' +
          o.k +
          '" aria-label="One more treat for ' +
          esc(o.c.name) +
          '">+1</button></div>'
        );
      }) +
      "</div>" +
      (meals.length
        ? '<details data-open="tmeals"' +
          isOpen("tmeals", false) +
          ' style="margin-top:8px"><summary class="small mute">Meals (' +
          meals.length +
          ")</summary>" +
          meals
            .map(function (x) {
              var m = x.m,
                o = x.o,
                f = o.c.foods.filter(function (y) {
                  return y.id === m.f;
                })[0],
                dry = f && f.kind === "dry";
              return (
                '<div class="row between swr" data-del="mdel" data-id="' +
                m.id +
                '" data-forcat="' +
                o.k +
                '" style="flex-wrap:nowrap;gap:8px;padding:8px 0;border-top:1px solid var(--line)"><span>' +
                (RXL[m.rx] || ["", ""])[0] +
                " <b>" +
                esc(o.c.name) +
                "</b> · " +
                esc(f ? f.name : "(removed food)") +
                '<br><span class="small mute">' +
                (m.t ? m.t + " · " : "") +
                fmt(m.a) +
                (dry ? " g" : " ×") +
                " · " +
                (RXL[m.rx] || ["", ""])[1] +
                (m.who ? " · " + esc(m.who) : "") +
                ((m.add || []).length ? " · + " + esc(m.add.join(", ")) : "") +
                '</span></span><button class="x" data-a="mdel" data-v="' +
                m.id +
                '" data-cat="' +
                o.k +
                '">✕</button></div>'
              );
            })
            .join("") +
          "</details>"
        : "") +
      '<details data-open="tadj"' +
      isOpen("tadj", false) +
      ' style="margin-top:6px"><summary class="small mute">Adjust totals by hand</summary>' +
      CS.map(function (o) {
        return (
          '<div data-forcat="' +
          o.k +
          '"><div class="tcat">' +
          spot(o.k) +
          "<b>" +
          esc(o.c.name) +
          "</b></div>" +
          o.c.foods
            .map(function (f) {
              var a = o.d.f[f.id] || 0,
                dry = f.kind === "dry";
              return (
                '<div class="row between u-mt6"><span class="small">' +
                esc(f.name) +
                '</span><span class="row"><input class="amt" inputmode="decimal" data-amt="food" data-k="' +
                f.id +
                '" value="' +
                fmt(a) +
                '"><span class="mute small">' +
                (dry ? "g" : "×") +
                "</span></span></div>"
              );
            })
            .join("") +
          '<div class="row between u-mt6"><span class="small">Treats / extras</span><input class="amt" inputmode="decimal" data-amt="treat" value="' +
          (o.d.treats || 0) +
          '"></div></div>'
        );
      }).join("") +
      "</details></div>";
    var nN = CS.reduce(function (n, o) {
      return n + o.d.photos.length + (o.d.note ? 1 : 0);
    }, 0);
    h +=
      '<details class="nf" data-open="tnote"' +
      isOpen("tnote", false) +
      "><summary><span>📝 Note &amp; photos" +
      (nN ? ' <span class="nfc">' + nN + "</span>" : "") +
      '</span></summary><div class="card u-m0">' +
      CS.map(function (o) {
        return (
          '<div data-forcat="' +
          o.k +
          '"><div class="tcat">' +
          spot(o.k) +
          "<b>" +
          esc(o.c.name) +
          '</b></div><textarea rows="2" data-a="note" aria-label="Note for ' +
          esc(o.c.name) +
          '" placeholder="Begging, ate slowly, sitter visit…">' +
          esc(o.d.note) +
          "</textarea>" +
          (o.d.photos.length ? thumbs(o.d.photos, "day") : "") +
          '<div class="u-mt6">' +
          upBtn("day", "", "📷 Take or add photo", "image/*") +
          "</div></div>"
        );
      }).join("") +
      "</div></details>";
    return h;
  }
