<script setup>
import { onMounted } from "vue";
import { useSettingsStore } from "@stores/settings";
import Item from "@components/Item.vue";

const settings = useSettingsStore();

onMounted(() => settings.changeCamera("pants"));
</script>

<template>
  <div class="flex flex-col items-stretch w-full gap-6">
    <h1 class="font-extrabold text-2xl">Inferiores</h1>
    <Item
      v-if="!settings.block.includes('pants') && settings.checkExists('pants')"
      code="pants"
    />
    <Item
      v-if="!settings.block.includes('shoes') && settings.checkExists('shoes')"
      code="shoes"
    />
  </div>
</template>
