import { useEffect, useState, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { io } from 'socket.io-client'
import VideoCall from '../components/VideoCall'

const socket = io('http://localhost:5000')

export default function Chat() {
  const { matchId } = useParams()
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [recording, setRecording] = useState(false)
  const [mediaRecorder, setMediaRecorder] = useState(null)
  const [otherTyping, setOtherTyping] = useState(false)
  const [replyTo, setReplyTo] = useState(null)
  const navigate = useNavigate()
  const token = localStorage.getItem('token')
  const user = JSON.parse(localStorage.getItem('user'))
  const bottomRef = useRef()
  const chunksRef = useRef([])
  const typingTimeoutRef = useRef(null)
  const inputRef = useRef()

  useEffect(() => {
    if (!token) return navigate('/login')

    axios.get(`http://localhost:5000/api/matches/${matchId}/messages`, {
      headers: { Authorization: `Bearer ${token}` }
    }).then(res => setMessages(res.data))

    socket.emit('join_room', matchId)

    socket.on('receive_message', (msg) => {
      setMessages(prev => [...prev, msg])
      setOtherTyping(false)
    })

    socket.on('user_typing', (data) => {
      if (data.userId !== user.id) setOtherTyping(true)
    })

    socket.on('user_stop_typing', (data) => {
      if (data.userId !== user.id) setOtherTyping(false)
    })

    return () => {
      socket.off('receive_message')
      socket.off('user_typing')
      socket.off('user_stop_typing')
    }
  }, [matchId])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, otherTyping])

  const handleTextChange = (e) => {
    setText(e.target.value)
    socket.emit('typing', { matchId, userId: user.id })
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current)
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('stop_typing', { matchId, userId: user.id })
    }, 2000)
  }

  const sendTextMessage = async () => {
    if (!text.trim()) return
    socket.emit('stop_typing', { matchId, userId: user.id })

    const res = await axios.post('http://localhost:5000/api/matches/message',
      {
        matchId,
        content: text,
        type: 'text',
        replyToId: replyTo?.id || null,
        replyToContent: replyTo?.content || (replyTo?.audioUrl ? '🎤 Voice message' : null),
        replyToSender: replyTo?.sender?.name || null
      },
      { headers: { Authorization: `Bearer ${token}` } }
    )
    socket.emit('send_message', { ...res.data, matchId })
    setText('')
    setReplyTo(null)
  }

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const recorder = new MediaRecorder(stream, { mimeType: 'audio/webm' })
      chunksRef.current = []

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data)
      }

      recorder.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' })
        const formData = new FormData()
        formData.append('audio', blob, 'voice.webm')

        try {
          const uploadRes = await axios.post(
            'http://localhost:5000/api/upload/audio',
            formData,
            { headers: { 'Content-Type': 'multipart/form-data' } }
          )
          const audioUrl = uploadRes.data.audioUrl

          const msgRes = await axios.post(
            'http://localhost:5000/api/matches/message',
            {
              matchId,
              audioUrl,
              type: 'audio',
              content: null,
              replyToId: replyTo?.id || null,
              replyToContent: replyTo?.content || '🎤 Voice message',
              replyToSender: replyTo?.sender?.name || null
            },
            { headers: { Authorization: `Bearer ${token}` } }
          )
          socket.emit('send_message', { ...msgRes.data, matchId })
          setReplyTo(null)
        } catch (err) {
          alert('Failed to send voice message!')
        }
        stream.getTracks().forEach(track => track.stop())
      }

      recorder.start()
      setMediaRecorder(recorder)
      setRecording(true)
    } catch (err) {
      alert('Microphone access denied!')
    }
  }

  const stopRecording = () => {
    if (mediaRecorder) {
      mediaRecorder.stop()
      setRecording(false)
    }
  }

  const handleReply = (msg) => {
    setReplyTo(msg)
    inputRef.current?.focus()
  }

  const handleKey = (e) => {
    if (e.key === 'Enter') sendTextMessage()
    if (e.key === 'Escape') setReplyTo(null)
  }

  const isMine = (msg) => msg.sender.id === user.id

  return (
    <div style={styles.container}>
      {/* Navbar */}
      <div style={styles.navbar}>
        <button style={styles.backBtn} onClick={() => navigate('/matches')}>← Back</button>
        <h3 style={styles.chatTitle}>💬 Chat</h3>
        <VideoCall
          socket={socket}
          matchId={matchId}
          user={user}
          onClose={() => {}}
        />
      </div>

      {/* Messages */}
      <div style={styles.messagesBox}>
        {messages.length === 0 && (
          <div style={styles.emptyMsg}>No messages yet. Say hello! 👋</div>
        )}

        {messages.map(msg => (
          <div
            key={msg.id}
            style={{
              ...styles.messageWrapper,
              alignItems: isMine(msg) ? 'flex-end' : 'flex-start'
            }}
          >
            {!isMine(msg) && (
              <p style={styles.senderName}>{msg.sender.name}</p>
            )}

            <div style={{
              display: 'flex',
              alignItems: 'flex-end',
              gap: '8px',
              flexDirection: isMine(msg) ? 'row-reverse' : 'row'
            }}>
              {/* Avatar */}
              <div style={{
                ...styles.miniAvatar,
                background: isMine(msg) ? '#6c63ff' : '#a29bfe'
              }}>
                {msg.sender.name[0].toUpperCase()}
              </div>

              {/* Bubble */}
              <div style={{
                ...styles.bubble,
                background: isMine(msg) ? '#6c63ff' : 'white',
                color: isMine(msg) ? 'white' : '#1a1a2e',
                borderRadius: isMine(msg) ? '16px 4px 16px 16px' : '4px 16px 16px 16px'
              }}>
                {/* Reply preview */}
                {msg.replyToContent && (
                  <div style={{
                    ...styles.replyPreview,
                    background: isMine(msg) ? 'rgba(255,255,255,0.2)' : '#f0f4f8',
                    borderLeft: isMine(msg) ? '3px solid white' : '3px solid #6c63ff'
                  }}>
                    <p style={{
                      ...styles.replyName,
                      color: isMine(msg) ? 'white' : '#6c63ff'
                    }}>
                      {msg.replyToSender}
                    </p>
                    <p style={{
                      ...styles.replyText,
                      color: isMine(msg) ? 'rgba(255,255,255,0.8)' : '#666'
                    }}>
                      {msg.replyToContent}
                    </p>
                  </div>
                )}

                {/* Content */}
                {msg.type === 'audio' ? (
                  <audio
                    controls
                    src={msg.audioUrl}
                    style={styles.audio}
                    preload="auto"
                  />
                ) : (
                  <p style={styles.msgText}>{msg.content}</p>
                )}

                <p style={{
                  ...styles.msgTime,
                  color: isMine(msg) ? 'rgba(255,255,255,0.6)' : '#999'
                }}>
                  {new Date(msg.sentAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
              </div>

              {/* Reply button */}
              <button
                style={styles.replyBtn}
                onClick={() => handleReply(msg)}
                title="Reply"
              >
                ↩
              </button>
            </div>
          </div>
        ))}

        {/* Typing indicator */}
        {otherTyping && (
          <div style={styles.typingBubble}>
            <span style={styles.dot}>●</span>
            <span style={styles.dot}>●</span>
            <span style={styles.dot}>●</span>
            <span style={styles.typingText}>typing...</span>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Reply bar */}
      {replyTo && (
        <div style={styles.replyBar}>
          <div style={styles.replyBarContent}>
            <span style={styles.replyBarIcon}>↩</span>
            <div>
              <p style={styles.replyBarName}>
                Replying to {replyTo.sender.name}
              </p>
              <p style={styles.replyBarText}>
                {replyTo.type === 'audio' ? '🎤 Voice message' : replyTo.content}
              </p>
            </div>
          </div>
          <button style={styles.replyBarClose} onClick={() => setReplyTo(null)}>✕</button>
        </div>
      )}

      {/* Input box */}
      <div style={styles.inputBox}>
        <input
          ref={inputRef}
          style={styles.input}
          placeholder={replyTo ? `Replying to ${replyTo.sender.name}...` : 'Type a message...'}
          value={text}
          onChange={handleTextChange}
          onKeyDown={handleKey}
        />
        <button
          style={{
            ...styles.voiceBtn,
            background: recording ? '#ff6b6b' : '#00b894'
          }}
          onClick={recording ? stopRecording : startRecording}
        >
          {recording ? '⏹ Stop' : '🎤'}
        </button>
        <button style={styles.sendBtn} onClick={sendTextMessage}>Send →</button>
      </div>
    </div>
  )
}

const styles = {
  container: { height: '100vh', display: 'flex', flexDirection: 'column', background: '#f0f4f8' },
  navbar: { background: 'white', padding: '16px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
  backBtn: { padding: '8px 16px', background: '#f0f4f8', border: 'none', borderRadius: '8px', cursor: 'pointer' },
  chatTitle: { margin: 0, color: '#1a1a2e' },
  messagesBox: { flex: 1, overflowY: 'auto', padding: '24px 16px', display: 'flex', flexDirection: 'column', gap: '16px' },
  emptyMsg: { textAlign: 'center', color: '#999', marginTop: '40px' },
  messageWrapper: { display: 'flex', flexDirection: 'column', gap: '4px' },
  senderName: { margin: '0 0 2px 48px', fontSize: '11px', color: '#999' },
  miniAvatar: { width: '32px', height: '32px', minWidth: '32px', borderRadius: '50%', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: 'bold' },
  bubble: { maxWidth: '60%', padding: '10px 14px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
  replyPreview: { borderRadius: '8px', padding: '6px 10px', marginBottom: '8px' },
  replyName: { margin: '0 0 2px', fontSize: '11px', fontWeight: 'bold' },
  replyText: { margin: 0, fontSize: '12px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '200px' },
  msgText: { margin: '0 0 4px', fontSize: '14px', lineHeight: '1.4' },
  msgTime: { margin: 0, fontSize: '10px' },
  audio: { width: '220px', marginBottom: '4px', display: 'block' },
  replyBtn: { background: 'none', border: 'none', cursor: 'pointer', fontSize: '16px', color: '#999', padding: '4px' },
  typingBubble: { display: 'flex', alignItems: 'center', gap: '4px', alignSelf: 'flex-start', background: 'white', padding: '10px 16px', borderRadius: '16px', boxShadow: '0 2px 4px rgba(0,0,0,0.06)' },
  dot: { color: '#6c63ff', fontSize: '8px' },
  typingText: { fontSize: '12px', color: '#999', marginLeft: '4px' },
  replyBar: { background: 'white', padding: '10px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f0f4f8', borderLeft: '4px solid #6c63ff' },
  replyBarContent: { display: 'flex', gap: '10px', alignItems: 'center' },
  replyBarIcon: { fontSize: '18px', color: '#6c63ff' },
  replyBarName: { margin: '0 0 2px', fontSize: '12px', fontWeight: 'bold', color: '#6c63ff' },
  replyBarText: { margin: 0, fontSize: '12px', color: '#666' },
  replyBarClose: { background: 'none', border: 'none', cursor: 'pointer', fontSize: '16px', color: '#999' },
  inputBox: { background: 'white', padding: '16px 24px', display: 'flex', gap: '12px', boxShadow: '0 -2px 8px rgba(0,0,0,0.06)' },
  input: { flex: 1, padding: '12px', borderRadius: '8px', border: '1px solid #ddd', fontSize: '14px' },
  voiceBtn: { padding: '12px 16px', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '14px' },
  sendBtn: { padding: '12px 24px', background: '#6c63ff', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '14px' }
}