// Nuxt zet een paar kleine scripts in de pagina zelf. De beveiligingsregels van de site
// staan dat niet toe, dus krijgt elk script een eigen vingerafdruk in _headers.
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'

const uit = new URL('../.output/public/', import.meta.url)
const vingers = new Set()
for (const f of readdirSync(uit, { recursive: true }).filter(f => f.endsWith('.html'))) {
  for (const [, attrs, code] of readFileSync(new URL(f, uit), 'utf8').matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (/\bsrc=/.test(attrs) || /application\/(ld\+)?json/.test(attrs) || !code) continue
    vingers.add(`'sha256-${createHash('sha256').update(code).digest('base64')}'`)
  }
}
const csp = `default-src 'self'; script-src 'self' ${[...vingers].join(' ')}; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self' https://wa.me`
writeFileSync(new URL('_headers', uit), `/*
  X-Frame-Options: DENY
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
  Content-Security-Policy: ${csp}

/_nuxt/*
  Cache-Control: public, max-age=31536000, immutable
`)
writeFileSync(new URL('_redirects', uit), '/ /nl 302\n')
console.log(`_headers geschreven, ${vingers.size} scripts met vingerafdruk`)
