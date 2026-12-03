import { NavLink, Navigate, Route, Routes } from 'react-router-dom'
import logo from './assets/logo.png'
import Today from './screens/Today'
import Eat from './screens/Eat'
import RecipeDetail from './screens/RecipeDetail'
import Move from './screens/Move'
import WorkoutPlayer from './screens/WorkoutPlayer'
import BeStill from './screens/BeStill'
import MeditationPlayer from './screens/MeditationPlayer'
import Journal from './screens/Journal'

const TABS = [
  { to: '/', label: 'Today', icon: '☀' },
  { to: '/eat', label: 'Eat', icon: '🥕' },
  { to: '/move', label: 'Move', icon: '🌿' },
  { to: '/still', label: 'Be Still', icon: '🕊' },
  { to: '/journal', label: 'Journal', icon: '✎' },
]

export default function App() {
  return (
    <div className="shell">
      <header className="topbar">
        <img src={logo} alt="" width={36} height={36} />
        <span>Self-Care Cortex</span>
      </header>
      <main className="content">
        <Routes>
          <Route path="/" element={<Today />} />
          <Route path="/eat" element={<Eat />} />
          <Route path="/eat/recipe/:id" element={<RecipeDetail />} />
          <Route path="/move" element={<Move />} />
          <Route path="/move/:id" element={<WorkoutPlayer />} />
          <Route path="/still" element={<BeStill />} />
          <Route path="/still/:id" element={<MeditationPlayer />} />
          <Route path="/journal" element={<Journal />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <nav className="tabbar" aria-label="Main">
        {TABS.map(t => (
          <NavLink key={t.to} to={t.to} end={t.to === '/'} className="tab">
            <span aria-hidden="true">{t.icon}</span>
            <span>{t.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
