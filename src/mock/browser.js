/**
 * Mock de ambiente NUI (FiveM) para rodar o skinshop no navegador durante o dev.
 *
 * Fora do jogo não existe `GetParentResourceName`, o `fetch` para
 * `https://<resource>/<callback>` não resolve, e o client nunca dispara os
 * `SendNUIMessage`. Este módulo simula tudo isso. Todo o corpo fica atrás de
 * `import.meta.env.DEV && isBrowser()`, então em produção (`vite build`) vira
 * código morto e some do bundle, e dentro do CEF do FiveM não ativa.
 */
import isBrowser from "@utils/isBrowser";

if (import.meta.env.DEV && isBrowser()) {
  const THEME_URL = "https://cdn.atmus.dev.br/theme.json";
  const BACKGROUND_URL = "https://cdn.atmus.dev.br/background-customize.jpg";
  const FAVICON_URL = "https://cdn.atmus.dev.br/favicon.png";

  // 1) Stub do resource name (usado por fetchNui/loadTheme).
  if (typeof window.GetParentResourceName !== "function") {
    window.GetParentResourceName = () => "skinshop";
  }

  // 2) Intercepta as chamadas NUI (https://<resource>/<callback>).
  const realFetch = window.fetch.bind(window);
  let themeCache = null;

  const getTheme = async () => {
    if (themeCache) return themeCache;
    try {
      const res = await realFetch(THEME_URL);
      themeCache = await res.json();
    } catch (err) {
      console.warn("[mock] falha ao buscar theme.json, usando defaults", err);
      themeCache = {};
    }
    return themeCache;
  };

  const callbacks = {
    Theme: () => getTheme(),
    // Câmera/rotação/poses — só confirmam pro client (no-op no browser).
    Setup: (body) => {
      console.log("[mock] Setup", body);
      return {};
    },
    Rotate: (body) => {
      console.log("[mock] Rotate", body);
      return {};
    },
    HandsUp: () => {
      console.log("[mock] HandsUp");
      return {};
    },
    // Troca de peça: client devolveria [qtdTexturas, indiceItem|false].
    Update: (body) => {
      console.log("[mock] Update", body);
      return [ranges[body.index]?.texture ?? 0, false];
    },
    Save: () => {
      console.log("[mock] Save");
      return {};
    },
    Reset: () => {
      console.log("[mock] Reset");
      return {};
    },
  };

  window.fetch = async (input, init) => {
    const url = typeof input === "string" ? input : (input?.url ?? "");
    const match = /^https?:\/\/(?:skinshop|vrp|nui-fallback)\/(.+)$/.exec(url);
    if (!match) return realFetch(input, init);

    const method = match[1];
    let body = {};
    try {
      if (init?.body) body = JSON.parse(init.body);
    } catch {
      /* corpo não-JSON, ignora */
    }
    const handler = callbacks[method];
    const data = handler ? await handler(body) : {};
    return new Response(JSON.stringify(data ?? {}), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  };

  // 3) Favicon + fundo (simula a cena do jogo atrás da NUI transparente).
  const applyAssets = () => {
    let icon = document.querySelector("link[rel~='icon']");
    if (!icon) {
      icon = document.createElement("link");
      icon.rel = "icon";
      document.head.appendChild(icon);
    }
    icon.href = FAVICON_URL;

    const s = document.body.style;
    s.backgroundImage = `url("${BACKGROUND_URL}")`;
    s.backgroundSize = "cover";
    s.backgroundPosition = "center";
    s.backgroundRepeat = "no-repeat";
  };
  if (document.body) applyAssets();
  else document.addEventListener("DOMContentLoaded", applyAssets);

  // 4) Helpers de teste pelo console (window.nui).
  const send = (Action, Payload) =>
    window.postMessage({ Action, Payload }, "*");

  // Ranges de exemplo p/ habilitar os componentes no menu.
  // Shape do Payload de "Open": [selecionados, ranges, bloqueados].
  const ranges = {
    hat: { min: 0, item: 999, texture: 4 },
    mask: { min: 0, item: 190, texture: 2 },
    glass: { min: 0, item: 34, texture: 0 },
    ear: { min: 0, item: 41, texture: 0 },
    arms: { min: 0, item: 190, texture: 0 },
    tshirt: { min: 0, item: 178, texture: 6 },
    torso: { min: 0, item: 362, texture: 0 },
    vest: { min: 0, item: 56, texture: 0 },
    pants: { min: 0, item: 133, texture: 8 },
    shoes: { min: 0, item: 98, texture: 0 },
    watch: { min: 0, item: 41, texture: 0 },
    bracelet: { min: 0, item: 8, texture: 0 },
    accessory: { min: 0, item: 151, texture: 0 },
    decals: { min: 0, item: 80, texture: 0 },
    backpack: { min: 0, item: 89, texture: 0 },
  };

  window.nui = {
    send,
    open: (block = [], pedModel = "mp_m_freemode_01") =>
      send("Open", [{}, ranges, block, pedModel]),
    close: () => send("Close"),
  };

  const seed = () => {
    window.nui.open();

    console.log(
      [
        "%c[mock] Helpers de teste (window.nui):",
        "  nui.open()                          // abre com o ped masculino",
        "  nui.open([], 'mp_f_freemode_01')    // abre com o ped feminino",
        "  nui.open(['hat', 'mask'])           // abre bloqueando hat/mask",
        "  nui.close()                         // fecha",
        "  nui.send('Open', [{}, ranges, [], 'mp_m_freemode_01'])",
      ].join("\n"),
      "font-weight:bold",
    );
  };

  // Espera o mount/listeners (useNuiEvent registra no onMounted).
  setTimeout(seed, 50);
}
