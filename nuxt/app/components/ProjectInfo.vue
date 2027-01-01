<script setup lang="ts">
// De tekstkant van een kaart. Elk project gebruikt deze, ook Diskie en "Jouw project?".
defineProps<{ jaar: string, soort: string, titel: string, tekst: string, labels: string[], cijfers?: [string, string][] }>()
</script>

<template>
  <div class="flex items-center justify-between gap-3">
    <span class="text-white/50">{{ jaar }}</span>
    <UBadge variant="soort">{{ soort }}</UBadge>
  </div>
  <h3 class="text-[1.2rem] leading-[1.2] font-bold tracking-[-.02em]">{{ titel }}</h3>
  <p class="text-white/65 leading-normal">{{ tekst }}</p>
  <div v-if="cijfers?.length" class="cijfers">
    <div v-for="[getal, naam] in cijfers" :key="naam"><UIcon v-if="getal.startsWith('i-')" :name="getal" class="mb-1 inline-block size-6" /><TelCijfer v-else :eind="getal" /><span>{{ naam }}</span></div>
  </div>
  <div class="flex flex-wrap gap-2">
    <UBadge v-for="l in labels" :key="l" variant="label">{{ l }}</UBadge>
  </div>
  <div class="border-t border-white/5 pt-4 empty:hidden"><slot /></div>
</template>
