<script setup lang="ts">
const { t, locale } = useI18n()
const { vraag } = useContact()
const beelden = useRuntimeConfig().public.beelden
const tekst = ref('')
const schuif = ref(0)
const woorden = 'Nathalja Nijman'.split(' ')
const maten = [400, 800, 1200, 1920].map(b => `${beelden}responsive/nathalja-work-${b}w.webp ${b}w`).join(', ')
const nummer = (w: number, l: number) => (w ? woorden[0]!.length : 0) + l

function verstuur() {
  if (!tekst.value.trim()) return
  vraag(tekst.value.trim())
  tekst.value = ''
}
const meelopen = () => { if (scrollY < innerHeight) schuif.value = scrollY }
onMounted(() => { if (!rustig()) addEventListener('scroll', meelopen, { passive: true }) })
onBeforeUnmount(() => removeEventListener('scroll', meelopen))
</script>

<template>
  <section id="home" class="hero">
    <div class="hero-foto" :style="{ translate: `0 ${schuif * 0.3}px` }">
      <img :srcset="maten" sizes="100vw" :src="`${beelden}responsive/nathalja-work-800w.webp`" alt="Nathalja Nijman" width="1920" height="2692" fetchpriority="high">
    </div>
    <div class="hero-naam">
      <h1 aria-label="Nathalja Nijman">
        <template v-for="(woord, w) in woorden" :key="w">{{ w ? ' ' : '' }}<span aria-hidden="true"><span v-for="(l, n) in woord" :key="n" class="lt" :style="{ '--i': nummer(w, n) }">{{ l }}</span></span></template>
      </h1>
      <p>{{ t('heroTagline') }}</p>
    </div>
    <form class="hero-vraag" @submit.prevent="verstuur">
      <UInput
        v-model="tekst" :placeholder="t('heroInputPlaceholder')" :aria-label="t('heroInputPlaceholder')" :maxlength="500" autocomplete="off" class="w-full"
        :ui="{ base: 'h-14 rounded-3xl bg-white/95 text-[#333] placeholder:text-black/60 ps-6 pe-16 text-base ring-white/20 focus-visible:ring-[#0066FF]', trailing: 'pe-1.5' }"
      >
        <template #trailing>
          <UButton type="submit" variant="merk" icon="i-lucide-send" class="size-11 rounded-full justify-center" :aria-label="locale === 'nl' ? 'Verstuur' : 'Send'" />
        </template>
      </UInput>
      <div class="hero-ideeen">
        <UButton v-for="n in 3" :key="n" variant="glas" class="rounded-3xl px-5 min-h-11 text-base" @click="vraag(t(`heroSuggestion${n}`))">{{ t(`heroSuggestion${n}`) }}</UButton>
      </div>
    </form>
  </section>
</template>
