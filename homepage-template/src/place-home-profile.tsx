import { useEffect, useRef } from "react"

export default function PlaceHomeProfile() {
  const host = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const element = host.current
    if (!element) return
    let active = true
    let unmount: (() => void) | undefined
    const bundle = "/vendor/profile-dropdown.js"
    void import(/* @vite-ignore */ bundle).then(({ mountProfileDropdown }) => {
      if (active) unmount = mountProfileDropdown(element)
    }).catch(error => console.error("Could not load profile options", error))
    return () => {
      active = false
      if (unmount) queueMicrotask(unmount)
    }
  }, [])
  return <div className="gf-home-profile" data-n="7" ref={host} />
}
