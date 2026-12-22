/* Yatra Rides demo: price checker, hero play/pause, sample notice. Plain JS, no build step. */
(function () {
  var CARS = [
    { name: "Car", cap: 3, label: "Car, up to 3 people" },
    { name: "Jeep / SUV", cap: 6, label: "Jeep / SUV, up to 6 people" },
    { name: "Van", cap: 12, label: "Van, up to 12 people" }
  ];
  var ROUTES = [
    { id: "airport", name: "Airport pick-up or drop", short: "Airport", sub: "in the valley", time: "About 30 to 60 minutes in the valley", extra: "Driver waits at arrivals with your name on a sign", p: [1500, 2500, 3000] },
    { id: "valley", name: "Valley day tour, 8 hours", short: "Valley tour", sub: "8 hours", time: "Swayambhu, Boudha, Patan, Bhaktapur: your choice of stops", extra: "Driver waits at each stop as long as you like", p: [5000, 7500, 8500] },
    { id: "nagarkot", name: "Nagarkot sunrise, return", short: "Nagarkot", sub: "sunrise, return", time: "About 1.5 hours each way, early start", extra: "Pick-up before dawn from your hotel", p: [5500, 7500, 8500] },
    { id: "chitwan", name: "Chitwan, one way", short: "Chitwan", sub: "one way", time: "About 160 km, 5 to 6 hours", extra: "Tea and lunch stops wherever you want", p: [14000, 18000, 20000] },
    { id: "pokhara", name: "Pokhara, one way", short: "Pokhara", sub: "one way", time: "About 200 km, 6 to 8 hours", extra: "Tea and lunch stops wherever you want", p: [15000, 20000, 22000] },
    { id: "lumbini", name: "Lumbini, one way", short: "Lumbini", sub: "one way", time: "About 280 km, 8 to 10 hours", extra: "Early start, stops on the way", p: [22000, 28000, 30000] }
  ];
  var state = { r: 0, c: 0, people: 2 };

  function rs(n) { return "Rs " + n.toLocaleString("en-IN"); }
  function $(id) { return document.getElementById(id); }

  var routesEl = $("routes");
  if (routesEl) {
    ROUTES.forEach(function (r, i) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "chip"; b.setAttribute("aria-pressed", i === 0 ? "true" : "false");
      b.innerHTML = "<b>" + r.short + "</b><small>" + r.sub + "</small>";
      b.addEventListener("click", function () { state.r = i; render(); });
      routesEl.appendChild(b);
    });
    var sel = $("people");
    for (var n = 1; n <= 12; n++) {
      var o = document.createElement("option"); o.value = n; o.textContent = n + (n === 1 ? " person" : " people");
      if (n === state.people) o.selected = true;
      sel.appendChild(o);
    }
    sel.addEventListener("change", function () {
      state.people = +sel.value;
      if (state.people > CARS[state.c].cap) {
        for (var k = 0; k < CARS.length; k++) { if (CARS[k].cap >= state.people) { state.c = k; state.bumped = true; break; } }
      } else { state.bumped = false; }
      render();
    });
    Array.prototype.forEach.call(document.querySelectorAll("#cars-seg button"), function (b) {
      b.addEventListener("click", function () {
        var k = +b.getAttribute("data-car");
        state.c = k; state.bumped = false;
        if (state.people > CARS[k].cap) { state.people = CARS[k].cap; sel.value = String(state.people); }
        render();
      });
    });
    var d = $("date");
    var t = new Date(); var iso = t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0") + "-" + String(t.getDate()).padStart(2, "0");
    d.min = iso;
    d.addEventListener("change", render);
    render();
  }

  function render() {
    var r = ROUTES[state.r], c = CARS[state.c];
    Array.prototype.forEach.call(routesEl.children, function (b, i) { b.setAttribute("aria-pressed", i === state.r ? "true" : "false"); });
    Array.prototype.forEach.call(document.querySelectorAll("#cars-seg button"), function (b) { b.setAttribute("aria-pressed", +b.getAttribute("data-car") === state.c ? "true" : "false"); });
    $("r-route").textContent = r.name;
    $("r-meta").textContent = c.label + " · " + state.people + (state.people === 1 ? " person" : " people");
    $("r-price").innerHTML = rs(r.p[state.c]) + " <small>sample price</small>";
    $("r-time").textContent = r.time;
    $("r-extra").textContent = r.extra;
    $("r-note").textContent = state.bumped ? "We switched to the " + c.name + " so everyone has a seat." : "";
    var date = $("date").value;
    var dateText = "";
    if (date) { var p = date.split("-"); dateText = new Date(+p[0], +p[1] - 1, +p[2]).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }); }
    var msg = "Hello Yatra Rides, I would like to book: " + r.name + ", " + c.name + ", " + state.people + (state.people === 1 ? " person" : " people") +
      (dateText ? ", on " + dateText : "") + ". Your website shows " + rs(r.p[state.c]) + ". Is this available?";
    $("r-wa").setAttribute("data-msg", msg);
  }

  /* Hero jeep: Pause/Play button; starts paused when the visitor asks for less motion */
  var svg = $("scene"), btn = $("play");
  if (svg && btn && svg.pauseAnimations) {
    var paused = false;
    function set(p) { paused = p; if (p) svg.pauseAnimations(); else svg.unpauseAnimations(); btn.textContent = p ? "Play" : "Pause"; btn.setAttribute("aria-pressed", p ? "true" : "false"); btn.setAttribute("aria-label", p ? "Play the jeep animation" : "Pause the jeep animation"); }
    btn.addEventListener("click", function () { set(!paused); });
    var mq = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq && mq.matches) { svg.setCurrentTime && svg.setCurrentTime(4.2); set(true); } else { set(false); }
  }

  /* Sample page: contact buttons never open WhatsApp or the dialler; they explain instead */
  var toast = $("sample-note"), text = $("sample-text");
  document.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest("[data-sample]") : null;
    if (a) {
      e.preventDefault();
      var msg = a.getAttribute("data-msg");
      text.textContent = a.getAttribute("data-sample") === "call" ? "Sample page: on a real site this button calls your own number." :
        msg ? "Sample page, nothing is sent. On a real site WhatsApp opens with: " + msg : "Sample page: on a real site this opens WhatsApp to your own number.";
      toast.classList.add("show");
    } else if (e.target.id === "sample-close") { e.preventDefault(); toast.classList.remove("show"); }
  });
})();
