<script setup lang="ts">
import en from '@nuxt/ui/runtime/locale/en.js'
import nl from '@nuxt/ui/runtime/locale/nl.js'

const { locale } = useI18n()
const kop = useLocaleHead()
useHead(() => ({
  htmlAttrs: { lang: locale.value },
  link: [{ rel: 'icon', type: 'image/png', href: 'favicon-32x32.png' }, ...(kop.value.link ?? [])],
  meta: kop.value.meta
}))
</script>

<template>
  <UApp :locale="locale === 'nl' ? nl : en">
    <NuxtPage />
  </UApp>
</template>
