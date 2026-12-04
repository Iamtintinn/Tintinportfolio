(function () {
  var motionOk = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var header = document.querySelector("[data-header]");
  var toggle = document.querySelector("[data-nav-toggle]");
  var nav = document.querySelector("[data-nav]");

  function onScroll() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  function setMenu(open) {
    if (!toggle || !nav) return;
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      setMenu(!nav.classList.contains("is-open"));
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setMenu(false);
      });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") setMenu(false);
    });
  }

  var links = Array.prototype.slice.call(document.querySelectorAll(".site-nav a[href^='#']"));
  var sections = links
    .map(function (link) {
      return document.querySelector(link.getAttribute("href"));
    })
    .filter(Boolean);

  if (sections.length && "IntersectionObserver" in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          links.forEach(function (link) {
            link.classList.toggle("is-active", link.getAttribute("href") === "#" + entry.target.id);
          });
        });
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: 0 }
    );

    sections.forEach(function (section) {
      observer.observe(section);
    });
  }

  if (motionOk && "IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );

    document.querySelectorAll("[data-reveal]").forEach(function (section) {
      revealObserver.observe(section);
    });
  }

  var themeBtn = document.querySelector("[data-theme-toggle]");

  function applyTheme(day, persist) {
    if (day) document.documentElement.setAttribute("data-theme", "day");
    else document.documentElement.removeAttribute("data-theme");
    if (persist) {
      try { localStorage.setItem("theme-choice", day ? "day" : "night"); } catch (error) {}
    }
    if (themeBtn) {
      themeBtn.setAttribute("aria-pressed", day ? "true" : "false");
      themeBtn.setAttribute("aria-label", day ? "Switch to night mode" : "Switch to day mode");
    }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", day ? "#ffffff" : "#111214");
  }

  if (themeBtn) {
    applyTheme(document.documentElement.getAttribute("data-theme") === "day", false);
    themeBtn.addEventListener("click", function () {
      applyTheme(document.documentElement.getAttribute("data-theme") !== "day", true);
    });
  }

  var terminal = document.querySelector("[data-terminal]");
  if (terminal && motionOk) {
    var line = terminal.querySelector(".terminal-text");
    var frame = terminal.closest(".portrait-frame");
    if (line && frame) {
      frame.addEventListener("mouseenter", function () {
        line.textContent = "status: ready";
      });
      frame.addEventListener("mouseleave", function () {
        line.textContent = "role: web developer";
      });
    }
  }

  var certificateModal = document.getElementById("certificate-modal");
  if (certificateModal) {
    var modalImage = document.getElementById("certificate-modal-image");
    var modalTitle = document.getElementById("certificate-modal-title");
    var modalNote = document.getElementById("certificate-modal-note");
    var lastTrigger = null;

    function closeModal() {
      if (typeof certificateModal.close === "function") certificateModal.close();
      else {
        certificateModal.removeAttribute("open");
        document.body.classList.remove("modal-open");
        if (lastTrigger) lastTrigger.focus();
      }
    }

    document.querySelectorAll("[data-certificate-preview]").forEach(function (trigger) {
      trigger.addEventListener("click", function () {
        lastTrigger = trigger;
        if (modalImage) {
          modalImage.src = trigger.getAttribute("data-src");
          modalImage.alt = trigger.getAttribute("data-alt") || "Certificate preview";
        }
        if (modalTitle) modalTitle.textContent = trigger.getAttribute("data-title") || "Certificate preview";
        if (modalNote) modalNote.textContent = trigger.getAttribute("data-note") || "";
        document.body.classList.add("modal-open");
        if (typeof certificateModal.showModal === "function") certificateModal.showModal();
        else certificateModal.setAttribute("open", "");
      });
    });

    certificateModal.querySelectorAll("[data-certificate-close]").forEach(function (button) {
      button.addEventListener("click", closeModal);
    });

    certificateModal.addEventListener("click", function (event) {
      if (event.target === certificateModal) closeModal();
    });

    certificateModal.addEventListener("close", function () {
      document.body.classList.remove("modal-open");
      if (lastTrigger) lastTrigger.focus();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && certificateModal.open) closeModal();
    });
  }

  var radialGallery = document.querySelector("[data-radial-gallery]");
  if (radialGallery && motionOk) {
    var radialPin = radialGallery.querySelector("[data-radial-pin]");
    var radialStage = radialGallery.querySelector(".radial-gallery__stage");
    var radialWheel = radialGallery.querySelector("[data-radial-wheel]");
    var radialCards = Array.prototype.slice.call(
      radialGallery.querySelectorAll("[data-radial-card]")
    );

    if (radialPin && radialStage && radialWheel && radialCards.length) {
      var radialSpan = 0;
      var radialTicking = false;
      var radialResizeTimer;
      var radialFrame;
      var snapLock = false;
      var snapTimer;
      var touchStartY = null;
      var touchActive = false;

      radialGallery.classList.add("is-enhanced");

      function layoutRadialGallery() {
        var stageHeight = radialStage.clientHeight || window.innerHeight;
        var stageWidth = radialStage.clientWidth || window.innerWidth;
        var cardWidth = radialCards[0].offsetWidth;
        var cardHeight = radialCards[0].offsetHeight;
        var frontScale = window.matchMedia("(max-width: 640px)").matches
          ? 1.1
          : 1.2;
        var top = Math.max(
          stageHeight * 0.32,
          frontScale * cardHeight * 0.5 + 56
        );
        var spacing = Math.min(360 / radialCards.length, 38);
        var radius = Math.min(cardWidth * 2.05, stageWidth * 0.68);

        radialSpan = spacing * (radialCards.length - 1);

        radialWheel.style.setProperty("--radial-radius", radius + "px");
        radialWheel.style.setProperty("--radial-top", top + "px");

        radialCards.forEach(function (card, index) {
          var angle = -90 + spacing * index;
          var radians = (angle * Math.PI) / 180;
          var x = Math.cos(radians) * radius;
          var y = Math.sin(radians) * radius;

          card.dataset.baseAngle = String(angle);
          card.style.transform =
            "translate(-50%, -50%) translate3d(" +
            x +
            "px, " +
            y +
            "px, 0) rotate(" +
            (angle + 90) +
            "deg)";
        });

        updateRadialGallery();
      }

      function updateRadialGallery() {
        var rect = radialGallery.getBoundingClientRect();
        var headerHeight = header ? header.offsetHeight : 0;
        var stageHeight = radialStage.offsetHeight || window.innerHeight;
        var scrollable = radialGallery.offsetHeight - stageHeight;
        var progress = scrollable > 0 ? (headerHeight - rect.top) / scrollable : 0;
        var rotation = -Math.max(0, Math.min(1, progress)) * radialSpan;
        var frontIndex = 0;
        var closest = Infinity;

        radialWheel.style.transform = "rotate(" + rotation + "deg)";

        radialCards.forEach(function (card, index) {
          var angle = Number(card.dataset.baseAngle) + rotation;
          var distance = Math.abs(((angle + 90) % 360 + 360) % 360);

          distance = Math.min(distance, 360 - distance);

          if (distance < closest) {
            closest = distance;
            frontIndex = index;
          }
        });

        radialCards.forEach(function (card, index) {
          var isFront = index === frontIndex;
          card.classList.toggle("is-front", isFront);
          card.style.zIndex = isFront ? "5" : "1";
        });
      }

      function getRadialProgress() {
        var rect = radialGallery.getBoundingClientRect();
        var headerHeight = header ? header.offsetHeight : 0;
        var scrollable = radialGallery.offsetHeight - radialStage.offsetHeight;

        return scrollable > 0 ? (headerHeight - rect.top) / scrollable : 0;
      }

      function getSnapScrollTop(index) {
        var rect = radialGallery.getBoundingClientRect();
        var galleryTop = rect.top + window.scrollY;
        var headerHeight = header ? header.offsetHeight : 0;
        var scrollable = radialGallery.offsetHeight - radialStage.offsetHeight;
        var steps = radialCards.length - 1;
        var progress = steps > 0 ? index / steps : 0;

        return galleryTop - headerHeight + progress * scrollable;
      }

      function getSnapIndex(progress, direction) {
        var steps = radialCards.length - 1;
        var position = progress * steps;
        var nearest = Math.round(position);
        var target;

        if (Math.abs(position - nearest) < 0.02) {
          target = nearest + direction;
        } else {
          target = direction > 0 ? Math.ceil(position) : Math.floor(position);
        }

        return Math.max(0, Math.min(steps, target));
      }

      function snapToIndex(index) {
        snapLock = true;
        window.clearTimeout(snapTimer);
        window.scrollTo({ top: getSnapScrollTop(index), behavior: "smooth" });
        snapTimer = window.setTimeout(function () {
          snapLock = false;
        }, 800);
      }

      function onRadialWheel(event) {
        if (event.ctrlKey || !radialGallery.classList.contains("is-enhanced")) {
          return;
        }

        var progress = getRadialProgress();

        if (progress < -0.01 || progress > 1.01) return;

        var direction = event.deltaY > 0 ? 1 : -1;

        if (direction < 0 && progress <= 0.0001) return;
        if (direction > 0 && progress >= 0.9999) return;

        event.preventDefault();

        if (snapLock) return;

        snapToIndex(getSnapIndex(progress, direction));
      }

      function onRadialTouchStart(event) {
        if (event.touches.length !== 1) return;
        touchStartY = event.touches[0].clientY;
        touchActive = true;
      }

      function onRadialTouchMove(event) {
        if (!touchActive || touchStartY === null) return;

        var progress = getRadialProgress();

        if (progress < -0.01 || progress > 1.01) return;

        var distance = touchStartY - event.touches[0].clientY;

        if (Math.abs(distance) < 12) return;

        var direction = distance > 0 ? 1 : -1;

        if (direction < 0 && progress <= 0.0001) {
          touchActive = false;
          return;
        }

        if (direction > 0 && progress >= 0.9999) {
          touchActive = false;
          return;
        }

        event.preventDefault();
      }

      function onRadialTouchEnd(event) {
        if (!touchActive || touchStartY === null) {
          touchActive = false;
          return;
        }

        var distance = touchStartY - event.changedTouches[0].clientY;

        touchActive = false;
        touchStartY = null;

        if (Math.abs(distance) < 30) return;

        var progress = getRadialProgress();

        if (progress < -0.01 || progress > 1.01) return;

        var direction = distance > 0 ? 1 : -1;

        if (direction < 0 && progress <= 0.0001) return;
        if (direction > 0 && progress >= 0.9999) return;
        if (snapLock) return;

        snapToIndex(getSnapIndex(progress, direction));
      }

      function onRadialScroll() {
        if (radialTicking) return;
        radialTicking = true;
        radialFrame = window.requestAnimationFrame(function () {
          updateRadialGallery();
          radialTicking = false;
        });
      }

      layoutRadialGallery();

      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(layoutRadialGallery);
      }

      window.addEventListener("scroll", onRadialScroll, { passive: true });
      radialPin.addEventListener("wheel", onRadialWheel, { passive: false });
      radialPin.addEventListener("touchstart", onRadialTouchStart, {
        passive: true,
      });
      radialPin.addEventListener("touchmove", onRadialTouchMove, {
        passive: false,
      });
      radialPin.addEventListener("touchend", onRadialTouchEnd, {
        passive: true,
      });
      window.addEventListener("resize", function () {
        window.clearTimeout(radialResizeTimer);
        window.cancelAnimationFrame(radialFrame);
        radialTicking = false;
        radialResizeTimer = window.setTimeout(layoutRadialGallery, 120);
      });
    }
  }
})();

