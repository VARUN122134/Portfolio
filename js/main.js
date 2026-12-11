/* ---------------------------------------------------------------------------
   Varun C — portfolio behaviour
   Vanilla JS. No dependencies beyond the optional WebGL backdrop.
   --------------------------------------------------------------------------- */

(function () {
  "use strict";

  const DATA = window.PORTFOLIO;
  if (!DATA) return;

  const { projects, certs, langColors } = DATA;
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;

  /* ---------------------------------- work --------------------------------- */

  const grid = $("#workGrid");
  const status = $("#filterStatus");
  const filterBar = $(".filters");
  const chips = $$(".chip", filterBar);
  let activeFilter = "all";

  function makeCard(project, index) {
    const card = document.createElement("article");
    card.className = "card" + (project.featured ? " card--featured" : "");
    card.dataset.cats = project.cats.join(" ");
    card.style.setProperty("--i", String(Math.min(index, 12)));

    const head = document.createElement("div");
    head.className = "card-head";

    const cat = document.createElement("span");
    cat.className = "cat";
    cat.textContent = project.catLabel;
    head.appendChild(cat);

    const lang = document.createElement("span");
    lang.className = "lang";
    if (project.lang) {
      const dot = document.createElement("i");
      dot.style.setProperty("--c", langColors[project.lang] || "#8b90a5");
      lang.appendChild(dot);
      lang.appendChild(document.createTextNode(project.lang));
    } else if (project.docs) {
      lang.textContent = "Docs";
    }
    head.appendChild(lang);
    card.appendChild(head);

    const title = document.createElement("h3");
    const link = document.createElement("a");
    link.className = "card-link";
    link.href = "https://github.com/VARUN122134/" + project.repo;
    link.target = "_blank";
    link.rel = "noopener";
    link.textContent = project.title;
    title.appendChild(link);
    if (project.featured) {
      const badge = document.createElement("span");
      badge.className = "badge";
      badge.textContent = "Featured";
      title.appendChild(badge);
    }
    if (project.fork) {
      const badge = document.createElement("span");
      badge.className = "badge";
      badge.textContent = "Fork";
      title.appendChild(badge);
    }
    card.appendChild(title);

    const desc = document.createElement("p");
    desc.textContent = project.desc;
    card.appendChild(desc);

    const tags = document.createElement("ul");
    tags.className = "tags";
    project.tags.forEach((tag) => {
      const li = document.createElement("li");
      li.textContent = tag;
      tags.appendChild(li);
    });
    card.appendChild(tags);

    const foot = document.createElement("div");
    foot.className = "card-foot";
    const label = document.createElement("span");
    label.textContent = "View repository";
    const arrow = document.createElement("span");
    arrow.className = "arrow";
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "↗";
    foot.append(label, arrow);
    card.appendChild(foot);

    return card;
  }

  function render(filter) {
    const visible = filter === "all"
      ? projects
      : projects.filter((p) => p.cats.indexOf(filter) !== -1);

    grid.textContent = "";
    const frag = document.createDocumentFragment();
    visible.forEach((p, i) => frag.appendChild(makeCard(p, i)));
    grid.appendChild(frag);

    if (!visible.length) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = "Nothing in this category yet — check back soon.";
      grid.appendChild(empty);
    }

    if (status) {
      status.textContent = filter === "all"
        ? "Showing all " + visible.length + " projects."
        : "Showing " + visible.length + " " + filter + " projects.";
    }
  }

  function setFilter(value) {
    activeFilter = value;
    chips.forEach((chip) => {
      const on = chip.dataset.filter === value;
      chip.classList.toggle("is-active", on);
      chip.setAttribute("aria-pressed", on ? "true" : "false");
    });
    render(value);
  }

  chips.forEach((chip) => {
    chip.addEventListener("click", () => setFilter(chip.dataset.filter));
  });

  // Keep the "All" counter honest even if projects are added.
  const allChip = chips.find((c) => c.dataset.filter === "all");
  const allCount = $(".chip-count", allChip);
  if (allCount) allCount.textContent = String(projects.length);

  render("all");

  /* ------------------------------- certificates ---------------------------- */

  const certGrid = $("#certGrid");
  const lightbox = $("#lightbox");
  const lbImg = $("#lbImg");
  const lbCaption = $("#lbCaption");
  const lbCounter = $("#lbCounter");
  const lbClose = $("#lbClose");
  const lbPrev = $("#lbPrev");
  const lbNext = $("#lbNext");
  let certIndex = 0;
  let lastFocused = null;

  const certUrl = (name) => "certificates/" + encodeURIComponent(name + ".jpg");

  certs.forEach((name, index) => {
    const fig = document.createElement("figure");
    fig.className = "cert";

    const img = document.createElement("img");
    img.src = certUrl(name);
    img.alt = "Certificate — " + name;
    img.loading = "lazy";
    img.decoding = "async";
    fig.appendChild(img);

    const caption = document.createElement("figcaption");
    const span = document.createElement("span");
    span.textContent = name;
    const num = document.createElement("em");
    num.textContent = String(index + 1).padStart(2, "0");
    caption.append(span, num);
    fig.appendChild(caption);

    const open = document.createElement("button");
    open.type = "button";
    open.className = "cert-open";
    open.setAttribute("aria-label", "Open certificate: " + name);
    open.addEventListener("click", () => openLightbox(index));
    fig.appendChild(open);

    certGrid.appendChild(fig);
  });

  function paintLightbox(i) {
    certIndex = (i + certs.length) % certs.length;
    const name = certs[certIndex];
    lbImg.src = certUrl(name);
    lbImg.alt = "Certificate — " + name;
    lbCaption.textContent = name;
    lbCounter.textContent = String(certIndex + 1).padStart(2, "0") + " / " + String(certs.length).padStart(2, "0");
  }

  function openLightbox(i) {
    lastFocused = document.activeElement;
    paintLightbox(i);
    lightbox.hidden = false;
    document.body.classList.add("is-locked");
    requestAnimationFrame(() => lightbox.classList.add("is-open"));
    lbClose.focus();
  }

  function closeLightbox() {
    lightbox.classList.remove("is-open");
    document.body.classList.remove("is-locked");
    window.setTimeout(() => {
      lightbox.hidden = true;
      lbImg.removeAttribute("src");
    }, reduceMotion ? 0 : 300);
    if (lastFocused && lastFocused.focus) lastFocused.focus();
  }

  lbClose.addEventListener("click", closeLightbox);
  lbPrev.addEventListener("click", () => paintLightbox(certIndex - 1));
  lbNext.addEventListener("click", () => paintLightbox(certIndex + 1));
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", (e) => {
    if (lightbox.hidden) return;
    if (e.key === "Escape") { closeLightbox(); return; }
    if (e.key === "ArrowLeft") { paintLightbox(certIndex - 1); return; }
    if (e.key === "ArrowRight") { paintLightbox(certIndex + 1); return; }
    if (e.key === "Tab") {
      const focusables = [lbClose, lbPrev, lbNext];
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  /* --------------------------------- reveal -------------------------------- */

  const revealEls = $$(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-in"));
  } else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        observer.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });

    revealEls.forEach((el) => revealObserver.observe(el));
  }

  /* ----------------------------------- nav --------------------------------- */

  const nav = $("#nav");
  const navLinks = $("#navLinks");
  const menuBtn = $("#menuBtn");
  const progress = $("#scrollProgress");

  function closeMenu() {
    navLinks.classList.remove("is-open");
    menuBtn.classList.remove("is-open");
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.setAttribute("aria-label", "Open menu");
  }

  menuBtn.addEventListener("click", () => {
    const open = !navLinks.classList.contains("is-open");
    navLinks.classList.toggle("is-open", open);
    menuBtn.classList.toggle("is-open", open);
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  });

  $$("a", navLinks).forEach((a) => a.addEventListener("click", closeMenu));

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeMenu();
  });

  document.addEventListener("click", (e) => {
    if (!navLinks.classList.contains("is-open")) return;
    if (navLinks.contains(e.target) || menuBtn.contains(e.target)) return;
    closeMenu();
  });

  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY || document.documentElement.scrollTop;
      nav.classList.toggle("is-stuck", y > 24);

      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min(100, (y / max) * 100) : 0;
      progress.style.width = pct + "%";

      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Active section highlight
  const sectionLinks = $$("a", navLinks).map((a) => ({
    link: a,
    section: document.querySelector(a.getAttribute("href")),
  })).filter((item) => item.section);

  if ("IntersectionObserver" in window && sectionLinks.length) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = "#" + entry.target.id;
        sectionLinks.forEach((item) => {
          item.link.classList.toggle("is-active", item.link.getAttribute("href") === id);
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px", threshold: 0 });

    sectionLinks.forEach((item) => spy.observe(item.section));
  }

  /* --------------------------------- portrait ------------------------------ */

  const portrait = $("#portrait");
  const heroVisual = $(".hero-visual");
  if (portrait && heroVisual && finePointer && !reduceMotion) {
    let raf = null;
    let targetX = 0, targetY = 0, curX = 0, curY = 0;

    function loop() {
      curX += (targetX - curX) * 0.12;
      curY += (targetY - curY) * 0.12;
      portrait.style.transform =
        "rotateX(" + (-curY * 7).toFixed(2) + "deg) rotateY(" + (curX * 9).toFixed(2) + "deg)";
      if (Math.abs(targetX - curX) > 0.001 || Math.abs(targetY - curY) > 0.001) {
        raf = requestAnimationFrame(loop);
      } else {
        raf = null;
      }
    }

    heroVisual.addEventListener("pointermove", (e) => {
      const rect = heroVisual.getBoundingClientRect();
      targetX = (e.clientX - rect.left) / rect.width - 0.5;
      targetY = (e.clientY - rect.top) / rect.height - 0.5;
      if (!raf) raf = requestAnimationFrame(loop);
    });

    heroVisual.addEventListener("pointerleave", () => {
      targetX = 0;
      targetY = 0;
      if (!raf) raf = requestAnimationFrame(loop);
    });
  }

  /* ------------------------------- cursor glow ----------------------------- */

  const glow = $("#cursorGlow");
  if (glow && finePointer && !reduceMotion) {
    let gx = window.innerWidth / 2, gy = window.innerHeight / 2;
    let cx = gx, cy = gy, glowRaf = null;

    function glowLoop() {
      cx += (gx - cx) * 0.14;
      cy += (gy - cy) * 0.14;
      glow.style.transform = "translate3d(" + cx.toFixed(1) + "px," + cy.toFixed(1) + "px,0)";
      if (Math.abs(gx - cx) > 0.5 || Math.abs(gy - cy) > 0.5) {
        glowRaf = requestAnimationFrame(glowLoop);
      } else {
        glowRaf = null;
      }
    }

    document.addEventListener("pointermove", (e) => {
      gx = e.clientX;
      gy = e.clientY;
      glow.style.opacity = "1";
      if (!glowRaf) glowRaf = requestAnimationFrame(glowLoop);
    }, { passive: true });

    document.addEventListener("pointerleave", () => { glow.style.opacity = "0"; });
  }

  /* -------------------------------- copy email ----------------------------- */

  const copyBtn = $("#copyEmail");
  if (copyBtn) {
    const copyLabel = $(".copy-label", copyBtn);
    const original = copyLabel.textContent;

    copyBtn.addEventListener("click", async () => {
      const email = copyBtn.dataset.email;
      try {
        await navigator.clipboard.writeText(email);
        copyLabel.textContent = "Copied ✓";
      } catch (err) {
        // Older browsers: fall back to a temporary selection.
        const field = document.createElement("textarea");
        field.value = email;
        field.setAttribute("readonly", "");
        field.style.position = "fixed";
        field.style.opacity = "0";
        document.body.appendChild(field);
        field.select();
        try { document.execCommand("copy"); copyLabel.textContent = "Copied ✓"; }
        catch (e) { copyLabel.textContent = email; }
        document.body.removeChild(field);
      }
      window.setTimeout(() => { copyLabel.textContent = original; }, 2200);
    });
  }

  /* -------------------------------- year stamp ----------------------------- */

  const note = $(".footer-note");
  if (note) note.textContent += " · " + new Date().getFullYear();

  /* --------------------------------- WebGL --------------------------------- */

  function initScene() {
    if (reduceMotion || !window.THREE) return;
    const canvas = $("#bg-canvas");
    if (!canvas) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: "low-power",
      });
    } catch (err) {
      return; // CSS gradients already carry the page.
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(58, 1, 0.1, 200);
    camera.position.z = 30;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    renderer.setPixelRatio(dpr);

    function size() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    size();

    const group = new THREE.Group();
    scene.add(group);

    const palette = [0x7c7aff, 0xb06bff, 0x35d6c4, 0x6d7bff];
    const shapes = [
      new THREE.IcosahedronGeometry(1, 0),
      new THREE.OctahedronGeometry(1, 0),
      new THREE.TorusGeometry(0.7, 0.22, 10, 24),
      new THREE.DodecahedronGeometry(0.85, 0),
    ];

    const nodes = [];
    for (let i = 0; i < 22; i++) {
      const geometry = shapes[i % shapes.length];
      const material = new THREE.MeshBasicMaterial({
        color: palette[i % palette.length],
        wireframe: true,
        transparent: true,
        opacity: 0.12 + Math.random() * 0.16,
      });
      const mesh = new THREE.Mesh(geometry, material);
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const radius = 9 + Math.random() * 16;
      mesh.position.set(
        radius * Math.sin(phi) * Math.cos(theta),
        radius * Math.sin(phi) * Math.sin(theta) * 0.62,
        radius * Math.cos(phi)
      );
      mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
      mesh.userData = {
        rx: (Math.random() - 0.5) * 0.0025,
        ry: (Math.random() - 0.5) * 0.0035,
        drift: Math.random() * Math.PI * 2,
        baseY: mesh.position.y,
      };
      nodes.push(mesh);
      group.add(mesh);
    }

    const count = 1100;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count * 3; i++) {
      positions[i] = (Math.random() - 0.5) * 110;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xd9dcff,
      size: 0.12,
      transparent: true,
      opacity: 0.34,
      sizeAttenuation: true,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    let mx = 0, my = 0, tx = 0, ty = 0;
    document.addEventListener("pointermove", (e) => {
      mx = e.clientX / window.innerWidth - 0.5;
      my = e.clientY / window.innerHeight - 0.5;
    }, { passive: true });

    let running = true;
    let frame = 0;

    function animate() {
      if (!running) return;
      frame = requestAnimationFrame(animate);

      tx += (mx - tx) * 0.04;
      ty += (my - ty) * 0.04;

      group.rotation.y += 0.0006;
      group.rotation.x += 0.0003;

      nodes.forEach((node) => {
        node.rotation.x += node.userData.rx;
        node.rotation.y += node.userData.ry;
        node.position.y = node.userData.baseY + Math.sin(Date.now() * 0.0004 + node.userData.drift) * 0.5;
      });

      camera.position.x = tx * 4;
      camera.position.y = -ty * 3;
      camera.lookAt(0, 0, 0);

      stars.rotation.y = tx * 0.12;
      stars.rotation.x = ty * 0.1;

      renderer.render(scene, camera);
    }

    animate();

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(frame);
      } else if (!running) {
        running = true;
        animate();
      }
    });

    let resizeTimer;
    window.addEventListener("resize", () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(size, 140);
    });
  }

  initScene();
})();
