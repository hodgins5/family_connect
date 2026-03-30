import { useState, useEffect } from 'react'
import { db } from '../firebase/config'
import {
  collection, addDoc, deleteDoc, updateDoc,
  doc, onSnapshot, query, orderBy, Timestamp
} from 'firebase/firestore'
import { MEMBER_COLORS, MEMBER_AVATARS, FAMILY_MEMBERS } from '../App'

export default function TodoList({ currentUser, compact }) {
  const [todos,     setTodos]     = useState([])
  const [newText,   setNewText]   = useState('')
  const [filter,    setFilter]    = useState('all')  // 'all' | member name | 'mine'
  const [loading,   setLoading]   = useState(true)

  useEffect(() => {
    const q = query(collection(db, 'todos'), orderBy('createdAt', 'desc'))
    const unsub = onSnapshot(q, snap => {
      setTodos(snap.docs.map(d => ({ id: d.id, ...d.data() })))
      setLoading(false)
    })
    return unsub
  }, [])

  async function addTodo(e) {
    e.preventDefault()
    if (!newText.trim()) return
    await addDoc(collection(db, 'todos'), {
      text:       newText.trim(),
      completed:  false,
      createdBy:  currentUser,
      assignedTo: filter === 'mine' || filter === 'all' ? currentUser : filter,
      createdAt:  Timestamp.now(),
    })
    setNewText('')
  }

  async function toggleTodo(id, completed) {
    await updateDoc(doc(db, 'todos', id), { completed: !completed })
  }

  async function deleteTodo(id) {
    await deleteDoc(doc(db, 'todos', id))
  }

  const filtered = todos.filter(t => {
    if (filter === 'all')  return true
    if (filter === 'mine') return t.assignedTo === currentUser
    return t.assignedTo === filter
  })

  // In compact mode, show only incomplete todos assigned to current user (max 5)
  const displayed = compact
    ? todos.filter(t => !t.completed && t.assignedTo === currentUser).slice(0, 5)
    : filtered

  const filterOptions = [
    { id: 'all',  label: 'All' },
    { id: 'mine', label: 'Mine' },
    ...FAMILY_MEMBERS.map(m => ({ id: m, label: `${MEMBER_AVATARS[m]} ${m}` })),
  ]

  return (
    <div>
      <div className="compact-title">✅ To-Do List</div>

      {!compact && (
        <>
          {/* Filter tabs */}
          <div className="todo-filters">
            {filterOptions.map(opt => (
              <button
                key={opt.id}
                className={`filter-btn ${filter === opt.id ? 'active' : ''}`}
                onClick={() => setFilter(opt.id)}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Add todo form */}
          <form className="todo-add-form" onSubmit={addTodo}>
            <input
              className="todo-input"
              type="text"
              placeholder={`Add a to-do${filter !== 'all' && filter !== 'mine' ? ` for ${filter}` : ''}…`}
              value={newText}
              onChange={e => setNewText(e.target.value)}
            />
            <button type="submit" className="todo-add-btn">Add</button>
          </form>
        </>
      )}

      {compact && (
        <form className="todo-add-form" onSubmit={addTodo} style={{ marginBottom: '0.75rem' }}>
          <input
            className="todo-input"
            type="text"
            placeholder="Add a to-do for myself…"
            value={newText}
            onChange={e => setNewText(e.target.value)}
          />
          <button type="submit" className="todo-add-btn">+</button>
        </form>
      )}

      {/* Todo list */}
      {loading ? (
        <div className="todo-empty">Loading…</div>
      ) : displayed.length === 0 ? (
        <div className="todo-empty">
          {compact
            ? "No pending to-dos — you're all caught up! 🎉"
            : 'Nothing here. Add a to-do above!'}
        </div>
      ) : (
        <div className="todo-list">
          {displayed.map(todo => (
            <div
              key={todo.id}
              className={`todo-item ${todo.completed ? 'completed' : ''}`}
              style={{ '--item-color': MEMBER_COLORS[todo.assignedTo] || '#667eea' }}
            >
              {/* Checkbox */}
              <div
                className={`todo-checkbox ${todo.completed ? 'checked' : ''}`}
                onClick={() => toggleTodo(todo.id, todo.completed)}
              />

              {/* Text */}
              <span className="todo-text">{todo.text}</span>

              {/* Owner badge + delete */}
              <div className="todo-meta">
                {(!compact || todo.assignedTo !== currentUser) && (
                  <span
                    className="todo-owner"
                    style={{ background: MEMBER_COLORS[todo.assignedTo] || '#667eea' }}
                  >
                    {MEMBER_AVATARS[todo.assignedTo]} {todo.assignedTo}
                  </span>
                )}
                <button
                  className="todo-delete-btn"
                  onClick={() => deleteTodo(todo.id)}
                  title="Delete"
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {compact && todos.filter(t => !t.completed && t.assignedTo === currentUser).length > 5 && (
        <div style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center' }}>
          +{todos.filter(t => !t.completed && t.assignedTo === currentUser).length - 5} more — see full list in To-Dos tab
        </div>
      )}
    </div>
  )
}
