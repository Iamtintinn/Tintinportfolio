(function () {
  var motionOk = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var currentYear = String(new Date().getFullYear());

  document.querySelectorAll("[data-current-year]").forEach(function (element) {
    element.textContent = currentYear;
  });

  var header = document.querySelector("[data-header]");
  var toggle = document.querySelector("[data-nav-toggle]");
  var nav = document.querySelector("[data-nav]");

  function syncHeaderHeight() {
    if (!header) return;
    var height = header.getBoundingClientRect().height;
    if (height > 0) {
      document.documentElement.style.setProperty("--header", height + "px");
    }
  }

  syncHeaderHeight();
  window.addEventListener("resize", syncHeaderHeight, { passive: true });
  window.addEventListener("orientationchange", syncHeaderHeight);
  if (header && "ResizeObserver" in window) {
    new ResizeObserver(syncHeaderHeight).observe(header);
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(syncHeaderHeight);
  }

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
    var certificateCards = Array.prototype.slice.call(document.querySelectorAll("[data-cert-card]"));
    var currentCertIndex = -1;

    function closeModal() {
      if (typeof certificateModal.close === "function") certificateModal.close();
      else {
        certificateModal.removeAttribute("open");
        document.body.classList.remove("modal-open");
        if (lastTrigger) lastTrigger.focus();
      }
    }

    function applyModalContent(source) {
      if (!source) return;
      if (modalImage) {
        modalImage.src = source.getAttribute("data-src") || "";
        modalImage.alt = source.getAttribute("data-alt") || "Certificate preview";
      }
      if (modalTitle) modalTitle.textContent = source.getAttribute("data-title") || "Certificate preview";
      if (modalNote) modalNote.textContent = source.getAttribute("data-note") || "";
    }

    function showModal() {
      document.body.classList.add("modal-open");
      if (typeof certificateModal.showModal === "function") certificateModal.showModal();
      else certificateModal.setAttribute("open", "");
    }

    function openModalAtIndex(index) {
      if (index < 0 || index >= certificateCards.length) return;
      currentCertIndex = index;
      applyModalContent(certificateCards[index]);
      showModal();
    }

    function findCertIndexBySrc(src) {
      for (var i = 0; i < certificateCards.length; i++) {
        if (certificateCards[i].getAttribute("data-src") === src) return i;
      }
      return -1;
    }

    function openModalForTrigger(trigger) {
      lastTrigger = trigger;
      var index = certificateCards.indexOf(trigger);
      if (index === -1) {
        index = findCertIndexBySrc(trigger.getAttribute("data-src"));
      }
      currentCertIndex = index;
      applyModalContent(trigger);
      showModal();
    }

    function showPrev() {
      if (currentCertIndex < 0) return;
      var nextIndex = currentCertIndex - 1;
      if (nextIndex < 0) nextIndex = certificateCards.length - 1;
      openModalAtIndex(nextIndex);
    }

    function showNext() {
      if (currentCertIndex < 0) return;
      var nextIndex = currentCertIndex + 1;
      if (nextIndex >= certificateCards.length) nextIndex = 0;
      openModalAtIndex(nextIndex);
    }

    document.querySelectorAll("[data-certificate-preview]").forEach(function (trigger) {
      trigger.addEventListener("click", function () {
        openModalForTrigger(trigger);
      });
    });

    certificateModal.querySelectorAll("[data-certificate-close]").forEach(function (button) {
      button.addEventListener("click", closeModal);
    });

    var navPrev = certificateModal.querySelector("[data-cert-nav-prev]");
    var navNext = certificateModal.querySelector("[data-cert-nav-next]");
    if (navPrev) navPrev.addEventListener("click", showPrev);
    if (navNext) navNext.addEventListener("click", showNext);

    certificateModal.addEventListener("click", function (event) {
      if (event.target === certificateModal) closeModal();
    });

    certificateModal.addEventListener("close", function () {
      document.body.classList.remove("modal-open");
      currentCertIndex = -1;
      if (lastTrigger) lastTrigger.focus();
    });

    document.addEventListener("keydown", function (event) {
      if (!certificateModal.open) return;
      if (event.key === "Escape") {
        closeModal();
      } else if (event.key === "ArrowLeft") {
        showPrev();
      } else if (event.key === "ArrowRight") {
        showNext();
      }
    });
  }

  var certWheel = document.querySelector("[data-cert-wheel]");
  if (certWheel) {
    var certStage = certWheel.querySelector("[data-cert-stage]");
    var certWheelInner = certWheel.querySelector("[data-cert-wheel-inner]");
    var certCards = Array.prototype.slice.call(certWheel.querySelectorAll("[data-cert-card]"));
    var certIndexButtons = Array.prototype.slice.call(certWheel.querySelectorAll("[data-cert-jump]"));
    var certRingLabel = certWheel.querySelector("[data-cert-ring-label]");
    var certFrontTitle = certWheel.querySelector("[data-cert-front-title]");
    var certIndex = certWheel.querySelector("[data-cert-index]");
    var certDetailTitle = certWheel.querySelector("[data-cert-detail-title]");
    var certDetailCategory = certWheel.querySelector("[data-cert-detail-category]");
    var certDetailOrg = certWheel.querySelector("[data-cert-detail-org]");
    var certDetailDate = certWheel.querySelector("[data-cert-detail-date]");
    var certDetailDesc = certWheel.querySelector("[data-cert-detail-desc]");
    var certDetailView = certWheel.querySelector("[data-cert-detail-view]");

    if (certStage && certWheelInner && certCards.length) {
      var CERT_CARD_H = 0.52;
      var CERT_CARD_MAX_W = 0.40;
      var CERT_CARD_RATIO = 1.45;
      var CERT_STEP = 40;
      var CERT_DRUM = 2.22;
      var CERT_LENS = 2.7;
      var CERT_RING_R = 1.14;
      var CERT_BOW = 1.82;
      var CERT_CULL = 1.6;
      var CERT_WHEEL_UNITS = 900;
      var CERT_DRAG_UNITS = 420;
      var CERT_SETTLE = 140;
      var CERT_EASE = 0.12;

      var certCount = certCards.length;
      var certLast = Math.max(certCount - 1, 0);
      var certTurn = 0;
      var certTarget = 0;
      var certActive = -1;
      var certMetrics = {
        cardW: 0,
        cardH: 0,
        ringR: 0,
        ringScale: 1,
        drumR: 0,
        bow: 0,
        depth: 0,
        title: 0,
        index: 10
      };
      var certDragging = false;
      var certMoved = false;
      var certStartY = 0;
      var certLastY = 0;
      var certSuppressClick = false;
      var certSettleTimer = 0;
      var certResizeTimer = 0;

      function certClamp(value, lo, hi) {
        return Math.min(hi, Math.max(lo, value));
      }

      function certLerp(a, b, t) {
        return a + (b - a) * t;
      }

      function certRad(deg) {
        return (deg * Math.PI) / 180;
      }

      function certBowAt(deg, bow) {
        return -bow * (1 - Math.cos(certRad(deg)));
      }

      var certMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
      var certReduced = certMotionQuery.matches;

      function certReadMotion() {
        certReduced = certMotionQuery.matches;
      }

      if (certMotionQuery.addEventListener) {
        certMotionQuery.addEventListener("change", certReadMotion);
      }

      function certReadMetrics() {
        var w = certStage.clientWidth;
        var h = certStage.clientHeight;
        var cardW = Math.min(h * CERT_CARD_H * CERT_CARD_RATIO, w * CERT_CARD_MAX_W);
        var cardH = cardW / CERT_CARD_RATIO;
        var drumR = cardH * CERT_DRUM;
        var ringR = cardH * CERT_RING_R;
        var ringScale = certCount
          ? certClamp((((2 * Math.PI * ringR) / certCount) * 0.82) / (cardW || 1), 0.16, 1)
          : 1;

        return {
          cardW: cardW,
          cardH: cardH,
          ringR: ringR,
          ringScale: ringScale,
          drumR: drumR,
          bow: cardH * CERT_BOW,
          depth: cardH * CERT_LENS,
          title: Math.max(14, cardH * 0.124),
          index: Math.max(10, cardH * 0.04)
        };
      }

      function certSetActive(index) {
        if (index === certActive) return;
        certActive = index;

        certCards.forEach(function (card, i) {
          card.classList.toggle("is-front", i === index);
          card.setAttribute("aria-selected", i === index ? "true" : "false");
        });

        certIndexButtons.forEach(function (button, i) {
          button.classList.toggle("is-active", i === index);
        });

        var card = certCards[index];
        if (!card) return;

        var title = card.getAttribute("data-title") || "";

        if (certFrontTitle) certFrontTitle.textContent = title;
        if (certDetailTitle) certDetailTitle.textContent = title;
        if (certDetailCategory) certDetailCategory.textContent = card.getAttribute("data-cert-category") || "";
        if (certDetailOrg) certDetailOrg.textContent = card.getAttribute("data-cert-org") || "";
        if (certDetailDate) certDetailDate.textContent = card.getAttribute("data-cert-date") || "";

        if (certDetailDesc) {
          var description = card.getAttribute("data-cert-desc") || "";
          certDetailDesc.textContent = description;
          certDetailDesc.hidden = !description;
        }

        if (certDetailView) {
          certDetailView.setAttribute("data-title", title);
          certDetailView.setAttribute("data-src", card.getAttribute("data-src") || "");
          certDetailView.setAttribute("data-alt", card.getAttribute("data-alt") || "");
          certDetailView.setAttribute("data-note", card.getAttribute("data-note") || "");
        }

        certStage.setAttribute("aria-activedescendant", card.id);
      }

      function certDraw() {
        window.requestAnimationFrame(certDraw);

        var gap = certTarget - certTurn;
        if (Math.abs(gap) < 0.0005) certTurn = certTarget;
        else certTurn += gap * (certReduced ? 1 : CERT_EASE);

        var t = certTurn;
        var m = certClamp(t, 0, 1);
        var pos = Math.max(0, t - 1);

        certWheelInner.style.transform = "translateZ(" + (-m * certMetrics.drumR) + "px)";

        certCards.forEach(function (card, i) {
          var distance = i - pos;
          var drumDeg = distance * CERT_STEP;

          card.style.transform =
            "translateX(" + (m * certBowAt(drumDeg, certMetrics.bow)) + "px)" +
            " rotateZ(" + ((1 - m) * distance * (360 / certCount)) + "deg)" +
            " translateY(" + (-(1 - m) * certMetrics.ringR) + "px)" +
            " rotateX(" + (m * drumDeg) + "deg)" +
            " translateZ(" + (m * certMetrics.drumR) + "px)";
          card.style.opacity = m > 0.5 && Math.abs(distance) > CERT_CULL ? "0" : "1";
          card.style.zIndex = String(Math.round(100 - Math.abs(distance) * 2));

          var face = card.firstElementChild;
          if (face) {
            face.style.transform = "scale(" + certLerp(certMetrics.ringScale, 1, m) + ")";
          }
        });

        if (certRingLabel) certRingLabel.style.opacity = String(1 - m);
        if (certFrontTitle) certFrontTitle.style.opacity = String(m);

        certSetActive(certClamp(Math.round(pos), 0, certLast));
      }

      function certTo(next) {
        certTarget = certClamp(next, 0, certLast + 1);
      }

      function certLayout() {
        certMetrics = certReadMetrics();
        certStage.style.perspective = certMetrics.depth + "px";

        certCards.forEach(function (card) {
          card.style.width = certMetrics.cardW + "px";
          card.style.height = certMetrics.cardH + "px";
          card.style.marginLeft = (-certMetrics.cardW / 2) + "px";
          card.style.marginTop = (-certMetrics.cardH / 2) + "px";
        });

        if (certRingLabel) certRingLabel.style.fontSize = certMetrics.title + "px";
        if (certFrontTitle) certFrontTitle.style.fontSize = certMetrics.title + "px";
        if (certIndex) certIndex.style.fontSize = certMetrics.index + "px";
      }

      function certOnWheel(event) {
        var next = certTarget + event.deltaY / CERT_WHEEL_UNITS;
        if (next > 0 && next < certLast + 1) event.preventDefault();
        certTo(next);
        window.clearTimeout(certSettleTimer);
        certSettleTimer = window.setTimeout(function () {
          certTo(Math.round(certTarget));
        }, CERT_SETTLE);
      }

      function certOnPointerDown(event) {
        if (event.pointerType === "mouse" && event.button !== 0) return;
        if (event.target.closest(".cert-wheel__index, .cert-wheel__action")) return;
        certDragging = true;
        certMoved = false;
        certStartY = event.clientY;
        certLastY = event.clientY;
        certStage.classList.add("is-dragging");
      }

      function certOnPointerMove(event) {
        if (!certDragging) return;
        var delta = certLastY - event.clientY;
        if (Math.abs(event.clientY - certStartY) > 4) certMoved = true;
        certLastY = event.clientY;
        certTo(certTarget + delta / CERT_DRAG_UNITS);
        if (certMoved && event.cancelable) event.preventDefault();
      }

      function certOnPointerUp() {
        if (!certDragging) return;
        certDragging = false;
        certStage.classList.remove("is-dragging");
        if (certMoved) {
          certSuppressClick = true;
          window.setTimeout(function () {
            certSuppressClick = false;
          }, 300);
          if (certTarget > 1) certTo(Math.round(certTarget));
        }
      }

      function certOnClickCapture(event) {
        if (!certSuppressClick) return;
        certSuppressClick = false;
        event.preventDefault();
        event.stopPropagation();
      }

      function certOnKeyDown(event) {
        if (event.target.closest(".cert-wheel__index")) return;

        if (event.key === "ArrowDown") {
          certTo(Math.round(certTarget) + 1);
          event.preventDefault();
        } else if (event.key === "ArrowUp") {
          certTo(Math.round(certTarget) - 1);
          event.preventDefault();
        } else if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          var activeCard = certCards[certActive];
          if (activeCard) activeCard.click();
        }
      }

      certIndexButtons.forEach(function (button, i) {
        button.addEventListener("click", function () {
          certTo(i + 1);
        });
      });

      certLayout();
      certDraw();
      certStage.addEventListener("wheel", certOnWheel, { passive: false });
      certStage.addEventListener("pointerdown", certOnPointerDown);
      window.addEventListener("pointermove", certOnPointerMove, { passive: false });
      window.addEventListener("pointerup", certOnPointerUp);
      window.addEventListener("pointercancel", certOnPointerUp);
      certStage.addEventListener("click", certOnClickCapture, true);
      certStage.addEventListener("keydown", certOnKeyDown);

      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(certLayout);
      }

      if ("ResizeObserver" in window) {
        new ResizeObserver(certLayout).observe(certStage);
      } else {
        window.addEventListener("resize", function () {
          window.clearTimeout(certResizeTimer);
          certResizeTimer = window.setTimeout(certLayout, 120);
        });
      }
    }
  }

  var githubPanel = document.querySelector("[data-github]");
  if (githubPanel && "fetch" in window) {
    var githubUser = "Iamtintinn";
    var githubUserUrl = "https://api.github.com/users/" + githubUser;
    var githubReposUrl = "https://api.github.com/users/" + githubUser + "/repos?sort=updated&per_page=6";
    var githubStatus = githubPanel.querySelector("[data-github-status]");
    var githubRepoList = githubPanel.querySelector("[data-github-repos-list]");

    function setGithubText(selector, value) {
      var target = githubPanel.querySelector(selector);
      if (target && value !== undefined && value !== null) {
        target.textContent = String(value);
      }
    }

    function formatGithubDate(value) {
      var date = new Date(value);
      if (isNaN(date.getTime())) return "";
      return date.toLocaleDateString(undefined, { month: "short", year: "numeric" });
    }

    function showGithubFallback() {
      if (githubStatus) {
        githubStatus.textContent = "GitHub data is temporarily unavailable. Visit my profile to explore recent repositories.";
        githubStatus.classList.add("is-error");
      }
    }

    function renderGithubRepos(repos) {
      if (!githubRepoList) return;

      githubRepoList.textContent = "";

      var publicRepos = repos.filter(function (repo) {
        return !repo.fork;
      }).slice(0, 6);

      if (!publicRepos.length) {
        if (githubStatus) githubStatus.textContent = "No public repositories to display yet.";
        return;
      }

      publicRepos.forEach(function (repo) {
        var item = document.createElement("li");
        item.className = "github-repo";

        var heading = document.createElement("h3");
        var link = document.createElement("a");
        link.href = repo.html_url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = repo.name;
        heading.appendChild(link);
        item.appendChild(heading);

        if (repo.description) {
          var description = document.createElement("p");
          description.textContent = repo.description;
          item.appendChild(description);
        }

        var meta = document.createElement("p");
        meta.className = "github-repo-meta";

        [
          repo.language,
          repo.stargazers_count ? repo.stargazers_count + " stars" : "",
          repo.updated_at ? "Updated " + formatGithubDate(repo.updated_at) : ""
        ].forEach(function (label) {
          if (!label) return;
          var span = document.createElement("span");
          span.textContent = label;
          meta.appendChild(span);
        });

        item.appendChild(meta);
        githubRepoList.appendChild(item);
      });

      if (githubStatus) githubStatus.textContent = "";
    }

    fetch(githubUserUrl, { headers: { Accept: "application/vnd.github+json" } })
      .then(function (response) {
        if (!response.ok) throw new Error("GitHub user request failed");
        return response.json();
      })
      .then(function (user) {
        setGithubText("[data-github-repo-count]", user.public_repos);
        setGithubText("[data-github-followers]", user.followers);
        setGithubText("[data-github-following]", user.following);
        setGithubText("[data-github-since]", user.created_at ? formatGithubDate(user.created_at) : "—");
      })
      .catch(function () {});

    fetch(githubReposUrl, { headers: { Accept: "application/vnd.github+json" } })
      .then(function (response) {
        if (!response.ok) throw new Error("GitHub repositories request failed");
        return response.json();
      })
      .then(function (repos) {
        if (!Array.isArray(repos)) throw new Error("Unexpected GitHub response");
        renderGithubRepos(repos);
      })
      .catch(showGithubFallback);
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

  var greetWord = document.querySelector("[data-greet]");
  if (greetWord) {
    var greetings = ["Hello", "Kumusta", "你好", "Hola"];
    var greetIndex = 0;

    if (motionOk && greetings.length > 1) {
      window.setInterval(function () {
        greetIndex = (greetIndex + 1) % greetings.length;
        greetWord.textContent = greetings[greetIndex];
        greetWord.classList.remove("is-in");
        void greetWord.offsetWidth;
        greetWord.classList.add("is-in");
      }, 2200);
    }
  }

  var lanyardWrap = document.querySelector("[data-lanyard-wrap]");
  var lanyard = document.querySelector("[data-lanyard]");
  var lanyardCard = document.querySelector("[data-lanyard-card]");
  var lanyardClip = document.querySelector("[data-lanyard-clip]");
  var lanyardRope = document.querySelector("[data-rope]");
  var lanyardQuery = window.matchMedia("(min-width: 1024px)");

  if (lanyardWrap && lanyard && lanyardCard && lanyardClip && lanyardRope) {
    var lanyardState = {
      x: 0, y: 0, angle: 0,
      vx: 0, vy: 0, vAngle: 0, moveTime: 0,
      mode: "idle", phase: 0, last: 0, raf: 0, dragging: false, pointerId: null
    };

    var lanyardGeom = { cx: 0, pad: 0, ropeLen: 200 };

    var drawLanyardRope = function () {
      if (!lanyardGeom.cx) return;
      var rad = (lanyardState.angle * Math.PI) / 180;
      var sx = lanyardGeom.cx;
      var sy = 0;
      var ex = lanyardGeom.cx + lanyardState.x - lanyardGeom.pad * Math.sin(rad);
      var ey = lanyardState.y + lanyardGeom.pad * Math.cos(rad);
      var dist = Math.hypot(ex - sx, ey - sy);
      var sag = Math.min(dist * 0.06, 14);
      var mx = (sx + ex) / 2;
      var my = (sy + ey) / 2 + sag;
      lanyardRope.setAttribute(
        "d",
        "M " + sx.toFixed(2) + " " + sy.toFixed(2) +
          " Q " + mx.toFixed(2) + " " + my.toFixed(2) +
          " " + ex.toFixed(2) + " " + ey.toFixed(2)
      );
    };

    var measureLanyardRope = function () {
      var prev = lanyard.style.transform;
      lanyard.style.transform = "none";
      var wrapRect = lanyardWrap.getBoundingClientRect();
      var clipRect = lanyardClip.getBoundingClientRect();
      if (wrapRect.width && clipRect.width) {
        lanyardGeom.cx = wrapRect.width / 2;
        lanyardGeom.pad = clipRect.top - wrapRect.top + Math.min(clipRect.height * 0.26, 24);
        lanyardGeom.ropeLen = Math.max(lanyardWrap.offsetHeight * 0.5, 200);
      }
      lanyard.style.transform = prev;
      drawLanyardRope();
    };

    if (!motionOk) {
      measureLanyardRope();
      window.addEventListener("resize", measureLanyardRope);
    } else {

    var applyLanyard = function () {
      lanyard.style.transform =
        "translate(" + lanyardState.x.toFixed(2) + "px," + lanyardState.y.toFixed(2) + "px) rotate(" +
        lanyardState.angle.toFixed(3) + "deg)";
      drawLanyardRope();
    };

    var tickLanyard = function (now) {
      var elapsed = lanyardState.last ? Math.min((now - lanyardState.last) / 1000, 0.12) : 0.016;
      lanyardState.last = now;

      if (lanyardState.mode === "spring") {
        var k = 100;
        var c = 9;
        var remaining = elapsed;
        var step = 1 / 120;
        while (remaining > 0) {
          var h = Math.min(step, remaining);
          lanyardState.vx += (-k * lanyardState.x - c * lanyardState.vx) * h;
          lanyardState.vy += (-k * lanyardState.y - c * lanyardState.vy) * h;
          lanyardState.vAngle += (-k * lanyardState.angle - c * lanyardState.vAngle) * h;
          lanyardState.x += lanyardState.vx * h;
          lanyardState.y += lanyardState.vy * h;
          lanyardState.angle += lanyardState.vAngle * h;
          remaining -= h;
        }

        if (
          Math.abs(lanyardState.x) < 0.3 && Math.abs(lanyardState.y) < 0.3 &&
          Math.abs(lanyardState.angle) < 0.06 &&
          Math.abs(lanyardState.vx) < 0.6 && Math.abs(lanyardState.vy) < 0.6 &&
          Math.abs(lanyardState.vAngle) < 0.6
        ) {
          lanyardState.x = 0;
          lanyardState.y = 0;
          lanyardState.angle = 0;
          lanyardState.vx = 0;
          lanyardState.vy = 0;
          lanyardState.vAngle = 0;
          lanyardState.mode = "idle";
          lanyardState.phase = 0;
        }
      } else if (lanyardState.mode === "idle") {
        lanyardState.phase += Math.min(elapsed, 0.05) * 1.1;
        lanyardState.angle = Math.sin(lanyardState.phase) * 3;
      }

      applyLanyard();
      lanyardState.raf = window.requestAnimationFrame(tickLanyard);
    };

    var dragStartX = 0;
    var dragStartY = 0;
    var dragBaseX = 0;
    var dragBaseY = 0;

    var onLanyardDown = function (event) {
      if (!lanyardQuery.matches || event.button > 0) return;
      lanyardState.pointerId = event.pointerId;
      lanyardState.dragging = true;
      lanyardState.mode = "drag";
      lanyardState.vx = 0;
      lanyardState.vy = 0;
      lanyardState.vAngle = 0;
      lanyardState.moveTime = 0;
      dragBaseX = lanyardState.x;
      dragBaseY = lanyardState.y;
      dragStartX = event.clientX;
      dragStartY = event.clientY;
      lanyardCard.classList.add("is-dragging");
      try {
        lanyardCard.setPointerCapture(event.pointerId);
      } catch (err) {}
      event.preventDefault();
    };

    var onLanyardMove = function (event) {
      if (!lanyardState.dragging || event.pointerId !== lanyardState.pointerId) return;
      var now = performance.now();
      var dx = event.clientX - dragStartX;
      var dy = event.clientY - dragStartY;
      var maxStretch = Math.min(window.innerWidth * 0.7, 900);
      var stretch = Math.hypot(dx, dy);
      if (stretch > maxStretch) {
        var scale = maxStretch / stretch;
        dx *= scale;
        dy *= scale;
      }

      var nx = dragBaseX + dx;
      var ny = dragBaseY + dy;
      var ropeLen = lanyardGeom.ropeLen;
      var nextAngle = Math.atan2(nx, ropeLen) * (180 / Math.PI);
      nextAngle = Math.max(-55, Math.min(55, nextAngle));

      var dtm = lanyardState.moveTime ? (now - lanyardState.moveTime) / 1000 : 0;
      if (dtm > 0.001 && dtm < 0.09) {
        lanyardState.vx = (nx - lanyardState.x) / dtm;
        lanyardState.vy = (ny - lanyardState.y) / dtm;
        lanyardState.vAngle = (nextAngle - lanyardState.angle) / dtm;
        lanyardState.vx = Math.max(-2600, Math.min(2600, lanyardState.vx));
        lanyardState.vy = Math.max(-2600, Math.min(2600, lanyardState.vy));
        lanyardState.vAngle = Math.max(-900, Math.min(900, lanyardState.vAngle));
      }
      lanyardState.moveTime = now;

      lanyardState.x = nx;
      lanyardState.y = ny;
      lanyardState.angle = nextAngle;
      event.preventDefault();
    };

    var endLanyardDrag = function () {
      if (!lanyardState.dragging) return;
      lanyardState.dragging = false;
      lanyardState.pointerId = null;
      if (!lanyardState.moveTime || performance.now() - lanyardState.moveTime > 120) {
        lanyardState.vx = 0;
        lanyardState.vy = 0;
        lanyardState.vAngle = 0;
      }
      lanyardState.mode = "spring";
      lanyardCard.classList.remove("is-dragging");
    };

    var onLanyardUp = function (event) {
      if (!lanyardState.dragging || event.pointerId !== lanyardState.pointerId) return;
      var pointerId = lanyardState.pointerId;
      endLanyardDrag();
      try {
        lanyardCard.releasePointerCapture(pointerId);
      } catch (err) {}
    };

    var onLanyardLostCapture = function (event) {
      if (!lanyardState.dragging || event.pointerId !== lanyardState.pointerId) return;
      endLanyardDrag();
    };

    var onLanyardBlur = function () {
      endLanyardDrag();
    };

    lanyardCard.addEventListener("pointerdown", onLanyardDown);
    lanyardCard.addEventListener("lostpointercapture", onLanyardLostCapture);
    window.addEventListener("pointermove", onLanyardMove, { passive: false });
    window.addEventListener("pointerup", onLanyardUp);
    window.addEventListener("pointercancel", onLanyardUp);
    window.addEventListener("blur", onLanyardBlur);
    window.addEventListener("resize", measureLanyardRope);
    window.addEventListener("load", measureLanyardRope);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(measureLanyardRope);
    }

    measureLanyardRope();
    applyLanyard();
    lanyardState.raf = window.requestAnimationFrame(tickLanyard);
    }
  }

  var lcGrid = document.querySelector("[data-lc-grid]");
  if (lcGrid) {
    var lcCards = Array.prototype.slice.call(lcGrid.querySelectorAll("[data-lc-card]"));
    var lcOverlay = document.querySelector("[data-lc-overlay]");
    var lcBackdrop = document.querySelector("[data-lc-backdrop]");
    var lcDialog = document.querySelector("[data-lc-dialog]");
    var lcCloseBtn = document.querySelector("[data-lc-close]");
    var lcImg = document.querySelector("[data-lc-dialog-img]");
    var lcIndexEl = document.querySelector("[data-lc-dialog-index]");
    var lcTitleEl = document.querySelector("[data-lc-dialog-title]");
    var lcCategoryEl = document.querySelector("[data-lc-dialog-category]");
    var lcDescEl = document.querySelector("[data-lc-dialog-desc]");
    var lcStackEl = document.querySelector("[data-lc-dialog-stack]");
    var lcLinkEl = document.querySelector("[data-lc-dialog-link]");
    var lcRepoEl = document.querySelector("[data-lc-dialog-repo]");

    if (lcOverlay && lcDialog && lcCards.length) {
      var lcOpen = false;
      var lcSourceCard = null;
      var lcSourceRect = null;
      var lcFinal = null;
      var lcDialogAnim = null;
      var lcBackdropAnim = null;

      var lcSpringAt = function (t, bounce, duration) {
        var zeta = 1 - Math.min(Math.max(bounce, 0), 0.9);
        var w = (2 * Math.PI) / Math.max(duration, 0.05);
        if (zeta >= 1) return 1 - Math.exp(-w * t) * (1 + w * t);
        var wd = w * Math.sqrt(1 - zeta * zeta);
        return 1 - Math.exp(-zeta * w * t) * (Math.cos(wd * t) + ((zeta * w) / wd) * Math.sin(wd * t));
      };

      var lcSpringEasing = function (bounce, duration, samples) {
        var zeta = 1 - Math.min(Math.max(bounce, 0), 0.9);
        var w = (2 * Math.PI) / Math.max(duration, 0.05);
        var T = Math.log(1000) / (zeta * w);
        var pts = [];
        for (var k = 0; k <= samples; k++) {
          var v = k === samples ? 1 : lcSpringAt((k / samples) * T, bounce, duration);
          pts.push(+v.toFixed(4) + "");
        }
        return "linear(" + pts.join(", ") + ")";
      };

      var lcEase = window.CSS && CSS.supports && CSS.supports("transition-timing-function", "linear(0, 1)")
        ? lcSpringEasing(0.05, 0.5, 48)
        : "cubic-bezier(0.22, 1, 0.36, 1)";
      var lcDuration = 500;
      var lcCloseDuration = 450;

      var lcIsDay = function () {
        return document.documentElement.getAttribute("data-theme") === "day";
      };

      var lcPopulate = function (card) {
        var title = card.getAttribute("data-lc-title") || "";
        var img = card.getAttribute("data-lc-img") || "";
        if (lcIsDay() && card.getAttribute("data-lc-img-day")) img = card.getAttribute("data-lc-img-day");
        if (lcIndexEl) lcIndexEl.textContent = "// PROJECT " + (card.getAttribute("data-lc-index") || "");
        if (lcTitleEl) lcTitleEl.textContent = title;
        if (lcCategoryEl) lcCategoryEl.textContent = card.getAttribute("data-lc-category") || "";
        if (lcDescEl) lcDescEl.textContent = card.getAttribute("data-lc-desc") || "";
        if (lcStackEl) lcStackEl.textContent = card.getAttribute("data-lc-stack") || "";
        if (lcLinkEl) lcLinkEl.setAttribute("href", card.getAttribute("data-lc-href") || "#");
        if (lcRepoEl) lcRepoEl.setAttribute("href", card.getAttribute("data-lc-repo") || "#");
        if (lcImg) {
          lcImg.setAttribute("src", img);
          lcImg.setAttribute("alt", title);
        }
      };

      var lcGetFocusable = function () {
        return Array.prototype.slice
          .call(lcDialog.querySelectorAll('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'))
          .filter(function (el) {
            return el.offsetParent !== null;
          });
      };

      var lcOnKeydown = function (event) {
        if (!lcOpen) return;
        if (event.key === "Escape") {
          event.preventDefault();
          lcCloseDialog();
          return;
        }
        if (event.key === "Tab") {
          var focusable = lcGetFocusable();
          if (!focusable.length) {
            event.preventDefault();
            lcDialog.focus();
            return;
          }
          var first = focusable[0];
          var last = focusable[focusable.length - 1];
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
          }
        }
      };

      var lcOpenDialog = function (card) {
        if (lcOpen) return;
        lcOpen = true;
        lcSourceCard = card;
        lcPopulate(card);

        if (lcDialogAnim) {
          try { lcDialogAnim.cancel(); } catch (err) {}
        }
        if (lcBackdropAnim) {
          try { lcBackdropAnim.cancel(); } catch (err) {}
        }

        document.body.classList.add("lc-locked");
        lcOverlay.hidden = false;

        var vw = window.innerWidth;
        var vh = window.innerHeight;
        var w = Math.min(920, Math.round(vw * 0.92));
        lcDialog.style.width = w + "px";
        lcDialog.style.height = "auto";
        lcDialog.style.maxHeight = Math.round(vh * 0.9) + "px";
        lcDialog.style.left = Math.round((vw - w) / 2) + "px";
        lcDialog.style.top = "0px";
        lcDialog.style.transform = "none";

        var natural = lcDialog.getBoundingClientRect().height;
        var h = Math.min(natural || Math.round(vh * 0.8), Math.round(vh * 0.9));
        var left = Math.round((vw - w) / 2);
        var top = Math.max(0, Math.round((vh - h) / 2));
        lcDialog.style.height = h + "px";
        lcDialog.style.left = left + "px";
        lcDialog.style.top = top + "px";

        var cardRect = card.getBoundingClientRect();
        lcSourceRect = cardRect;
        lcFinal = { left: left, top: top, width: w, height: h };

        if (lcBackdrop) {
          lcBackdrop.style.opacity = "1";
          if (motionOk) {
            lcBackdropAnim = lcBackdrop.animate(
              [{ opacity: 0 }, { opacity: 1 }],
              { duration: lcDuration, easing: lcEase, fill: "both" }
            );
          }
        }

        if (motionOk) {
          var sx = cardRect.width / w;
          var sy = cardRect.height / h;
          var tx = cardRect.left - left;
          var ty = cardRect.top - top;
          lcDialog.style.transformOrigin = "top left";
          lcDialogAnim = lcDialog.animate(
            [
              { transform: "translate(" + tx + "px," + ty + "px) scale(" + sx + "," + sy + ")", borderRadius: "18px" },
              { transform: "none", borderRadius: "24px" }
            ],
            { duration: lcDuration, easing: lcEase, fill: "both" }
          );
          lcDialogAnim.onfinish = function () {
            lcDialog.style.transform = "none";
          };
        } else {
          lcDialog.style.transform = "none";
        }

        document.addEventListener("keydown", lcOnKeydown);
        if (lcCloseBtn) lcCloseBtn.focus();
      };

      var lcCloseDialog = function () {
        if (!lcOpen) return;
        lcOpen = false;
        document.removeEventListener("keydown", lcOnKeydown);

        var cardRect = lcSourceCard && lcSourceCard.isConnected ? lcSourceCard.getBoundingClientRect() : lcSourceRect;
        var finalRect = lcFinal || lcDialog.getBoundingClientRect();

        var finish = function () {
          lcOverlay.hidden = true;
          lcDialog.style.transform = "none";
          lcDialog.style.height = "";
          lcDialog.style.maxHeight = "";
          if (lcBackdrop) lcBackdrop.style.opacity = "0";
          document.body.classList.remove("lc-locked");
          if (lcSourceCard) {
            try { lcSourceCard.focus(); } catch (err) {}
          }
          lcSourceCard = null;
          lcSourceRect = null;
          lcFinal = null;
        };

        if (!motionOk || !cardRect) {
          if (lcDialogAnim) { try { lcDialogAnim.cancel(); } catch (err) {} }
          if (lcBackdropAnim) { try { lcBackdropAnim.cancel(); } catch (err) {} }
          finish();
          return;
        }

        if (lcDialogAnim) { try { lcDialogAnim.cancel(); } catch (err) {} }
        if (lcBackdropAnim) { try { lcBackdropAnim.cancel(); } catch (err) {} }

        var sx = cardRect.width / finalRect.width;
        var sy = cardRect.height / finalRect.height;
        var tx = cardRect.left - finalRect.left;
        var ty = cardRect.top - finalRect.top;

        lcDialog.style.transform = "none";
        lcDialog.style.transformOrigin = "top left";
        lcDialogAnim = lcDialog.animate(
          [
            { transform: "none", borderRadius: "24px" },
            { transform: "translate(" + tx + "px," + ty + "px) scale(" + sx + "," + sy + ")", borderRadius: "18px" }
          ],
          { duration: lcCloseDuration, easing: lcEase, fill: "both" }
        );
        lcDialogAnim.onfinish = finish;
        lcDialogAnim.oncancel = function () {};

        if (lcBackdrop) {
          lcBackdropAnim = lcBackdrop.animate(
            [{ opacity: 1 }, { opacity: 0 }],
            { duration: lcCloseDuration, easing: lcEase, fill: "both" }
          );
        }
      };

      lcCards.forEach(function (card) {
        card.addEventListener("click", function () {
          lcOpenDialog(card);
        });
        card.addEventListener("keydown", function (event) {
          if (event.key === "Enter" || event.key === " " || event.key === "Spacebar") {
            event.preventDefault();
            lcOpenDialog(card);
          }
        });
      });

      if (lcBackdrop) lcBackdrop.addEventListener("click", lcCloseDialog);
      if (lcCloseBtn) lcCloseBtn.addEventListener("click", lcCloseDialog);

      window.addEventListener("resize", function () {
        if (!lcOpen || !lcFinal) return;
        var vw = window.innerWidth;
        var vh = window.innerHeight;
        var w = Math.min(920, Math.round(vw * 0.92));
        var h = Math.min(lcFinal.height, Math.round(vh * 0.9));
        var left = Math.round((vw - w) / 2);
        var top = Math.max(0, Math.round((vh - h) / 2));
        lcDialog.style.width = w + "px";
        lcDialog.style.height = h + "px";
        lcDialog.style.left = left + "px";
        lcDialog.style.top = top + "px";
        lcFinal = { left: left, top: top, width: w, height: h };
      });
    }
  }
})();

