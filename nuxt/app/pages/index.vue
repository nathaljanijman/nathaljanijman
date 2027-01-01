<script setup lang="ts">
const { t } = useI18n()
// Het venster wordt pas opgehaald als iemand contact wil
const { open } = useContact()
const nodig = ref(false)
watch(open, () => { nodig.value = true }, { once: true })
useSeoMeta({
  title: 'Nathalja Nijman - Product Owner & Digital Leader',
  description: () => t('heroTagline')
})
</script>

<template>
  <div>
    <SiteMenu />
    <main>
      <HeroFoto />
      <LoopbaanLijn />
      <ProjectOverzicht />
    </main>
    <LazyContactVenster v-if="nodig" />
  </div>
</template>
