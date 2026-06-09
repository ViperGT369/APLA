'use client'

import { useEffect, useRef } from 'react'

const QUOTES = [
  'The expert in anything was once a beginner.',
  'Learning never exhausts the mind.',
  'Every day is a chance to learn something new.',
  'Knowledge is power.',
  'Stay curious.',
  'Small steps every day lead to big results.',
  'The more you learn, the more you earn.',
  'Progress, not perfection.',
  'Invest in yourself.',
  'Your only limit is your mind.',
  'Growth begins at the edge of your comfort zone.',
  'Never stop learning.',
  'Be the student forever.',
  'Curiosity is the engine of achievement.',
  'Learn. Grow. Repeat.',
  'Today a reader, tomorrow a leader.',
  'The beautiful thing about learning is nobody can take it away from you.',
  'An investment in knowledge pays the best interest.',
  'Live as if you were to die tomorrow. Learn as if you were to live forever.',
  'It always seems impossible until it is done.',
  'Discipline is the bridge between goals and accomplishment.',
  'Dream big. Start small. Act now.',
  'Push yourself, because no one else is going to do it for you.',
  'Great things never come from comfort zones.',
]

const FONT_SIZE = 19
const ROW_HEIGHT = FONT_SIZE + 18

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  laneY: number
  text: string
  width: number
}

export default function FloatingQuotes() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animId: number
    let particles: Particle[] = []

    function resize() {
      if (!canvas) return
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }

    function buildParticles() {
      if (!canvas) return
      ctx!.font = `${FONT_SIZE}px Inter, sans-serif`

      const numRows = Math.floor(canvas.height / ROW_HEIGHT)
      particles = []

      for (let row = 0; row < numRows; row++) {
        const laneY = row * ROW_HEIGHT + ROW_HEIGHT
        const quote = QUOTES[row % QUOTES.length]
        const width = ctx!.measureText(quote).width

        particles.push({
          x: Math.random() * canvas.width,
          y: laneY,
          vx: (Math.random() > 0.5 ? 1 : -1) * (0.1 + Math.random() * 0.15),
          vy: -0.07 - Math.random() * 0.06,
          laneY,
          text: quote,
          width,
        })
      }
    }

    function draw() {
      if (!canvas || !ctx) return
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      particles.forEach((p) => {
        p.x += p.vx
        p.y += p.vy

        // Wrap horizontally
        if (p.x > canvas.width + p.width / 2) p.x = -p.width / 2
        if (p.x < -p.width / 2) p.x = canvas.width + p.width / 2

        // Drift back toward lane vertically
        const dy = p.laneY - p.y
        p.vy += dy * 0.0004
        p.vy *= 0.98

        ctx.save()
        ctx.globalAlpha = 0.22
        ctx.font = `${FONT_SIZE}px Inter, sans-serif`
        ctx.fillStyle = '#6366f1'
        ctx.fillText(p.text, p.x, p.y)
        ctx.restore()
      })

      animId = requestAnimationFrame(draw)
    }

    resize()
    buildParticles()
    draw()

    const onResize = () => { resize(); buildParticles() }
    window.addEventListener('resize', onResize)

    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      style={{ background: 'linear-gradient(135deg, #eef2ff 0%, #e0e7ff 50%, #ede9fe 100%)' }}
    />
  )
}
