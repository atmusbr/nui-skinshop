<script setup>
import { onMounted } from "vue";
import { useSettingsStore } from "@stores/settings";
import Item from "@components/Item.vue";

const settings = useSettingsStore();

onMounted(() => settings.changeCamera("shirt"));
</script>

<template>
  <div class="flex flex-col items-stretch w-full gap-6">
    <h1 class="font-extrabold text-2xl">Torso</h1>
    <Item
      v-if="!settings.block.includes('arms') && settings.checkExists('arms')"
      code="arms"
    />
    <Item
      v-if="
        !settings.block.includes('tshirt') && settings.checkExists('tshirt')
      "
      code="tshirt"
    />
    <Item
      v-if="!settings.block.includes('torso') && settings.checkExists('torso')"
      code="torso"
    />
    <Item
      v-if="!settings.block.includes('vest') && settings.checkExists('vest')"
      code="vest"
    />
  </div>
</template>
