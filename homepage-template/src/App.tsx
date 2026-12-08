import { FooterColumn } from "@/components/ui/footer-column"
import { placeDsaCards } from "./place-dsa-cards"
import GlyphFanMotionTemplate from "@/components/ui/glyph-fan-motion-template"

export default function GlyphFanMotionTemplateDemo() {
  return <GlyphFanMotionTemplate footer={<FooterColumn />} interviewFocus arcade={new URLSearchParams(location.search).get("console") !== "classic"} cards={placeDsaCards} headlineRows={[
    ["Where curiosity", "becomes logic"],
    ["and logic", "becomes limitless."],
  ]} />
}
