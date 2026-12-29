self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));
// Sem estratégia de cache por enquanto: só existe para satisfazer o critério
// de instalabilidade de PWA. Deixa toda requisição seguir direto pra rede.
self.addEventListener("fetch", () => {});
