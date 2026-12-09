'use client'

import { m } from 'framer-motion'

import { theme } from '@snowball/theme'

type FadeInProps = {
  children: React.ReactNode
  index?: number
}

const { animation } = theme
const hidden = { opacity: 0, y: animation.distance, filter: `blur(${animation.blur}px)` }
const shown = { opacity: 1, y: 0, filter: 'blur(0px)' }

export function FadeIn({ children, index = 0 }: FadeInProps) {
  return (
    <m.div
      initial={hidden}
      animate={shown}
      transition={{
        duration: animation.duration.base,
        ease: animation.ease,
        delay: index * animation.stagger,
      }}
    >
      {children}
    </m.div>
  )
}
