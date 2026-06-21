import { createRouter, createWebHashHistory } from "vue-router";

import Head from "@views/Head.vue";
import Torso from "@views/Torso.vue";
import LowerBody from "@views/LowerBody.vue";
import Accessories from "@views/Accessories.vue";

const routes = [
  { path: "/", name: "Head", component: Head },
  { path: "/Torso", name: "Torso", component: Torso },
  { path: "/LowerBody", name: "LowerBody", component: LowerBody },
  { path: "/Accessories", name: "Accessories", component: Accessories },
];

const router = createRouter({
  history: createWebHashHistory(),
  routes,
});

export default router;
