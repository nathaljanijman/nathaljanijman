<script setup lang="ts">
const { t } = useI18n()
const { bericht, open } = useContact()
const beelden = useRuntimeConfig().public.beelden
const q = encodeURIComponent
const keuzes = computed(() => [
  { id: 'WhatsApp', icoon: 'i-lucide-message-circle', kleur: 'text-[#25D366] bg-[#25D366]/15', to: `https://wa.me/31657591440?text=${q(`Hi Nathalja! ${bericht.value}`)}` },
  { id: 'Email', icoon: 'i-lucide-mail', kleur: 'text-[#3B7BE0] bg-[#0047AB]/20', to: `mailto:nathaljanijman@hotmail.com?subject=${q('Project aanvraag via portfolio')}&body=${q(`Hi Nathalja,\n\n${bericht.value}\n\nGroet,`)}` }
])

// Het blad op de telefoon zet de focus niet zelf in het venster
const blok = ref<HTMLElement | null>(null)
onMounted(() => setTimeout(() => {
  if (!blok.value?.contains(document.activeElement)) blok.value?.querySelector('a')?.focus({ preventScroll: true })
}, 50))
</script>

<template>
  <div ref="blok" class="p-6 sm:p-8">
    <div class="mb-6 flex items-center gap-4">
      <UChip inset color="success" size="xl" position="bottom-right">
        <UAvatar :src="`${beelden}responsive/nathalja-about-400w.webp`" alt="Nathalja" size="3xl" :ui="{ image: 'object-top' }" />
      </UChip>
      <div>
        <p class="text-lg leading-tight font-bold text-white">{{ t('modalTitle') }}</p>
        <p v-if="bericht" class="mt-1 italic text-white/70">"{{ bericht }}"</p>
      </div>
    </div>
    <a v-for="k in keuzes" :key="k.id" :href="k.to" target="_blank" rel="noopener" class="keuze" @click="open = false">
      <span class="grid size-12 shrink-0 place-items-center rounded-xl" :class="k.kleur"><UIcon :name="k.icoon" class="size-6" /></span>
      <span class="grow"><b>{{ t(`modal${k.id}Title`) }}</b><span>{{ t(`modal${k.id}Description`) }}</span><small>{{ t(`modal${k.id}Time`) }}</small></span>
      <UIcon name="i-lucide-arrow-right" class="text-white/60" />
    </a>
    <p class="mt-6 text-center italic text-white/50">{{ t('modalFooter') }}</p>
  </div>
</template>
