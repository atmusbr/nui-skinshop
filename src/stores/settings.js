import { defineStore } from "pinia";
import fetchNui from "@utils/fetchNui";
import useColors from "@utils/useColors";

/**
 * Store do skinshop (Atmus). Mantém a lista de componentes de roupa, o tema
 * (cores via getter `styles`, aplicadas no elemento) e os callbacks NUI.
 */
export const useSettingsStore = defineStore("settings", {
  state: () => ({
    display: false,
    camera: "hat",
    block: [],
    components: [
      {
        code: "mask",
        title: "Máscara",
        start: 0,
        max: 190,
        texture: 2,
        selected: { item: 0, texture: 0 },
      },
      {
        code: "arms",
        title: "Mãos",
        start: 0,
        max: 190,
        texture: 0,
        selected: { item: 0, texture: 0 },
      },
      {
        code: "watch",
        title: "Relógio",
        start: 0,
        max: 41,
        texture: 0,
        selected: { item: 0, texture: 0 },
      },
      {
        code: "bracelet",
        title: "Pulseira",
        start: 0,
        max: 8,
        texture: 0,
        selected: { item: 0, texture: 0 },
      },
      {
        code: "hat",
        title: "Chapéu",
        start: 0,
        max: 153,
        texture: 0,
        selected: { item: 0, texture: 0 },
      },
      {
        code: "glass",
        title: "Óculos",
        start: 0,
        max: 34,
        texture: 0,
        selected: { item: 0, texture: 0 },
      },
      {
        code: "shoes",
        title: "Sapatos",
        start: 0,
        max: 98,
        texture: 0,
        selected: { item: 0, texture: 0 },
      },
      {
        code: "decals",
        title: "Adesivos",
        start: 0,
        max: 80,
        texture: 0,
        selected: { item: 0, texture: 0 },
      },
      {
        code: "backpack",
        title: "Mochila",
        start: 0,
        max: 89,
        texture: 0,
        selected: { item: 0, texture: 0 },
      },
      {
        code: "vest",
        title: "Colete",
        start: 0,
        max: 56,
        texture: 0,
        selected: { item: 0, texture: 0 },
      },
      {
        code: "ear",
        title: "Brincos",
        start: 0,
        max: 41,
        texture: 0,
        selected: { item: 0, texture: 0 },
      },
      {
        code: "accessory",
        title: "Acessórios",
        start: 0,
        max: 151,
        texture: 0,
        selected: { item: 0, texture: 0 },
      },
      {
        code: "tshirt",
        title: "Camiseta",
        start: 0,
        max: 178,
        texture: 0,
        selected: { item: 0, texture: 0 },
      },
      {
        code: "torso",
        title: "Jaqueta",
        start: 0,
        max: 362,
        texture: 0,
        selected: { item: 0, texture: 0 },
      },
      {
        code: "pants",
        title: "Calça",
        start: 0,
        max: 133,
        texture: 0,
        selected: { item: 0, texture: 0 },
      },
    ],
    grayscale: false,
    shadow: true,
    theme: {
      main: "120 38 255",
      mainText: "255 255 255",
      from: "8 2 18",
      to: "14 3 31",
      accept: {
        letter: "255 255 255",
        background: "44 193 74",
        "background-hover": "35 154 59",
      },
      reject: {
        letter: "255 255 255",
        background: "226 60 60",
        "background-hover": "180 48 48",
      },
    },
  }),

  getters: {
    // Achata `theme` em variáveis CSS (`--main`, `--accept-background`, ...)
    // aplicadas no painel do menu via :style.
    styles() {
      const flatten = (obj, prefix = "") => {
        const out = {};
        for (const key in obj) {
          if (!Object.prototype.hasOwnProperty.call(obj, key)) continue;
          const name = prefix ? `${prefix}-${key}` : `--${key}`;
          if (typeof obj[key] === "object") {
            Object.assign(out, flatten(obj[key], name));
          } else {
            out[name] = obj[key];
          }
        }
        return out;
      };
      return flatten(this.theme);
    },

    // Payload de roupas enviado ao client (item/texture por componente).
    data() {
      const out = {};
      for (const c of this.components) {
        out[c.code] = {
          item: parseInt(c.selected.item),
          texture: parseInt(c.selected.texture),
        };
      }
      return out;
    },
  },

  actions: {
    checkMenu(codes) {
      let result = false;
      for (const code of codes) {
        if (!this.block.includes(code) && this.checkExists(code)) result = true;
      }
      return result;
    },

    checkExists(code) {
      const c = this.components.find((x) => x.code == code);
      return !!c && c.max > -1;
    },

    async update(code) {
      const r = await fetchNui("Update", { index: code, clothes: this.data });
      if (!r) return;
      const c = this.components.find((x) => x.code == code);
      if (!c) return;
      c.texture = r[0];
      c.selected.item = r[1] !== false ? r[1] : c.selected.item;
    },

    save() {
      fetchNui("Save");
      this.display = false;
    },

    cancel() {
      fetchNui("Reset");
      this.display = false;
    },

    changeCamera(value) {
      this.camera = value;
      fetchNui("Setup", { value });
    },

    rotate(direction) {
      fetchNui("Rotate", { direction });
    },

    handsUp() {
      fetchNui("HandsUp");
    },

    // Busca o tema no resource `vrp` e deriva from/to/hover + grayscale.
    async loadTheme() {
      const { hexToRgb, rgbToHsl, hslToRgb, darkenColor } = useColors;

      const response = await fetchNui("Theme", {}, "vrp");
      if (!response) return;

      this.shadow = response.shadow;

      const baseFrom = rgbToHsl(18, 4, 2);
      const baseTo = rgbToHsl(31, 6, 3);
      const resource =
        typeof GetParentResourceName === "function"
          ? GetParentResourceName()
          : "nui-fallback";

      const fromHex = (str) => {
        const rgb = hexToRgb(str);
        return rgb ? `${rgb.r} ${rgb.g} ${rgb.b}` : null;
      };

      // main (+ override por script) → main/from/to
      let main = hexToRgb(response.main);
      const scriptMain = response.scripts?.[resource]?.main;
      if (scriptMain) {
        const o = hexToRgb(scriptMain);
        if (o) main = o;
      }
      if (main) {
        const hsl = rgbToHsl(main.r, main.g, main.b);
        const from = hslToRgb(
          hsl.h,
          hsl.s === 0 ? hsl.s : baseFrom.s,
          baseFrom.l,
        );
        const to = hslToRgb(hsl.h, hsl.s === 0 ? hsl.s : baseTo.s, baseTo.l);
        if (hsl.s === 0) this.grayscale = true;
        this.theme.main = `${main.r} ${main.g} ${main.b}`;
        this.theme.from = `${from.r} ${from.g} ${from.b}`;
        this.theme.to = `${to.r} ${to.g} ${to.b}`;
      }

      // mainText (+ override por script)
      let mainText = hexToRgb(response.mainText);
      const scriptText = response.scripts?.[resource]?.mainText;
      if (scriptText) {
        const o = hexToRgb(scriptText);
        if (o) mainText = o;
      }
      if (mainText) {
        this.theme.mainText = `${mainText.r} ${mainText.g} ${mainText.b}`;
      }

      // accept / reject (+ tom de hover escurecido 20%)
      const acceptLetter = fromHex(response.accept.letter);
      const acceptBg = hexToRgb(response.accept.background);
      const rejectLetter = fromHex(response.reject.letter);
      const rejectBg = hexToRgb(response.reject.background);

      if (acceptLetter) this.theme.accept.letter = acceptLetter;
      if (acceptBg) {
        this.theme.accept.background = `${acceptBg.r} ${acceptBg.g} ${acceptBg.b}`;
        const h = darkenColor(acceptBg.r, acceptBg.g, acceptBg.b, 20);
        this.theme.accept["background-hover"] = `${h.r} ${h.g} ${h.b}`;
      }
      if (rejectLetter) this.theme.reject.letter = rejectLetter;
      if (rejectBg) {
        this.theme.reject.background = `${rejectBg.r} ${rejectBg.g} ${rejectBg.b}`;
        const h = darkenColor(rejectBg.r, rejectBg.g, rejectBg.b, 20);
        this.theme.reject["background-hover"] = `${h.r} ${h.g} ${h.b}`;
      }
    },
  },
});
