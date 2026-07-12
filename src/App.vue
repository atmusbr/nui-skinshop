<script setup>
import { onMounted } from "vue";
import { useRouter } from "vue-router";
import { useSettingsStore } from "@stores/settings";
import { useNuiEvent } from "@composables/useNuiEvent";

// Componentes
import ButtonCamera from "@components/ButtonCamera.vue";
import KeyCap from "@components/KeyCap.vue";

// Ícones
import AccessoryFill from "@icons/AccessoryFill.vue";
import AccessoryLine from "@icons/AccessoryLine.vue";
import HeadFill from "@icons/HeadFill.vue";
import HeadLine from "@icons/HeadLine.vue";
import LegsFill from "@icons/LegsFill.vue";
import LegsLine from "@icons/LegsLine.vue";
import Scribble from "@icons/Scribble.vue";
import TorsoFill from "@icons/TorsoFill.vue";
import TorsoLine from "@icons/TorsoLine.vue";
import { useKeyboard } from "./composables/useKeyboard";
import registerTheme from "./utils/registerTheme";
import { theme } from "./stores/theme";

const router = useRouter();
const settings = useSettingsStore();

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
    }
  }

  settings.changeCamera("hat");
  router.push({ name: "Head" });
  if (block && typeof block === "object" && block.length > 0) {
    settings.block = block;
  }
  settings.display = true;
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
        v-if="settings.display"
        class="absolute z-0 top-0 left-0 size-full bg-default pointer-events-none"
      >
        <div class="opacity-50">
          <Scribble
            :class="[
              'absolute -top-[25rem] -left-[17.5rem] w-[50rem] h-[50rem] opacity-5',
              theme.grayscale ? 'text-white' : 'text-main',
            ]"
          />
          <div
            :class="[
              'absolute -top-[34.5rem] -left-[30rem] w-[60rem] h-[60rem] opacity-40',
              theme.grayscale
                ? 'bg-shadow-circle-grayscale'
                : 'bg-shadow-circle',
            ]"
          ></div>
          <Scribble
            :class="[
              'absolute -top-[29.5rem] -left-[25rem] w-[50rem] h-[50rem]',
              theme.grayscale ? 'text-white opacity-50' : 'text-main',
            ]"
          />
          <div
            :class="[
              'absolute -top-[17.5rem] -left-[15.5rem] w-[60rem] h-[60rem] opacity-20',
              theme.grayscale
                ? 'bg-shadow-circle-grayscale'
                : 'bg-shadow-circle',
            ]"
          ></div>
        </div>
      </div>
    </Transition>
    <Transition name="fade">
      <div
        v-if="settings.display"
        class="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1"
      >
        <div class="flex items-center gap-2">
          <KeyCap>W</KeyCap>
          <KeyCap>A</KeyCap>
          <KeyCap>S</KeyCap>
          <KeyCap>D</KeyCap>
          <KeyCap>X</KeyCap>
        </div>
        <p class="drop-shadow-light text-sm tracking-[0.2em]">ROTACIONAR</p>
      </div>
    </Transition>
    <Transition name="fade-left">
      <div
        v-if="settings.display"
        :class="[
          'absolute z-10 top-1/2 -translate-y-1/2 left-16 w-96 py-16 flex flex-col gap-6 h-full overflow-hidden',
          { 'pointer-events-none': settings.loading },
        ]"
      >
        <div class="w-96 h-full flex flex-col items-stretch gap-7 relative">
          <div class="flex items-center gap-4 mx-auto">
            <ButtonCamera
              v-if="settings.checkMenu(['hat', 'mask', 'glass', 'ear'])"
              to="Head"
              :line="HeadLine"
              :fill="HeadFill"
            />
            <ButtonCamera
              v-if="settings.checkMenu(['arms', 'tshirt', 'torso', 'vest'])"
              to="Torso"
              :line="TorsoLine"
              :fill="TorsoFill"
            />
            <ButtonCamera
              v-if="settings.checkMenu(['pants', 'shoes'])"
              to="LowerBody"
              :line="LegsLine"
              :fill="LegsFill"
            />
            <ButtonCamera
              v-if="
                settings.checkMenu([
                  'watch',
                  'bracelet',
                  'accessory',
                  'decals',
                  'backpack',
                ])
              "
              to="Accessories"
              :line="AccessoryLine"
              :fill="AccessoryFill"
            />
          </div>

          <div class="flex-1">
            <router-view />
          </div>

          <div class="flex items-stretch h-14 gap-6">
            <button
              class="flex-1 flex items-center justify-center font-medium relative rounded transition-colors tracking-widest text-reject-letter bg-reject-background hover:bg-reject-backgroundHover"
              @click="settings.cancel"
            >
              Cancelar
            </button>
            <button
              class="flex-1 flex items-center justify-center font-medium relative rounded transition-colors tracking-widest text-accept-letter bg-accept-background hover:bg-accept-backgroundHover"
              @click="settings.save"
            >
              Salvar
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>
