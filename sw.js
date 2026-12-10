const PREFIXO_CACHE_ESTATICOS = "painel-github-estaticos-";
const CACHE_ESTATICOS = "painel-github-estaticos-8d5a0228acd6";
const RECURSOS_ESTATICOS = [
  "./",
  "./assets/index-1fVPJbKo.css",
  "./assets/index-CW-5o4jf.js",
  "./assets/inter-cyrillic-ext-wght-normal-BOeWTOD4.woff2",
  "./assets/inter-cyrillic-wght-normal-DqGufNeO.woff2",
  "./assets/inter-greek-ext-wght-normal-DlzME5K_.woff2",
  "./assets/inter-greek-wght-normal-CkhJZR-_.woff2",
  "./assets/inter-latin-ext-wght-normal-DO1Apj_S.woff2",
  "./assets/inter-latin-wght-normal-Dx4kXJAl.woff2",
  "./assets/inter-vietnamese-wght-normal-CBcvBZtf.woff2",
  "./icon-192.png",
  "./icon-512.png",
  "./icon.svg",
  "./index.html",
  "./manifest.webmanifest",
  "./tema-init.js"
];
const CONJUNTO_ESTATICOS = new Set(RECURSOS_ESTATICOS);

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_ESTATICOS).then((cache) => cache.addAll(RECURSOS_ESTATICOS)),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((chaves) =>
        Promise.all(
          chaves
            .filter((chave) => chave !== CACHE_ESTATICOS)
            .map((chave) => caches.delete(chave)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("message", (event) => {
  const dados = event.data;
  if (!dados || typeof dados !== "object") return;

  if (dados.tipo === "ATIVAR_NOVA_VERSAO") {
    self.skipWaiting();
    return;
  }

  if (dados.tipo === "LIMPAR_CACHES_DADOS") {
    event.waitUntil(
      caches.keys().then((chaves) =>
        Promise.all(
          chaves
            .filter((chave) => !chave.startsWith(PREFIXO_CACHE_ESTATICOS))
            .map((chave) => caches.delete(chave)),
        ),
      ),
    );
  }
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.hostname === "api.github.com") return;

  const escopoUrl = new URL(self.registration.scope);
  if (!url.pathname.startsWith(escopoUrl.pathname)) return;

  const caminhoRelativo = "./" + url.pathname.slice(escopoUrl.pathname.length);
  if (caminhoRelativo === "./sw.js") return;

  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req).catch(async () => {
        const cache = await caches.open(CACHE_ESTATICOS);
        const indexUrl = new URL("./index.html", self.registration.scope).href;
        return (
          (await cache.match(indexUrl)) ||
          (await cache.match(self.registration.scope)) ||
          Response.error()
        );
      }),
    );
    return;
  }

  const ehEstatico =
    CONJUNTO_ESTATICOS.has(caminhoRelativo) || caminhoRelativo.startsWith("./assets/");
  if (!ehEstatico) {
    return;
  }

  event.respondWith(
    caches.open(CACHE_ESTATICOS).then(async (cache) => {
      const emCache = await cache.match(req);
      if (emCache) {
        return emCache;
      }
      try {
        return await fetch(req);
      } catch {
        return Response.error();
      }
    }),
  );
});
