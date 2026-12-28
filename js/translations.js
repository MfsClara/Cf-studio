"use strict";

// Idioma
(() => {
    function getPreference(key, fallback) {
        try {
            return localStorage.getItem(key) || fallback;
        } catch {
            return fallback;
        }
    }

    function savePreference(key, value) {
        try {
            localStorage.setItem(key, value);
        } catch {
            // O site continua funcionando sem armazenamento.
        }
    }

    let language = getPreference("cf-language", "pt") === "en" ? "en" : "pt";

    function text(pt, en) {
        return language === "en" ? en : pt;
    }

    function translate() {
        document.documentElement.lang = text("pt-BR", "en");
        document.title = text(document.body.dataset.titlePt, document.body.dataset.titleEn) + " | CF Studio";

        document.querySelectorAll("[data-pt][data-en]").forEach(element => {
            element.textContent = text(element.dataset.pt, element.dataset.en);
        });

        document.querySelectorAll("[data-placeholder-pt]").forEach(element => {
            element.placeholder = text(element.dataset.placeholderPt, element.dataset.placeholderEn);
        });

        document.querySelectorAll("[data-alt-pt]").forEach(element => {
            element.alt = text(element.dataset.altPt, element.dataset.altEn);
        });

        document.querySelectorAll("iframe[data-title-pt]").forEach(element => {
            element.title = text(element.dataset.titlePt, element.dataset.titleEn);
        });

        document.querySelectorAll("[data-aria-pt]").forEach(element => {
            element.setAttribute("aria-label", text(element.dataset.ariaPt, element.dataset.ariaEn));
        });

        const button = document.querySelector("#lang");
        if (button) {
            button.textContent = text("EN", "PT");
            button.setAttribute("aria-label", text("Mudar para inglês", "Switch to Portuguese"));
        }

        document.dispatchEvent(new CustomEvent("cf:language"));
    }

    window.CFStudio = {
        text,
        getPreference,
        savePreference,
        get language() {
            return language;
        },
        translate
    };

    document.querySelector("#lang")?.addEventListener("click", () => {
        language = language === "pt" ? "en" : "pt";
        savePreference("cf-language", language);
        translate();
    });

    translate();
})();
