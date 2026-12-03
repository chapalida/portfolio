(function () {
  "use strict";

  function el(tag, props, children) {
    var node = document.createElement(tag);
    props = props || {};
    Object.keys(props).forEach(function (key) {
      if (key === "text") node.textContent = props[key];
      else node.setAttribute(key, props[key]);
    });
    (children || []).forEach(function (child) {
      if (child) node.appendChild(child);
    });
    return node;
  }

  function byId(id) {
    return document.getElementById(id);
  }

  function renderHome(homeParagraphs) {
    var box = byId("home-content");
    if (!box || !Array.isArray(homeParagraphs)) return;
    box.textContent = "";
    homeParagraphs.forEach(function (text) {
      box.appendChild(el("p", { text: text }));
    });
  }

  function renderCardGroups(container, groups) {
    container.textContent = "";
    (groups || []).forEach(function (group) {
      var cardsWrap = el("div", { class: "cards " + (group.layout || "stack") });
      (group.cards || []).forEach(function (card) {
        cardsWrap.appendChild(
          el("article", { class: "card" }, [
            el("h3", { text: card.title }),
            el("p", { text: card.text })
          ])
        );
      });
      container.appendChild(
        el("section", { class: "group" }, [
          el("h2", { text: group.label }),
          cardsWrap
        ])
      );
    });
  }

  function renderProjects(section) {
    var box = byId("projects-content");
    if (!box || !section) return;
    box.textContent = "";

    if (section.intro) {
      section.intro.split("\n").forEach(function (line) {
        if (line.trim()) box.appendChild(el("p", { text: line.trim() }));
      });
    }

    var filters = el("div", { class: "filters" });
    var list = el("div", { class: "projects-list" });
    box.appendChild(filters);
    box.appendChild(list);

    function getGroupId(group) {
      if (group.id) return group.id;
      return (group.label || "").toLowerCase().includes("3d") ? "3d" : "programming";
    }

    function draw(filterId) {
      var groups = (section.item || []).filter(function (group) {
        return filterId === "all" || getGroupId(group) === filterId;
      });
      renderCardGroups(list, groups);
    }

    (section.categories || []).forEach(function (cat, index) {
      var btn = el("button", {
        type: "button",
        "data-filter": cat.id,
        "aria-pressed": index === 0 ? "true" : "false",
        text: cat.label
      });
      btn.addEventListener("click", function () {
        filters.querySelectorAll("button").forEach(function (b) {
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });
        draw(cat.id);
      });
      filters.appendChild(btn);
    });

    draw("all");
  }

  function renderExperience(section) {
    var box = byId("experience-content");
    if (!box || !section) return;
    box.textContent = "";

    if (section.intro) {
      section.intro.split("\n").forEach(function (line) {
        if (line.trim()) box.appendChild(el("p", { text: line.trim() }));
      });
    }

    var groups = section.dropdown || [];
    var filters = el("div", { class: "filters" });
    var list = el("div", { class: "experience-list" });
    box.appendChild(filters);
    box.appendChild(list);

    function draw(selectedIndex) {
      var visible = selectedIndex === "all"
        ? groups
        : groups.filter(function (_, idx) { return idx === selectedIndex; });
      renderCardGroups(list, visible);
    }

    var allBtn = el("button", {
      type: "button",
      "aria-pressed": "true",
      text: "All"
    });
    allBtn.addEventListener("click", function () {
      filters.querySelectorAll("button").forEach(function (b) {
        b.setAttribute("aria-pressed", b === allBtn ? "true" : "false");
      });
      draw("all");
    });
    filters.appendChild(allBtn);

    groups.forEach(function (group, idx) {
      var btn = el("button", {
        type: "button",
        "aria-pressed": "false",
        text: group.label
      });
      btn.addEventListener("click", function () {
        filters.querySelectorAll("button").forEach(function (b) {
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });
        draw(idx);
      });
      filters.appendChild(btn);
    });

    draw("all");
  }

  function showError(err) {
    console.error("Failed to load content.json:", err);
    var target = byId("projects-content") || byId("experience-content") || byId("home-content") || document.querySelector("main");
    if (!target) return;
    target.textContent = "";
    target.appendChild(
      el("p", {
        class: "error",
        text: "Could not load content.json. Check that it is valid JSON and run via a local server (like VS Code Live Server)."
      })
    );
  }

  var yearEl = byId("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  fetch("content.json")
    .then(function (response) {
      if (!response.ok) throw new Error("HTTP " + response.status);
      return response.json();
    })
    .then(function (data) {
      if (data.name) document.title = data.name + " | Portfolio";
      renderHome(data.home);
      renderProjects(data.projects);
      renderExperience(data.experience);
    })
    .catch(showError);
})();