<script setup lang="ts">
const { t, locale, locales, setLocale } = useI18n()
const { vraag } = useContact()
const actief = ref('home')
const links = computed(() => [
  { id: 'home', naam: t('navHome'), icoon: 'i-lucide-house' },
  { id: 'projects', naam: t('navProjects'), icoon: 'i-lucide-layout-grid' }
])
const talen = computed(() => locales.value.map(l => ({
  label: l.name, type: 'checkbox' as const, checked: l.code === locale.value, onSelect: () => setLocale(l.code)
})))

let io: IntersectionObserver | undefined
onMounted(() => {
  io = new IntersectionObserver(es => es.forEach((e) => { if (e.isIntersecting) actief.value = e.target.id }), { rootMargin: '-45% 0px -50%' })
  for (const l of links.value) { const el = document.getElementById(l.id); if (el) io.observe(el) }
})
onBeforeUnmount(() => io?.disconnect())
</script>

<template>
  <header class="menu">
    <nav :aria-label="locale === 'nl' ? 'Hoofdmenu' : 'Main menu'">
      <a v-for="l in links" :key="l.id" :href="`#${l.id}`" :aria-current="actief === l.id || undefined">{{ l.naam }}</a>
    </nav>
    <UDropdownMenu :items="talen" :content="{ align: 'end' }">
      <UButton variant="glas" size="sm" class="rounded-xl text-[.8rem] font-semibold" trailing-icon="i-lucide-chevron-down" :aria-label="locale === 'nl' ? 'Taal kiezen' : 'Choose language'">
        {{ locale.toUpperCase() }}
      </UButton>
    </UDropdownMenu>
    <UButton variant="merk" size="sm" class="rounded-[18px] px-4 py-2 text-[.8rem] uppercase" @click="vraag()">{{ t('navContact') }}</UButton>
  </header>

  <nav class="menu-onder" :aria-label="locale === 'nl' ? 'Menu onderaan' : 'Bottom menu'">
    <a v-for="l in links" :key="l.id" :href="`#${l.id}`" :aria-current="actief === l.id || undefined"><UIcon :name="l.icoon" />{{ l.naam }}</a>
    <button type="button" @click="vraag()"><UIcon name="i-lucide-mail" />{{ t('navContact') }}</button>
    <button type="button" @click="setLocale(locale === 'nl' ? 'en' : 'nl')"><UIcon name="i-lucide-globe" />{{ locale === 'nl' ? 'English' : 'Nederlands' }}</button>
  </nav>
</template>
