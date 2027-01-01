<script setup lang="ts">
const { t } = useI18n()
const { vraag } = useContact()
const beelden = useRuntimeConfig().public.beelden
const filter = ref<'all' | Soort>('all')
const meer = ref(false)
const filters = computed(() => [['all', t('filterAll')], ['product-owner', t('filterProductOwner')], ['web', t('filterWeb')], ['entrepreneurship', t('filterEntrepreneurship')]] as const)
const past = (s: Soort) => filter.value === 'all' || filter.value === s
const eerst = computed(() => projecten.filter(p => past(p.soort) && !p.later))
const later = computed(() => projecten.filter(p => past(p.soort) && p.later && (filter.value !== 'all' || meer.value)))
const cijfers = (p: Project) => p.cijfers.map((c, n) => [c, t(`${p.id}Impact${n + 1}`)] as [string, string])
const maten = (p: Project) => [400, 600, 800].map(b => `${beelden}responsive/${p.beeld}-${b}w.webp ${b}w`).join(', ')

// Licht langs de rand van de kaart onder de muis
function licht(e: PointerEvent) {
  const k = (e.target as HTMLElement).closest<HTMLElement>('.kaart')
  if (!k) return
  const r = k.getBoundingClientRect()
  k.style.setProperty('--x', `${e.clientX - r.left}px`)
  k.style.setProperty('--y', `${e.clientY - r.top}px`)
}
</script>

<template>
  <section id="projects" class="projecten" @pointermove.passive="licht">
    <SectieTitel :titel="t('projectsTitle')" :bij="t('projectsSubtitle')" />

    <div class="mb-(--kop) flex flex-wrap gap-3">
      <UButton v-for="[id, naam] in filters" :key="id" variant="filter" class="px-6" :aria-pressed="filter === id" @click="filter = id">{{ naam }}</UButton>
      <UButton variant="merk" class="-rotate-2 rounded-xl px-5 min-h-11 hover:rotate-0" @click="vraag(t('filterStickerText'))">{{ t('filterStickerText') }}</UButton>
    </div>

    <!-- Kaarten schuiven vanzelf naar hun nieuwe plek: dat doet Vue, zonder eigen rekenwerk -->
    <TransitionGroup name="kaarten" tag="div" class="raster">
      <DiskieKaart v-if="past('entrepreneurship')" key="diskie" />
      <UCard v-for="p in [...eerst, ...later]" :key="p.id" :style="{ order: p.later ? 2 : 0 }">
        <template #header>
          <img :srcset="maten(p)" sizes="(max-width: 1023px) 100vw, 550px" :src="`${beelden}responsive/${p.beeld}-600w.webp`" :alt="p.alt" width="800" :height="p.hoogte" loading="lazy">
        </template>
        <ProjectInfo :jaar="t(`${p.id}Year`)" :soort="t(`${p.id}Type`)" :titel="t(`${p.id}Title`)" :tekst="t(`${p.id}Description`)" :cijfers="cijfers(p)" :labels="p.labels">
          <UButton v-if="p.url" variant="tekstlink" icon="i-lucide-external-link" :to="p.url" target="_blank">{{ t('project1LinkSite') }}</UButton>
        </ProjectInfo>
      </UCard>
      <UCard v-if="filter === 'all'" key="jouw" style="order: 1">
        <template #header><div class="vraagteken"><UIcon name="i-lucide-circle-question-mark" /></div></template>
        <ProjectInfo :jaar="t('yourProjectYear')" :soort="t('yourProjectType')" :titel="t('yourProjectTitle')" :tekst="t('yourProjectDescription')" :cijfers="[['i-lucide-lightbulb', t('yourProjectImpact1')], ['i-lucide-users', t('yourProjectImpact2')]]" :labels="['Strategy', 'UX Design', 'Development', 'Consultancy']">
          <UButton variant="tekstlink" icon="i-lucide-arrow-right" @click="vraag(t('yourProjectTitle'))">{{ t('yourProjectCTA') }}</UButton>
        </ProjectInfo>
      </UCard>
    </TransitionGroup>

    <div v-if="filter === 'all'" class="mt-(--raster) text-center">
      <UButton variant="filter" class="min-h-0 py-2 px-5 text-sm uppercase tracking-[.08em]" :aria-expanded="meer" :trailing-icon="meer ? 'i-lucide-chevron-up' : 'i-lucide-chevron-down'" @click="meer = !meer">{{ t(meer ? 'showLessBtn' : 'showMoreBtn') }}</UButton>
    </div>
  </section>
</template>
