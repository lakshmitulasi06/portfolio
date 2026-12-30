document.addEventListener("DOMContentLoaded", () => {
  // 1. Initialize Lucide Icons safely
  if (window.lucide && typeof window.lucide.createIcons === "function") {
    window.lucide.createIcons();
  }

  // Dynamic Footer Year
  const yearEl = document.getElementById("currentYear");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // 2. Persistent Light / Dark Theme Toggle
  const root = document.documentElement;
  const themeToggle = document.getElementById("themeToggle");
  const savedTheme = localStorage.getItem("portfolio-theme");

  if (savedTheme === "dark" || savedTheme === "light") {
    root.setAttribute("data-theme", savedTheme);
  }

  themeToggle?.addEventListener("click", () => {
    const nextTheme = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", nextTheme);
    localStorage.setItem("portfolio-theme", nextTheme);
  });

  // 3. Top Scroll Progress Bar + Active Navbar Highlighting
  const scrollProgress = document.getElementById("scrollProgress");
  const navLinks = Array.from(document.querySelectorAll(".nav-links a[data-nav]"));
  const sections = navLinks
    .map((link) => document.getElementById(link.dataset.nav || ""))
    .filter(Boolean);

  const handleScroll = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;

    if (scrollProgress) {
      const percent = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
      scrollProgress.style.width = `${percent}%`;
    }

    let activeId = "";
    const offset = scrollTop + 140;
    sections.forEach((sec) => {
      if (sec.offsetTop <= offset) {
        activeId = sec.id;
      }
    });

    navLinks.forEach((link) => {
      link.classList.toggle("active", link.dataset.nav === activeId);
    });
  };

  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();

  // 4. Frosted Glass Mobile Drawer
  const mobileBtn = document.getElementById("mobileMenuBtn");
  const mobileDrawer = document.getElementById("mobileDrawer");
  const drawerBackdrop = document.getElementById("drawerBackdrop");

  const setDrawerState = (isOpen) => {
    if (!mobileBtn || !mobileDrawer || !drawerBackdrop) return;
    mobileBtn.setAttribute("aria-expanded", String(isOpen));
    mobileDrawer.setAttribute("aria-hidden", String(!isOpen));
    mobileDrawer.classList.toggle("open", isOpen);
    drawerBackdrop.classList.toggle("open", isOpen);
    drawerBackdrop.hidden = !isOpen;
    document.body.classList.toggle("drawer-open", isOpen);
  };

  mobileBtn?.addEventListener("click", () => {
    const currentlyOpen = mobileDrawer?.classList.contains("open");
    setDrawerState(!currentlyOpen);
  });

  drawerBackdrop?.addEventListener("click", () => setDrawerState(false));

  // Smooth anchor navigation for both desktop and mobile links
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (event) => {
      const targetId = anchor.getAttribute("href");
      if (!targetId || targetId === "#") return;

      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;

      event.preventDefault();
      setDrawerState(false);

      const navHeight = 84;
      const top =
        targetId === "#top"
          ? 0
          : targetEl.getBoundingClientRect().top + window.scrollY - navHeight;

      window.scrollTo({
        top: Math.max(0, top),
        behavior: "smooth"
      });
    });
  });

  // 5. Staggered Scroll Reveal via IntersectionObserver
  const revealItems = document.querySelectorAll(".reveal");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach((el) => el.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -24px 0px" }
    );
    revealItems.forEach((el) => revealObserver.observe(el));
  }

  // 6. Desktop-Only Radial Hover Spotlight on Glass Cards
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.querySelectorAll(".glass-card.spotlight").forEach((card) => {
      card.addEventListener("mousemove", (event) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mouse-x", `${event.clientX - rect.left}px`);
        card.style.setProperty("--mouse-y", `${event.clientY - rect.top}px`);
      });
    });
  }

  // 7. Interactive Role Filter Tabs (All / Data & AI / Software & Frontend)
  const filterButtons = document.querySelectorAll(".filter-btn");
  const filterableCards = document.querySelectorAll("#flagshipGrid .project-card, #secondaryGrid .mini-repo");

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const selected = btn.dataset.filter || "all";

      filterButtons.forEach((b) => {
        const isActive = b === btn;
        b.classList.toggle("active", isActive);
        b.setAttribute("aria-selected", String(isActive));
      });

      filterableCards.forEach((card) => {
        const categories = (card.dataset.category || "").split(" ");
        const shouldShow = selected === "all" || categories.includes(selected);
        card.classList.toggle("is-hidden", !shouldShow);
      });
    });
  });

  // 8. Case Study Modal Data & Controller
  const caseStudies = {
    "retail-bi": {
      badge: "Data Analytics · BI",
      badgeClass: "badge-data",
      title: "Retail Sales Data Pipeline & Power BI Dashboard",
      repo: "https://github.com/lakshmitulasi06",
      problem:
        "Raw retail transaction logs arrived split across inconsistent CSV and JSON files with duplicate entries, missing customer fields, and flat tables that slowed down monthly reporting.",
      pipeline:
        "Raw CSV / JSON  ->  Python & Pandas ETL  ->  Normalized MySQL (4 Tables)  ->  Analytical SQL Views  ->  Power BI Executive Dashboard",
      decisions: [
        "Normalized data into sales, customers, products, and dates tables to eliminate redundancy and keep joins predictable.",
        "Authored reusable SQL queries with CTEs and Window Functions for month-over-month revenue growth and repeat buyer cohorts.",
        "Designed Power BI drill-downs so stakeholders can slice performance by category, region, and customer retention without writing queries."
      ]
    },
    "fraud-risk": {
      badge: "Risk Analytics · ML",
      badgeClass: "badge-data",
      title: "Intelligent Financial Fraud Detection & Risk Analysis",
      repo: "https://github.com/lakshmitulasi06",
      problem:
        "Fraudulent financial transactions represent a tiny fraction of total volume, causing naive classifiers to miss real fraud or overwhelm review teams with unexplained alerts.",
      pipeline:
        "Transaction Feed  ->  Feature Cleaning (Pandas)  ->  Classification + Anomaly Scoring  ->  SHAP Attribution  ->  Analyst Review UI",
      decisions: [
        "Combined supervised classification with anomaly detection to catch both known fraud patterns and unusual edge-case transactions.",
        "Integrated SHAP explainability so reviewers immediately see which transaction features drove a high-risk flag.",
        "Collaborated across a 4-member engineering team with structured code reviews, design trade-offs, and technical demos."
      ]
    },
    "interview-gpt": {
      badge: "Applied AI · Full-Stack",
      badgeClass: "badge-hybrid",
      title: "AI InterviewGPT: Mock Interview & Feedback Platform",
      repo: "https://github.com/lakshmitulasi06/InterviewGPT",
      problem:
        "Generic interview prep lists rarely reflect a candidate’s actual resume projects or give structured feedback on whether an explanation is technically deep and clear.",
      pipeline:
        "Resume Upload (React)  ->  Python Parser & Role Context  ->  OpenAI API (Retry + Timeout Guard)  ->  Structured Rubric Feedback",
      decisions: [
        "Built a React and Python REST workflow that extracts key skills and project context from an uploaded resume before generating tailored questions.",
        "Added retry logic, timeout guards, and strict prompt formatting rules so API responses stay reliable under flaky network conditions.",
        "Structured scoring around clarity and technical depth so candidates get actionable follow-ups rather than vague encouragement."
      ]
    },
    academiastream: {
      badge: "Full-Stack · Real-Time",
      badgeClass: "badge-software",
      title: "AcademiaStream: Campus ERP Management Hub",
      repo: "https://github.com/lakshmitulasi06/eduportal",
      problem:
        "Students and faculty had to jump between disconnected spreadsheets and notice boards to check attendance, exam results, fee status, and campus updates.",
      pipeline:
        "React.js Role Views  ->  Express.js & Node.js REST API  ->  MongoDB Collections  +  Socket.IO Live Feed",
      decisions: [
        "Implemented role-based authentication separating student self-service views from faculty attendance and grading controls.",
        "Added Socket.IO real-time broadcasting for instant announcements and live campus activity feeds.",
        "Built username-based messaging so students and faculty can communicate directly without exposing private phone numbers."
      ]
    }
  };

  const modal = document.getElementById("caseModal");
  const modalBadge = document.getElementById("modalBadge");
  const modalTitle = document.getElementById("modalTitle");
  const modalBody = document.getElementById("modalBody");
  const modalRepoLink = document.getElementById("modalRepoLink");
  const modalCloseBtn = document.getElementById("modalCloseBtn");
  const modalDismissBtn = document.getElementById("modalDismissBtn");

  const openModal = (projectKey) => {
    const data = caseStudies[projectKey];
    if (!data || !modal || !modalBadge || !modalTitle || !modalBody || !modalRepoLink) return;

    modalBadge.textContent = data.badge;
    modalBadge.className = `role-badge ${data.badgeClass}`;
    modalTitle.textContent = data.title;
    modalRepoLink.href = data.repo;

    modalBody.innerHTML = `
      <div class="modal-section">
        <h4>Problem Context</h4>
        <p>${data.problem}</p>
      </div>
      <div class="modal-section">
        <h4>System Architecture</h4>
        <div class="pipeline-box">${data.pipeline}</div>
      </div>
      <div class="modal-section">
        <h4>Key Engineering Decisions</h4>
        <ul class="impact-list">
          ${data.decisions.map((item) => `<li>${item}</li>`).join("")}
        </ul>
      </div>
    `;

    modal.hidden = false;
    modal.classList.add("is-mounted");
    document.body.classList.add("modal-open");
    requestAnimationFrame(() => modal.classList.add("open"));
    modalCloseBtn?.focus();
  };

  const closeModal = () => {
    if (!modal || modal.hidden) return;
    modal.classList.remove("open");
    document.body.classList.remove("modal-open");
    setTimeout(() => {
      modal.classList.remove("is-mounted");
      modal.hidden = true;
    }, 240);
  };

  document.querySelectorAll(".open-modal-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.project;
      if (key) openModal(key);
    });
  });

  modalCloseBtn?.addEventListener("click", closeModal);
  modalDismissBtn?.addEventListener("click", closeModal);
  modal?.addEventListener("click", (event) => {
    if (event.target === modal) closeModal();
  });

  // Escape key closes either modal or mobile drawer
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeModal();
      setDrawerState(false);
    }
  });

  // 9. One-Click Email Copy with Toast Notification
  const emailAddress = "arepallilakshmitulasi06@gmail.com";
  const toast = document.getElementById("toast");
  const toastMessage = document.getElementById("toastMessage");
  let toastTimer = null;

  const showToast = (message) => {
    if (!toast || !toastMessage) return;
    toastMessage.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
  };

  document.querySelectorAll(".copy-email-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(emailAddress);
        showToast("Email copied: arepallilakshmitulasi06@gmail.com");
      } catch {
        const tempInput = document.createElement("textarea");
        tempInput.value = emailAddress;
        tempInput.style.position = "fixed";
        tempInput.style.opacity = "0";
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand("copy");
        document.body.removeChild(tempInput);
        showToast("Email copied to clipboard");
      }
      setDrawerState(false);
    });
  });
});
