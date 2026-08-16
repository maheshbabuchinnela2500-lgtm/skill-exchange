import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

export default function Teachers() {
  const [teachers, setTeachers] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedSkill, setSelectedSkill] = useState('All')
  const [search, setSearch] = useState('')
  const [requestSent, setRequestSent] = useState({})
  const navigate = useNavigate()
  const token = localStorage.getItem('token')

  const categories = ['All', 'React', 'Node.js', 'Python', 'Java', 'UI Design',
    'Figma', 'MongoDB', 'MySQL', 'DevOps', 'Flutter',
    'Machine Learning', 'Photography', 'Guitar', 'Spanish', 'English']

useEffect(() => {
    if (!token) return navigate('/login')

    // Load teachers
    axios.get('http://localhost:5000/api/users/teachers', {
        headers: { Authorization: `Bearer ${token}` }
    }).then(res => {
        setTeachers(res.data)
        setLoading(false)
    }).catch(() => setLoading(false))

    // Load already sent requests
    axios.get('http://localhost:5000/api/learn-requests/sent', {
        headers: { Authorization: `Bearer ${token}` }
    }).then(res => {
        const sentMap = {}
        res.data.forEach(r => { sentMap[r.teacherId] = true })
        setRequestSent(sentMap)
    }).catch(() => {})
    }, [])

  const sendRequest = async (teacherId, skillId) => {
    try {
      await axios.post('http://localhost:5000/api/learn-requests',
        { teacherId, skillId, message: 'Hi! I would love to learn from you.' },
        { headers: { Authorization: `Bearer ${token}` } }
      )
      setRequestSent(prev => ({ ...prev, [teacherId]: true }))
    } catch (err) {
      alert('Request already sent or error occurred!')
    }
  }

  const filtered = teachers.filter(t => {
    const matchSkill = selectedSkill === 'All' ||
      t.teachSkills.some(s => s === selectedSkill)
    const matchSearch = t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.teachSkills.some(s => s.toLowerCase().includes(search.toLowerCase()))
    return matchSkill && matchSearch
  })

  return (
    <div style={styles.container}>
      {/* Navbar */}
      <div style={styles.navbar}>
        <h2 style={styles.logo}>🤝 SkillExchange</h2>
        <button style={styles.backBtn} onClick={() => navigate('/dashboard')}>← Back</button>
      </div>

      <div style={styles.content}>
        {/* Header */}
        <div style={styles.header}>
          <h2 style={styles.title}>Browse Teachers 👨‍🏫</h2>
          <p style={styles.subtitle}>Find the perfect teacher for the skill you want to learn</p>
        </div>

        {/* Search */}
        <div style={styles.searchRow}>
          <input
            style={styles.searchInput}
            placeholder="🔍  Search by name or skill..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {/* Skill Filter */}
        <div style={styles.filterRow}>
          {categories.map(cat => (
            <button
              key={cat}
              style={{
                ...styles.filterBtn,
                ...(selectedSkill === cat ? styles.filterActive : {})
              }}
              onClick={() => setSelectedSkill(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Loading */}
        {loading && (
          <div style={styles.loadingBox}>
            <div style={styles.loadingEmoji}>⏳</div>
            <p>Finding teachers for you...</p>
          </div>
        )}

        {/* Empty */}
        {!loading && filtered.length === 0 && (
          <div style={styles.emptyBox}>
            <div style={styles.emptyEmoji}>😔</div>
            <h3>No teachers found</h3>
            <p>Try a different skill or search term</p>
          </div>
        )}

        {/* Teacher Cards */}
        <div style={styles.grid}>
          {filtered.map(teacher => (
            <div key={teacher.id} style={styles.card}>
              {/* Top accent bar */}
              <div style={styles.cardAccent} />

              {/* Avatar + Name */}
              <div style={styles.cardTop}>
                <div style={styles.avatar}>
                  {teacher.name[0].toUpperCase()}
                </div>
                <div>
                  <h3 style={styles.name}>{teacher.name}</h3>
                  <p style={styles.bio}>{teacher.bio || 'Passionate about sharing knowledge!'}</p>
                </div>
              </div>

              {/* Teaches */}
              <div style={styles.section}>
                <p style={styles.sectionLabel}>🎓 Can Teach</p>
                <div style={styles.tagRow}>
                  {teacher.teachSkills.map(skill => (
                    <span key={skill} style={styles.teachTag}>{skill}</span>
                  ))}
                </div>
              </div>

              {/* Wants to Learn */}
              {teacher.learnSkills.length > 0 && (
                <div style={styles.section}>
                  <p style={styles.sectionLabel}>📚 Wants to Learn</p>
                  <div style={styles.tagRow}>
                    {teacher.learnSkills.map(skill => (
                      <span key={skill} style={styles.learnTag}>{skill}</span>
                    ))}
                  </div>
                </div>
              )}

              {/* Divider */}
              <div style={styles.divider} />

              {/* Request Button */}
              {requestSent[teacher.id] ? (
                <div style={styles.sentBox}>
                    <span style={styles.sentText}>✅ Request Sent Successfully!</span>
                    <p style={styles.sentSubText}>Waiting for teacher to accept</p>
                </div>
              ) : (
                <button
                  style={styles.requestBtn}
                  onClick={() => sendRequest(teacher.id, teacher.skillId)}
                >
                  Send Learn Request →
                </button>
              )}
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
  content: { padding: '32px', maxWidth: '1000px', margin: '0 auto' },
  header: { marginBottom: '24px' },
  title: { margin: '0 0 8px', fontSize: '28px', color: '#1a1a2e' },
  subtitle: { margin: 0, color: '#666' },
  searchRow: { marginBottom: '16px' },
  searchInput: { width: '100%', padding: '14px 16px', borderRadius: '10px', border: '1px solid #ddd', fontSize: '14px', boxSizing: 'border-box', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' },
  filterRow: { display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '32px' },
  filterBtn: { padding: '8px 16px', borderRadius: '20px', border: '1px solid #ddd', background: 'white', cursor: 'pointer', fontSize: '13px', color: '#444' },
  filterActive: { background: '#6c63ff', color: 'white', border: '1px solid #6c63ff' },
  loadingBox: { textAlign: 'center', padding: '60px', color: '#666' },
  loadingEmoji: { fontSize: '48px', marginBottom: '16px' },
  emptyBox: { textAlign: 'center', padding: '60px', background: 'white', borderRadius: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  emptyEmoji: { fontSize: '48px', marginBottom: '16px' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '24px' },
  card: { background: 'white', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 4px 16px rgba(0,0,0,0.08)', transition: 'transform 0.2s', cursor: 'default' },
  cardAccent: { height: '6px', background: 'linear-gradient(90deg, #6c63ff, #a29bfe)' },
  cardTop: { display: 'flex', gap: '16px', alignItems: 'flex-start', padding: '20px 20px 12px' },
  avatar: { width: '52px', height: '52px', minWidth: '52px', borderRadius: '50%', background: 'linear-gradient(135deg, #6c63ff, #a29bfe)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px', fontWeight: 'bold' },
  name: { margin: '0 0 4px', fontSize: '16px', color: '#1a1a2e' },
  bio: { margin: 0, fontSize: '12px', color: '#888', lineHeight: '1.4' },
  section: { padding: '0 20px 12px' },
  sectionLabel: { margin: '0 0 6px', fontSize: '11px', fontWeight: 'bold', color: '#999', textTransform: 'uppercase', letterSpacing: '0.5px' },
  tagRow: { display: 'flex', flexWrap: 'wrap', gap: '6px' },
  teachTag: { padding: '4px 12px', background: '#f3f1ff', color: '#6c63ff', borderRadius: '20px', fontSize: '12px', fontWeight: '500' },
  learnTag: { padding: '4px 12px', background: '#e8f8f5', color: '#00b894', borderRadius: '20px', fontSize: '12px', fontWeight: '500' },
  divider: { height: '1px', background: '#f0f4f8', margin: '4px 0' },
  requestBtn: { width: '100%', padding: '14px', background: 'linear-gradient(90deg, #6c63ff, #a29bfe)', color: 'white', border: 'none', cursor: 'pointer', fontSize: '14px', fontWeight: '600', letterSpacing: '0.3px' },
  sentBox: { padding: '16px', textAlign: 'center', background: '#e8f8f5', borderTop: '3px solid #00b894' },
  sentText: { color: '#00b894', fontWeight: 'bold', fontSize: '14px', display: 'block', marginBottom: '4px' },
  sentSubText: { margin: 0, color: '#888', fontSize: '12px' },
}