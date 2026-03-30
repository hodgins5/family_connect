import { useState, useEffect } from 'react'
import { db } from '../firebase/config'
import {
  collection, addDoc, deleteDoc, doc,
  onSnapshot, query, orderBy, Timestamp
} from 'firebase/firestore'
import { MEMBER_COLORS, MEMBER_AVATARS, FAMILY_MEMBERS } from '../App'

const DAYS   = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = ['January','February','March','April','May','June',
                'July','August','September','October','November','December']

function getDaysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate()
}

function getFirstDayOfMonth(year, month) {
  return new Date(year, month, 1).getDay()
}

export default function Calendar({ currentUser }) {
  const today = new Date()
  const [viewYear,  setViewYear]  = useState(today.getFullYear())
  const [viewMonth, setViewMonth] = useState(today.getMonth())
  const [events,    setEvents]    = useState([])
  const [selectedDay, setSelectedDay] = useState(null)
  const [newTitle,  setNewTitle]  = useState('')
  const [newTime,   setNewTime]   = useState('')
  const [loading,   setLoading]   = useState(true)

  useEffect(() => {
    const q = query(collection(db, 'events'), orderBy('date', 'asc'))
    const unsub = onSnapshot(q, snap => {
      setEvents(snap.docs.map(d => ({ id: d.id, ...d.data() })))
      setLoading(false)
    })
    return unsub
  }, [])

  function prevMonth() {
    if (viewMonth === 0) { setViewYear(y => y - 1); setViewMonth(11) }
    else setViewMonth(m => m - 1)
  }

  function nextMonth() {
    if (viewMonth === 11) { setViewYear(y => y + 1); setViewMonth(0) }
    else setViewMonth(m => m + 1)
  }

  async function addEvent(e) {
    e.preventDefault()
    if (!newTitle.trim() || !selectedDay) return
    const dateStr = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(selectedDay).padStart(2, '0')}`
    await addDoc(collection(db, 'events'), {
      title:     newTitle.trim(),
      date:      dateStr,
      time:      newTime,
      createdBy: currentUser,
      color:     MEMBER_COLORS[currentUser],
      createdAt: Timestamp.now(),
    })
    setNewTitle('')
    setNewTime('')
  }

  async function deleteEvent(id) {
    await deleteDoc(doc(db, 'events', id))
  }

  // Build calendar grid
  const daysInMonth  = getDaysInMonth(viewYear, viewMonth)
  const firstDay     = getFirstDayOfMonth(viewYear, viewMonth)
  const prevDays     = getDaysInMonth(viewYear, viewMonth === 0 ? 11 : viewMonth - 1)

  const cells = []
  // Previous month filler
  for (let i = firstDay - 1; i >= 0; i--) {
    cells.push({ day: prevDays - i, current: false })
  }
  // Current month
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ day: d, current: true })
  }
  // Next month filler
  const remainder = 42 - cells.length
  for (let d = 1; d <= remainder; d++) {
    cells.push({ day: d, current: false })
  }

  function eventsForDay(day) {
    if (!day.current) return []
    const dateStr = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(day.day).padStart(2, '0')}`
    return events.filter(ev => ev.date === dateStr)
  }

  function isToday(day) {
    return day.current &&
      day.day === today.getDate() &&
      viewMonth === today.getMonth() &&
      viewYear  === today.getFullYear()
  }

  const selectedDateStr = selectedDay
    ? `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(selectedDay).padStart(2, '0')}`
    : null

  const selectedEvents = selectedDay
    ? events.filter(ev => ev.date === selectedDateStr)
    : []

  // All upcoming events this month
  const monthStr = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`
  const monthEvents = events
    .filter(ev => ev.date.startsWith(monthStr))
    .sort((a, b) => a.date.localeCompare(b.date))

  return (
    <div className="card">
      {/* Calendar nav */}
      <div className="calendar-header">
        <button className="calendar-nav-btn" onClick={prevMonth}>‹</button>
        <span className="calendar-month-year">{MONTHS[viewMonth]} {viewYear}</span>
        <button className="calendar-nav-btn" onClick={nextMonth}>›</button>
      </div>

      {/* Day headers */}
      <div className="calendar-grid">
        {DAYS.map(d => (
          <div key={d} className="calendar-day-header">{d}</div>
        ))}

        {/* Day cells */}
        {cells.map((cell, idx) => {
          const dayEvents = eventsForDay(cell)
          const isSelected = cell.current && cell.day === selectedDay
          return (
            <div
              key={idx}
              className={[
                'calendar-day',
                !cell.current ? 'other-month' : '',
                isToday(cell) ? 'today' : '',
                isSelected ? 'selected' : '',
              ].join(' ')}
              onClick={() => cell.current && setSelectedDay(cell.day)}
              style={isSelected ? { background: 'rgba(102,126,234,0.15)', borderColor: '#667eea' } : {}}
            >
              <div className="day-number">{cell.day}</div>
              <div className="day-events">
                {dayEvents.slice(0, 2).map(ev => (
                  <div
                    key={ev.id}
                    className="day-event-dot"
                    style={{ background: ev.color || '#667eea' }}
                    title={ev.title}
                  >
                    {ev.title}
                  </div>
                ))}
                {dayEvents.length > 2 && (
                  <div className="day-event-dot" style={{ background: '#a0aec0' }}>
                    +{dayEvents.length - 2} more
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Events panel */}
      <div className="calendar-events-panel">
        <div className="events-panel-title">
          {selectedDay
            ? `📅 ${MONTHS[viewMonth]} ${selectedDay} — Add or view events`
            : `📅 ${MONTHS[viewMonth]} ${viewYear} Events`}
        </div>

        {/* Add event form (only when a day is selected) */}
        {selectedDay && (
          <form className="event-add-form" onSubmit={addEvent}>
            <input
              type="text"
              placeholder="Event title…"
              value={newTitle}
              onChange={e => setNewTitle(e.target.value)}
              required
            />
            <div className="event-form-row">
              <input
                type="time"
                value={newTime}
                onChange={e => setNewTime(e.target.value)}
              />
              <button type="submit" className="todo-add-btn">Add Event</button>
            </div>
          </form>
        )}

        {/* Event list */}
        {loading ? (
          <div className="todo-empty">Loading events…</div>
        ) : (
          <div className="events-list">
            {(selectedDay ? selectedEvents : monthEvents).length === 0 ? (
              <div className="todo-empty">
                {selectedDay
                  ? 'No events on this day. Add one above!'
                  : 'No events this month. Click a day to add one.'}
              </div>
            ) : (
              (selectedDay ? selectedEvents : monthEvents).map(ev => (
                <div
                  key={ev.id}
                  className="event-item"
                  style={{ borderLeftColor: ev.color || '#667eea' }}
                >
                  <div className="event-info">
                    <div className="event-title">{ev.title}</div>
                    <div className="event-meta">
                      {!selectedDay && `${ev.date} · `}
                      {ev.time && `${ev.time} · `}
                      {MEMBER_AVATARS[ev.createdBy]} {ev.createdBy}
                    </div>
                  </div>
                  {ev.createdBy === currentUser && (
                    <button
                      className="event-delete-btn"
                      onClick={() => deleteEvent(ev.id)}
                      title="Delete event"
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  )
}
