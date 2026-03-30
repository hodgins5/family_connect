import { useState, useEffect } from 'react'
import { db } from '../firebase/config'
import { doc, setDoc, onSnapshot } from 'firebase/firestore'
import { FAMILY_MEMBERS, MEMBER_COLORS, MEMBER_AVATARS } from '../App'

const STATUS_EMOJIS = [
  '🏠', '🏫', '💼', '🏃', '🛒', '🍽️', '😴', '🎮',
  '📚', '⛪', '🚗', '✈️', '🏋️', '🎵', '📺', '☕',
]

const DEFAULT_STATUSES = {
  Grant:   { emoji: '💼', text: 'Status not set yet' },
  Jenna:   { emoji: '🏠', text: 'Status not set yet' },
  Matthew: { emoji: '🏫', text: 'Status not set yet' },
  Rachel:  { emoji: '🏫', text: 'Status not set yet' },
}

function timeAgo(ts) {
  if (!ts) return ''
  const secs = Math.floor((Date.now() - ts.toMillis()) / 1000)
  if (secs < 60)  return 'just now'
  if (secs < 3600) return `${Math.floor(secs / 60)}m ago`
  if (secs < 86400) return `${Math.floor(secs / 3600)}h ago`
  return `${Math.floor(secs / 86400)}d ago`
}

export default function FamilyStatus({ currentUser, compact }) {
  const [statuses,    setStatuses]    = useState({})
  const [editing,     setEditing]     = useState(false)
  const [draftText,   setDraftText]   = useState('')
  const [draftEmoji,  setDraftEmoji]  = useState('🏠')

  // Listen to each member's status doc
  useEffect(() => {
    const unsubs = FAMILY_MEMBERS.map(member => {
      return onSnapshot(doc(db, 'statuses', member), snap => {
        setStatuses(prev => ({
          ...prev,
          [member]: snap.exists() ? snap.data() : DEFAULT_STATUSES[member],
        }))
      })
    })
    return () => unsubs.forEach(u => u())
  }, [])

  function openEdit() {
    const cur = statuses[currentUser] || DEFAULT_STATUSES[currentUser]
    setDraftText(cur.text === 'Status not set yet' ? '' : cur.text)
    setDraftEmoji(cur.emoji || '🏠')
    setEditing(true)
  }

  async function saveStatus() {
    if (!draftText.trim()) return
    await setDoc(doc(db, 'statuses', currentUser), {
      emoji:     draftEmoji,
      text:      draftText.trim(),
      updatedAt: new Date(),
      updatedAtTs: { seconds: Math.floor(Date.now() / 1000), nanoseconds: 0 },
    })
    setEditing(false)
  }

  async function saveStatusFirestore() {
    if (!draftText.trim()) return
    const { Timestamp } = await import('firebase/firestore')
    await setDoc(doc(db, 'statuses', currentUser), {
      emoji:     draftEmoji,
      text:      draftText.trim(),
      updatedAt: Timestamp.now(),
    })
    setEditing(false)
  }

  return (
    <div>
      <div className="compact-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span>👨‍👩‍👧‍👦 Family Status</span>
        <button
          className="status-edit-btn"
          onClick={openEdit}
          style={{ marginBottom: 0 }}
        >
          ✏️ My Status
        </button>
      </div>

      <div className="family-status-list">
        {FAMILY_MEMBERS.map(member => {
          const status = statuses[member] || DEFAULT_STATUSES[member]
          const isMe   = member === currentUser
          return (
            <div key={member} className="status-member-card">
              <div
                className="status-avatar"
                style={{ borderColor: MEMBER_COLORS[member] }}
              >
                {status.emoji || MEMBER_AVATARS[member]}
              </div>
              <div className="status-info">
                <div className="status-name" style={{ color: MEMBER_COLORS[member] }}>
                  {member} {isMe && <span style={{ fontSize: '0.7rem', fontWeight: 400, color: 'var(--text-muted)' }}>(you)</span>}
                </div>
                <div className="status-text">{status.text || 'No status set'}</div>
                {status.updatedAt && (
                  <div className="status-time">
                    {typeof status.updatedAt.toMillis === 'function'
                      ? timeAgo(status.updatedAt)
                      : ''}
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Edit modal */}
      {editing && (
        <div className="status-modal-overlay" onClick={() => setEditing(false)}>
          <div className="status-modal" onClick={e => e.stopPropagation()}>
            <h3>✏️ Update My Status ({currentUser})</h3>

            <div className="emoji-picker">
              {STATUS_EMOJIS.map(em => (
                <span
                  key={em}
                  className={`emoji-option ${draftEmoji === em ? 'selected' : ''}`}
                  onClick={() => setDraftEmoji(em)}
                >
                  {em}
                </span>
              ))}
            </div>

            <input
              type="text"
              placeholder="What are you up to?"
              value={draftText}
              onChange={e => setDraftText(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && saveStatusFirestore()}
              autoFocus
              maxLength={80}
            />

            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setEditing(false)}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={saveStatusFirestore}>
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
