import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import App from "./App"
import "./index.css"

const container = document.getElementById("root")!
function showHome({ focus = false } = {}) {
  createRoot(container).render(<StrictMode><App /></StrictMode>)
  if (focus) container.focus({ preventScroll: true })
}

if (location.pathname === "/" && location.hash === "#visualizer") {
  location.replace("/visualize" + location.search)
} else if (location.pathname === "/" && !location.hash &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const bundle = "/vendor/logo-intro.js"
  void import(/* @vite-ignore */ bundle).then(({ playHomeIntro }) => {
    if (!playHomeIntro(showHome)) showHome()
  }).catch(() => showHome())
} else {
  showHome()
}
