import { useEffect, useState } from 'react'
import { BUSINESS, lineMessageUrl } from '../data/business'
import { useLanguage } from '../i18n'

// Phones: the main action opens the price calculator and booking form (guests
// who send the form's summary on LINE book far more often); a smaller LINE
// link and the phone stay for guests who would rather just talk.
export default function FloatingCTA() {
  const { copy } = useLanguage()
  const [show, setShow] = useState(false)
  useEffect(() => {
    const onScroll = () => {
      const hero = document.getElementById('top')
      const booking = document.getElementById('contact')
      const atlas = document.getElementById('routes')?.getBoundingClientRect()
      const form = booking?.getBoundingClientRect()
      setShow(
        Boolean(
          hero &&
            form &&
            hero.getBoundingClientRect().bottom <= 0 &&
            // Hidden while the booking form is on screen (it has its own
            // LINE button), and back again once the guest scrolls past it.
            (form.top > window.innerHeight + 160 || form.bottom < 0) &&
            (!atlas || atlas.bottom <= 64 || atlas.top >= window.innerHeight),
        ),
      )
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])
  const phone = BUSINESS.phones[0]
  return show ? (
    <div className="floating-booking" data-analytics-location="floating_bar">
      <a className="button floating-calc" href="#contact" data-analytics-cta="floating_bar">
        {copy.contact.calc}
        <span aria-hidden="true">→</span>
      </a>
      <a className="floating-line" href={lineMessageUrl(copy.contact.hello)} target="_blank" rel="noreferrer">
        {copy.contact.chat}
      </a>
      <a className="floating-call" href={`tel:${phone.tel}`}>
        {copy.contact.call}
      </a>
    </div>
  ) : null
}
