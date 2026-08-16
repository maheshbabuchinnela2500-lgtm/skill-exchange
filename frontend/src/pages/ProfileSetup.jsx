import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

const SKILLS = [
  'React', 'Node.js', 'Python', 'Java', 'UI Design',
  'Figma', 'MongoDB', 'MySQL', 'DevOps', 'Flutter',
  'Machine Learning', 'Photography', 'Guitar', 'Spanish', 'English'
]

export default function ProfileSetup() {
  const [role, setRole] = useState('')
  const [teachSkills, setTeachSkills] = useState([])
  const [learnSkills, setLearnSkills] = useState([])
  const [bio, setBio] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const user = JSON.parse(localStorage.getItem('user'))
  const token = localStorage.getItem('token')

  const toggleSkill = (skill, type) => {
    if (type === 'teach') {
      setTeachSkills(prev =>
        prev.includes(skill) ? prev.filter(s => s !== skill) : [...prev, skill]
      )
    } else {
      setLearnSkills(prev =>
        prev.includes(skill) ? prev.filter(s => s !== skill) : [...prev, skill]
      )
    }
  }

  const handleSubmit = async () => {
    if (!role) return setError('Please select your role')
    if (role === 'both' && teachSkills.length === 0) return setError('Please select at least one skill to teach')
    if (learnSkills.length === 0) return setError('Please select at least one skill to learn')

    try {
      await axios.post(
        'http://localhost:5000/api/users/profile-setup',
        { role, teachSkills, learnSkills, bio },
        { headers: { Authorization: `Bearer ${token}` } }
      )
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong')
    }
  }

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>Set Up Your Profile</h2>
        <p style={styles.subtitle}>Tell us about yourself, {user?.name}!</p>

        {error && <p style={styles.error}>{error}</p>}

        {/* Role Selection */}
        <h3 style={styles.label}>What best describes you?</h3>
        <div style={styles.roleRow}>
          <div
            style={{ ...styles.roleCard, ...(role === 'learner' ? styles.roleActive : {}) }}
            onClick={() => setRole('learner')}
          >
            <div style={styles.roleEmoji}>🎓</div>
            <div style={styles.roleTitle}>Learner Only</div>
            <div style={styles.roleDesc}>I want to learn new skills from teachers</div>
          </div>
          <div
            style={{ ...styles.roleCard, ...(role === 'both' ? styles.roleActive : {}) }}
            onClick={() => setRole('both')}
          >
            <div style={styles.roleEmoji}>🤝</div>
            <div style={styles.roleTitle}>Teacher + Learner</div>
            <div style={styles.roleDesc}>I can teach skills and also want to learn</div>
          </div>
        </div>

        {/* Bio */}
        <h3 style={styles.label}>Short Bio (optional)</h3>
        <textarea
          style={styles.textarea}
          placeholder="Tell others a bit about yourself..."
          value={bio}
          onChange={(e) => setBio(e.target.value)}
        />

        {/* Teach Skills - only for Teacher+Learner */}
        {role === 'both' && (
          <>
            <h3 style={styles.label}>Skills you can TEACH</h3>
            <div style={styles.skillGrid}>
              {SKILLS.map(skill => (
                <div
                  key={skill}
                  style={{ ...styles.skillTag, ...(teachSkills.includes(skill) ? styles.skillActive : {}) }}
                  onClick={() => toggleSkill(skill, 'teach')}
                >
                  {skill}
                </div>
              ))}
            </div>
          </>
        )}

        {/* Learn Skills */}
        <h3 style={styles.label}>Skills you want to LEARN</h3>
        <div style={styles.skillGrid}>
          {SKILLS.map(skill => (
            <div
              key={skill}
              style={{ ...styles.skillTag, ...(learnSkills.includes(skill) ? styles.skillLearnActive : {}) }}
              onClick={() => toggleSkill(skill, 'learn')}
            >
              {skill}
            </div>
          ))}
        </div>

        <button style={styles.button} onClick={handleSubmit}>
          Save Profile & Continue
        </button>
      </div>
    </div>
  )
}

const styles = {
  container: { minHeight: '100vh', background: '#f0f4f8', padding: '40px 20px' },
  card: { background: 'white', borderRadius: '12px', padding: '40px', maxWidth: '700px', margin: '0 auto', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' },
  title: { margin: '0 0 8px', fontSize: '24px', color: '#1a1a2e' },
  subtitle: { margin: '0 0 24px', color: '#666' },
  label: { margin: '24px 0 12px', fontSize: '16px', color: '#1a1a2e' },
  roleRow: { display: 'flex', gap: '16px', marginBottom: '8px' },
  roleCard: { flex: 1, border: '2px solid #ddd', borderRadius: '12px', padding: '20px', cursor: 'pointer', textAlign: 'center', transition: 'all 0.2s' },
  roleActive: { border: '2px solid #6c63ff', background: '#f3f1ff' },
  roleEmoji: { fontSize: '32px', marginBottom: '8px' },
  roleTitle: { fontWeight: 'bold', marginBottom: '4px', color: '#1a1a2e' },
  roleDesc: { fontSize: '12px', color: '#666' },
  textarea: { width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ddd', fontSize: '14px', minHeight: '80px', boxSizing: 'border-box', resize: 'vertical' },
  skillGrid: { display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '8px' },
  skillTag: { padding: '8px 16px', borderRadius: '20px', border: '1px solid #ddd', cursor: 'pointer', fontSize: '14px', color: '#444', background: 'white' },
  skillActive: { background: '#6c63ff', color: 'white', border: '1px solid #6c63ff' },
  skillLearnActive: { background: '#00b894', color: 'white', border: '1px solid #00b894' },
  button: { width: '100%', padding: '14px', background: '#6c63ff', color: 'white', border: 'none', borderRadius: '8px', fontSize: '16px', cursor: 'pointer', marginTop: '24px' },
  error: { color: 'red', marginBottom: '16px', fontSize: '14px' }
}