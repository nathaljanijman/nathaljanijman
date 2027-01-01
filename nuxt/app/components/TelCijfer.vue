<script setup lang="ts">
// Telt op tot het cijfer; "60M+" en "11.000+" houden hun vorm
const props = defineProps<{ eind: string }>()
const el = ref<HTMLElement | null>(null)
const toon = ref(props.eind)
useInBeeld(el, () => {
  const m = props.eind.match(/^([\d.]+)(\D*)$/)
  if (!m) return
  const doel = +m[1]!.replace(/\./g, '')
  const punt = m[1]!.includes('.')
  const start = performance.now()
  const stap = (nu: number) => {
    const t = Math.min(1, (nu - start) / 1200)
    const v = Math.round(doel * (1 - (1 - t) ** 4))
    toon.value = t < 1 ? (punt ? v.toLocaleString('nl-NL') : v) + m[2]! : props.eind
    if (t < 1) requestAnimationFrame(stap)
  }
  requestAnimationFrame(stap)
}, 0.8)
</script>

<template>
  <span ref="el" class="cijfer">{{ toon }}</span>
</template>
