const root = document.documentElement;
const topbar = document.querySelector(".topbar");
const searchInput = document.querySelector("#guideSearch");
const searchResults = document.querySelector("#searchResults");
const sections = [...document.querySelectorAll(".guide-section")];
const sidebar = document.querySelector("#guideNav");
const navToggle = document.querySelector("#navToggle");
const navList = document.querySelector("#guideNavList");
const navSortButtons = [...document.querySelectorAll("[data-nav-sort]")];
let navLinks = [...document.querySelectorAll(".sidebar a")];
const toTop = document.querySelector(".to-top");
const expandAll = document.querySelector("#expandAll");
const themeToggle = document.querySelector("#themeToggle");
const printButton = document.querySelector("#printButton");
const workflowButtons = [...document.querySelectorAll("[data-hotspot]")];
const workflowStepNumber = document.querySelector("#workflowStepNumber");
const workflowStepTitle = document.querySelector("#workflowStepTitle");
const workflowStepText = document.querySelector("#workflowStepText");

const savedTheme = localStorage.getItem("guide-theme");
if (savedTheme) {
  root.dataset.theme = savedTheme;
}

if (["#customize", "#sources"].includes(location.hash)) {
  history.replaceState(null, "", "#overview");
}

function setTopbarOffset() {
  const height = Math.ceil(topbar?.getBoundingClientRect().height || 67);
  document.body.style.setProperty("--topbar-offset", `${height}px`);
}

setTopbarOffset();

if ("ResizeObserver" in window && topbar) {
  new ResizeObserver(setTopbarOffset).observe(topbar);
}

window.addEventListener("resize", setTopbarOffset);

function setNavCollapsed(isCollapsed, persist = true) {
  document.body.classList.toggle("nav-collapsed", isCollapsed);
  navToggle.setAttribute("aria-expanded", String(!isCollapsed));
  navToggle.setAttribute("aria-label", isCollapsed ? "Show navigation" : "Hide navigation");
  sidebar.setAttribute("aria-hidden", String(isCollapsed));
  if ("inert" in sidebar) {
    sidebar.inert = isCollapsed;
  }
  if (persist) {
    localStorage.setItem("guide-nav-collapsed", isCollapsed ? "true" : "false");
  }
}

setNavCollapsed(localStorage.getItem("guide-nav-collapsed") === "true", false);

const navEntries = navLinks.map((link, index) => ({
  href: link.getAttribute("href"),
  index,
  section: link.dataset.section,
  title: link.dataset.title || link.textContent.trim()
}));

function setActiveNav(hash) {
  navLinks.forEach((item) => item.classList.toggle("active", item.getAttribute("href") === hash));
}

function getSectionFromHash(hash) {
  if (!hash || !hash.startsWith("#")) return null;
  return document.getElementById(decodeURIComponent(hash.slice(1)));
}

function scrollToSection(hash, updateHash = true) {
  const target = getSectionFromHash(hash);
  if (!target) return false;
  setTopbarOffset();
  const topbarHeight = Math.ceil(topbar?.getBoundingClientRect().height || 0);
  const targetTop = target.getBoundingClientRect().top + window.scrollY - topbarHeight - 22;
  window.scrollTo({ top: Math.max(0, targetTop), behavior: "smooth" });
  if (updateHash && location.hash !== hash) {
    history.pushState(null, "", hash);
  }
  return true;
}

function closestElement(target, selector) {
  return target instanceof Element ? target.closest(selector) : target?.parentElement?.closest(selector);
}

function makeNavLink(entry) {
  const link = document.createElement("a");
  link.href = entry.href;
  link.dataset.section = entry.section;
  link.dataset.title = entry.title;
  link.title = entry.title;
  link.textContent = entry.title;
  return link;
}

function renderNavigation(sortMode = "section") {
  const activeHref = document.querySelector(".sidebar a.active")?.getAttribute("href") || location.hash || "#overview";
  navList.replaceChildren();
  const groups = sortMode === "title"
    ? [["Title A-Z", [...navEntries].sort((a, b) => a.title.localeCompare(b.title))]]
    : [...new Set(navEntries.map((entry) => entry.section))].map((section) => [
        section,
        navEntries.filter((entry) => entry.section === section).sort((a, b) => a.index - b.index)
      ]);

  groups.forEach(([groupTitle, entries]) => {
    const group = document.createElement("div");
    group.className = "nav-group";
    group.dataset.navGroup = groupTitle;
    const heading = document.createElement("h2");
    heading.textContent = groupTitle;
    group.append(heading);
    entries.forEach((entry) => group.append(makeNavLink(entry)));
    navList.append(group);
  });

  navLinks = [...document.querySelectorAll(".sidebar a")];
  navLinks.forEach((link) => {
    link.classList.toggle("active", link.getAttribute("href") === activeHref);
    link.addEventListener("click", (event) => {
      event.preventDefault();
      const currentNavScroll = sidebar.scrollTop;
      const href = link.getAttribute("href");
      setActiveNav(href);
      scrollToSection(href);
      requestAnimationFrame(() => {
        sidebar.scrollTop = currentNavScroll;
      });
      window.setTimeout(() => {
        sidebar.scrollTop = currentNavScroll;
      }, 80);
    });
  });
}

navSortButtons.forEach((button) => {
  button.addEventListener("click", () => {
    navSortButtons.forEach((item) => item.classList.toggle("active", item === button));
    renderNavigation(button.dataset.navSort);
  });
});

renderNavigation(localStorage.getItem("guide-nav-sort") || "section");
navSortButtons.forEach((button) => {
  button.classList.toggle("active", button.dataset.navSort === (localStorage.getItem("guide-nav-sort") || "section"));
  button.addEventListener("click", () => {
    localStorage.setItem("guide-nav-sort", button.dataset.navSort);
  });
});

window.addEventListener("load", () => {
  setTopbarOffset();
  if (getSectionFromHash(location.hash)) {
    window.setTimeout(() => {
      setActiveNav(location.hash);
      scrollToSection(location.hash, false);
    }, 80);
  }
});

window.addEventListener("popstate", () => {
  if (getSectionFromHash(location.hash)) {
    setActiveNav(location.hash);
    scrollToSection(location.hash, false);
  }
});

window.addEventListener("hashchange", () => {
  if (getSectionFromHash(location.hash)) {
    setActiveNav(location.hash);
    scrollToSection(location.hash, false);
  }
});

const checkboxKey = "coupa-guide-checks";
const savedChecks = JSON.parse(localStorage.getItem(checkboxKey) || "{}");
document.querySelectorAll(".checklist input[type='checkbox']").forEach((box, index) => {
  const key = `check-${index}`;
  box.checked = Boolean(savedChecks[key]);
  box.addEventListener("change", () => {
    savedChecks[key] = box.checked;
    localStorage.setItem(checkboxKey, JSON.stringify(savedChecks));
  });
});

function normalize(value) {
  return value.toLowerCase().replace(/\s+/g, " ").trim();
}

function clearMarks(section) {
  section.querySelectorAll("mark[data-search-mark]").forEach((mark) => {
    mark.replaceWith(document.createTextNode(mark.textContent));
  });
}

function markMatches(section, query) {
  if (!query) return;
  const walker = document.createTreeWalker(section, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parent = node.parentElement;
      if (!parent || ["SCRIPT", "STYLE", "MARK"].includes(parent.tagName)) {
        return NodeFilter.FILTER_REJECT;
      }
      return normalize(node.textContent).includes(query)
        ? NodeFilter.FILTER_ACCEPT
        : NodeFilter.FILTER_REJECT;
    }
  });
  const matches = [];
  while (walker.nextNode()) matches.push(walker.currentNode);
  matches.slice(0, 10).forEach((node) => {
    const text = node.textContent;
    const index = text.toLowerCase().indexOf(query);
    if (index < 0) return;
    const range = document.createRange();
    range.setStart(node, index);
    range.setEnd(node, index + query.length);
    const mark = document.createElement("mark");
    mark.dataset.searchMark = "true";
    range.surroundContents(mark);
  });
}

const searchIndex = sections.map((section) => {
  const title = section.querySelector("h1, h2")?.textContent.trim() || section.id;
  const label = section.querySelector(".section-label")?.textContent.trim() || "Guide section";
  const text = section.textContent.replace(/\s+/g, " ").trim();
  return {
    id: section.id,
    hash: `#${section.id}`,
    label,
    section,
    text,
    title,
    normalizedLabel: normalize(label),
    normalizedText: normalize(text),
    normalizedTitle: normalize(title)
  };
});

const searchTerms = [...new Set(searchIndex.flatMap((entry) =>
  `${entry.title} ${entry.label} ${entry.text}`
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((term) => term.length > 3)
))].sort();

function getSearchScore(entry, query) {
  const words = query.split(" ").filter(Boolean);
  if (!words.length) return 0;
  const wholeQueryScore =
    (entry.normalizedTitle.includes(query) ? 90 : 0) +
    (entry.normalizedLabel.includes(query) ? 45 : 0) +
    (entry.normalizedText.includes(query) ? 20 : 0);
  const wordScore = words.reduce((score, word) => {
    if (entry.normalizedTitle.includes(word)) return score + 30;
    if (entry.normalizedLabel.includes(word)) return score + 16;
    if (entry.normalizedText.includes(word)) return score + 7;
    return score;
  }, 0);
  return words.every((word) => entry.normalizedText.includes(word))
    ? wholeQueryScore + wordScore
    : wholeQueryScore;
}

function makeSnippet(text, query) {
  const cleanText = text.replace(/\s+/g, " ").trim();
  const index = cleanText.toLowerCase().indexOf(query.toLowerCase());
  if (index < 0) {
    return cleanText.length > 150 ? `${cleanText.slice(0, 150)}...` : cleanText;
  }
  const start = Math.max(0, index - 58);
  const end = Math.min(cleanText.length, index + query.length + 92);
  return `${start > 0 ? "..." : ""}${cleanText.slice(start, end)}${end < cleanText.length ? "..." : ""}`;
}

function getEditDistance(first, second) {
  const previous = Array.from({ length: second.length + 1 }, (_, index) => index);
  const current = Array(second.length + 1).fill(0);
  for (let i = 1; i <= first.length; i += 1) {
    current[0] = i;
    for (let j = 1; j <= second.length; j += 1) {
      current[j] = first[i - 1] === second[j - 1]
        ? previous[j - 1]
        : Math.min(previous[j - 1], previous[j], current[j - 1]) + 1;
    }
    previous.splice(0, previous.length, ...current);
  }
  return previous[second.length];
}

function getSuggestions(query) {
  const queryWords = query.split(" ").filter(Boolean);
  const termToCheck = queryWords.at(-1) || query;
  if (termToCheck.length < 3) return [];
  return searchTerms
    .map((term) => {
      const distance = Math.abs(term.length - termToCheck.length) > 4 ? 9 : getEditDistance(termToCheck, term);
      const startsWith = term.startsWith(termToCheck) || termToCheck.startsWith(term);
      const includes = term.includes(termToCheck) || termToCheck.includes(term);
      return {
        term,
        score: (startsWith ? 0 : includes ? 1 : distance) + Math.abs(term.length - termToCheck.length) / 10
      };
    })
    .filter((item) => item.score <= 2.6)
    .sort((a, b) => a.score - b.score || a.term.localeCompare(b.term))
    .slice(0, 6)
    .map((item) => item.term);
}

function showSearchPanel() {
  searchResults.hidden = false;
  searchInput.setAttribute("aria-expanded", "true");
}

function hideSearchPanel() {
  searchResults.hidden = true;
  searchInput.setAttribute("aria-expanded", "false");
}

function openSearchTarget(hash) {
  if (!scrollToSection(hash)) return;
  setActiveNav(hash);
  hideSearchPanel();
}

function runSearch() {
  const query = normalize(searchInput.value);
  sections.forEach((section) => {
    section.hidden = false;
    clearMarks(section);
  });

  document.body.classList.toggle("searching", Boolean(query));

  if (!query) {
    hideSearchPanel();
    searchResults.replaceChildren();
    return;
  }

  const results = searchIndex
    .map((entry) => ({ ...entry, score: getSearchScore(entry, query) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.title.localeCompare(b.title))
    .slice(0, 8);

  searchResults.replaceChildren();

  if (results.length) {
    const summary = document.createElement("p");
    summary.className = "search-summary";
    summary.textContent = `${results.length} result${results.length === 1 ? "" : "s"} for "${searchInput.value.trim()}"`;
    const list = document.createElement("ul");
    list.className = "search-result-list";
    results.forEach((entry) => {
      markMatches(entry.section, query);
      const item = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      button.className = "search-result";
      button.dataset.searchTarget = entry.hash;
      const label = document.createElement("span");
      label.textContent = entry.label;
      const title = document.createElement("strong");
      title.textContent = entry.title;
      const snippet = document.createElement("p");
      snippet.textContent = makeSnippet(entry.text, query);
      button.append(label, title, snippet);
      item.append(button);
      list.append(item);
    });
    searchResults.append(summary, list);
    showSearchPanel();
    return;
  }

  const empty = document.createElement("div");
  empty.className = "search-no-results";
  const suggestions = getSuggestions(query);
  const emptyMessage = document.createElement("p");
  emptyMessage.textContent = `No exact results for "${searchInput.value.trim()}". Check spelling or try a related term.`;
  empty.append(emptyMessage);
  if (suggestions.length) {
    const suggestionWrap = document.createElement("div");
    suggestionWrap.className = "search-suggestions";
    suggestions.forEach((suggestion) => {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.suggestion = suggestion;
      button.textContent = suggestion;
      suggestionWrap.append(button);
    });
    empty.append(suggestionWrap);
  }
  searchResults.append(empty);
  showSearchPanel();
}

searchInput.addEventListener("input", runSearch);
searchInput.addEventListener("focus", () => {
  if (normalize(searchInput.value)) runSearch();
});
searchInput.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    hideSearchPanel();
    return;
  }
  if (event.key === "Enter") {
    const firstResult = searchResults.querySelector("[data-search-target]");
    if (firstResult) {
      event.preventDefault();
      openSearchTarget(firstResult.dataset.searchTarget);
    }
  }
});

searchResults.addEventListener("click", (event) => {
  event.stopPropagation();
  const suggestion = closestElement(event.target, "[data-suggestion]");
  if (suggestion) {
    event.preventDefault();
    searchInput.value = suggestion.dataset.suggestion;
    runSearch();
    searchInput.focus();
    return;
  }
  const result = closestElement(event.target, "[data-search-target]");
  if (result) {
    event.preventDefault();
    openSearchTarget(result.dataset.searchTarget);
  }
});

document.addEventListener("click", (event) => {
  if (!closestElement(event.target, ".search-shell")) {
    hideSearchPanel();
  }
});

navToggle.addEventListener("click", () => {
  setNavCollapsed(!document.body.classList.contains("nav-collapsed"));
});

const workflowDetails = {
  plan: {
    number: "Step 1",
    title: "Plan the purchase",
    text: "Confirm policy, supplier, quote, budget, category, security, tax, and timing before creating the request. Strong planning prevents slow approvals and invoice exceptions later."
  },
  request: {
    number: "Step 2",
    title: "Create the request",
    text: "Use catalog, punchout, form, or non-catalog entry. Add a clear justification, correct accounting, requested-for user, need-by date, and supporting attachments."
  },
  approve: {
    number: "Step 3",
    title: "Route for approval",
    text: "Managers and policy owners review the business need, supplier, amount, coding, and evidence. Returned work should include a specific comment."
  },
  order: {
    number: "Step 4",
    title: "Issue the purchase order",
    text: "After approval, Coupa creates or sends the PO according to configuration. The supplier should use the PO when fulfilling and invoicing."
  },
  receive: {
    number: "Step 5",
    title: "Receive goods or services",
    text: "Confirm only what was delivered or accepted. Partial receipts are better than receiving too much and creating invoice or audit problems."
  },
  invoice: {
    number: "Step 6",
    title: "Match the invoice",
    text: "AP compares invoice details to the PO and, when required, the receipt. Mismatches create holds until the owner resolves them."
  },
  track: {
    number: "Step 7",
    title: "Track and report",
    text: "Use Activity, saved views, comments, related documents, and reports to monitor status, support audits, and answer supplier or manager questions."
  }
};

workflowButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const detail = workflowDetails[button.dataset.hotspot];
    workflowButtons.forEach((item) => item.classList.toggle("active", item === button));
    workflowStepNumber.textContent = detail.number;
    workflowStepTitle.textContent = detail.title;
    workflowStepText.textContent = detail.text;
  });
});

window.addEventListener("scroll", () => {
  toTop.classList.toggle("visible", window.scrollY > 700);
}, { passive: true });

toTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

expandAll.addEventListener("click", () => {
  const details = [...document.querySelectorAll("details")];
  const shouldOpen = details.some((item) => !item.open);
  details.forEach((item) => {
    item.open = shouldOpen;
  });
});

themeToggle.addEventListener("click", () => {
  const next = root.dataset.theme === "dark" ? "" : "dark";
  if (next) {
    root.dataset.theme = next;
    localStorage.setItem("guide-theme", next);
  } else {
    delete root.dataset.theme;
    localStorage.removeItem("guide-theme");
  }
});

printButton.addEventListener("click", () => {
  window.print();
});
