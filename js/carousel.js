"use strict";

(() => {
    const track = document.querySelector("[data-carousel]");
    if (!track) return;

    const section = track.closest("section");
    const previous = section.querySelector(".carousel-prev");
    const next = section.querySelector(".carousel-next");
    const status = section.querySelector(".carousel-status");
    const cards = [...track.querySelectorAll(".project-card")];
    const { text } = window.CFStudio;

    // Carrossel manual: setas, teclado e gestos nativos
    function reducedMotion() {
        return window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
            document.documentElement.dataset.motion === "reduced";
    }

    function cardStep() {
        const first = cards[0];
        if (!first) return track.clientWidth;
        const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
        return first.getBoundingClientRect().width + gap;
    }

    function move(direction) {
        track.scrollBy({
            left: direction * cardStep(),
            behavior: reducedMotion() ? "auto" : "smooth"
        });
    }

    function update() {
        const max = Math.max(0, track.scrollWidth - track.clientWidth);
        if (previous) previous.disabled = track.scrollLeft <= 3;
        if (next) next.disabled = track.scrollLeft >= max - 3;

        const bounds = track.getBoundingClientRect();
        const visible = cards.map((card, index) => {
            const rect = card.getBoundingClientRect();
            const overlap = Math.min(rect.right, bounds.right) - Math.max(rect.left, bounds.left);
            return overlap > rect.width * 0.55 ? index + 1 : null;
        }).filter(Boolean);

        if (status && visible.length) {
            const range = visible[0] === visible.at(-1) ? String(visible[0]) : visible[0] + "–" + visible.at(-1);
            status.textContent = range + " " + text("de", "of") + " " + cards.length;
        }
    }

    previous?.addEventListener("click", () => move(-1));
    next?.addEventListener("click", () => move(1));

    track.addEventListener("keydown", event => {
        if (event.target !== track) return;
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            move(event.key === "ArrowLeft" ? -1 : 1);
        }
    });

    track.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    document.addEventListener("cf:language", update);
    if ("ResizeObserver" in window) new ResizeObserver(update).observe(track);
    update();
})();
