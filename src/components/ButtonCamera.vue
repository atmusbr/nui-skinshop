<script setup>
import { useRoute } from "vue-router";
import { theme } from "@stores/theme";
import vTooltip from "@directives/tooltip";

defineProps({
  icon: { required: true },
  to: { required: true },
  title: { required: true },
});

const route = useRoute();
</script>

<template>
  <router-link
    v-tooltip="title"
    :to="{ name: to }"
    :aria-label="title"
    class="group"
  >
    <div
      :class="[
        'size-12 min-w-12 rounded-md flex items-center justify-center transition-colors',
        route.name == to
          ? theme.grayscale
            ? 'bg-white text-from'
            : 'bg-main text-mainText'
          : theme.grayscale
            ? 'bg-from/50 text-white group-hover:bg-white group-hover:text-from'
            : 'bg-from/50 text-main group-hover:bg-main group-hover:text-mainText',
      ]"
    >
      <component :is="icon" class="size-7" />
    </div>
  </router-link>
</template>
