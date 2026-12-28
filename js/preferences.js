// Tema antes do carregamento da página
document.documentElement.classList.add("js-enabled");
try {
    const theme = localStorage.getItem("cf-theme");
    const motion = localStorage.getItem("cf-motion");

    document.documentElement.dataset.theme = theme === "light" ? "light" : "dark";
    document.documentElement.dataset.motion = motion === "reduced" ? "reduced" : "normal";
} catch {
    document.documentElement.dataset.theme = "dark";
    document.documentElement.dataset.motion = "normal";
}
