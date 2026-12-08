export const VIEW_W = 320
export const VIEW_H = 168
export const FINISH = 739
export const ROOFS = [
  { start: 0, end: 174, y: 128 },
  { start: 201, end: 351, y: 121 },
  { start: 381, end: 520, y: 126 },
  { start: 550, end: 784, y: 120 },
] as const
const SPEED = 64
const GRAVITY = 550
export type Courier = { x: number; y: number; vy: number; roof: number; grounded: boolean; grace: number; buffer: number; time: number; flash: number; delivered: boolean }
export function newCourier(): Courier {
  return { x:43, y:ROOFS[0].y, vy:0, roof:0, grounded:true, grace:.12, buffer:0, time:0, flash:0, delivered:false }
}
export function queueJump(s: Courier) { if (!s.delivered) s.buffer = .13 }
export function nearGap(s: Courier) { return s.grounded && s.roof < ROOFS.length - 1 && ROOFS[s.roof].end - s.x < 29 }
export function advanceCourier(s: Courier, dt: number): 'none' | 'recover' | 'deliver' {
  if (s.delivered) return 'none'
  s.time += dt
  s.flash = Math.max(0,s.flash-dt)
  const before = s.y
  if (s.grounded) s.grace = .12
  else s.grace = Math.max(0, s.grace - dt)
  if (s.buffer > 0 && (s.grounded || s.grace > 0)) {
    s.vy = -280
    s.grounded = false
    s.grace = 0
    s.buffer = 0
  } else s.buffer = Math.max(0, s.buffer - dt)
  s.x += SPEED * dt
  if (s.grounded && s.x > ROOFS[s.roof].end) s.grounded = false
  if (!s.grounded) {
    s.vy += GRAVITY * dt
    s.y += s.vy * dt
    if (s.vy >= 0) {
      const floor = ROOFS.findIndex(roof => s.x >= roof.start && s.x <= roof.end && before <= roof.y + .001 && s.y >= roof.y)
      if (floor !== -1) {
        s.y = ROOFS[floor].y
        s.roof = floor
        s.grounded = true
        s.vy = 0
      }
    }
  }
  if (s.y > VIEW_H + 17) {
    const roof = ROOFS[s.roof]
    s.x = roof.end - 62
    s.y = roof.y
    s.vy = 0
    s.grounded = true
    s.grace = .12
    s.buffer = 0
    s.flash = .48
    return 'recover'
  }
  if (s.x >= FINISH && s.grounded) {
    s.delivered = true
    return 'deliver'
  }
  return 'none'
}
