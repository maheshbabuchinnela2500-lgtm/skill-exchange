import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

export default function Matches() {
  const [matches, setMatches] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()
  //const navigate = useNavigate()
  const token = localStorage.getItem('token')

  useEffect(() => {
    if (!token) return navigate('/login')
    axios.get('http://localhost:5000/api/matches', {
      headers: { Authorization: `Bearer ${token}` }
    }).then(res => {
      setMatches(res.data)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  return (
    <div style={styles.container}>
      <div style={styles.navbar}>
        <h2 style={styles.logo}>🤝 SkillExchange</h2>
        <button style={styles.backBtn} onClick={() => navigate('/dashboard')}>← Back</button>
      </div>

      <div style={styles.content}>
        <h2 style={styles.title}>Your Skill Matches 🔍</h2>
        <p style={styles.subtitle}>People who want to learn what you teach and can teach what you want to learn</p>

        {loading && <p>Finding your matches...</p>}

        {!loading && matches.length === 0 && (
          <div style={styles.emptyCard}>
            <div style={styles.emptyEmoji}>😔</div>
            <h3>No matches found yet</h3>
            <p>No one has signed up with matching skills yet. Share the app with friends!</p>
          </div>
        )}

        <div style={styles.matchGrid}>
          {matches.map(match => (
            <div key={match.id} style={styles.matchCard}>
              <div style={styles.avatar}>{match.name[0].toUpperCase()}</div>
              <h3 style={styles.matchName}>{match.name}</h3>
              <p style={styles.matchBio}>{match.bio || 'No bio yet'}</p>

              <div style={styles.section}>
                <p style={styles.sectionLabel}>🎓 Can Teach You</p>
                <div style={styles.tagRow}>
                  {match.canTeachYou.map(skill => (
                    <span key={skill} style={styles.teachTag}>{skill}</span>
                  ))}
                </div>
              </div>

              <div style={styles.section}>
                <p style={styles.sectionLabel}>📚 Wants to Learn from You</p>
                <div style={styles.tagRow}>
                  {match.wantsToLearnFromYou.map(skill => (
                    <span key={skill} style={styles.learnTag}>{skill}</span>
                  ))}
                </div>
              </div>

              <div style={styles.scoreRow}>
                <span style={styles.score}>Match Score: {match.score}%</span>
              </div>

              <button
  style={styles.connectBtn}
  onClick={async () => {
    const token = localStorage.getItem('token')
    const res = await axios.post(
      'http://localhost:5000/api/matches/connect',
      { matchedUserId: match.id },
      { headers: { Authorization: `Bearer ${token}` } }
    )
    navigate(`/chat/${res.data.id}`)
  }}
>
  Connect →
</button>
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
  backBtn: { padding: '8px 16px', background: '#f0f4f8', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '14px' },
  content: { padding: '32px', maxWidth: '900px', margin: '0 auto' },
  title: { margin: '0 0 8px', color: '#1a1a2e' },
  subtitle: { color: '#666', marginBottom: '32px' },
  emptyCard: { background: 'white', borderRadius: '12px', padding: '48px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  emptyEmoji: { fontSize: '48px', marginBottom: '16px' },
  matchGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '24px' },
  matchCard: { background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  avatar: { width: '56px', height: '56px', borderRadius: '50%', background: '#6c63ff', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', fontWeight: 'bold', marginBottom: '12px' },
  matchName: { margin: '0 0 4px', color: '#1a1a2e' },
  matchBio: { color: '#666', fontSize: '13px', marginBottom: '16px' },
  section: { marginBottom: '12px' },
  sectionLabel: { margin: '0 0 6px', fontSize: '12px', fontWeight: 'bold', color: '#444' },
  tagRow: { display: 'flex', flexWrap: 'wrap', gap: '6px' },
  teachTag: { padding: '4px 10px', background: '#f3f1ff', color: '#6c63ff', borderRadius: '20px', fontSize: '12px' },
  learnTag: { padding: '4px 10px', background: '#e8f8f5', color: '#00b894', borderRadius: '20px', fontSize: '12px' },
  scoreRow: { margin: '12px 0' },
  score: { fontSize: '13px', fontWeight: 'bold', color: '#6c63ff' },
  connectBtn: { width: '100%', padding: '10px', background: '#6c63ff', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', marginTop: '8px' }
}