/* ==========================================================
   COMMISSION QUEUE
   Edit only this list. One line = one slot.

   status: "open" | "sketching" | "in-progress" | "finished"
           (any other text also works and is shown as written)
   client: e.g. "@usuario"   (not needed for open slots)
   type:   e.g. "Full Illustration" or "Character Focus"

   Examples:
     { status: "in-progress", client: "@usuario", type: "Full Illustration" },
     { status: "sketching",   client: "@usuario", type: "Character Focus" },
     { status: "open" },

   To add a slot, add a line. To free one, replace it with { status: "open" }.
   ========================================================== */
const COMMISSION_QUEUE = [
  { status: "sketching", client:"Asterbuds", type:"Half Body" },
  { status: "open" },
  { status: "open" },
];

const STATUS_LABELS = {
  "open": "Open",
  "started": "Started",
  "sketching": "Sketching",
  "in-progress": "In Progress",
  "finished": "Finished",
};

(function () {
  const $ = (id) => document.getElementById(id);

  /* ---------- Queue rendering ---------- */
  function renderQueue() {
    const list = $("queue-list");
    const summary = $("queue-summary");
    if (!list || !summary) return;

    list.textContent = "";

    COMMISSION_QUEUE.forEach((slot, i) => {
      const status = slot.status || "open";
      const li = document.createElement("li");

      const name = document.createElement("strong");
      name.textContent = "Slot " + (i + 1);
      li.appendChild(name);

      const tag = document.createElement("span");
      tag.className = "queue-status";
      tag.dataset.status = status;
      tag.textContent = STATUS_LABELS[status] || status;
      li.appendChild(tag);

      if (status !== "open" && (slot.client || slot.type)) {
        const detail = document.createElement("span");
        detail.className = "slot-detail";
        detail.textContent = [slot.client, slot.type].filter(Boolean).join(" — ");
        li.appendChild(detail);
      }
      list.appendChild(li);
    });

    const total = COMMISSION_QUEUE.length;
    const free = COMMISSION_QUEUE.filter((s) => (s.status || "open") === "open").length;
    summary.textContent = free + " of " + total + " slots available";
  }

  /* ---------- Queue side tab ---------- */
  function setupQueuePanel() {
    const box = $("queue");
    const tab = $("queue-tab");
    const panel = $("queue-panel");
    const closeBtn = $("queue-close");
    if (!box || !tab || !panel || !closeBtn) return;

    function setOpen(open, returnFocus) {
      box.classList.toggle("is-open", open);
      tab.setAttribute("aria-expanded", String(open));
      if (open) panel.removeAttribute("inert"); else panel.setAttribute("inert", "");
      if (!open && returnFocus) tab.focus();
    }

    tab.addEventListener("click", () => setOpen(!box.classList.contains("is-open"), false));
    closeBtn.addEventListener("click", () => setOpen(false, true));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && box.classList.contains("is-open")) {
        e.preventDefault();
        setOpen(false, true);
      }
    });
    document.addEventListener("click", (e) => {
      if (box.classList.contains("is-open") && !box.contains(e.target)) {
        setOpen(false, false);
      }
    });

    box.classList.add("ready");
  }

  /* ---------- Copy Discord name ---------- */
  function setupCopy() {
    const btn = $("discord-copy");
    const msg = $("copy-status");
    if (!btn || !msg) return;

    let timer;

    function done(ok) {
      msg.textContent = ok ? "Copied" : "Press Ctrl+C to copy";
      btn.textContent = ok ? "Copied" : "Copy";
      clearTimeout(timer);
      timer = setTimeout(() => { btn.textContent = "Copy"; msg.textContent = ""; }, 1800);
    }

    function fallback(text) {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try { ok = document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(ta);
      done(ok);
    }

    btn.addEventListener("click", () => {
      const text = btn.dataset.copy;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => done(true), () => fallback(text));
      } else {
        fallback(text);
      }
    });
  }

  /* ---------- Commission info tabs ---------- */
  function setupCommissionTabs() {
    const tablist = $("comm-tabs");
    if (!tablist) return;

    const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
    const panels = tabs
      .map((tab) => $(tab.getAttribute("aria-controls")))
      .filter(Boolean);

    if (tabs.length === 0 || panels.length === 0) return;

    function activateTab(targetTab, shouldFocus) {
      const targetPanelId = targetTab.getAttribute("aria-controls");

      tabs.forEach((tab) => {
        const isSelected = tab === targetTab;
        tab.classList.toggle("is-active", isSelected);
        tab.setAttribute("aria-selected", String(isSelected));
        tab.setAttribute("tabindex", isSelected ? "0" : "-1");
      });

      panels.forEach((panel) => {
        panel.hidden = panel.id !== targetPanelId;
      });

      if (shouldFocus) {
        targetTab.focus();
      }
    }

    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => activateTab(tab, false));

      tab.addEventListener("keydown", (e) => {
        let nextIndex = null;
        if (e.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
        else if (e.key === "ArrowLeft") nextIndex = (index - 1 + tabs.length) % tabs.length;
        else if (e.key === "Home") nextIndex = 0;
        else if (e.key === "End") nextIndex = tabs.length - 1;

        if (nextIndex !== null) {
          e.preventDefault();
          activateTab(tabs[nextIndex], true);
        }
      });
    });
  }

  renderQueue();
  setupQueuePanel();
  setupCopy();
  setupCommissionTabs();
})();