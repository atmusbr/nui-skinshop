<script setup>
import { useRoute } from "vue-router";
import { theme } from "@stores/theme";

defineProps({
  icon: { required: true },
  to: { required: true },
  title: { required: true },
});

const route = useRoute();
</script>

<template>
  <router-link
    :to="{ name: to }"
    class="flex items-center gap-2 group"
  >
    <div
      :class="[
        'size-10 min-w-10 rounded-md flex items-center justify-center transition-colors',
        route.name == to
          ? theme.grayscale
            ? 'bg-white text-from'
            : 'bg-main text-mainText'
          : theme.grayscale
            ? 'bg-from/50 text-white group-hover:bg-white group-hover:text-from'
            : 'bg-from/50 text-main group-hover:bg-main group-hover:text-mainText',
      ]"
    >
      <component :is="icon" class="size-6" />
    </div>
    <p
      :class="[
        'drop-shadow-light transition-colors',
        { 'text-white/60 group-hover:text-white': route.name !== to },
      ]"
    >
      {{ title }}
    </p>
  </router-link>
</template>
