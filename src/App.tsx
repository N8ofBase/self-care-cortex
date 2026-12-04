import { Link, NavLink, Navigate, Route, Routes } from 'react-router-dom'
import logo from './assets/logo.png'
import Home from './screens/Home'
import Nutrition from './screens/Nutrition'
import RecipeEditor from './screens/RecipeEditor'
import RecipeDetail from './screens/RecipeDetail'
import Exercise from './screens/Exercise'
import WorkoutPlayer from './screens/WorkoutPlayer'
import Wisdom from './screens/Wisdom'
import MeditationPlayer from './screens/MeditationPlayer'
import YourData from './screens/YourData'
import Footer from './components/Footer'
import XpToast from './components/XpToast'

const TABS = [
  { to: '/', label: 'Home', rune: '◆', cls: 'home' },
  { to: '/nutrition', label: 'Nutrition', rune: 'N', cls: 'nutrition' },
  { to: '/exercise', label: 'Exercise', rune: 'E', cls: 'exercise' },
  { to: '/wisdom', label: 'Wisdom', rune: 'W', cls: 'wisdom' },
]

export default function App() {
  return (
    <div className="shell">
      <header className="topbar">
        <img src={logo} alt="" width={32} height={32} />
        <span>Self-Care Cortex</span>
        <Link to="/data" className="topbar-link" aria-label="Your data: back up and restore">⚙</Link>
      </header>
      <main className="content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/nutrition" element={<Nutrition />} />
          <Route path="/nutrition/recipe/:id" element={<RecipeDetail />} />
          <Route path="/nutrition/new" element={<RecipeEditor />} />
          <Route path="/nutrition/edit/:id" element={<RecipeEditor />} />
          <Route path="/exercise" element={<Exercise />} />
          <Route path="/exercise/:id" element={<WorkoutPlayer />} />
          <Route path="/wisdom" element={<Wisdom />} />
          <Route path="/wisdom/:id" element={<MeditationPlayer />} />
          <Route path="/data" element={<YourData />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <Footer />
      </main>
      <XpToast />
      <nav className="tabbar" aria-label="Main">
        {TABS.map(t => (
          <NavLink key={t.to} to={t.to} end={t.to === '/'} className={`tab ${t.cls}`}>
            <span className="rune" aria-hidden="true">{t.rune}</span>
            <span>{t.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
