import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import NotificationBell from '../components/NotificationBell'

export default function Dashboard() {
  const [profile, setProfile] = useState(null)
  const navigate = useNavigate()
  const token = localStorage.getItem('token')
  const user = JSON.parse(localStorage.getItem('user'))

  useEffect(() => {
    if (!token) return navigate('/login')
    axios.get('http://localhost:5000/api/users/profile', {
      headers: { Authorization: `Bearer ${token}` }
    }).then(res => setProfile(res.data))
  }, [])

  const teachSkills = profile?.skills?.filter(s => s.type === 'teach') || []
  const learnSkills = profile?.skills?.filter(s => s.type === 'learn') || []

  const logout = () => {
    localStorage.clear()
    navigate('/login')
  }

   return (
    <div style={styles.container}>
      <div style={styles.navbar}>
        <h2 style={styles.logo}>🤝 SkillExchange</h2>
        <div style={styles.navRight}>
          <NotificationBell />
          <span style={styles.navName}>Hi, {user?.name}!</span>
          <button style={styles.logoutBtn} onClick={logout}>Logout</button>
        </div>
      </div>

      <div style={styles.content}>
        <div style={styles.welcomeCard}>
          <h2 style={styles.welcomeTitle}>Welcome back, {user?.name}! 👋</h2>
          <p style={styles.welcomeText}>
            {profile?.role === 'both'
              ? 'You are set up as a Teacher + Learner. Find your skill matches below!'
              : 'You are set up as a Learner. Browse teachers and send learn requests!'}
          </p>
        </div>

        <div style={styles.row}>
          {teachSkills.length > 0 && (
            <div style={styles.skillCard}>
              <h3 style={styles.skillTitle}>🎓 Skills You Teach</h3>
              <div style={styles.skillGrid}>
                {teachSkills.map(s => (
                  <span key={s.id} style={styles.teachTag}>{s.skill.name}</span>
                ))}
              </div>
            </div>
          )}

          <div style={styles.skillCard}>
            <h3 style={styles.skillTitle}>📚 Skills You Want to Learn</h3>
            <div style={styles.skillGrid}>
              {learnSkills.map(s => (
                <span key={s.id} style={styles.learnTag}>{s.skill.name}</span>
              ))}
            </div>
          </div>
        </div>

        <div style={styles.actionRow}>
          {profile?.role === 'both' && (
            <div style={styles.actionCard} onClick={() => navigate('/matches')}>
              <div style={styles.actionEmoji}>🔍</div>
              <h3 style={styles.actionTitle}>Find Matches</h3>
              <p style={styles.actionDesc}>Find people who want to learn what you teach and vice versa</p>
              <button style={styles.actionBtn}>Find Matches</button>
            </div>
          )}
          <div style={styles.actionCard} onClick={() => navigate('/teachers')}>
            <div style={styles.actionEmoji}>👨‍🏫</div>
            <h3 style={styles.actionTitle}>Browse Teachers</h3>
            <p style={styles.actionDesc}>Find teachers for the skills you want to learn</p>
            <button style={{ ...styles.actionBtn, background: '#00b894' }}>Browse Teachers</button>
          </div>
        </div>
      </div>
    </div>
  )
}

const styles = {
  container: { minHeight: '100vh', background: '#f0f4f8' },
  navbar: { background: 'white', padding: '16px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
  logo: { margin: 0, color: '#6c63ff', fontSize: '20px' },
  navRight: { display: 'flex', alignItems: 'center', gap: '16px' },
  navName: { color: '#444', fontSize: '14px' },
  logoutBtn: { padding: '8px 16px', background: '#ff6b6b', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' },
  content: { padding: '32px', maxWidth: '900px', margin: '0 auto' },
  welcomeCard: { background: 'linear-gradient(135deg, #6c63ff, #a29bfe)', borderRadius: '12px', padding: '32px', marginBottom: '24px', color: 'white' },
  welcomeTitle: { margin: '0 0 8px', fontSize: '24px' },
  welcomeText: { margin: 0, opacity: 0.9 },
  row: { display: 'flex', gap: '24px', marginBottom: '24px', flexWrap: 'wrap' },
  skillCard: { flex: 1, background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', minWidth: '250px' },
  skillTitle: { margin: '0 0 16px', fontSize: '16px', color: '#1a1a2e' },
  skillGrid: { display: 'flex', flexWrap: 'wrap', gap: '8px' },
  teachTag: { padding: '6px 14px', background: '#f3f1ff', color: '#6c63ff', borderRadius: '20px', fontSize: '13px' },
  learnTag: { padding: '6px 14px', background: '#e8f8f5', color: '#00b894', borderRadius: '20px', fontSize: '13px' },
  actionRow: { display: 'flex', gap: '24px', flexWrap: 'wrap' },
  actionCard: { flex: 1, background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', textAlign: 'center', cursor: 'pointer', minWidth: '200px' },
  actionEmoji: { fontSize: '40px', marginBottom: '12px' },
  actionTitle: { margin: '0 0 8px', color: '#1a1a2e' },
  actionDesc: { color: '#666', fontSize: '13px', marginBottom: '16px' },
  actionBtn: { padding: '10px 24px', background: '#6c63ff', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '14px' }
}