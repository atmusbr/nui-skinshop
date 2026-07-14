<script setup>
import { computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useSettingsStore } from "@stores/settings";
import { useNuiEvent } from "@composables/useNuiEvent";

// Componentes
import ButtonCamera from "@components/ButtonCamera.vue";

// Ícones
import AccessoryFill from "@icons/AccessoryFill.vue";
import HeadFill from "@icons/HeadFill.vue";
import LegsFill from "@icons/LegsFill.vue";
import Scribble from "@icons/Scribble.vue";
import TorsoFill from "@icons/TorsoFill.vue";
import { useKeyboard } from "./composables/useKeyboard";
import registerTheme from "./utils/registerTheme";
import { theme } from "./stores/theme";

const router = useRouter();
const settings = useSettingsStore();

const menu = [
  { code: "hat", icon: HeadFill },
  { code: "mask", icon: HeadFill },
  { code: "glass", icon: HeadFill },
  { code: "ear", icon: HeadFill },
  { code: "arms", icon: TorsoFill },
  { code: "tshirt", icon: TorsoFill },
  { code: "torso", icon: TorsoFill },
  { code: "vest", icon: TorsoFill },
  { code: "pants", icon: LegsFill },
  { code: "shoes", icon: LegsFill },
  { code: "watch", icon: AccessoryFill },
  { code: "bracelet", icon: AccessoryFill },
  { code: "accessory", icon: AccessoryFill },
  { code: "decals", icon: AccessoryFill },
  { code: "backpack", icon: AccessoryFill },
];

const visibleMenu = computed(() =>
  menu
    .map((entry) => ({
      ...entry,
      title:
        settings.components.find((component) => component.code === entry.code)
          ?.title || entry.code,
    }))
    .filter(
      (entry) =>
        !settings.block.includes(entry.code) && settings.checkExists(entry.code),
    ),
);

// Abertura do menu vinda do client. Payload = [selecionados, ranges, bloqueados]
useNuiEvent("Open", (payload) => {
  const [selected, ranges, block] = payload ?? [];

  if (
    typeof selected === "object" &&
    Object.values(selected ?? {}).length > 0
  ) {
    for (const [code, value] of Object.entries(selected)) {
      const c = settings.components.find((x) => x.code == code);
      if (c) c.selected = value;
    }
  }

  for (const [code, value] of Object.entries(ranges ?? {})) {
    const c = settings.components.find((x) => x.code == code);
    if (c) {
      c.start = value.min;
      c.max = value.item;
      c.texture = value.texture;
      c.images = value.images ?? null;
      c.imageBase = value.imageBase ?? null;
    }
  }

  settings.block = Array.isArray(block) ? block : [];
  const firstCategory = visibleMenu.value[0];
  if (firstCategory) router.push({ name: firstCategory.code });
  settings.display = true;
});

useNuiEvent("Close", () => {
  settings.display = false;
});

useKeyboard("Escape", () => {
  settings.cancel();
});

useKeyboard("W", () => {
  settings.rotate("Top");
});
useKeyboard("A", () => {
  settings.rotate("Left");
});
useKeyboard("S", () => {
  settings.rotate("Bottom");
});
useKeyboard("D", () => {
  settings.rotate("Right");
});
useKeyboard("X", () => {
  settings.handsUp();
});

onMounted(() => {
  registerTheme({
    main: {
      rgb: true,
      fromTo: true,
      hover: true,
      grayscaleCheck: true,
      default: "#5865f2",
    },
    mainText: { rgb: true, default: "#ffffff" },
    shadow: { variable: "shadow", default: true },
    "accept-letter": { rgb: true, default: "#dcffe9" },
    "accept-background": { rgb: true, hover: true, default: "#3fa466" },
    "reject-letter": { rgb: true, default: "#ffe8e8" },
    "reject-background": { rgb: true, hover: true, default: "#ad4443" },
  });
});
</script>

<template>
  <div class="size-full flex items-center justify-center">
    <Transition name="fade">
      <div
        v-if="settings.display && theme.shadow"
        class="absolute z-0 top-0 left-0 size-full bg-default pointer-events-none"
      >
        <div class="opacity-50">
          <div
            :class="[
              'absolute -top-[34.5rem] -left-[30rem] w-[60rem] h-[60rem] opacity-40',
              theme.grayscale
                ? 'bg-shadow-circle-grayscale'
                : 'bg-shadow-circle',
            ]"
          />
          <div
            :class="[
              'absolute -top-[17.5rem] -left-[15.5rem] w-[60rem] h-[60rem] opacity-20',
              theme.grayscale
                ? 'bg-shadow-circle-grayscale'
                : 'bg-shadow-circle',
            ]"
          />
          <Scribble
            :class="[
              'absolute -bottom-[14.5rem] -right-[12rem] w-[50rem] h-[50rem] opacity-5',
              theme.grayscale ? 'text-white' : 'text-main',
            ]"
          />
          <div
            :class="[
              'absolute -bottom-[15rem] -right-[8.25rem] w-[46rem] h-[45rem] opacity-40',
              theme.grayscale
                ? 'bg-shadow-circle-grayscale'
                : 'bg-shadow-circle',
            ]"
          />
          <Scribble
            :class="[
              'absolute -bottom-[12.5rem] -right-[5.75rem] w-[36rem] h-[35rem]',
              theme.grayscale ? 'text-white opacity-50' : 'text-main',
            ]"
          />
          <div
            :class="[
              'absolute -bottom-[20.5rem] -right-[17.5rem] w-[60rem] h-[60rem] opacity-20',
              theme.grayscale
                ? 'bg-shadow-circle-grayscale'
                : 'bg-shadow-circle',
            ]"
          />
        </div>
      </div>
    </Transition>

    <Transition name="fade-down">
      <div
        v-if="settings.display"
        class="absolute bottom-10 left-16 flex flex-col items-start gap-3"
      >
        <div class="px-2 flex items-center gap-6 font-extrabold drop-shadow-light">
          <span>W</span>
          <span>A</span>
          <span>S</span>
          <span>D</span>
          <span>X</span>
        </div>
        <p class="drop-shadow-light text-sm tracking-[0.15em]">
          ROTACIONAR · MÃOS AO ALTO
        </p>
      </div>
    </Transition>

    <Transition name="fade-down">
      <div
        v-if="settings.display"
        class="absolute bottom-10 left-1/2 -translate-x-1/2 flex items-stretch gap-4"
      >
        <div class="flex items-stretch gap-4">
          <button
            class="w-40 rounded-md p-4 transition-colors font-medium text-reject-letter bg-reject-background hover:bg-reject-backgroundHover"
            @click="settings.cancel"
          >
            Cancelar
          </button>
          <button
            class="w-40 rounded-md p-4 transition-colors font-medium text-accept-letter bg-accept-background hover:bg-accept-backgroundHover"
            @click="settings.save"
          >
            Salvar
          </button>
        </div>
      </div>
    </Transition>

    <Transition name="fade-right">
      <div
        v-if="settings.display"
        class="absolute top-1/2 -translate-y-1/2 right-16 py-16 z-50 w-[28rem] h-full"
      >
        <div class="h-full relative">
          <router-view v-slot="{ Component }">
            <Transition name="fade-right">
              <component
                :is="Component"
                :key="$route.name"
                class="absolute top-1/2 -translate-y-1/2 left-0 w-full h-full max-h-full overflow-hidden pr-4"
              />
            </Transition>
          </router-view>
        </div>
      </div>
    </Transition>

    <Transition name="fade-left">
      <div
        v-if="settings.display"
        class="absolute top-1/2 -translate-y-1/2 left-16 py-16 z-50 w-64 max-h-full flex flex-col items-start gap-3 overflow-y-auto scrollbar-hide"
      >
        <ButtonCamera
          v-for="entry in visibleMenu"
          :key="entry.code"
          :title="entry.title"
          :to="entry.code"
          :icon="entry.icon"
        />
      </div>
    </Transition>
  </div>
</template>
