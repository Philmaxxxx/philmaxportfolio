/* ============================================================
   PHILIP MAXIMILLAN ALEÑAR — Engineering Atelier
   Reveals · nav state · scroll progress · stat count-up
   copy email · project preview · magnetic buttons · lightbox
   ============================================================ */

(() => {
  "use strict";

  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = window.matchMedia("(pointer: fine)").matches;

  /* ---------- Staggered scroll reveals ---------- */
  const reveals = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-in"));
  }

  /* ---------- Nav: solidify + scroll progress ---------- */
  const nav = document.querySelector(".nav");
  const progress = document.querySelector(".scroll-progress");
  let ticking = false;

  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      if (nav) nav.classList.toggle("is-scrolled", y > 40);
      if (progress) {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
      }
      ticking = false;
    });
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Nav: highlight the section in view ---------- */
  const navLinks = document.querySelectorAll(".nav__links a[data-link]");

  if ("IntersectionObserver" in window && navLinks.length) {
    const sectionIO = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          navLinks.forEach((a) =>
            a.classList.toggle("is-active", a.dataset.link === entry.target.id)
          );
        }
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );
    navLinks.forEach((a) => {
      const section = document.getElementById(a.dataset.link);
      if (section) sectionIO.observe(section);
    });
  }

  /* ---------- Stat count-up ---------- */
  const counters = document.querySelectorAll(".num[data-count]");

  const runCount = (el) => {
    const target = parseInt(el.dataset.count, 10) || 0;
    if (calm) {
      el.textContent = String(target).padStart(2, "0");
      return;
    }
    const dur = 1100;
    const start = performance.now();
    const step = (now) => {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(target * eased)).padStart(2, "0");
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  if (counters.length && "IntersectionObserver" in window) {
    const countIO = new IntersectionObserver(
      (entries, obs) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            runCount(entry.target);
            obs.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.6 }
    );
    counters.forEach((el) => countIO.observe(el));
  } else {
    counters.forEach((el) => (el.textContent = String(el.dataset.count).padStart(2, "0")));
  }

  /* ---------- Magnetic buttons ---------- */
  if (fine && !calm) {
    document.querySelectorAll("[data-magnetic]").forEach((el) => {
      const strength = 0.3;
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * strength;
        const y = (e.clientY - r.top - r.height / 2) * strength;
        el.style.transform = `translate(${x}px, ${y}px)`;
      });
      el.addEventListener("pointerleave", () => {
        el.style.transform = "";
      });
    });
  }

  /* ---------- Copy email to clipboard + toast ---------- */
  const toast = document.createElement("div");
  toast.className = "toast mono";
  toast.setAttribute("role", "status");
  toast.setAttribute("aria-live", "polite");
  document.body.appendChild(toast);

  let toastTimer;
  const showToast = (message) => {
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2600);
  };

  const copyText = (text) => {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    /* fallback for non-secure contexts (e.g. opening the file directly) */
    const area = document.createElement("textarea");
    area.value = text;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok ? Promise.resolve() : Promise.reject();
  };

  document.querySelectorAll("[data-copy-email]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      copyText(el.dataset.copyEmail)
        .then(() => showToast("Email address copied to clipboard"))
        .catch(() => showToast("Couldn’t copy — " + el.dataset.copyEmail));
    });
  });

  /* ---------- Cursor-trailing project preview ---------- */
  const previewEl = document.querySelector(".project-preview");
  const previewImg = previewEl ? previewEl.querySelector(".project-preview__img") : null;
  const projectsList = document.querySelector(".projects__list");

  if (previewEl && projectsList && fine && !calm) {
    let targetX = 0, targetY = 0, curX = 0, curY = 0, raf = null;

    const lerp = () => {
      curX += (targetX - curX) * 0.16;
      curY += (targetY - curY) * 0.16;
      previewEl.style.left = curX + "px";
      previewEl.style.top = curY + "px";
      if (Math.abs(targetX - curX) > 0.4 || Math.abs(targetY - curY) > 0.4) {
        raf = requestAnimationFrame(lerp);
      } else {
        raf = null;
      }
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(lerp); };

    projectsList.addEventListener("pointermove", (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
      queue();
    });

    document.querySelectorAll(".project").forEach((p) => {
      p.addEventListener("pointerenter", (e) => {
        const src = p.dataset.preview;
        targetX = curX = e.clientX;
        targetY = curY = e.clientY;
        previewEl.style.left = curX + "px";
        previewEl.style.top = curY + "px";
        if (src) {
          previewEl.classList.remove("is-empty");
          previewImg.src = encodeURI(src);
        } else {
          previewEl.classList.add("is-empty");
        }
        previewEl.classList.add("is-visible");
      });
      p.addEventListener("pointerleave", () => {
        previewEl.classList.remove("is-visible");
      });
    });
  }

  /* ---------- Project / certificate gallery lightbox ---------- */
  const GALLERIES = {
    agriprofile: {
      title: "AgriProfile System",
      images: [
        "assets/agriprofile/Screenshot 2026-06-11 183626.png",
        "assets/agriprofile/Screenshot 2026-06-11 183641.png",
        "assets/agriprofile/Screenshot 2026-06-11 183655.png",
        "assets/agriprofile/Screenshot 2026-06-11 183720.png",
      ],
    },
    hardwhere: {
      title: "HardWhere Startup",
      images: [
        "assets/hardwhere/hardwhere.onrender.com_.png",
        "assets/hardwhere/hardwhere.onrender.com_about_.png",
        "assets/hardwhere/hardwhere.onrender.com_services_.png",
        "assets/hardwhere/hardwhere.onrender.com_contact_.png",
      ],
    },
    sprig: {
      title: "Sprig Mobile App",
      images: [
        "assets/sprig/Screenshot_20260611-183816.png",
        "assets/sprig/Screenshot_20260611-183823.png",
        "assets/sprig/Screenshot_20260611-183845.png",
      ],
    },
  };

  const lightbox = document.getElementById("lightbox");

  if (lightbox) {
    const lbImg = lightbox.querySelector(".lightbox__img");
    const lbTitle = lightbox.querySelector(".lightbox__title");
    const lbCount = lightbox.querySelector(".lightbox__count");
    const lbDots = lightbox.querySelector(".lightbox__dots");
    const lbClose = lightbox.querySelector(".lightbox__close");

    let gallery = null;
    let index = 0;
    let lastFocus = null;
    let hideTimer;

    const pad = (n) => String(n).padStart(2, "0");

    const show = (i) => {
      index = (i + gallery.images.length) % gallery.images.length;
      lbImg.classList.remove("is-loaded");
      lbImg.src = encodeURI(gallery.images[index]);
      lbImg.alt =
        gallery.images.length > 1
          ? `${gallery.title} — image ${index + 1} of ${gallery.images.length}`
          : gallery.title;
      lbCount.textContent = `${pad(index + 1)} / ${pad(gallery.images.length)}`;
      lbDots.querySelectorAll(".lightbox__dot").forEach((dot, d) => {
        dot.classList.toggle("is-active", d === index);
        dot.setAttribute("aria-selected", d === index ? "true" : "false");
      });
    };

    lbImg.addEventListener("load", () => lbImg.classList.add("is-loaded"));

    const open = (g) => {
      gallery = g;
      lastFocus = document.activeElement;
      lbTitle.textContent = gallery.title;
      /* hide arrows / dots / count for single-image views (e.g. certificates) */
      lightbox.classList.toggle("is-single", gallery.images.length < 2);

      lbDots.innerHTML = "";
      gallery.images.forEach((_, d) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "lightbox__dot";
        dot.setAttribute("role", "tab");
        dot.setAttribute("aria-label", `Image ${d + 1}`);
        dot.addEventListener("click", () => show(d));
        lbDots.appendChild(dot);
      });

      show(0);
      clearTimeout(hideTimer);
      lightbox.hidden = false;
      requestAnimationFrame(() =>
        requestAnimationFrame(() => lightbox.classList.add("is-open"))
      );
      document.body.style.overflow = "hidden";
      lbClose.focus();
    };

    const close = () => {
      lightbox.classList.remove("is-open");
      hideTimer = setTimeout(() => { lightbox.hidden = true; }, calm ? 0 : 360);
      document.body.style.overflow = "";
      if (lastFocus) lastFocus.focus();
    };

    lightbox.querySelectorAll("[data-lightbox-close]").forEach((el) =>
      el.addEventListener("click", close)
    );
    lightbox.querySelector("[data-lightbox-prev]")
      .addEventListener("click", () => show(index - 1));
    lightbox.querySelector("[data-lightbox-next]")
      .addEventListener("click", () => show(index + 1));

    document.addEventListener("keydown", (e) => {
      if (lightbox.hidden) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") show(index - 1);
      else if (e.key === "ArrowRight") show(index + 1);
    });

    /* swipe between images on touch */
    const stage = lightbox.querySelector(".lightbox__stage");
    let swipeX = null;
    stage.addEventListener("pointerdown", (e) => { swipeX = e.clientX; });
    stage.addEventListener("pointerup", (e) => {
      if (swipeX === null) return;
      const dx = e.clientX - swipeX;
      swipeX = null;
      if (Math.abs(dx) > 40) show(index + (dx < 0 ? 1 : -1));
    });

    /* ---------- Project rows (multi-image galleries) ---------- */
    document.querySelectorAll(".project").forEach((project) => {
      const key = project.dataset.gallery;
      const activate = () => {
        if (key && GALLERIES[key]) open(GALLERIES[key]);
        else showToast("Gallery coming soon for this project");
      };
      project.addEventListener("click", activate);
      project.setAttribute("tabindex", "0");
      project.setAttribute("role", "button");
      project.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          activate();
        }
      });
    });

    /* ---------- Certificate previews (single-image lightbox) ---------- */
    document.querySelectorAll(".cert").forEach((cert) => {
      const src = cert.dataset.cert;
      const title =
        cert.querySelector(".cert__title")?.textContent.trim() || "Certificate";
      const activate = () => {
        if (src) open({ title, images: [src] });
        else showToast("Certificate image coming soon");
      };
      cert.addEventListener("click", activate);
      cert.setAttribute("tabindex", "0");
      cert.setAttribute("role", "button");
      cert.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          activate();
        }
      });
    });
  }
})();
