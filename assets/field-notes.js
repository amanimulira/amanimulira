(() => {
  const section = document.getElementById("field-notes");
  if (!section) return;
  const canvas = section.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx || !("ResizeObserver" in window)) return;

  const motion = section.querySelector(".field-globe-motion");
  const places = [...section.querySelectorAll("[data-city]")];
  const preference = matchMedia("(prefers-reduced-motion: reduce)");
  const rad = Math.PI / 180, tau = 2 * Math.PI;
  const red = "#c6242d", ink = "#171717", paper = "#fff";
  const points = [
    ["kampala", "Kampala", .3476, 32.5825, 1, -.20],
    ["nairobi", "Nairobi", -1.2921, 36.8219, 1, .40],
    ["kinshasa", "Kinshasa", -4.4419, 15.2663, -1, .27],
    ["liverpool", "Liverpool", 53.4084, -2.9916, -1, -.76],
    ["london", "London", 51.5072, -.1276, 1, -.62],
  ].map(([id, name, lat, lon, side, row]) => {
    const p = lat * rad, l = lon * rad;
    return { id, name, lon: l, side, row, vector: [Math.cos(p)*Math.sin(l), Math.sin(p), Math.cos(p)*Math.cos(l)] };
  });

  // Offline land mask from Natural Earth v5.1.2, 1:110m land polygons (public domain).
  // Each bit corresponds to one sample on a 17,000-point Fibonacci sphere.
  const mask = atob("AAAAAAAAABAAQkBISAgJISMhJASEhIAUEBICAkDICAkaIQNgZgAMhIADMDNABsTYgZkxIAdi5sDOGJkpMfMkZq3Et7j3Fvf68tvc+7tvf+1t/v2dt7329v7+2tv//yt/f+/t/e+1tfv/dv7+ytv5+ytv9+2t/P2Vt/L2Vtbu31t5eytv5++tjJy3t/J3VsbO30l5OSsv5e6szJybk3J3VnbOzEmZOyMv5e6k7JyR03NzQl7O3EnZOSMn5+aE/Jyb0zNzQm7PzIn5OTM35+ak3Jyb03NzSm7Pzem5OTW35+aE3J6b0/Nzam7Ozcm5OTWn5+b03Jybk3Nyam7Ozak5OTW35+bUnJya03Nyam7Pzak5OTW35+bUnJySU3Nyak7Ozeg5OTWn5uTUnJybUXNzakbHzak5OTOn5ubUjIyb0XNyakbNzek5GSOj5uTUjIqTkXN6bkbNyagZFSMj5vTUjIqTEXNqTk7NyYkZFSMn5tSEnJqTE3NqTkzOqQk5FSMm5tSMnJiTE3MqTkzMqAk5FSMm5tSMmJyTE3IqRkzMqCk5GSMm5tSMnJiRE3JyRkzNqAkZPSOnZMSMmJoREzJ6RkzN6AkRNSMmZPSMmJpREzJqRkzJ6AkxNSMmZNSEmJJREzJqRkzJqAkxJaOnZNScmJJRE3JqTk3JqAkxJaemZNScmJJTU2JKTk3JqSkxJaem5NSUmpJTUmJKTknJKSkxJaeg5NSUkpJTUmJKTknJKCklJaegxJSUkpJTUkpKTkmJqTklJaegxNSUkpJRUEpKTkmJqSglJaeg1JSUkhJRUEpKTkmpKTglBaeglBSUkpJRUkoKTkmpKTglBaaklBSUklJRUkoKTEkpKSglBaemlBSQklJBU0oKTEkpKSAlhYaklBSRklJTQUoKDAkpKSA1hYKklBSYklJTQWoKDAkpKSAlhYKAlFQZElJSQGoKDUkpKSAkhYKA1BQYElJTQEoqDQGpqSAkpYKA1BQWAlJTQEgKBQGpKSAEpaKAkBQSAlJTQAgKBQGhKSgEpYSA0BQSAlJTQCgKAQGhKSQEpISAUBQSAlJTQAhKAQGhKCwEpISAUBQSAkJQWAhKCQGhKCwEpKCAEBQSAkJASAhIAQGhKCwEhICCEBQSAkJSSAhIAQGhKCQEhISCEJASCkJBSQgICQUhoCQUhISiUJASikJQWQhICQWhoCQUhICCEBCSCkJASSgICQWhoCQUhICyUJCSCkJASSgIAQUhoCQUhICCUJCSCgJASSgKAQUhoCQUBICCUFCCCgJASSoKAAWhoCAUBICCUFQACkJAQSgIAAWhqAAVBICCVFQACgJAASgIAAWhqAAVBICCVFAACgJRASgIAAWhqAAVBKICVFAACkJRASoIQAWgqAAUBKICVBQAikJRASoIRAWgoAAUBKICVBAACkBRASgIREWgqAAUgKICVFCICkBBASgIREWgqAAUgKICVFCICkBBESggREWoqAgUkYIiVFCICkBRESggREWooBgUkIIiVEAICkBBMSggBAWooBgUkIMiUEAICsBBMSggBwWogBgUkIIiUEAICkBBMSggBUWogBgUkIIiVEAICkABMSogBUWggBgUgIIiUECIikABISggRUXggBAUgIJCUEAKCkABISggBQWggBgUgAJCUEAKCkABISgABQWggBAUgAJCUAAKCkABISgABQWggBQUgAJCUAQKikABISgABQWgCBQUgAJCUAQKCkARKCgABYSgKBQUgQJCUAAKCkARKCgARYSgCBQUgSJSUACKCEBRKCgARYSgCBQUgaJQUACKCEBRKCgCRaWgCBQRgaJQUACKCEARKCICRSGgCBQRgKJQUASKCkARKCICRSGgCBQRgCJQRASKQkARKCICRaGICBQRgCJQRASKQlARKCICRaCICBQFoCJQRASKQlERKCJCRaCICBQFoCJQRASKQBERKApCRaCICBQFoCJQBISKQBERKApCRaAICBSBIiJQBISKQBEQKApCRaAICBWBIiJQBISKQBEQKAJGRKAICBWBIiBQBISIQBEQKAJFRKAICBWBIiBQBIyIQBEQKgJFQKAICBWBIiBQBIyIQBEQKgJFQKAICBGBIiBQBIiAQBEQIgJFQKAIGAGBIiBQBIiAQBEQIgJFQKAIEAGBIiBEBIqAQAEwAgIFQIAIEAGBAiBEBAqAAAEgAgIFQIgIEAABAmAEBAiAAAEgAAIEQAAAEAABAkAABAiAAAAgAAIEwAAAEAABAkAABAiAAAAgEAIEgAAAEAABAEAABAgAAQAgEAAAgAAAEAAAAEAgAAAAAQAgAAAAgAAAAAAAAEAgAAAAAQAgAAAAgAAAAAACAEAAAAAAgQAAAAIAgAAAAAACAQAABAAAAQAAAAAAgAAAAAACAAAAAAAAAQAAAAQCAAAAAAACAAAACAQAAAAAAAQAAAAAAAACAAAACAAAAAAAAAQAAAAQAAACAAAACAAAAAAAAAQAAAAQAAAAAAAACAAAAAAAAAAAAAAQAAAAAAAACAAAACAAAAAAAAAQAAAAAAAACAAAACAAAAAAAAAQAAAAAAAACAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAAAAAAAAAAACAQACAgBACUgAAQUgJCSkAJCSkBJSWkZISUkJJSUjpKS0npKS2tpae19JyW1tJyWnpLS+vpPT+v5+f8vJ6f8/N6ft/P7/l9v7/v5/X8/J7f8/t/f//v7////f///w==");
  const count = 17000, golden = Math.PI * (3 - Math.sqrt(5));
  const dots = [];
  for (let i = 0; i < count; i++) {
    if (!(mask.charCodeAt(i >> 3) & (1 << (i & 7)))) continue;
    const y = 1 - 2 * (i + .5) / count, r = Math.sqrt(1 - y*y), angle = i * golden;
    dots.push([r*Math.sin(angle), y, r*Math.cos(angle)]);
  }

  let w = 0, h = 0, lon = 17*rad, lat = 18*rad;
  let playing = !preference.matches, selected = "", visible = false;
  let previous = 0, frame = 0, holdUntil = 0, destination = null;
  const wrap = angle => Math.atan2(Math.sin(angle), Math.cos(angle));

  function render() {
    if (!w || !h) return;
    const cx = w/2, cy = h/2, radius = Math.min(w*.39, h*.455);
    const cL = Math.cos(lon), sL = Math.sin(lon), cP = Math.cos(lat), sP = Math.sin(lat);
    ctx.clearRect(0, 0, w, h);
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, tau);
    ctx.strokeStyle = "#d4d5d0";
    ctx.lineWidth = .85;
    ctx.stroke();

    ctx.beginPath();
    for (const [x, y, z] of dots) {
      const forward = z*cL + x*sL, depth = y*sP + forward*cP;
      if (depth < .018) continue;
      const px = cx + radius*(x*cL - z*sL), py = cy - radius*(y*cP - forward*sP);
      const r = Math.max(.55, radius*.010) * (.6 + depth*.4);
      ctx.moveTo(px+r, py);
      ctx.arc(px, py, r, 0, tau);
    }
    ctx.fillStyle = ink;
    ctx.fill();

    const marks = [];
    for (const city of points) {
      const [x, y, z] = city.vector, forward = z*cL + x*sL;
      if (y*sP + forward*cP < .045) continue;
      const px = cx + radius*(x*cL - z*sL), py = cy - radius*(y*cP - forward*sP);
      const size = w < 345 ? 12 : 13;
      const emphasis = city.id === "london" || city.id === selected;
      const font = (emphasis ? "600 " : "500 ") + size + "px system-ui, sans-serif";
      ctx.font = font;
      const width = ctx.measureText(city.name).width;
      const edge = cx + city.side*radius*.95;
      const tx = Math.max(7, Math.min(w-width-7, edge-width*(city.side < 0 ? .44 : .56)));
      const ty = cy + city.row*radius;
      const end = city.side < 0 ? tx+width+3 : tx-3;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px+(end-px)*.67, ty);
      ctx.lineTo(end, ty);
      ctx.strokeStyle = "#73736e";
      ctx.lineWidth = .8;
      ctx.stroke();
      marks.push({ city, px, py, tx, ty, width, font, size });
    }

    for (const { city, px, py, tx, ty, width, font, size } of marks) {
      const london = city.id === "london";
      const r = london ? 4 : city.id === "liverpool" ? 2.35 : 3;
      ctx.beginPath(); ctx.arc(px, py, r+.9, 0, tau);
      ctx.fillStyle = paper; ctx.fill();
      ctx.beginPath(); ctx.arc(px, py, r, 0, tau);
      ctx.fillStyle = london ? red : ink; ctx.fill();
      if (selected === city.id) {
        ctx.beginPath(); ctx.arc(px, py, r+2.7, 0, tau);
        ctx.strokeStyle = london ? red : ink; ctx.lineWidth = .75; ctx.stroke();
      }
      ctx.fillStyle = paper;
      ctx.fillRect(tx-2, ty-size*.64, width+4, size*1.28);
      ctx.fillStyle = ink;
      ctx.font = font;
      ctx.textBaseline = "middle";
      ctx.fillText(city.name, tx, ty);
    }
  }

  function schedule() {
    if (!frame && (playing || destination) && visible && !document.hidden) frame = requestAnimationFrame(tick);
  }

  function stopFrame() {
    if (frame) cancelAnimationFrame(frame);
    frame = previous = 0;
  }

  function tick(now) {
    frame = 0;
    if (!previous || now-previous >= 29) {
      const dt = previous ? Math.min(now-previous, 48) : 0;
      previous = now;
      if (destination) {
        const f = Math.min(1, (now-destination.start)/575), eased = 1 - (1-f)**3;
        lon = destination.lon + destination.dLon*eased;
        lat = destination.lat + destination.dLat*eased;
        if (f === 1) destination = null;
        render();
      } else if (playing && now >= holdUntil) {
        lon = wrap(lon + dt*.000104);
        render();
      }
    }
    schedule();
  }

  function updateControls() {
    motion.textContent = playing ? "Pause rotation" : "Start rotation";
    places.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.city === selected)));
  }

  new ResizeObserver(([entry]) => {
    ({ width: w, height: h } = entry.contentRect);
    if (!w || !h) return;
    const scale = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(w*scale);
    canvas.height = Math.round(h*scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    render();
  }).observe(canvas);

  function setVisible(isVisible) {
    if (visible === isVisible) return;
    visible = isVisible;
    if (!visible) return stopFrame();
    holdUntil = performance.now() + 1700;
    schedule();
  }

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: .15 }).observe(canvas);
  } else { setVisible(true); }
  document.addEventListener("visibilitychange", () => {
    stopFrame();
    schedule();
  });

  preference.addEventListener("change", event => {
    if (event.matches) {
      playing = false;
      destination = null;
      stopFrame();
      updateControls();
    }
  });
  motion.addEventListener("click", () => {
    playing = !playing;
    destination = null;
    if (playing) { selected = ""; holdUntil = 0; }
    stopFrame(); updateControls(); render(); schedule();
  });
  for (const button of places) {
    button.disabled = false;
    button.addEventListener("click", () => {
      const city = points.find(point => point.id === button.dataset.city);
      playing = false;
      selected = city.id;
      const targetLat = (city.id === "london" || city.id === "liverpool" ? 23 : 13)*rad;
      stopFrame();
      if (preference.matches || !visible) {
        lon = city.lon; lat = targetLat; destination = null;
      } else {
        destination = { start:performance.now(), lon, lat, dLon:wrap(city.lon-lon), dLat:targetLat-lat };
      }
      updateControls(); render(); schedule();
    });
  }
  updateControls();
  canvas.hidden = motion.hidden = false;
})();
