import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

export default function NotificationBell() {
  const [notifications, setNotifications] = useState([])
  const [open, setOpen] = useState(false)
  const token = localStorage.getItem('token')
  const navigate = useNavigate()

  const unread = notifications.filter(n => !n.isRead).length

  useEffect(() => {
    fetchNotifications()
    const interval = setInterval(fetchNotifications, 10000)
    return () => clearInterval(interval)
  }, [])

  const fetchNotifications = () => {
    axios.get('http://localhost:5000/api/notifications', {
      headers: { Authorization: `Bearer ${token}` }
    }).then(res => setNotifications(res.data))
  }

  const handleOpen = () => {
    setOpen(!open)
    if (!open && unread > 0) {
      axios.patch('http://localhost:5000/api/notifications/read', {}, {
        headers: { Authorization: `Bearer ${token}` }
      }).then(() => {
        setNotifications(prev => prev.map(n => ({ ...n, isRead: true })))
      })
    }
  }

  const handleClick = (n) => {
    setOpen(false)
    if (n.type === 'learn_request') navigate('/my-requests')
    else if (n.type === 'request_accepted') navigate('/teachers')
  }

  return (
    <div style={styles.wrapper}>
      <button style={styles.bell} onClick={handleOpen}>
        🔔
        {unread > 0 && <span style={styles.badge}>{unread}</span>}
      </button>

      {open && (
        <div style={styles.dropdown}>
          <div style={styles.dropHeader}>
            <h4 style={styles.dropTitle}>Notifications</h4>
          </div>

          {notifications.length === 0 && (
            <div style={styles.empty}>No notifications yet</div>
          )}

          {notifications.map(n => (
            <div
              key={n.id}
              style={{ ...styles.item, background: n.isRead ? 'white' : '#f3f1ff' }}
              onClick={() => handleClick(n)}
            >
              <div style={styles.itemIcon}>
                {n.type === 'learn_request' ? '📩' :
                 n.type === 'request_accepted' ? '🎉' : '❌'}
              </div>
              <div style={styles.itemContent}>
                <p style={styles.itemMsg}>{n.message}</p>
                <p style={styles.itemTime}>
                  {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

const styles = {
  wrapper: { position: 'relative' },
  bell: { background: 'none', border: 'none', fontSize: '22px', cursor: 'pointer', position: 'relative', padding: '4px' },
  badge: { position: 'absolute', top: '-4px', right: '-4px', background: '#ff6b6b', color: 'white', borderRadius: '50%', width: '18px', height: '18px', fontSize: '11px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' },
  dropdown: { position: 'absolute', right: 0, top: '40px', width: '320px', background: 'white', borderRadius: '12px', boxShadow: '0 8px 32px rgba(0,0,0,0.15)', zIndex: 1000, overflow: 'hidden' },
  dropHeader: { padding: '16px', borderBottom: '1px solid #f0f4f8' },
  dropTitle: { margin: 0, fontSize: '16px', color: '#1a1a2e' },
  empty: { padding: '32px', textAlign: 'center', color: '#999' },
  item: { display: 'flex', gap: '12px', padding: '14px 16px', cursor: 'pointer', borderBottom: '1px solid #f0f4f8', alignItems: 'flex-start' },
  itemIcon: { fontSize: '20px', marginTop: '2px' },
  itemContent: { flex: 1 },
  itemMsg: { margin: '0 0 4px', fontSize: '13px', color: '#1a1a2e', lineHeight: '1.4' },
  itemTime: { margin: 0, fontSize: '11px', color: '#999' }
}