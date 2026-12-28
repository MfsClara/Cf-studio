"use strict";

(() => {
    const { text, savePreference } = window.CFStudio;
    const $ = (selector, root = document) => root.querySelector(selector);
    const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

    // Tema e movimento
    const themeButton = $("#theme");
    const motionButton = $("#motion");
    const systemMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    function updateButtons() {
        const isDark = document.documentElement.dataset.theme === "dark";
        const reduced = document.documentElement.dataset.motion === "reduced" || systemMotion.matches;

        if (themeButton) {
            themeButton.textContent = isDark ? "☀" : "◐";
            themeButton.setAttribute("aria-pressed", String(isDark));
            themeButton.setAttribute("aria-label", isDark ? text("Ativar tema claro", "Enable light theme") : text("Ativar tema escuro", "Enable dark theme"));
        }

        if (motionButton) {
            motionButton.setAttribute("aria-pressed", String(reduced));
            motionButton.setAttribute("aria-label", reduced ? text("Animações reduzidas", "Reduced motion") : text("Reduzir animações", "Reduce motion"));
            motionButton.title = reduced ? text("Animações reduzidas", "Reduced motion") : text("Reduzir animações", "Reduce motion");
        }
    }

    themeButton?.addEventListener("click", () => {
        const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
        document.documentElement.dataset.theme = next;
        savePreference("cf-theme", next);
        updateButtons();
    });

    motionButton?.addEventListener("click", () => {
        const next = document.documentElement.dataset.motion === "reduced" ? "normal" : "reduced";
        document.documentElement.dataset.motion = next;
        savePreference("cf-motion", next);
        updateButtons();
        document.dispatchEvent(new CustomEvent("cf:motion"));
    });

    systemMotion.addEventListener?.("change", updateButtons);

    // Menu mobile
    const menuButton = $("#menu");
    const nav = $("#nav");

    function toggleMenu(open) {
        if (!nav || !menuButton) return;
        nav.classList.toggle("open", open);
        menuButton.setAttribute("aria-expanded", String(open));
        menuButton.setAttribute("aria-label", open ? text("Fechar menu", "Close menu") : text("Abrir menu", "Open menu"));
        menuButton.textContent = open ? "×" : "☰";
    }

    menuButton?.addEventListener("click", () => {
        toggleMenu(!nav.classList.contains("open"));
    });

    nav?.addEventListener("click", event => {
        if (event.target.closest("a")) toggleMenu(false);
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && nav?.classList.contains("open")) {
            toggleMenu(false);
            menuButton.focus();
        }
    });

    document.addEventListener("click", event => {
        if (nav?.classList.contains("open") && !nav.contains(event.target) && !menuButton.contains(event.target)) {
            toggleMenu(false);
        }
    });

    // Pesquisa e filtros dos projetos
    const projectList = $("#project-list");
    const search = $("#project-search");
    let category = "all";

    function normalise(value) {
        return String(value).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    }

    function matchesProject(value, projectCategory, query, filter) {
        return (filter === "all" || filter === projectCategory) && normalise(value).includes(normalise(query.trim()));
    }

    function filterProjects() {
        if (!projectList || !search) return;

        let count = 0;
        $$(".project-card", projectList).forEach(card => {
            const visible = matchesProject(card.textContent, card.dataset.category, search.value, category);
            card.hidden = !visible;
            if (visible) count++;
        });

        const result = $("#project-count");
        if (result) {
            result.textContent = count + " " + text(
                count === 1 ? "projeto encontrado" : "projetos encontrados",
                count === 1 ? "project found" : "projects found"
            );
        }

        const empty = $("#empty-projects");
        if (empty) empty.hidden = count !== 0;
    }

    $$("[data-filter]").forEach(button => {
        button.addEventListener("click", () => {
            category = button.dataset.filter;
            $$("[data-filter]").forEach(item => {
                const active = item.dataset.filter === category;
                item.classList.toggle("active", active);
                item.setAttribute("aria-pressed", String(active));
            });
            filterProjects();
        });
    });

    search?.addEventListener("input", filterProjects);

    // Galeria de imagens
    const dialog = $("#modal");
    const content = $("#modal-content");
    const galleryItems = $$(".gallery-tile[data-image]");
    let galleryIndex = 0;
    let galleryTrigger = null;

    function showGallery(index) {
        if (!dialog || !content || !galleryItems.length) return;

        galleryIndex = (index + galleryItems.length) % galleryItems.length;
        const source = galleryItems[galleryIndex];
        const caption = text(source.dataset.captionPt, source.dataset.captionEn);

        const image = document.createElement("img");
        image.src = source.querySelector("img").src;
        image.alt = caption;

        const paragraph = document.createElement("p");
        paragraph.textContent = caption;

        const controls = document.createElement("div");
        controls.className = "gallery-controls";

        const previous = document.createElement("button");
        previous.type = "button";
        previous.className = "btn ghost";
        previous.textContent = text("← Anterior", "← Previous");
        previous.addEventListener("click", () => showGallery(galleryIndex - 1));

        const next = document.createElement("button");
        next.type = "button";
        next.className = "btn ghost";
        next.textContent = text("Próxima →", "Next →");
        next.addEventListener("click", () => showGallery(galleryIndex + 1));

        const counter = document.createElement("span");
        counter.className = "meta";
        counter.textContent = (galleryIndex + 1) + " / " + galleryItems.length;

        controls.append(previous, counter, next);
        content.replaceChildren(image, paragraph, controls);

        if (!dialog.open) {
            dialog.showModal();
            $(".modal-close")?.focus();
        }
    }

    galleryItems.forEach((tile, index) => {
        tile.addEventListener("click", () => {
            galleryTrigger = tile;
            showGallery(index);
        });
    });

    $(".modal-close")?.addEventListener("click", () => dialog?.close());
    dialog?.addEventListener("click", event => {
        if (event.target === dialog) dialog.close();
    });
    dialog?.addEventListener("keydown", event => {
        if (event.key === "ArrowLeft") {
            event.preventDefault();
            showGallery(galleryIndex - 1);
        }
        if (event.key === "ArrowRight") {
            event.preventDefault();
            showGallery(galleryIndex + 1);
        }
    });
    dialog?.addEventListener("close", () => galleryTrigger?.focus());

    document.addEventListener("cf:language", () => {
        updateButtons();
        toggleMenu(nav?.classList.contains("open") || false);
        filterProjects();
        if (dialog?.open) showGallery(galleryIndex);
    });

    updateButtons();
    filterProjects();
})();
