import { createRouter, createWebHashHistory } from "vue-router";
import Gallery from "@views/Gallery.vue";

const components = [
  "hat",
  "mask",
  "glass",
  "ear",
  "arms",
  "tshirt",
  "torso",
  "vest",
  "pants",
  "shoes",
  "watch",
  "bracelet",
  "accessory",
  "decals",
  "backpack",
];

const routes = components.map((code, index) => ({
  path: index === 0 ? "/" : `/${code}`,
  name: code,
  component: Gallery,
  props: { code },
}));

const router = createRouter({
  history: createWebHashHistory(),
  routes,
});

export default router;
