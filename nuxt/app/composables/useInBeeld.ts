// Roept iets een keer aan zodra het element in beeld komt. Niet bij "Verminder beweging".
export const rustig = () => matchMedia('(prefers-reduced-motion: reduce)').matches

export function useInBeeld(el: Ref<HTMLElement | null>, doe: () => void, drempel = 0.4) {
  let io: IntersectionObserver | undefined
  onMounted(() => {
    if (!el.value || rustig()) return
    io = new IntersectionObserver(([e]) => { if (e?.isIntersecting) { io?.disconnect(); doe() } }, { threshold: drempel })
    io.observe(el.value)
  })
  onBeforeUnmount(() => io?.disconnect())
}
