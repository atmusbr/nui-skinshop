import { defineStore } from "pinia";
import fetchNui from "@utils/fetchNui";

/**
 * Store do skinshop (Atmus). Mantém a lista de componentes de roupa, o tema
 * (cores via getter `styles`, aplicadas no elemento) e os callbacks NUI.
 */
export const useSettingsStore = defineStore("settings", {
  state: () => ({
    display: false,
    cameraBlocked: false,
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
    ]
  }),

  getters: {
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

    async changeCamera(value) {
      if (this.cameraBlocked || this.camera === value) return;
      this.cameraBlocked = true;
      try {
        const result = await fetchNui("Setup", { value });
        if (result !== "Busy") this.camera = value;
      } catch (error) {
        console.error("Falha ao trocar câmera", error);
      } finally {
        this.cameraBlocked = false;
      }
    },

    rotate(direction) {
      if (!this.display || this.cameraBlocked) return;
      fetchNui("Rotate", { direction }).catch((error) => {
        console.error("Falha ao mover câmera", error);
      });
    },

    handsUp() {
      fetchNui("HandsUp");
    },
  },
});
