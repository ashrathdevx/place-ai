import { ArrowUp, GitFork, MessageSquare } from "lucide-react"
import "./footer-column.css"

const repo = "https://github.com/ashrathdevx/place-ai"
const team = [
  ["Sahil Sakalabhakthula","https://www.linkedin.com/in/sahil-sakalabhakthula-85b22b405/","Frontend & UI/UX Developer"],
  ["Shaik Ashrath","https://www.linkedin.com/in/synexis69/","Backend & Database Developer"],
  ["Khaleed Shaik","https://www.linkedin.com/in/khaleed-shaik-b8ab442b6/","Mentor / Innovator"],
] as const

const groups = [
  { title: "Explore", links: [["Home", "/home"], ["Algorithm Visualizer", "/visualize"], ["Learn DSA", "/learn"]] },
  { title: "Practice", links: [["DSA Problem Library", "/arena/solve"], ["Compiler", "/arena/problems/array-sum?view=laptop"]] },
  { title: "Settings", links: [["Profile Settings", "/profile/edit"]] },
  { title: "Project", links: [["About Place AI", "/landing"], ["GitHub Repository", repo], ["Report an Issue", repo + "/issues"]] },
] as const

export function FooterColumn() {
  return (
    <footer id="gf-notes" className="place-column-footer" aria-label="Place AI footer">
      <div className="place-column-inner">
        <div className="place-column-grid">
          <div className="place-column-brand">
            <a className="place-column-wordmark" href="/home" aria-label="Place AI homepage">
              <img src="/assets/place-ai-logo.png" alt="" width={36} height={36} loading="lazy" />
              <span>Place AI</span>
            </a>
            <p>See how algorithms work. Practice solving problems. Build confidence one challenge at a time.</p>
            <div className="place-column-icons">
              <a href={repo} aria-label="Place AI on GitHub"><GitFork size={19} aria-hidden="true" /></a>
              <a href={repo + "/issues"} aria-label="Report an issue on GitHub"><MessageSquare size={19} aria-hidden="true" /></a>
            </div>
          </div>
          <nav className="place-column-links" aria-label="Footer navigation">
            {groups.map(({title,links})=>(
              <div key={title}>
                <h2>{title}</h2>
                <ul>{links.map(([label,href])=><li key={href}><a href={href}>{label}</a></li>)}</ul>
              </div>
            ))}
            <div className="place-column-team">
              <h2>Team</h2>
              <ul>{team.map(([name,href,role])=>(
                <li key={href}><a href={href}>{name}</a><span className="place-column-role">{role}</span></li>
              ))}</ul>
            </div>
          </nav>
        </div>
        <div className="place-column-bottom">
          <p>© {new Date().getFullYear()} Place AI</p>
          <a href="#gf-top">Back to top <ArrowUp size={16} aria-hidden="true" /></a>
        </div>
      </div>
    </footer>
  )
}
