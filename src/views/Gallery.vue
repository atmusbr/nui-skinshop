<script setup>
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from "vue";
import { useKeyboard } from "@composables/useKeyboard";
import { useSettingsStore } from "@stores/settings";
import { theme } from "@stores/theme";

import AccessoryFill from "@icons/AccessoryFill.vue";
import HeadFill from "@icons/HeadFill.vue";
import LegsFill from "@icons/LegsFill.vue";
import TorsoFill from "@icons/TorsoFill.vue";
import ChevronLeft from "@icons/ChevronLeft.vue";
import ChevronRight from "@icons/ChevronRight.vue";

const props = defineProps({
  code: { type: String, required: true },
});

const settings = useSettingsStore();
const loading = ref(false);
const failedImages = ref(new Set());
const gridRef = ref(null);
const gridScrollTop = ref(0);
const gridHeight = ref(0);
const gridRowHeight = ref(1);
const gridRowGap = ref(0);
const GRID_COLUMNS = 4;
const OVERSCAN_ROWS = 3;
let resizeObserver = null;

const cameraByCode = {
  hat: "hat",
  mask: "hat",
  glass: "hat",
  ear: "hat",
  arms: "shirt",
  tshirt: "shirt",
  torso: "shirt",
  vest: "shirt",
  pants: "pants",
  shoes: "pants",
  watch: "clock",
  bracelet: "clock",
  accessory: "clock",
  decals: "clock",
  backpack: "clock",
};

const iconByCode = {
  hat: HeadFill,
  mask: HeadFill,
  glass: HeadFill,
  ear: HeadFill,
  arms: TorsoFill,
  tshirt: TorsoFill,
  torso: TorsoFill,
  vest: TorsoFill,
  pants: LegsFill,
  shoes: LegsFill,
  watch: AccessoryFill,
  bracelet: AccessoryFill,
  accessory: AccessoryFill,
  decals: AccessoryFill,
  backpack: AccessoryFill,
};

const item = computed(() =>
  settings.components.find((component) => component.code === props.code),
);

const models = computed(() => {
  if (!item.value) return [];
  const start = Number(item.value.start) || 0;
  const max = Number(item.value.max);
  if (!Number.isFinite(max) || max < start) return [];
  return Array.from({ length: max - start + 1 }, (_, index) => start + index);
});

const totalRows = computed(() =>
  Math.ceil(models.value.length / GRID_COLUMNS),
);

const virtualWindow = computed(() => {
  const rowHeight = Math.max(1, gridRowHeight.value);
  const startRow = Math.max(
    0,
    Math.floor(gridScrollTop.value / rowHeight) - OVERSCAN_ROWS,
  );
  const endRow = Math.min(
    totalRows.value,
    Math.ceil((gridScrollTop.value + gridHeight.value) / rowHeight) +
      OVERSCAN_ROWS,
  );

  return {
    startRow,
    endRow,
    startIndex: startRow * GRID_COLUMNS,
    endIndex: Math.min(models.value.length, endRow * GRID_COLUMNS),
  };
});

const visibleModels = computed(() =>
  models.value.slice(
    virtualWindow.value.startIndex,
    virtualWindow.value.endIndex,
  ),
);

const virtualContentStyle = computed(() => ({
  height: `${Math.max(
    0,
    totalRows.value * gridRowHeight.value - gridRowGap.value,
  )}px`,
}));

const virtualItemsStyle = computed(() => ({
  top: `${virtualWindow.value.startRow * gridRowHeight.value}px`,
}));

const textureMax = computed(() =>
  Math.max(0, Number(item.value?.texture) || 0),
);

const categoryIcon = computed(() => iconByCode[props.code] || AccessoryFill);

const imageFor = (model, texture = 0) => {
  const component = item.value;
  if (!component) return null;

  const source = component.images?.[model] ?? component.images?.[String(model)];
  if (Array.isArray(source)) return source[texture] || source[0] || null;
  if (typeof source === "string") return source;

  if (component.imageBase) {
    return `${String(component.imageBase).replace(/\/$/, "")}/${model}_${texture}.webp`;
  }
  return null;
};

const isImageAvailable = (url) => url && !failedImages.value.has(url);

const markImageFailed = (url) => {
  const next = new Set(failedImages.value);
  next.add(url);
  failedImages.value = next;
};

const selectModel = async (model) => {
  if (loading.value || !item.value || item.value.selected.item === model) return;
  item.value.selected.item = model;
  item.value.selected.texture = 0;
  loading.value = true;
  try {
    await settings.update(props.code);
  } finally {
    loading.value = false;
  }
};

const selectTexture = async (texture) => {
  if (
    loading.value ||
    !item.value ||
    item.value.selected.texture === texture
  ) {
    return;
  }
  item.value.selected.texture = texture;
  loading.value = true;
  try {
    await settings.update(props.code);
  } finally {
    loading.value = false;
  }
};

const changeTexture = (direction) => {
  if (!item.value) return;
  const next = Math.min(
    textureMax.value,
    Math.max(0, item.value.selected.texture + direction),
  );
  selectTexture(next);
};

const measureGrid = () => {
  const element = gridRef.value;
  if (!element) return;

  const styles = window.getComputedStyle(element);
  const paddingLeft = Number.parseFloat(styles.paddingLeft) || 0;
  const paddingRight = Number.parseFloat(styles.paddingRight) || 0;
  const columnGap = Number.parseFloat(styles.columnGap) || 0;
  const rowGap = Number.parseFloat(styles.rowGap) || 0;
  const contentWidth = element.clientWidth - paddingLeft - paddingRight;
  const cellWidth =
    (contentWidth - columnGap * (GRID_COLUMNS - 1)) / GRID_COLUMNS;

  gridHeight.value = element.clientHeight;
  gridRowGap.value = rowGap;
  gridRowHeight.value = Math.max(1, cellWidth + rowGap);
  gridScrollTop.value = element.scrollTop;
};

const onGridScroll = (event) => {
  gridScrollTop.value = event.currentTarget.scrollTop;
};

const scrollModelIntoView = (modelIndex) => {
  const element = gridRef.value;
  if (!element || modelIndex < 0) return;

  const row = Math.floor(modelIndex / GRID_COLUMNS);
  const rowTop = row * gridRowHeight.value;
  const rowBottom = rowTop + gridRowHeight.value - gridRowGap.value;
  const viewportTop = element.scrollTop;
  const viewportBottom = viewportTop + element.clientHeight;

  if (rowTop < viewportTop) element.scrollTop = rowTop;
  else if (rowBottom > viewportBottom) {
    element.scrollTop = rowBottom - element.clientHeight;
  }
  gridScrollTop.value = element.scrollTop;
};

const navigateModels = async (offset, event) => {
  event?.preventDefault();
  if (!item.value || loading.value || models.value.length === 0) return;

  const current = models.value.indexOf(item.value.selected.item);
  const base = current === -1 ? 0 : current;
  const nextIndex = Math.min(
    models.value.length - 1,
    Math.max(0, base + offset),
  );
  const nextModel = models.value[nextIndex];
  if (nextModel === item.value.selected.item) return;

  await selectModel(nextModel);
  scrollModelIntoView(nextIndex);
};

useKeyboard("ArrowLeft", (event) => navigateModels(-1, event));
useKeyboard("ArrowRight", (event) => navigateModels(1, event));
useKeyboard("ArrowUp", (event) => navigateModels(-GRID_COLUMNS, event));
useKeyboard("ArrowDown", (event) => navigateModels(GRID_COLUMNS, event));

watch(
  () => props.code,
  (code) => {
    failedImages.value = new Set();
    settings.changeCamera(cameraByCode[code] || "hat");
  },
  { immediate: true },
);

onMounted(async () => {
  await nextTick();
  measureGrid();

  if (typeof ResizeObserver === "function") {
    resizeObserver = new ResizeObserver(measureGrid);
    resizeObserver.observe(gridRef.value);
  } else {
    window.addEventListener("resize", measureGrid);
  }

  const selectedIndex = models.value.indexOf(item.value?.selected.item);
  scrollModelIntoView(selectedIndex);
});

onBeforeUnmount(() => {
  resizeObserver?.disconnect();
  window.removeEventListener("resize", measureGrid);
});
</script>

<template>
  <div v-if="item" class="h-full min-h-0 flex flex-col gap-5">
    <header class="shrink-0 flex items-end justify-between gap-4">
      <div>
        <p class="text-sm text-white/50">Categoria</p>
        <h1 class="text-2xl font-extrabold drop-shadow-light">
          {{ item.title }}
        </h1>
      </div>
      <p class="text-sm text-white/50">{{ models.length }} modelos</p>
    </header>

    <div
      ref="gridRef"
      :class="[
        'min-h-0 flex-1 overflow-y-auto pr-2',
        theme.grayscale ? 'scrollbar-custom-grayscale' : 'scrollbar-custom',
      ]"
      @scroll="onGridScroll"
    >
      <div class="relative w-full" :style="virtualContentStyle">
        <div
          class="absolute inset-x-0 grid grid-cols-4 auto-rows-max gap-2"
          :style="virtualItemsStyle"
        >
          <button
            v-for="model in visibleModels"
            :key="model"
            :data-model="model"
            :disabled="loading"
            :aria-label="`Modelo ${model}`"
            :class="[
              'group relative aspect-square overflow-hidden rounded-md border bg-from/60 transition-all disabled:cursor-wait',
              item.selected.item === model
                ? theme.grayscale
                  ? 'border-white ring-2 ring-white'
                  : 'border-main ring-2 ring-main'
                : 'border-white/10 hover:border-white/40',
            ]"
            @click="selectModel(model)"
          >
      >
        <img
          v-if="
            isImageAvailable(
              imageFor(model, item.selected.item === model ? item.selected.texture : 0),
            )
          "
          :src="
            imageFor(model, item.selected.item === model ? item.selected.texture : 0)
          "
          :alt="`${item.title} ${model}`"
          class="absolute inset-0 size-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
          @error="
            markImageFailed(
              imageFor(model, item.selected.item === model ? item.selected.texture : 0),
            )
          "
        />
        <div
          v-else
          class="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-white/5 to-from/80"
        >
          <component
            :is="categoryIcon"
            :class="[
              'size-10 opacity-30',
              theme.grayscale ? 'text-white' : 'text-main',
            ]"
          />
        </div>

        <div
          class="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-black/90 to-transparent"
        />
        <span
          class="absolute bottom-1.5 right-2 text-sm font-semibold drop-shadow-light"
        >
          {{ model }}
        </span>
        <span
          v-if="item.selected.item === model"
          :class="[
            'absolute left-1.5 top-1.5 size-5 rounded-full flex items-center justify-center text-xs font-bold',
            theme.grayscale
              ? 'bg-white text-from'
              : 'bg-main text-mainText',
          ]"
        >
          ✓
        </span>
          </button>
        </div>
      </div>
    </div>

    <section
      class="h-12 shrink-0 flex items-center overflow-hidden rounded-md border border-white/10 bg-from/60"
    >
      <p class="pl-4 text-white/50">Textura</p>
      <div class="ml-auto h-full flex items-center">
        <button
          aria-label="Textura anterior"
          :disabled="loading || item.selected.texture <= 0"
          :class="[
            'size-12 flex items-center justify-center transition-opacity disabled:opacity-20',
            theme.grayscale ? 'text-white' : 'text-main',
          ]"
          @click="changeTexture(-1)"
        >
          <ChevronLeft class="size-5" />
        </button>
        <p class="w-16 text-center font-semibold">
          {{ item.selected.texture }} / {{ textureMax }}
        </p>
        <button
          aria-label="Próxima textura"
          :disabled="loading || item.selected.texture >= textureMax"
          :class="[
            'size-12 flex items-center justify-center transition-opacity disabled:opacity-20',
            theme.grayscale ? 'text-white' : 'text-main',
          ]"
          @click="changeTexture(1)"
        >
          <ChevronRight class="size-5" />
        </button>
      </div>
    </section>
  </div>
</template>
