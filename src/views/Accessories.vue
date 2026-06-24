<script setup>
import { onMounted } from "vue";
import { useSettingsStore } from "@stores/settings";
import Item from "@components/Item.vue";

const settings = useSettingsStore();

onMounted(() => settings.changeCamera("clock"));
</script>

<template>
  <div class="flex flex-col items-stretch w-full gap-6">
    <h1 class="font-extrabold text-2xl">Acessórios</h1>
    <Item
      v-if="!settings.block.includes('watch') && settings.checkExists('watch')"
      code="watch"
    />
    <Item
      v-if="
        !settings.block.includes('bracelet') && settings.checkExists('bracelet')
      "
      code="bracelet"
    />
    <Item
      v-if="
        !settings.block.includes('accessory') &&
        settings.checkExists('accessory')
      "
      code="accessory"
    />
    <Item
      v-if="
        !settings.block.includes('decals') && settings.checkExists('decals')
      "
      code="decals"
    />
    <Item
      v-if="
        !settings.block.includes('backpack') && settings.checkExists('backpack')
      "
      code="backpack"
    />
  </div>
</template>
