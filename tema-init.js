(function () {
  try {
    var salvo = localStorage.getItem("painel-tema");
    var tema = salvo === "claro" || salvo === "escuro" || salvo === "sistema" ? salvo : "sistema";
    var escuro =
      tema === "escuro" ||
      (tema === "sistema" &&
        window.matchMedia &&
        window.matchMedia("(prefers-color-scheme: dark)").matches);
    var efetivo = escuro ? "escuro" : "claro";
    document.documentElement.setAttribute("data-tema", tema);
    document.documentElement.setAttribute("data-tema-efetivo", efetivo);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute("content", escuro ? "#111827" : "#0D9488");
    }
  } catch (e) {}
})();
