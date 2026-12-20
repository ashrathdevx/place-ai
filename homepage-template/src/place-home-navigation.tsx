import { useRef, useState } from "react"
import { GlowMenu } from "../../components/ui/glow-menu"
import "../../assets/glass-navigation.css"
import "./place-home-navigation.css"

export default function PlaceHomeNavigation() {
  const trigger = useRef<HTMLButtonElement>(null)
  const [open,setOpen] = useState(false)
  return (
    <div className="gf-place-nav" data-n="1" onKeyDown={event => {
      if (event.key !== "Escape" || !open) return
      setOpen(false)
      trigger.current?.focus()
    }} onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false)
    }}>
      <button ref={trigger} className="gf-place-menu" type="button" aria-expanded={open}
        aria-controls="gf-place-links" onClick={() => setOpen(!open)}>Menu</button>
      <GlowMenu className={"gf-place-links" + (open ? " is-open" : "")} id="gf-place-links" />
    </div>
  )
}
