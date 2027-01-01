<script setup lang="ts">
defineProps<{ titel: string, bij: string }>()
const el = ref<HTMLElement | null>(null)
const wacht = ref(false)
onMounted(() => { wacht.value = !rustig() })
useInBeeld(el, () => { wacht.value = false })
</script>

<template>
  <div ref="el" class="sectietitel" :class="{ wacht }">
    <h2>{{ titel }}</h2>
    <p>{{ bij }}</p>
  </div>
</template>
