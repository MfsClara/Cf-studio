"use strict";

(() => {
    const systemMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = window.matchMedia("(pointer: fine)");

    function reducedMotion() {
        return systemMotion.matches || document.documentElement.dataset.motion === "reduced";
    }

    // Entrada e rolagem
    if (!reducedMotion()) {
        document.body.classList.add("page-ready");
    }

    if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                if (!reducedMotion()) entry.target.classList.add("reveal-in");
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.15 });

        document.querySelectorAll(".project-card, .service-card, .skill-card, .process-card, .feature-card").forEach(element => {
            observer.observe(element);
        });
    }

    // Movimento da composição 3D
    const stage = document.querySelector("[data-tilt]");
    if (!stage) return;

    let frame = 0;
    let nextX = 0;
    let nextY = 0;

    function paint() {
        frame = 0;
        stage.style.setProperty("--rx", nextX + "deg");
        stage.style.setProperty("--ry", nextY + "deg");
    }

    function reset() {
        nextX = 0;
        nextY = 0;
        if (frame) cancelAnimationFrame(frame);
        paint();
    }

    stage.addEventListener("pointermove", event => {
        if (reducedMotion() || !pointer.matches || event.pointerType === "touch") return;

        const bounds = stage.getBoundingClientRect();
        nextY = ((event.clientX - bounds.left) / bounds.width - 0.5) * 12;
        nextX = -((event.clientY - bounds.top) / bounds.height - 0.5) * 10;

        if (!frame) frame = requestAnimationFrame(paint);
    });

    stage.addEventListener("pointerleave", reset);
    document.addEventListener("cf:motion", reset);
    systemMotion.addEventListener?.("change", reset);
})();
