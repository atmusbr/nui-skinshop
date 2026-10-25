<script setup>
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useSettingsStore } from "@stores/settings";

const props = defineProps({
  line: { required: true },
  fill: { required: true },
  to: { required: true },
});

const route = useRoute();
const router = useRouter();
const settings = useSettingsStore();
const active = computed(() => route.name == props.to);
</script>

<template>
  <button
    type="button"
    :disabled="settings.cameraBlocked"
    :aria-busy="settings.cameraBlocked"
    @click="router.push({ name: to })"
    :class="[
      'w-16 h-16 min-w-16 min-h-16 rounded flex items-center justify-center relative transition-colors',
      active
        ? settings.grayscale
          ? 'bg-white text-black'
          : 'bg-main text-mainText'
        : settings.grayscale
          ? 'bg-from/40 text-white transition-colors hover:bg-white hover:text-black'
          : 'bg-from/40 text-main transition-colors hover:bg-main hover:text-mainText',
    ]"
  >
    <component :is="active ? fill : line" class="w-9 h-9" />
  </button>
</template>
