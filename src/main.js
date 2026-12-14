import './style.css'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const lenis = new Lenis()
lenis.on('scroll', ScrollTrigger.update)
gsap.ticker.add((time) => lenis.raf(time * 1000))
gsap.ticker.lagSmoothing(0)

const cursor = document.querySelector('.cursor-dot')
window.addEventListener('mousemove', (e) => {
  gsap.to(cursor, { x: e.clientX, y: e.clientY, duration: 0.15, ease: 'power2.out' })
})

const heroLines = document.querySelectorAll('.hero__title .line')
gsap.set(heroLines, { yPercent: 110 })
gsap
  .timeline({ delay: 0.2 })
  .to(heroLines, { yPercent: 0, duration: 1.1, ease: 'power4.out', stagger: 0.12 })
  .from('.hero__eyebrow', { opacity: 0, y: 16, duration: 0.7 }, 0)
  .from('.hero__sub', { opacity: 0, y: 16, duration: 0.7 }, 0.5)
  .from('.scroll-cue', { opacity: 0, duration: 0.6 }, 0.8)

gsap.utils.toArray('.section:not(.hero) [data-reveal]').forEach((el) => {
  gsap.from(el, {
    opacity: 0,
    y: 40,
    duration: 0.9,
    ease: 'power3.out',
    scrollTrigger: { trigger: el, start: 'top 85%' },
  })
})

gsap.utils.toArray('[data-split-lines]').forEach((el) => {
  gsap.fromTo(
    el,
    { opacity: 0.25 },
    {
      opacity: 1,
      ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 85%', end: 'top 45%', scrub: true },
    }
  )
})

const manifestoVideo = document.querySelector('.intro-video__media')
if (manifestoVideo) {
  const introVideoWrap = document.querySelector('[data-intro-video]')
  let targetTime = 0
  let seeking = false

  const applySeek = () => {
    seeking = false
    if (Math.abs(manifestoVideo.currentTime - targetTime) > 0.03) {
      manifestoVideo.currentTime = targetTime
    }
  }

  const initVideoScrub = () => {
    ScrollTrigger.create({
      trigger: introVideoWrap,
      start: 'top top',
      end: 'bottom top',
      scrub: true,
      onUpdate(self) {
        const duration = manifestoVideo.duration
        if (!duration) return
        targetTime = self.progress * duration
        if (!seeking) {
          seeking = true
          requestAnimationFrame(applySeek)
        }
      },
    })
  }

  // iOS Safari won't paint any video frame until playback has actually started once,
  // even if we only ever seek via currentTime. Prime it with a muted play/pause.
  const primeVideo = () => {
    const playAttempt = manifestoVideo.play()
    if (playAttempt && typeof playAttempt.then === 'function') {
      playAttempt.then(() => manifestoVideo.pause()).catch(() => {})
    }
  }

  if (manifestoVideo.readyState >= 1) {
    primeVideo()
    initVideoScrub()
  } else {
    manifestoVideo.addEventListener(
      'loadedmetadata',
      () => {
        primeVideo()
        initVideoScrub()
      },
      { once: true }
    )
  }
}

const disciplinesSection = document.querySelector('[data-disciplines]')
const chapters = gsap.utils.toArray('[data-chapter]')

ScrollTrigger.create({
  trigger: disciplinesSection,
  start: 'top top',
  end: 'bottom bottom',
  scrub: true,
  onUpdate(self) {
    const progress = self.progress
    const segment = 1 / chapters.length
    const fade = segment * 0.25

    chapters.forEach((chapter, i) => {
      const segStart = i * segment
      const segEnd = segStart + segment
      const isLast = i === chapters.length - 1
      let opacity = 0

      if (progress >= segStart && progress <= segEnd) {
        if (progress < segStart + fade) {
          opacity = (progress - segStart) / fade
        } else if (!isLast && progress > segEnd - fade) {
          opacity = (segEnd - progress) / fade
        } else {
          opacity = 1
        }
      } else if (isLast && progress > segEnd) {
        opacity = 1
      }

      gsap.set(chapter, { opacity, y: (1 - opacity) * 30 })
    })
  },
})

gsap.utils.toArray('.stat__count').forEach((el) => {
  const target = Number(el.dataset.count)
  const counter = { val: 0 }

  ScrollTrigger.create({
    trigger: el,
    start: 'top 85%',
    once: true,
    onEnter() {
      gsap.to(counter, {
        val: target,
        duration: 1.6,
        ease: 'power1.out',
        onUpdate: () => {
          el.textContent = Math.floor(counter.val)
        },
      })
    },
  })
})

const galleryItems = gsap.utils.toArray('.gallery__item')
const lightbox = document.querySelector('[data-lightbox]')
if (galleryItems.length && lightbox) {
  const lbImg = lightbox.querySelector('.lightbox__img')
  const lbCount = lightbox.querySelector('.lightbox__count')
  let current = 0
  let lastFocus = null

  gsap.from(galleryItems, {
    opacity: 0,
    y: 50,
    duration: 0.9,
    ease: 'power3.out',
    stagger: 0.06,
    scrollTrigger: { trigger: '[data-gallery]', start: 'top 80%' },
  })

  const show = (i) => {
    current = (i + galleryItems.length) % galleryItems.length
    const item = galleryItems[current]
    lbImg.src = item.dataset.full
    lbImg.alt = item.querySelector('img').alt
    lbCount.textContent = `${current + 1} / ${galleryItems.length}`
    galleryItems[(current + 1) % galleryItems.length] &&
      (new Image().src = galleryItems[(current + 1) % galleryItems.length].dataset.full)
  }

  const open = (i) => {
    lastFocus = document.activeElement
    show(i)
    lightbox.hidden = false
    requestAnimationFrame(() => lightbox.classList.add('is-open'))
    lenis.stop()
    lightbox.querySelector('.lightbox__close').focus()
  }

  const close = () => {
    lightbox.classList.remove('is-open')
    lenis.start()
    setTimeout(() => {
      lightbox.hidden = true
    }, 300)
    lastFocus && lastFocus.focus()
  }

  galleryItems.forEach((item, i) => item.addEventListener('click', () => open(i)))
  lightbox.querySelector('.lightbox__close').addEventListener('click', close)
  lightbox.querySelector('.lightbox__nav--prev').addEventListener('click', (e) => {
    e.stopPropagation()
    show(current - 1)
  })
  lightbox.querySelector('.lightbox__nav--next').addEventListener('click', (e) => {
    e.stopPropagation()
    show(current + 1)
  })
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) close()
  })
  window.addEventListener('keydown', (e) => {
    if (lightbox.hidden) return
    if (e.key === 'Escape') close()
    if (e.key === 'ArrowLeft') show(current - 1)
    if (e.key === 'ArrowRight') show(current + 1)
  })

  let touchX = null
  lightbox.addEventListener('touchstart', (e) => (touchX = e.touches[0].clientX), { passive: true })
  lightbox.addEventListener('touchend', (e) => {
    if (touchX === null) return
    const dx = e.changedTouches[0].clientX - touchX
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1))
    touchX = null
  })
}

const ctaForm =document.querySelector('.cta__form')
ctaForm.addEventListener('submit', (e) => {
  e.preventDefault()
  const phone = ctaForm.dataset.whatsapp
  const nombre = ctaForm.nombre.value.trim()
  const contacto = ctaForm.contacto.value.trim()
  const mensaje = ctaForm.mensaje.value.trim()

  const texto = [
    `Hola, soy ${nombre}.`,
    `Contacto: ${contacto}.`,
    mensaje ? `Quiero entrenar: ${mensaje}` : 'Quiero probar una clase.',
  ].join(' ')

  window.open(`https://wa.me/${phone}?text=${encodeURIComponent(texto)}`, '_blank', 'noopener,noreferrer')
})

document.querySelector('[data-year]').textContent = new Date().getFullYear()

window.addEventListener('load', () => ScrollTrigger.refresh())
