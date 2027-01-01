// Een project toevoegen = een regel hier en de teksten in i18n/locales
export type Soort = 'product-owner' | 'web' | 'entrepreneurship'
export interface Project { id: string, soort: Soort, beeld: string, hoogte: number, alt: string, cijfers: string[], labels: string[], url?: string, later?: boolean }

export const projecten: Project[] = [
  { id: 'project1', soort: 'product-owner', beeld: 'project-abn-amro', hoogte: 363, alt: 'ABN AMRO Website Platform', cijfers: ['60M+', '11.000+', '8'], labels: ['Tridion CMS', 'Content API', 'Agile', 'Stakeholder Management'], url: 'https://www.abnamro.nl' },
  { id: 'project5', soort: 'web', beeld: 'project-sprintplanner', hoogte: 449, alt: 'Sprint Planner Interface', cijfers: ['95%', '50+'], labels: ['Vue.js', 'Agile', 'Team Samenwerking', 'Planning'], url: 'https://sprintplanner.nl', later: true },
  { id: 'project2', soort: 'product-owner', beeld: 'project-balr', hoogte: 390, alt: 'BALR. E-Commerce Platform', cijfers: ['45%', '8'], labels: ['E-Commerce', 'CMS', 'Product Strategie', 'Internationale Rollout'], url: 'https://www.balr.com', later: true },
  { id: 'project3', soort: 'web', beeld: 'project-dhgate', hoogte: 327, alt: 'DHGate Monitor Dashboard', cijfers: ['1000+', '24/7'], labels: ['React', 'API Integratie', 'Real-time Data', 'SaaS'], url: 'https://dhgate-monitor.com', later: true },
  { id: 'project4', soort: 'entrepreneurship', beeld: 'project-slopez', hoogte: 353, alt: 'SLOPEZ Premium Ski Goggles', cijfers: ['1500+', '3'], labels: ['Brand Building', 'Influencer Marketing', 'E-Commerce', 'Ondernemerschap'], later: true }
]
