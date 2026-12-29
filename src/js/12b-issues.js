/* 12b-issues: Issues on Health. One timeline per problem (e.g. Milly's colitis): every update, poo, pee, vet visit
   and day note tagged with the issue's id (iss), in date and time order, so a pattern shows. */
  function issFind(id) {
    var r = null;
    ["albert", "milly"].forEach(function (k) {
      (S.cats[k].issues || []).forEach(function (x) {
        if (x.id === id) r = { k: k, is: x };
      });
    });
    return r;
  }

  // Everything tagged to an issue, oldest first. Entries with no time go last in their day.
  function issItems(k, is) {
    var c = S.cats[k],
      out = [];
    // Chat logs end with "Logged from chat." and often "Time is roughly when it was reported.": shown as ~ on the time.
    var APX = /\s*Time is (roughly )?(when it was reported|rough[^.]*)\.?/i;
    function clean(s) {
      return String(s || "")
        .replace(/\s*Logged from chat\.?/g, "")
        .replace(APX, "")
        .trim();
    }
    function tm(m, n) {
      return m && APX.test(n || "") ? "~" + m : m || "";
    }
    (c.health || []).forEach(function (e) {
      if (e.iss === is.id) out.push({ d: e.d, m: tm(e.m, e.n), ic: "🩺", tx: clean(e.n) || e.t });
    });
    (S.litter || []).forEach(function (x) {
      if (x.iss === is.id && x.who === c.name)
        out.push({
          d: x.d,
          m: tm(x.m, x.n),
          ic: x.type === "Poo" ? "💩" : "💧",
          tx: [x.type + (x.cons ? " · " + x.cons : ""), (x.extra || []).join(", "), clean(x.n)]
            .filter(Boolean)
            .join(" · ")
        });
    });
    (c.vet || []).forEach(function (v) {
      if (v.iss === is.id && v.d)
        out.push({ d: v.d, m: "", ic: "🏥", tx: (v.reason || "Vet") + (v.clinic ? " · " + v.clinic : "") });
    });
    Object.keys(c.days || {}).forEach(function (d) {
      var x = c.days[d];
      if (x && x.iss === is.id && x.note) out.push({ d: d, m: "", ic: "📝", tx: clean(x.note) });
    });
    return out.sort(function (a, b) {
      var A = a.d + (a.m.replace("~", "") || "~"),
        B = b.d + (b.m.replace("~", "") || "~");
      return A < B ? -1 : A > B ? 1 : 0;
    });
  }

  function issDays(items) {
    var g = [];
    items.forEach(function (x) {
      if (!g.length || g[g.length - 1].d !== x.d) g.push({ d: x.d, xs: [] });
      g[g.length - 1].xs.push(x);
    });
    return g;
  }

  function dayName(d) {
    return parse(d).toLocaleDateString(LOC(), { weekday: "short", day: "numeric", month: "short" });
  }

  function issBlock(k, is) {
    var c = S.cats[k],
      items = issItems(k, is),
      last = items.length ? items[items.length - 1] : null,
      done = !!is.to;
    return (
      '<details class="fit iss" data-open="iss-' +
      esc(is.id) +
      '"' +
      isOpen("iss-" + is.id, false) +
      '><summary><div class="row u-nowrap u-gap8">' +
      spot(k).replace('class="spot"', 'class="spot" style="width:24px;height:24px;flex:none"') +
      '<div class="u-flex1 u-minw0"><b class="ell">' +
      esc(c.name) +
      " · " +
      esc(is.t) +
      '</b><div class="small mute">' +
      (done ? short(is.from) + " to " + short(is.to) : "Since " + short(is.from)) +
      " · " +
      items.length +
      (items.length === 1 ? " entry" : " entries") +
      (last && !done ? " · last " + short(last.d) + (last.m ? " " + esc(last.m) : "") : "") +
      "</div></div></div></summary>" +
      (items.length
        ? issDays(items)
            .map(function (g) {
              var n = daysBetween(is.from, g.d) + 1;
              return (
                '<div class="issd"><div class="issdh">' +
                esc(dayName(g.d)) +
                (n >= 1 ? '<span class="mute"> · day ' + n + "</span>" : "") +
                "</div>" +
                g.xs
                  .map(function (x) {
                    return (
                      '<div class="issr"><span class="isst">' +
                      esc(x.m || "") +
                      '</span><span class="issi">' +
                      x.ic +
                      "</span><span>" +
                      esc(x.tx) +
                      "</span></div>"
                    );
                  })
                  .join("") +
                "</div>"
              );
            })
            .join("")
        : '<div class="small mute u-mt6">Nothing yet. Add an update, or tell Claude.</div>') +
      '<div class="row u-mt10 u-gap8">' +
      (done
        ? '<button class="b s" data-a="issopen" data-v="' + esc(is.id) + '">Reopen</button>'
        : '<button class="b s p" data-a="issupd" data-v="' +
          esc(is.id) +
          '">+ Add an update</button><button class="b s" data-a="issdone" data-v="' +
          esc(is.id) +
          '">✓ Better now</button>') +
      '<button class="b s ghost" data-a="isscopy" data-v="' +
      esc(is.id) +
      '">📋 Copy</button></div></details>'
    );
  }

  // Issues still going on sit at the top of Health. Past ones are a closed drop-down at the bottom (pastIssues).
  function issList(past) {
    var xs = [];
    ["albert", "milly"].forEach(function (k) {
      (S.cats[k].issues || []).forEach(function (is) {
        if (!!is.to === past) xs.push([k, is]);
      });
    });
    return xs.sort(function (a, b) {
      return a[1].from < b[1].from ? 1 : -1;
    });
  }

  function issBlocks(xs) {
    return xs
      .map(function (p) {
        return issBlock(p[0], p[1]);
      })
      .join("");
  }

  function issuesCard() {
    var open = issList(false);
    if (!open.length) return "";
    return (
      '<div class="card issc"><div class="row between u-nowrap"><h2 class="u-m0">📓 Issues</h2><button class="b s ghost" data-a="issnew">+ New issue</button></div>' +
      issBlocks(open) +
      "</div>"
    );
  }

  function pastIssues() {
    var past = issList(true),
      add = issList(false).length ? "" : '<button class="b s w u-mt10" data-a="issnew">+ New issue</button>';
    return dropCard(
      "isspast",
      "📓",
      past.length ? "Past issues" : "Issues",
      past.length
        ? past
            .map(function (p) {
              return S.cats[p[0]].name + ": " + p[1].t;
            })
            .join(" · ")
        : "Keep everything about a problem in one place",
      '<div class="issc">' + issBlocks(past) + "</div>" + add
    );
  }

  function issText(k, is) {
    var c = S.cats[k];
    return (
      c.name +
      ": " +
      is.t +
      " (" +
      (is.to ? short(is.from) + " to " + short(is.to) : "since " + short(is.from)) +
      ")\n" +
      issDays(issItems(k, is))
        .map(function (g) {
          return (
            "\n" +
            dayName(g.d) +
            "\n" +
            g.xs
              .map(function (x) {
                return (x.m ? x.m + " " : "") + x.tx;
              })
              .join("\n")
          );
        })
        .join("\n")
    );
  }

  function issNewSheet() {
    return (
      '<div class="modal" data-a="close"><div class="sheet" data-stop="1"><h2 class="u-mt0">New issue</h2><label class="l">Which cat?</label><select id="issK">' +
      ["albert", "milly"]
        .map(function (k) {
          return '<option value="' + k + '"' + (ui.cat === k ? " selected" : "") + ">" + esc(S.cats[k].name) + "</option>";
        })
        .join("") +
      '</select><label class="l">What is it?</label><input id="issT" placeholder="e.g. Colitis, cough"><label class="l">When did it start?</label><input type="date" id="issD" value="' +
      today() +
      '" max="' +
      today() +
      '"><div class="row u-mt14"><button class="b p" data-a="isssave">Start the log</button><button class="b" data-a="close">Cancel</button></div></div></div>'
    );
  }

  function issUpdSheet() {
    var f = issFind(ui.iu);
    if (!f) return "";
    return (
      '<div class="modal" data-a="close"><div class="sheet" data-stop="1"><h2 class="u-mt0">' +
      esc(S.cats[f.k].name) +
      " · " +
      esc(f.is.t) +
      '</h2><label class="l">What happened?</label><textarea id="iuN" rows="3" placeholder="e.g. Straining again, nothing came out"></textarea><div class="grid2"><div><label class="l">Date</label><input type="date" id="iuD" value="' +
      today() +
      '" max="' +
      today() +
      '"></div><div><label class="l">Time</label><input type="time" id="iuM" value="' +
      new Date().toTimeString().slice(0, 5) +
      '"></div></div><div class="row u-mt14"><button class="b p" data-a="iusave">Save</button><button class="b" data-a="close">Cancel</button></div></div></div>'
    );
  }
