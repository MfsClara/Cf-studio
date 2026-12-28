"use strict";

(() => {
    const form = document.querySelector("#brief-form");
    if (!form) return;

    const { text } = window.CFStudio;
    const $ = selector => form.querySelector(selector);

    // Opções do briefing
    const SERVICES = {
     "sites": [
      "Desenvolvimento de sites",
      "Website development"
     ],
     "interfaces": [
      "Design de interfaces",
      "Interface design"
     ],
     "identity": [
      "Identidade visual",
      "Visual identity"
     ],
     "graphic": [
      "Design gráfico",
      "Graphic design"
     ],
     "thumbs": [
      "Criação de thumbnails",
      "Thumbnail creation"
     ],
     "slides": [
      "Apresentações profissionais",
      "Professional presentations"
     ],
     "social": [
      "Gestão de redes sociais",
      "Social media management"
     ],
     "video": [
      "Edição de vídeos",
      "Video editing"
     ],
     "writing": [
      "Redação de textos",
      "Copywriting and writing"
     ],
     "marketing": [
      "Marketing digital",
      "Digital marketing"
     ],
     "sheets": [
      "Organização de planilhas",
      "Spreadsheet organisation"
     ],
     "sales": [
      "Vendas e atendimento",
      "Sales and customer service"
     ],
     "assistant": [
      "Assistência virtual",
      "Virtual assistance"
     ],
     "products": [
      "Criação de produtos digitais",
      "Digital product creation"
     ],
     "gamedev": [
      "Desenvolvimento de jogos",
      "Game development"
     ],
     "qa": [
      "Testes de jogos (QA)",
      "Game testing (QA)"
     ]
    };
    const SERVICE_ALIASES = {landing:"sites",business:"sites",catalog:"sites",menu:"sites",design:"interfaces",redesign:"sites",responsive:"sites"};
    const LANGUAGES = {pt:['Português','Portuguese'],'pt-en':['Português e inglês','Portuguese and English']};
    const STYLES = {minimal:['Minimalista','Minimalist'],premium:['Premium','Premium'],modern:['Moderno','Modern'],creative:['Criativo','Creative']};
    const FEATURES = {
     "gallery": [
      "Galeria",
      "Gallery"
     ],
     "filters": [
      "Filtros e pesquisa",
      "Filters & search"
     ],
     "catalog": [
      "Catálogo",
      "Catalogue"
     ],
     "form": [
      "Formulário demonstrativo",
      "Sample form"
     ],
     "theme": [
      "Tema claro/escuro",
      "Light/dark theme"
     ],
     "motion": [
      "Animações",
      "Animations"
     ],
     "brand": [
      "Identidade visual",
      "Visual identity"
     ],
     "video": [
      "Edição de vídeo",
      "Video editing"
     ],
     "text": [
      "Textos e legendas",
      "Writing and captions"
     ],
     "sheets": [
      "Planilhas e organização",
      "Spreadsheets and organisation"
     ],
     "qa": [
      "Relatório de testes",
      "Test report"
     ],
     "prototype": [
      "Protótipo interativo",
      "Interactive prototype"
     ]
    };

    let briefGenerated = false;

    function lookup(options, key) {
        const value = options[key];
        return value ? text(value[0], value[1]) : text("Não definido", "Not specified");
    }

    function buildBrief() {
        const service = $("[name=service]").value;
        const pages = $("[name=pages]").value;
        const language = $("[name=language]").value;
        const style = $("[name=style]").value;
        const idea = $("[name=idea]").value.trim().slice(0, 600);

        const features = [...form.querySelectorAll("[name=feature]:checked")]
            .filter(control => Object.hasOwn(FEATURES, control.value))
            .map(control => lookup(FEATURES, control.value));

        return [
            "CF STUDIO — " + text("BRIEFING DEMONSTRATIVO", "SAMPLE BRIEF"),
            text("Serviço", "Service") + ": " + lookup(SERVICES, service),
            text("Entregáveis", "Deliverables") + ": " + (["1", "2-5", "6-10", "11+"].includes(pages) ? pages : text("A definir", "To be defined")),
            text("Idioma", "Language") + ": " + lookup(LANGUAGES, language),
            text("Estilo", "Style") + ": " + lookup(STYLES, style),
            text("Recursos e conteúdos", "Features and content") + ": " + (features.length ? features.join(", ") : text("A definir", "To be defined")),
            text("Ideia", "Idea") + ": " + (idea || text("A definir", "To be defined")),
            "",
            text("Simulação. Nenhum envio ou contratação foi realizado.", "Simulation. No submission or contract was made.")
        ].join("\n");
    }

    // Briefing local, sem envio de dados
    function generateBrief() {
        $("#brief-text").value = buildBrief();
        $("#brief-result").hidden = false;
        briefGenerated = true;
    }

    let toastTimer;

    function toast(message) {
        const element = document.querySelector("#toast");
        element.textContent = message;
        element.classList.add("show");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => element.classList.remove("show"), 2700);
    }

    const serviceParam = new URLSearchParams(location.search).get("service");
    const service = Object.hasOwn(SERVICE_ALIASES, serviceParam || "") ? SERVICE_ALIASES[serviceParam] : serviceParam;
    if (Object.hasOwn(SERVICES, service || "")) $("[name=service]").value = service;

    form.addEventListener("submit", event => {
        event.preventDefault();
        generateBrief();
        $("#brief-text").focus();
        toast(text("Briefing de exemplo gerado.", "Sample brief generated."));
    });

    form.addEventListener("change", () => {
        if (briefGenerated) generateBrief();
    });

    $("[name=idea]").addEventListener("input", () => {
        if (briefGenerated) generateBrief();
    });

    document.addEventListener("cf:language", () => {
        if (briefGenerated) generateBrief();
    });

    // Copiar briefing
    $("#copy-brief").addEventListener("click", async () => {
        const field = $("#brief-text");
        try {
            await navigator.clipboard.writeText(field.value);
            toast(text("Briefing copiado.", "Brief copied."));
        } catch {
            field.focus();
            field.select();
            try {
                if (document.execCommand("copy")) {
                    toast(text("Briefing copiado.", "Brief copied."));
                    return;
                }
            } catch {
                // Se o navegador bloquear, basta copiar o texto selecionado.
            }
            toast(text("Texto selecionado. Use Ctrl+C para copiar.", "Text selected. Use Ctrl+C to copy."));
        }
    });
})();
