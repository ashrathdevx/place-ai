import { useEffect, useRef, useState } from "react"
import { attachGlassNavigation, placeNavigation } from "../../assets/glass-navigation.js"
import "../../assets/glass-navigation.css"
import "./place-home-navigation.css"

export default function PlaceHomeNavigation() {
  const links = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const [open,setOpen] = useState(false)
  useEffect(() => {
    if (links.current) return attachGlassNavigation(links.current)
  },[])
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
      <div ref={links} className={"gf-place-links tubelight-nav" + (open ? " is-open" : "")} id="gf-place-links">
        {placeNavigation.map(([href,label]) => <a key={href} href={href}>{label}</a>)}
      </div>
    </div>
  )
}
