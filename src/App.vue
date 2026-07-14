<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import { Swiper, SwiperSlide } from "swiper/vue";
import { FreeMode, Mousewheel } from "swiper/modules";
import "swiper/css";
import { useSettingsStore } from "@stores/settings";
import { useNuiEvent } from "@composables/useNuiEvent";

// Componentes
import ButtonCamera from "@components/ButtonCamera.vue";
import KeyCap from "@components/KeyCap.vue";

// Ícones
import Accessory from "@icons/Accessory.vue";
import Backpack from "@icons/Backpack.vue";
import Bracelet from "@icons/Bracelet.vue";
import Decal from "@icons/Decal.vue";
import Earrings from "@icons/Earrings.vue";
import Glasses from "@icons/Glasses.vue";
import Hands from "@icons/Hands.vue";
import Hat from "@icons/Hat.vue";
import Jacket from "@icons/Jacket.vue";
import Mask from "@icons/Mask.vue";
import Pants from "@icons/Pants.vue";
import Scribble from "@icons/Scribble.vue";
import Shoes from "@icons/Shoes.vue";
import Tshirt from "@icons/Tshirt.vue";
import Vest from "@icons/Vest.vue";
import Watch from "@icons/Watch.vue";
import ChevronLeft from "@icons/ChevronLeft.vue";
import ChevronRight from "@icons/ChevronRight.vue";
import { useKeyboard } from "./composables/useKeyboard";
import registerTheme from "./utils/registerTheme";
import { theme } from "./stores/theme";

const router = useRouter();
const settings = useSettingsStore();
const menuSwiper = ref(null);
const menuSpaceBetween = ref(16);
const canSlidePrev = ref(false);
const canSlideNext = ref(true);

const updateMenuSpacing = () => {
  const rootSize = Number.parseFloat(
    window.getComputedStyle(document.documentElement).fontSize,
  );
  menuSpaceBetween.value = rootSize;
  window.requestAnimationFrame(() => menuSwiper.value?.update());
};

const syncMenuState = (swiper) => {
  canSlidePrev.value = !swiper.isBeginning;
  canSlideNext.value = !swiper.isEnd;
};

const setMenuSwiper = (swiper) => {
  menuSwiper.value = swiper;
  syncMenuState(swiper);
};

const moveMenu = (direction) => {
  const swiper = menuSwiper.value;
  if (!swiper) return;
  direction < 0 ? swiper.slidePrev() : swiper.slideNext();
};

const menu = [
  { code: "hat", icon: Hat },
  { code: "mask", icon: Mask },
  { code: "glass", icon: Glasses },
  { code: "ear", icon: Earrings },
  { code: "arms", icon: Hands },
  { code: "tshirt", icon: Tshirt },
  { code: "torso", icon: Jacket },
  { code: "vest", icon: Vest },
  { code: "pants", icon: Pants },
  { code: "shoes", icon: Shoes },
  { code: "watch", icon: Watch },
  { code: "bracelet", icon: Bracelet },
  { code: "accessory", icon: Accessory },
  { code: "decals", icon: Decal },
  { code: "backpack", icon: Backpack },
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

// Payload = [selecionados, ranges, bloqueados, pedModel]
useNuiEvent("Open", (payload) => {
  const [selected, ranges, block, pedModel] = payload ?? [];

  settings.pedModel = ["mp_m_freemode_01", "mp_f_freemode_01"].includes(
    pedModel,
  )
    ? pedModel
    : "mp_m_freemode_01";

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
  updateMenuSpacing();
  window.addEventListener("resize", updateMenuSpacing);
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

onBeforeUnmount(() => {
  window.removeEventListener("resize", updateMenuSpacing);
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

    <Transition name="fade-down">
      <div
        v-if="settings.display"
        class="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3"
      >
        <div class="px-2 flex items-center gap-2 drop-shadow-light">
          <KeyCap>W</KeyCap>
          <KeyCap>A</KeyCap>
          <KeyCap>S</KeyCap>
          <KeyCap>D</KeyCap>
          <KeyCap>X</KeyCap>
        </div>
        <p class="drop-shadow-light text-sm tracking-[0.15em]">
          ROTACIONAR · MÃOS AO ALTO
        </p>
      </div>
    </Transition>

    <Transition name="fade-left">
      <div
        v-if="settings.display"
        class="absolute top-1/2 -translate-y-1/2 left-[8.5rem] pt-16 pb-10 z-50 w-[28rem] h-full flex flex-col"
      >
        <div class="min-h-0 flex-1 relative overflow-hidden">
          <router-view v-slot="{ Component }">
            <Transition name="catalog-fade-left">
              <component
                :is="Component"
                :key="$route.name"
                class="absolute top-1/2 -translate-y-1/2 left-0 w-full h-full max-h-full overflow-hidden pr-4"
              />
            </Transition>
          </router-view>
        </div>

        <div class="shrink-0 pt-4 pr-4 flex items-stretch gap-3">
          <button
            class="flex-1 rounded-md p-4 transition-colors font-medium text-reject-letter bg-reject-background hover:bg-reject-backgroundHover"
            @click="settings.cancel"
          >
            Cancelar
          </button>
          <button
            class="flex-1 rounded-md p-4 transition-colors font-medium text-accept-letter bg-accept-background hover:bg-accept-backgroundHover"
            @click="settings.save"
          >
            Salvar
          </button>
        </div>
      </div>
    </Transition>

    <Transition name="fade-left">
      <div
        v-if="settings.display"
        class="absolute top-[5.75rem] bottom-[8.5rem] left-16 z-50 w-12 flex flex-col items-center"
      >
        <button
          aria-label="Opções anteriores"
          :aria-hidden="!canSlidePrev"
          :disabled="!canSlidePrev"
          :class="[
            'size-9 shrink-0 rounded-md flex items-center justify-center bg-from/50 text-white/60 transition-[color,background-color,opacity,transform] duration-200 ease-out hover:bg-from hover:text-white',
            canSlidePrev
              ? 'opacity-100 scale-100'
              : 'opacity-0 scale-75 pointer-events-none',
          ]"
          @click="moveMenu(-1)"
        >
          <ChevronLeft class="size-5 rotate-90" />
        </button>

        <div class="my-2 min-h-0 w-full flex-1">
          <Swiper
            class="size-full"
            :modules="[Mousewheel, FreeMode]"
            direction="vertical"
            slides-per-view="auto"
            :space-between="menuSpaceBetween"
            :mousewheel="{
              forceToAxis: true,
              releaseOnEdges: true,
              sensitivity: 1,
            }"
            :free-mode="{ enabled: true, momentum: true }"
            :grab-cursor="true"
            @swiper="setMenuSwiper"
            @progress="syncMenuState"
            @slide-change="syncMenuState"
            @transition-end="syncMenuState"
          >
            <SwiperSlide
              v-for="entry in visibleMenu"
              :key="entry.code"
              class="!h-auto flex justify-center"
            >
              <ButtonCamera
                :title="entry.title"
                :to="entry.code"
                :icon="entry.icon"
              />
            </SwiperSlide>
          </Swiper>
        </div>

        <button
          aria-label="Próximas opções"
          :aria-hidden="!canSlideNext"
          :disabled="!canSlideNext"
          :class="[
            'size-9 shrink-0 rounded-md flex items-center justify-center bg-from/50 text-white/60 transition-[color,background-color,opacity,transform] duration-200 ease-out hover:bg-from hover:text-white',
            canSlideNext
              ? 'opacity-100 scale-100'
              : 'opacity-0 scale-75 pointer-events-none',
          ]"
          @click="moveMenu(1)"
        >
          <ChevronRight class="size-5 rotate-90" />
        </button>
      </div>
    </Transition>
  </div>
</template>
