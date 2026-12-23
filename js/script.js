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

    var desktopNav = window.matchMedia("(min-width: 981px)");
    var closeMenuOnDesktop = function (event) {
      if (event.matches) setMenu(false);
    };
    if (desktopNav.addEventListener) desktopNav.addEventListener("change", closeMenuOnDesktop);
    else if (desktopNav.addListener) desktopNav.addListener(closeMenuOnDesktop);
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
    var githubContributionsYear = "2026";
    var githubUserUrl = "https://api.github.com/users/" + githubUser;
    var githubReposUrl = "https://api.github.com/users/" + githubUser + "/repos?sort=updated&per_page=10";
    var githubContributionsUrl = "https://github-contributions-api.jogruber.de/v4/" + githubUser + "?y=" + githubContributionsYear;
    var githubStatus = githubPanel.querySelector("[data-github-status]");
    var githubList = githubPanel.querySelector("[data-github-list]");
    var githubContributionsStatus = githubPanel.querySelector("[data-github-contributions-status]");
    var githubContributionTotal = githubPanel.querySelector("[data-github-contribution-total]");
    var githubGraphCallout = githubPanel.querySelector("[data-github-graph-callout]");
    var githubGraphCard = githubPanel.querySelector(".gh-graph");
    var githubGraphCalendar = githubPanel.querySelector("[data-github-graph-calendar]");
    var githubGraphWeeks = githubPanel.querySelector("[data-github-graph-weeks]");
    var githubGraphMonths = githubPanel.querySelector("[data-github-graph-months]");
    var githubSpotlight = githubPanel.querySelector("[data-github-spotlight]");
    var githubLanguageColors = {
      HTML: "#e34c26",
      CSS: "#563d7c",
      JavaScript: "#f1e05a",
      PHP: "#4f5d95",
      Python: "#3572a5",
      SQL: "#e38c00"
    };

    function setGithubText(selector, value) {
      var target = githubPanel.querySelector(selector);
      if (target && value !== undefined && value !== null) {
        target.textContent = String(value);
      }
    }

    function formatGithubMonthYear(value) {
      var date = new Date(value);
      if (isNaN(date.getTime())) return "";
      return date.toLocaleDateString(undefined, { month: "long", year: "numeric" });
    }

    function formatGithubRepoDate(value) {
      var date = new Date(value);
      if (isNaN(date.getTime())) return "";
      return date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
    }

    function formatGithubShortDate(dateKey) {
      var date = new Date(dateKey + "T00:00:00Z");
      if (isNaN(date.getTime())) return dateKey;
      return date.toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        timeZone: "UTC"
      });
    }

    function showGithubFallback() {
      if (githubList) githubList.hidden = true;
      if (githubStatus) {
        githubStatus.hidden = false;
        githubStatus.textContent = "GitHub data is temporarily unavailable. Visit my profile to explore recent repositories.";
        githubStatus.classList.add("is-error");
      }
    }

    function githubContributionLevel(count, maxCount) {
      if (!count || count <= 0) return 0;
      if (!maxCount || maxCount <= 0) return 1;
      var ratio = count / maxCount;
      if (ratio > 0.75) return 4;
      if (ratio > 0.5) return 3;
      if (ratio > 0.25) return 2;
      return 1;
    }

    function showGithubContributionsFallback(message) {
      if (githubContributionTotal) githubContributionTotal.textContent = "—";
      if (githubGraphCallout) githubGraphCallout.textContent = "Unavailable";
      if (githubGraphCard) githubGraphCard.classList.add("is-error");
      if (githubGraphCalendar) githubGraphCalendar.setAttribute("aria-label", "GitHub contribution heatmap unavailable");
      if (githubContributionsStatus) {
        githubContributionsStatus.hidden = false;
        githubContributionsStatus.textContent = message || "2026 contribution activity is temporarily unavailable. Visit my GitHub profile for the latest contribution history.";
        githubContributionsStatus.classList.add("is-error");
      }
    }

    function renderGithubContributions(data) {
      if (!githubGraphWeeks || !githubGraphMonths) return;

      var entries = data && Array.isArray(data.contributions) ? data.contributions : [];
      if (!entries.length) {
        showGithubContributionsFallback("No contribution data is available for 2026 yet.");
        return;
      }

      var contributionMap = {};
      var computedTotal = 0;
      var peakDay = { count: 0, date: "" };
      var maxCount = 0;
      var year = Number(githubContributionsYear);

      entries.forEach(function (entry) {
        if (!entry || typeof entry.date !== "string" || entry.date.indexOf(githubContributionsYear + "-") !== 0) return;
        var count = typeof entry.count === "number" && isFinite(entry.count) ? Math.max(0, entry.count) : 0;
        contributionMap[entry.date] = {
          count: count,
          level: typeof entry.level === "number" && isFinite(entry.level) ? entry.level : null
        };
        computedTotal += count;
        if (count > maxCount) maxCount = count;
        if (count > peakDay.count) peakDay = { count: count, date: entry.date };
      });

      if (!Object.keys(contributionMap).length) {
        showGithubContributionsFallback("No contribution data is available for 2026 yet.");
        return;
      }

      var reportedTotal = data && data.total && typeof data.total[githubContributionsYear] === "number"
        ? data.total[githubContributionsYear]
        : computedTotal;

      var startDate = new Date(Date.UTC(year, 0, 1));
      startDate.setUTCDate(startDate.getUTCDate() - startDate.getUTCDay());
      var endDate = new Date(Date.UTC(year, 11, 31));
      endDate.setUTCDate(endDate.getUTCDate() + (6 - endDate.getUTCDay()));
      var totalDays = Math.round((endDate.getTime() - startDate.getTime()) / 86400000) + 1;
      var weekCount = Math.round(totalDays / 7);
      var dayFragment = document.createDocumentFragment();

      for (var dayIndex = 0; dayIndex < totalDays; dayIndex++) {
        var currentDate = new Date(startDate.getTime() + dayIndex * 86400000);
        var dateKey = currentDate.toISOString().slice(0, 10);
        var cell = document.createElement("span");
        cell.className = "gh-graph__cell";

        if (currentDate.getUTCFullYear() !== year) {
          cell.classList.add("is-outside");
          cell.setAttribute("aria-hidden", "true");
        } else {
          var contribution = contributionMap[dateKey];
          var count = contribution ? contribution.count : 0;
          var level = contribution && contribution.level !== null
            ? Math.max(0, Math.min(4, Math.round(contribution.level)))
            : githubContributionLevel(count, maxCount);
          cell.dataset.level = String(level);
          cell.dataset.date = dateKey;
          cell.dataset.count = String(count);
          cell.title = formatGithubShortDate(dateKey) + ", " + githubContributionsYear + ": " + count + (count === 1 ? " contribution" : " contributions");
        }

        dayFragment.appendChild(cell);
      }

      githubGraphWeeks.textContent = "";
      githubGraphWeeks.appendChild(dayFragment);

      githubGraphMonths.textContent = "";
      githubGraphMonths.style.gridTemplateColumns = "repeat(" + weekCount + ", minmax(0, 1fr))";
      var monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      monthNames.forEach(function (monthName, monthIndex) {
        var firstOfMonth = new Date(Date.UTC(year, monthIndex, 1));
        var weekIndex = Math.floor((firstOfMonth.getTime() - startDate.getTime()) / (7 * 86400000));
        var label = document.createElement("span");
        label.style.gridColumn = (weekIndex + 1) + " / span 4";
        label.textContent = monthName;
        githubGraphMonths.appendChild(label);
      });

      if (githubGraphCallout) {
        githubGraphCallout.textContent = peakDay.count
          ? "Peak day " + formatGithubShortDate(peakDay.date) + " · " + peakDay.count
          : "No contributions yet";
      }
      if (githubContributionTotal) githubContributionTotal.textContent = reportedTotal.toLocaleString();
      if (githubGraphCalendar) githubGraphCalendar.setAttribute("aria-label", "GitHub contribution heatmap for " + githubContributionsYear + ": " + reportedTotal.toLocaleString() + " contributions");
      if (githubGraphCard) githubGraphCard.classList.remove("is-error");
      if (githubContributionsStatus) {
        githubContributionsStatus.hidden = true;
        githubContributionsStatus.textContent = "";
        githubContributionsStatus.classList.remove("is-error");
      }
    }

    function renderGithubRepos(repos) {
      if (!githubList) return;

      var githubItems = repos.filter(function (repo) {
        return !repo.fork;
      }).slice(0, 4);

      githubList.textContent = "";

      if (!githubItems.length) {
        githubList.hidden = true;
        if (githubStatus) {
          githubStatus.hidden = false;
          githubStatus.textContent = "No public repositories to display yet.";
          githubStatus.classList.remove("is-error");
        }
        return;
      }

      githubItems.forEach(function (repo) {
        var repoUrl = repo.html_url || "https://github.com/" + githubUser + "/" + repo.name;
        var item = document.createElement("li");
        item.className = "gh-repo";

        var name = document.createElement("a");
        name.className = "gh-repo__name";
        name.href = repoUrl;
        name.target = "_blank";
        name.rel = "noopener noreferrer";
        name.textContent = repo.name;
        name.title = repo.name;
        item.appendChild(name);

        var language = document.createElement("span");
        language.className = "gh-repo__lang";
        var languageDot = document.createElement("span");
        languageDot.className = "gh-repo__dot";
        languageDot.style.backgroundColor = (repo.language && githubLanguageColors[repo.language]) || "var(--accent-2)";
        languageDot.setAttribute("aria-hidden", "true");
        language.appendChild(languageDot);
        language.appendChild(document.createTextNode(repo.language || "Unknown"));
        item.appendChild(language);

        var updated = document.createElement("span");
        updated.className = "gh-repo__updated";
        if (repo.updated_at) {
          var updatedLabel = "Updated " + formatGithubRepoDate(repo.updated_at);
          updated.textContent = formatGithubRepoDate(repo.updated_at);
          updated.title = updatedLabel;
        } else {
          updated.textContent = "—";
        }
        item.appendChild(updated);

        githubList.appendChild(item);
      });

      githubList.hidden = false;
      if (githubStatus) {
        githubStatus.hidden = true;
        githubStatus.textContent = "";
        githubStatus.classList.remove("is-error");
      }
    }

    if (githubSpotlight) {
      var ghStageCol = githubSpotlight.querySelector("[data-gh-stage-col]");
      var ghStage = githubSpotlight.querySelector("[data-gh-stage]");
      var ghViewport = githubSpotlight.querySelector("[data-gh-viewport]");
      var ghCamera = githubSpotlight.querySelector("[data-gh-camera]");
      var ghShot = githubSpotlight.querySelector("[data-gh-shot]");
      var ghHole = githubSpotlight.querySelector("[data-gh-hole]");
      var ghList = githubSpotlight.querySelector("[data-gh-list]");
      var ghLive = githubSpotlight.querySelector("[data-gh-live]");
      var ghSteps = Array.prototype.slice.call(githubSpotlight.querySelectorAll("[data-gh-spot-step]"));
      var ghHeader = document.querySelector("[data-header]");

      if (ghStageCol && ghStage && ghViewport && ghCamera && ghShot && ghHole && ghList && ghSteps.length) {
        var GH_DESIGN_WIDTH = 640;
        var GH_DESIGN_HEIGHT = 440;
        var GH_PAD = 18;
        var GH_MAX_ZOOM = 2.2;
        var GH_CATCH = 28;
        var GH_HOLE_PAD = 6;
        var ghDesktop = window.matchMedia(
          "(min-width: 921px), (min-width: 540px) and (max-width: 920px) and (max-height: 560px)"
        );
        var ghActive = null;
        var ghFrame = 0;
        var ghLockedUntil = 0;

        function ghHeaderHeight() {
          if (!ghHeader) return 0;
          return ghHeader.getBoundingClientRect().height || 0;
        }

        function ghIsStacked() {
          return !ghDesktop.matches;
        }

        function ghMeasureSpot(spot) {
          var el = ghShot.querySelector('[data-gh-spot="' + spot + '"]');
          if (!el) return null;
          var x = 0;
          var y = 0;
          var node = el;
          while (node && node !== ghShot) {
            x += node.offsetLeft;
            y += node.offsetTop;
            node = node.offsetParent;
          }
          return { x: x, y: y, w: el.offsetWidth, h: el.offsetHeight };
        }

        function ghPositionStage(animate) {
          var fit = ghViewport.clientWidth / GH_DESIGN_WIDTH;
          if (!fit || !isFinite(fit)) fit = 1;
          ghShot.style.setProperty("--gh-fit", String(fit));

          var spot = ghActive === null ? null : ghSteps[ghActive].getAttribute("data-gh-spot-target");
          var region = spot ? ghMeasureSpot(spot) : null;
          var zoom = 1;
          var x = 0;
          var y = 0;
          var holeBox = { x: 0, y: 0, w: GH_DESIGN_WIDTH, h: GH_DESIGN_HEIGHT };
          var dim = region ? 1 : 0;

          if (region) {
            holeBox = {
              x: region.x - GH_HOLE_PAD,
              y: region.y - GH_HOLE_PAD,
              w: region.w + GH_HOLE_PAD * 2,
              h: region.h + GH_HOLE_PAD * 2
            };
            zoom = Math.min(
              GH_DESIGN_WIDTH / (region.w + GH_PAD * 2),
              GH_DESIGN_HEIGHT / (region.h + GH_PAD * 2),
              GH_MAX_ZOOM
            );
            var cx = region.x + region.w / 2;
            var cy = region.y + region.h / 2;
            x = Math.min(0, Math.max(GH_DESIGN_WIDTH - GH_DESIGN_WIDTH * zoom, GH_DESIGN_WIDTH / 2 - cx * zoom));
            y = Math.min(0, Math.max(GH_DESIGN_HEIGHT - GH_DESIGN_HEIGHT * zoom, GH_DESIGN_HEIGHT / 2 - cy * zoom));
          }

          if (!motionOk) {
            x = 0;
            y = 0;
            zoom = 1;
          }

          if (!animate) githubSpotlight.classList.remove("is-enhanced");
          ghCamera.style.setProperty("--gh-cam-x", (x * fit).toFixed(2) + "px");
          ghCamera.style.setProperty("--gh-cam-y", (y * fit).toFixed(2) + "px");
          ghCamera.style.setProperty("--gh-cam-scale", zoom.toFixed(4));
          ghHole.style.left = holeBox.x.toFixed(1) + "px";
          ghHole.style.top = holeBox.y.toFixed(1) + "px";
          ghHole.style.width = holeBox.w.toFixed(1) + "px";
          ghHole.style.height = holeBox.h.toFixed(1) + "px";
          ghHole.style.opacity = String(dim);
          if (!animate) void ghShot.offsetWidth;
        }

        function ghUpdateStickyTop() {
          if (ghDesktop.matches) {
            var stageHeight = ghStageCol.offsetHeight;
            var top = Math.max(ghHeaderHeight() + 12, (window.innerHeight - stageHeight) / 2);
            githubSpotlight.style.setProperty("--gh-sticky-top", Math.round(top) + "px");
          } else {
            githubSpotlight.style.removeProperty("--gh-sticky-top");
          }
        }

        function ghRefreshStage(animate) {
          ghUpdateStickyTop();
          ghPositionStage(animate);
        }

        function ghSetActive(index) {
          if (index === ghActive) return;
          ghActive = index;
          ghSteps.forEach(function (step, i) {
            var on = i === index;
            step.classList.toggle("is-active", on);
            step.setAttribute("aria-pressed", on ? "true" : "false");
          });
          if (ghLive) {
            if (index === null) {
              ghLive.textContent = "";
            } else {
              var titleEl = ghSteps[index].querySelector(".gh-spotlight__title");
              ghLive.textContent = "Showing: " + (titleEl ? titleEl.textContent : "");
            }
          }
          ghPositionStage(true);
        }

        function ghReadingLine() {
          if (ghIsStacked()) {
            var stageRect = ghStageCol.getBoundingClientRect();
            var top = Math.max(ghHeaderHeight(), stageRect.bottom);
            return (top + window.innerHeight) / 2;
          }
          return window.innerHeight / 2;
        }

        function ghMeasureSpotlight() {
          ghFrame = 0;
          if (performance.now() < ghLockedUntil) return;
          var line = ghReadingLine();
          var firstRect = ghSteps[0].getBoundingClientRect();
          var lastRect = ghSteps[ghSteps.length - 1].getBoundingClientRect();
          var found = null;
          var best = Infinity;
          if (line >= firstRect.top - GH_CATCH && line <= lastRect.bottom + GH_CATCH) {
            ghSteps.forEach(function (step, index) {
              var rect = step.getBoundingClientRect();
              var distance = line < rect.top ? rect.top - line : line > rect.bottom ? line - rect.bottom : 0;
              if (distance < best) {
                best = distance;
                found = index;
              }
            });
          }
          if (found !== ghActive) ghSetActive(found);
        }

        function ghSelect(index) {
          var step = ghSteps[index];
          if (!step) return;
          ghSetActive(index);
          var line;
          if (ghIsStacked()) {
            line = (ghHeaderHeight() + ghStageCol.offsetHeight + window.innerHeight) / 2;
          } else {
            line = window.innerHeight / 2;
          }
          var rect = step.getBoundingClientRect();
          var delta = rect.top + rect.height / 2 - line;
          ghLockedUntil = performance.now() + (motionOk ? 900 : 50);
          window.scrollBy({ top: delta, behavior: motionOk ? "smooth" : "auto" });
        }

        ghRefreshStage(false);
        requestAnimationFrame(function () {
          githubSpotlight.classList.add("is-enhanced");
        });
        ghMeasureSpotlight();

        ghSteps.forEach(function (step, index) {
          step.addEventListener("click", function () {
            ghSelect(index);
          });
        });

        window.addEventListener(
          "scroll",
          function () {
            if (!ghFrame) ghFrame = requestAnimationFrame(ghMeasureSpotlight);
          },
          { passive: true }
        );

        window.addEventListener("resize", function () {
          ghRefreshStage(true);
          if (!ghFrame) ghFrame = requestAnimationFrame(ghMeasureSpotlight);
        });
      }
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
        setGithubText("[data-github-since]", user.created_at ? formatGithubMonthYear(user.created_at) : "—");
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

    fetch(githubContributionsUrl, { headers: { Accept: "application/json" } })
      .then(function (response) {
        if (!response.ok) throw new Error("GitHub contributions request failed");
        return response.json();
      })
      .then(function (data) {
        renderGithubContributions(data);
      })
      .catch(function () {
        showGithubContributionsFallback();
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

  var caseShotImages = Array.prototype.slice.call(document.querySelectorAll(".case-shot img"));
  if (caseShotImages.length) {
    var caseLightbox = document.createElement("dialog");
    caseLightbox.className = "case-lightbox";
    caseLightbox.setAttribute("aria-label", "Screenshot preview");
    caseLightbox.innerHTML =
      '<div class="case-lightbox__inner">' +
        '<button class="case-lightbox__close" type="button" data-case-lightbox-close aria-label="Close screenshot preview">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>' +
        '</button>' +
        '<figure class="case-lightbox__figure">' +
          '<img data-case-lightbox-image alt="">' +
          '<figcaption data-case-lightbox-caption></figcaption>' +
        '</figure>' +
        '<div class="case-lightbox__nav">' +
          '<button class="case-lightbox__nav-btn" type="button" data-case-lightbox-prev aria-label="Previous screenshot">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>' +
          '</button>' +
          '<span class="case-lightbox__count" data-case-lightbox-count></span>' +
          '<button class="case-lightbox__nav-btn" type="button" data-case-lightbox-next aria-label="Next screenshot">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>' +
          '</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(caseLightbox);

    var caseLightboxImage = caseLightbox.querySelector("[data-case-lightbox-image]");
    var caseLightboxCaption = caseLightbox.querySelector("[data-case-lightbox-caption]");
    var caseLightboxCount = caseLightbox.querySelector("[data-case-lightbox-count]");
    var caseCurrentIndex = -1;
    var caseLastTrigger = null;

    function setCaseLightboxItem(index) {
      if (index < 0) index = caseShotImages.length - 1;
      if (index >= caseShotImages.length) index = 0;
      caseCurrentIndex = index;
      var source = caseShotImages[index];
      var figure = source.closest("figure");
      var caption = figure ? figure.querySelector("figcaption") : null;
      caseLightboxImage.src = source.currentSrc || source.src;
      caseLightboxImage.alt = source.alt || "Project screenshot";
      caseLightboxCaption.textContent = caption ? caption.textContent : (source.alt || "");
      caseLightboxCount.textContent = (index + 1) + " / " + caseShotImages.length;
    }

    function openCaseLightbox(index, trigger) {
      caseLastTrigger = trigger || null;
      setCaseLightboxItem(index);
      document.body.classList.add("modal-open");
      if (typeof caseLightbox.showModal === "function") caseLightbox.showModal();
      else caseLightbox.setAttribute("open", "");
    }

    function closeCaseLightbox() {
      if (typeof caseLightbox.close === "function") caseLightbox.close();
      else {
        caseLightbox.removeAttribute("open");
        document.body.classList.remove("modal-open");
        if (caseLastTrigger) caseLastTrigger.focus();
      }
    }

    caseShotImages.forEach(function (image, index) {
      image.tabIndex = 0;
      image.setAttribute("role", "button");
      image.setAttribute("aria-label", "Open screenshot: " + (image.alt || "project screenshot"));
      image.addEventListener("click", function () {
        openCaseLightbox(index, image);
      });
      image.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " " || event.key === "Spacebar") {
          event.preventDefault();
          openCaseLightbox(index, image);
        }
      });
    });

    caseLightbox.querySelectorAll("[data-case-lightbox-close]").forEach(function (button) {
      button.addEventListener("click", closeCaseLightbox);
    });

    var casePrev = caseLightbox.querySelector("[data-case-lightbox-prev]");
    var caseNext = caseLightbox.querySelector("[data-case-lightbox-next]");
    if (casePrev) {
      casePrev.addEventListener("click", function () {
        setCaseLightboxItem(caseCurrentIndex - 1);
      });
    }
    if (caseNext) {
      caseNext.addEventListener("click", function () {
        setCaseLightboxItem(caseCurrentIndex + 1);
      });
    }

    caseLightbox.addEventListener("click", function (event) {
      if (event.target === caseLightbox) closeCaseLightbox();
    });

    caseLightbox.addEventListener("close", function () {
      document.body.classList.remove("modal-open");
      caseCurrentIndex = -1;
      if (caseLastTrigger) caseLastTrigger.focus();
    });

    document.addEventListener("keydown", function (event) {
      if (!caseLightbox.open) return;
      if (event.key === "Escape") {
        closeCaseLightbox();
      } else if (event.key === "ArrowLeft") {
        setCaseLightboxItem(caseCurrentIndex - 1);
      } else if (event.key === "ArrowRight") {
        setCaseLightboxItem(caseCurrentIndex + 1);
      }
    });
  }

  var pfCards = document.querySelectorAll("[data-pf-card]");
  if (pfCards.length) {
    var pfHover = window.matchMedia("(hover: hover) and (pointer: fine)");

    pfCards.forEach(function (card) {
      card.addEventListener("click", function (event) {
        if (pfHover.matches) return;
        if (event.target.closest("a, button")) return;
        card.classList.toggle("is-flipped");
        if (!card.classList.contains("is-flipped")) {
          card.blur();
        }
      });
    });
  }

})();

