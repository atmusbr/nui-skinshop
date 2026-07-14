<script setup>
import { watch } from "vue";
import { vMaska } from "maska/vue";
import { useSettingsStore } from "@stores/settings";
import { theme } from "@stores/theme";

// Ícones
import ChevronLeft from "@icons/ChevronLeft.vue";
import ChevronRight from "@icons/ChevronRight.vue";

const props = defineProps({ code: { required: true } });

const settings = useSettingsStore();
const item = settings.components.find((c) => c.code == props.code);

// Mask do campo de item: aceita inteiros (com sinal) até 3 dígitos.
const maskItem = {
  mask: "N###",
  tokens: {
    N: {
      pattern: /^-?\d*$/,
      transform: (char) =>
        char.replace(/[^-\d]/g, "").replace(/(?<=-)\-+/g, ""),
      validate: (value) => /^-?\d*$/.test(value),
    },
  },
};

const incItem = () => {
  if (!(item.selected.item + 1 > item.max)) item.selected.item++;
};
const decItem = () => {
  if (!(item.selected.item - 1 < item.start)) item.selected.item--;
};
const incTexture = () => {
  if (!(item.selected.texture + 1 > item.texture)) item.selected.texture++;
};
const decTexture = () => {
  if (!(item.selected.texture - 1 < 0)) item.selected.texture--;
};

const onBlur = (event, key) => {
  if (!event.target.value) {
    event.target.value = key == "item" ? item.start : 0;
  }
  item.selected[key] = parseInt(event.target.value);
};

watch(
  () => item.selected.item,
  (val, old) => {
    val = parseInt(val);
    old = parseInt(old);
    if (old != val) {
      if (val > item.max) item.selected.item = item.max;
      item.selected.texture = 0;
      settings.update(props.code);
    }
  },
);

watch(
  () => item.selected.texture,
  (val, old) => {
    val = parseInt(val);
    old = parseInt(old);
    if (old != val) {
      if (val > item.texture) item.selected.texture = item.texture;
      settings.update(props.code);
    }
  },
);
</script>

<template>
  <div class="flex flex-col gap-3">
    <h2 class="font-semibold text-lg drop-shadow-light">{{ item.title }}</h2>
    <div>
      <div class="flex items-center justify-between text-white/50">
        <p>Modelo</p>
        <p class="text-sm">{{ item.max }}</p>
      </div>
      <div
        class="mt-1 relative w-full h-14 flex items-stretch bg-from/50 rounded-md overflow-hidden"
      >
        <div
          :class="[
            'h-0.5 w-10 absolute bottom-2.5 left-1/2 -translate-x-1/2 opacity-20',
            theme.grayscale ? 'bg-white' : 'bg-main',
          ]"
        ></div>
        <button
          :class="[
            'w-12 flex items-center justify-center',
            theme.grayscale ? 'text-white' : 'text-main',
          ]"
          @click="decItem"
        >
          <ChevronLeft class="w-6 h-6" />
        </button>
        <input
          type="text"
          class="flex-1 w-14 text-center bg-transparent"
          v-maska="maskItem"
          v-model="item.selected.item"
          @blur="onBlur($event, 'item')"
        />
        <button
          :class="[
            'w-12 flex items-center justify-center',
            theme.grayscale ? 'text-white' : 'text-main',
          ]"
          @click="incItem"
        >
          <ChevronRight class="w-6 h-6" />
        </button>
      </div>
    </div>
    <div>
      <div class="flex items-center justify-between text-white/50">
        <p>Textura</p>
        <p class="text-sm">{{ item.texture }}</p>
      </div>
      <div
        class="mt-1 relative w-full h-14 flex items-stretch bg-from/50 rounded-md overflow-hidden"
      >
        <div
          :class="[
            'h-0.5 w-10 absolute bottom-2.5 left-1/2 -translate-x-1/2 opacity-20',
            theme.grayscale ? 'bg-white' : 'bg-main',
          ]"
        ></div>
        <button
          :class="[
            'w-12 flex items-center justify-center',
            theme.grayscale ? 'text-white' : 'text-main',
          ]"
          @click="decTexture"
        >
          <ChevronLeft class="w-6 h-6" />
        </button>
        <input
          type="text"
          class="flex-1 w-14 text-center bg-transparent"
          v-maska="'####'"
          v-model="item.selected.texture"
          @blur="onBlur($event, 'texture')"
        />
        <button
          :class="[
            'w-12 flex items-center justify-center',
            theme.grayscale ? 'text-white' : 'text-main',
          ]"
          @click="incTexture"
        >
          <ChevronRight class="w-6 h-6" />
        </button>
      </div>
    </div>
  </div>
</template>
