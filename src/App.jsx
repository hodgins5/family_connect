import { useState } from 'react'
import Weather from './components/Weather'
import Calendar from './components/Calendar'
import TodoList from './components/TodoList'
import FamilyStatus from './components/FamilyStatus'

export const FAMILY_MEMBERS = ['Grant', 'Jenna', 'Matthew', 'Rachel']

export const MEMBER_COLORS = {
  Grant:   '#4a6fa5',
  Jenna:   '#9b59b6',
  Matthew: '#27ae60',
  Rachel:  '#e67e22',
}

export const MEMBER_AVATARS = {
  Grant:   '👨',
  Jenna:   '👩',
  Matthew: '👦',
  Rachel:  '👧',
}

function App() {
  const [currentUser, setCurrentUser] = useState(null)
  const [activeTab, setActiveTab] = useState('dashboard')

  if (!currentUser) {
    return (
      <div className="welcome-screen">
        <div className="welcome-card">
          <div className="welcome-logo">🏠</div>
          <h1>Hodgins Family Connect</h1>
          <p className="welcome-subtitle">Who's checking in?</p>
          <div className="member-grid">
            {FAMILY_MEMBERS.map(member => (
              <button
                key={member}
                className="member-btn"
                style={{ '--member-color': MEMBER_COLORS[member] }}
                onClick={() => setCurrentUser(member)}
              >
                <span className="member-avatar">{MEMBER_AVATARS[member]}</span>
                <span className="member-name">{member}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-brand">
          <span className="header-icon">🏠</span>
          <span className="header-title">Hodgins Family</span>
        </div>
        <div className="header-user">
          <span
            className="user-chip"
            style={{ background: MEMBER_COLORS[currentUser] }}
          >
            {MEMBER_AVATARS[currentUser]} {currentUser}
          </span>
          <button className="switch-btn" onClick={() => setCurrentUser(null)}>
            Switch
          </button>
        </div>
      </header>

      <nav className="app-nav">
        {[
          { id: 'dashboard', label: 'Dashboard', icon: '📊' },
          { id: 'calendar',  label: 'Calendar',  icon: '📅' },
          { id: 'todos',     label: 'To-Dos',    icon: '✅' },
          { id: 'family',    label: 'Family',    icon: '👨‍👩‍👧‍👦' },
        ].map(tab => (
          <button
            key={tab.id}
            className={`nav-btn ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <span className="nav-icon">{tab.icon}</span>
            <span className="nav-label">{tab.label}</span>
          </button>
        ))}
      </nav>

      <main className="app-main">
        {activeTab === 'dashboard' && (
          <div className="dashboard">
            <div className="dashboard-row dashboard-top">
              <div className="dashboard-card">
                <Weather />
              </div>
              <div className="dashboard-card">
                <FamilyStatus currentUser={currentUser} compact />
              </div>
            </div>
            <div className="dashboard-row">
              <div className="dashboard-card full-width">
                <TodoList currentUser={currentUser} compact />
              </div>
            </div>
          </div>
        )}
        {activeTab === 'calendar' && (
          <div className="tab-content">
            <Calendar currentUser={currentUser} />
          </div>
        )}
        {activeTab === 'todos' && (
          <div className="tab-content">
            <TodoList currentUser={currentUser} />
          </div>
        )}
        {activeTab === 'family' && (
          <div className="tab-content">
            <FamilyStatus currentUser={currentUser} />
          </div>
        )}
      </main>
    </div>
  )
}

export default App
