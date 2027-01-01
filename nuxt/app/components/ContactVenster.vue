<script setup lang="ts">
// Op een computer een venster, op een telefoon een blad dat je omlaag kunt vegen.
// Focus, Escape en het vastzetten van de pagina regelt Nuxt UI.
const { t } = useI18n()
const { open } = useContact()
const breed = ref(true)
if (import.meta.client) {
  const m = matchMedia('(min-width: 769px)')
  breed.value = m.matches
  m.addEventListener('change', e => { breed.value = e.matches })
}
</script>

<template>
  <UModal v-if="breed" v-model:open="open" :title="t('modalTitle')" :description="t('modalFooter')" :ui="{ content: 'rounded-3xl max-w-[480px]' }">
    <template #content><ContactKeuze /></template>
  </UModal>
  <UDrawer v-else v-model:open="open" :title="t('modalTitle')" :description="t('modalFooter')">
    <template #content><ContactKeuze /></template>
  </UDrawer>
</template>
