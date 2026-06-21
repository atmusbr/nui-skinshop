<script setup>
import { onMounted } from "vue";
import { useSettingsStore } from "@stores/settings";
import Item from "@components/Item.vue";

const settings = useSettingsStore();

onMounted(() => settings.changeCamera("hat"));
</script>

<template>
  <div class="flex flex-col items-stretch w-full gap-6">
    <h1 class="font-extrabold text-2xl">Cabeça</h1>
    <Item
      v-if="!settings.block.includes('hat') && settings.checkExists('hat')"
      code="hat"
    />
    <Item
      v-if="!settings.block.includes('mask') && settings.checkExists('mask')"
      code="mask"
    />
    <Item
      v-if="!settings.block.includes('glass') && settings.checkExists('glass')"
      code="glass"
    />
    <Item
      v-if="!settings.block.includes('ear') && settings.checkExists('ear')"
      code="ear"
    />
  </div>
</template>
