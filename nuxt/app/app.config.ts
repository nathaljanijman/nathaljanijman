// Het thema: Nuxt UI krijgt hier de stijl van de site, op een plek.
export default defineAppConfig({
  ui: {
    colors: { primary: 'kobalt', neutral: 'neutral' },
    button: {
      slots: { base: 'font-semibold cursor-pointer transition-all duration-300' },
      variants: {
        variant: {
          merk: 'text-white border border-[#0066FF]/30 bg-linear-135 from-[#0047AB] to-[#0066FF] shadow-[0_4px_15px_rgba(0,71,171,.4)] hover:brightness-115 hover:-translate-y-px',
          glas: 'text-white font-medium bg-white/10 border border-white/15 backdrop-blur-md hover:bg-white/20 hover:border-white/30 hover:-translate-y-px',
          filter: 'text-base font-medium tracking-[.02em] capitalize px-6 min-h-[45px] rounded-full border border-white/15 text-white/70 hover:border-white/40 hover:text-white aria-pressed:bg-[#0047AB]/10 aria-pressed:border-[#0047AB] aria-pressed:text-[#0047AB]',
          tekstlink: 'text-sm rounded-[3px] px-3.5 py-1.5 border border-[#0047AB]/30 text-[#0047AB] hover:bg-[#0047AB]/15'
        }
      }
    },
    badge: {
      variants: {
        variant: {
          soort: 'rounded-[3px] px-2.5 py-1 text-sm leading-[1.6] font-semibold uppercase tracking-[.05em] text-[#0047AB] border border-[#0047AB]/50',
          label: 'rounded-[3px] px-2.5 py-1 text-sm leading-[1.6] font-medium text-white/60 border border-white/10'
        }
      }
    },
    card: {
      slots: {
        root: 'kaart relative flex flex-col overflow-hidden rounded-2xl bg-[#0A0A0A] border border-white/10 ring-0 divide-y-0',
        body: 'p-6 sm:p-6 grow flex flex-col gap-4'
      }
    },
    modal: {
      slots: {
        overlay: 'bg-black/80 backdrop-blur-lg',
        content: 'bg-black ring-white/15 divide-white/10'
      }
    },
    drawer: {
      slots: { overlay: 'bg-black/70 backdrop-blur-sm', content: 'bg-black ring-white/15', handle: 'bg-white/30' }
    }
  }
})
