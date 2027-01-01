<script setup lang="ts">
const { t } = useI18n()
const toneel = ref<HTMLElement | null>(null)
const baan = ref<HTMLElement | null>(null)
const keus = ref('')
const zwaait = ref(false)
const ver = ref(1)
const tegels = [
  { naam: 'Verhaaltjes', klas: 'dk-v', zegt: 'Hier zijn verhaaltjes.', d: 'M232 48h-64a32 32 0 0 0-32 32v136a8 8 0 0 1-16 0V80a32 32 0 0 0-32-32H24a8 8 0 0 0-8 8v136a8 8 0 0 0 8 8h64a16 16 0 0 1 16 16 24 24 0 0 0 48 0 16 16 0 0 1 16-16h64a8 8 0 0 0 8-8V56a8 8 0 0 0-8-8Z' },
  { naam: 'Liedjes', klas: 'dk-l', zegt: 'Hier zijn liedjes.', d: 'M212.92 17.71a7.89 7.89 0 0 0-6.86-1.46l-128 32A8 8 0 0 0 72 56v110.1A36 36 0 1 0 88 196V102.25l112-28v59.85A36 36 0 1 0 216 164V24a8 8 0 0 0-3.08-6.29Z' }
]
const datums = ['2026-12-11', '2026-12-18', '2026-12-28', '2026-12-30']
useInBeeld(toneel, () => { zwaait.value = true }, 0.5)

function loop() {
  const r = baan.value!.getBoundingClientRect()
  const lengte = innerWidth <= 768 ? r.height : innerHeight * 0.35
  ver.value = Math.max(ver.value, Math.min(1, Math.max(0, (innerHeight * 0.85 - r.top) / lengte)))
}
onMounted(() => { if (!rustig()) { ver.value = 0; loop(); addEventListener('scroll', loop, { passive: true }) } })
onBeforeUnmount(() => removeEventListener('scroll', loop))
</script>

<template>
  <UCard class="diskie" :ui="{ body: 'p-0 sm:p-0 gap-0' }">
    <div class="dk-boven">
      <div ref="toneel" class="dk-toneel" :class="{ speelt: keus, zwaait }">
        <p class="dk-bel" aria-live="polite" lang="nl">{{ tegels.find(x => x.naam === keus)?.zegt ?? 'Hoi! Ik ben Diskie.' }}</p>
        <DiskieRobot />
        <div class="dk-tegels">
          <button v-for="x in tegels" :key="x.naam" type="button" class="dk-tegel" :class="x.klas" :aria-label="x.naam" :aria-pressed="keus === x.naam" @click="keus = keus === x.naam ? '' : x.naam">
            <svg viewBox="0 0 256 256" aria-hidden="true"><path :d="x.d" /></svg>
          </button>
        </div>
      </div>
      <div class="dk-info">
        <ProjectInfo :jaar="t('diskieYear')" :soort="t('diskieType')" :titel="t('diskieTitle')" :tekst="t('diskieDescription')" :cijfers="[['19', t('diskieImpact1')], ['2', t('diskieImpact2')]]" :labels="['SwiftUI', 'iPhone & iPad', t('diskieTag1'), 'Prototyping']">
          <UButton variant="tekstlink" icon="i-lucide-external-link" to="https://diskie.app" target="_blank">{{ t('project1LinkSite') }}</UButton>
        </ProjectInfo>
      </div>
    </div>
    <div class="dk-weg">
      <h4>{{ t('diskieRoad') }}</h4>
      <ol ref="baan" class="dk-baan" :style="{ '--p': ver }">
        <li class="dk-schijf" aria-hidden="true"><svg viewBox="68 148 64 64"><circle cx="100" cy="180" r="31" fill="#1A1440" /><path d="M100 153A27 27 0 0 0 100 207Z" fill="#7A2BB0" /><path d="M100 153A27 27 0 0 1 100 207Z" fill="#EB5A40" /><circle cx="100" cy="180" r="8" fill="#fff" /></svg></li>
        <li v-for="(d, n) in datums" :key="d" :class="{ straks: ver < n / 4 + 0.04 }">
          <time :datetime="d">{{ t(`diskieDate${n + 1}`) }}</time><b>{{ t(`diskieStep${n + 1}`) }}</b><span>{{ t(`diskieStep${n + 1}Text`) }}</span>
        </li>
      </ol>
    </div>
  </UCard>
</template>
