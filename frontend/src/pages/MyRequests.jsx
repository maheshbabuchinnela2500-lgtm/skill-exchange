import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

export default function MyRequests() {
  const [requests, setRequests] = useState([])
  const navigate = useNavigate()
  const token = localStorage.getItem('token')

  useEffect(() => {
    if (!token) return navigate('/login')
    axios.get('http://localhost:5000/api/learn-requests/my-requests', {
      headers: { Authorization: `Bearer ${token}` }
    }).then(res => setRequests(res.data))
  }, [])

  const respond = async (id, status) => {
    await axios.patch(`http://localhost:5000/api/learn-requests/${id}/respond`,
      { status },
      { headers: { Authorization: `Bearer ${token}` } }
    )
    setRequests(prev => prev.map(r => r.id === id ? { ...r, status } : r))
  }

  return (
    <div style={styles.container}>
      <div style={styles.navbar}>
        <h2 style={styles.logo}>🤝 SkillExchange</h2>
        <button style={styles.backBtn} onClick={() => navigate('/dashboard')}>← Back</button>
      </div>

      <div style={styles.content}>
        <h2 style={styles.title}>Learn Requests 📩</h2>
        <p style={styles.subtitle}>Students who want to learn from you</p>

        {requests.length === 0 && (
          <div style={styles.emptyBox}>
            <div style={styles.emptyEmoji}>📭</div>
            <h3>No requests yet</h3>
            <p>When someone sends you a learn request, it will appear here</p>
          </div>
        )}

        <div style={styles.list}>
          {requests.map(req => (
            <div key={req.id} style={styles.card}>
              <div style={styles.cardLeft}>
                <div style={styles.avatar}>{req.learner.name[0].toUpperCase()}</div>
                <div>
                  <h3 style={styles.name}>{req.learner.name}</h3>
                  <p style={styles.bio}>{req.learner.bio || 'No bio yet'}</p>
                  <p style={styles.skill}>Wants to learn: <strong>{req.skill.name}</strong></p>
                  <p style={styles.message}>"{req.message}"</p>
                </div>
              </div>

              <div style={styles.cardRight}>
                {req.status === 'pending' ? (
                  <div style={styles.btnRow}>
                    <button
                      style={styles.acceptBtn}
                      onClick={() => respond(req.id, 'accepted')}
                    >
                      ✅ Accept
                    </button>
                    <button
                      style={styles.declineBtn}
                      onClick={() => respond(req.id, 'declined')}
                    >
                      ❌ Decline
                    </button>
                  </div>
                ) : (
                  <div style={{
                    ...styles.statusBadge,
                    background: req.status === 'accepted' ? '#e8f8f5' : '#fff0f0',
                    color: req.status === 'accepted' ? '#00b894' : '#ff6b6b'
                  }}>
                    {req.status === 'accepted' ? '✅ Accepted' : '❌ Declined'}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

const styles = {
  container: { minHeight: '100vh', background: '#f0f4f8' },
  navbar: { background: 'white', padding: '16px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
  logo: { margin: 0, color: '#6c63ff', fontSize: '20px' },
  backBtn: { padding: '8px 16px', background: '#f0f4f8', border: 'none', borderRadius: '8px', cursor: 'pointer' },
  content: { padding: '32px', maxWidth: '800px', margin: '0 auto' },
  title: { margin: '0 0 8px', fontSize: '28px', color: '#1a1a2e' },
  subtitle: { margin: '0 0 32px', color: '#666' },
  emptyBox: { textAlign: 'center', padding: '60px', background: 'white', borderRadius: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  emptyEmoji: { fontSize: '48px', marginBottom: '16px' },
  list: { display: 'flex', flexDirection: 'column', gap: '16px' },
  card: { background: 'white', borderRadius: '16px', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px', flexWrap: 'wrap' },
  cardLeft: { display: 'flex', gap: '16px', alignItems: 'flex-start', flex: 1 },
  avatar: { width: '52px', height: '52px', minWidth: '52px', borderRadius: '50%', background: 'linear-gradient(135deg, #6c63ff, #a29bfe)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px', fontWeight: 'bold' },
  name: { margin: '0 0 4px', fontSize: '16px', color: '#1a1a2e' },
  bio: { margin: '0 0 4px', fontSize: '12px', color: '#888' },
  skill: { margin: '0 0 4px', fontSize: '13px', color: '#444' },
  message: { margin: 0, fontSize: '13px', color: '#666', fontStyle: 'italic' },
  cardRight: { display: 'flex', alignItems: 'center' },
  btnRow: { display: 'flex', gap: '8px' },
  acceptBtn: { padding: '10px 20px', background: '#00b894', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px' },
  declineBtn: { padding: '10px 20px', background: '#ff6b6b', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px' },
  statusBadge: { padding: '10px 20px', borderRadius: '8px', fontWeight: 'bold', fontSize: '14px' }
}