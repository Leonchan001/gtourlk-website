import { useEffect, useState } from 'react'
import { QuickContact } from './QuickContact'
export default function FloatingCTA() {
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
  return show ? (
    <div className="floating-booking">
      <QuickContact location="floating_bar" />
    </div>
  ) : null
}
