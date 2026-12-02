// Scroll reveals for the home page. The prerendered HTML stays fully visible;
// only blocks still below the fold are hidden, and only after JS runs, so
// search engines, no-JS visitors and reduced-motion users see everything.
const GROUPS = [
  '.brand-layout > *',
  '.brand-panorama',
  '.route-section .section-heading',
  '.route-tabs',
  '.route-layout',
  '.story-heading',
  '.story-coda',
  '.mid-cta-inner',
  '.reviews-rating',
  '.reviews-quotes > *',
  '.price-introduction',
  '.price-rates > div',
  '.faq-layout > header',
  '.faq-item',
  '.booking-heading',
  '.people-photo',
  '.people-copy',
]

export function initMotion() {
  if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.dataset.reveal = 'in'
        observer.unobserve(entry.target)
      }
    },
    { rootMargin: '0px 0px -10% 0px' },
  )
  const fold = window.innerHeight
  for (const selector of GROUPS) {
    document.querySelectorAll(selector).forEach((node, index) => {
      if (node.dataset.reveal || node.getBoundingClientRect().top < fold) return
      // Siblings in a row arrive one after another, capped so nothing waits long.
      node.style.setProperty('--reveal-delay', `${Math.min(index, 4) * 90}ms`)
      node.dataset.reveal = 'wait'
      observer.observe(node)
    })
  }
}
