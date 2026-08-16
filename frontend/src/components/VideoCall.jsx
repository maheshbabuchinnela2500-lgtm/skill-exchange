import { useEffect, useRef, useState } from 'react'
import SimplePeer from 'simple-peer'

export default function VideoCall({ socket, matchId, user, onClose }) {
  const [callState, setCallState] = useState('idle') // idle, calling, incoming, connected
  const [peer, setPeer] = useState(null)
  const [stream, setStream] = useState(null)
  const [isMuted, setIsMuted] = useState(false)
  const [isVideoOff, setIsVideoOff] = useState(false)
  const [callerName, setCallerName] = useState('')
  const [incomingSignal, setIncomingSignal] = useState(null)
  const myVideoRef = useRef()
  const remoteVideoRef = useRef()

  useEffect(() => {
    // Listen for incoming call
    socket.on('incoming_call', (data) => {
      setCallState('incoming')
      setCallerName(data.callerName)
      setIncomingSignal(data.signal)
    })

    // Listen for call accepted
    socket.on('call_accepted', (signal) => {
      if (peer) {
        peer.signal(signal)
        setCallState('connected')
      }
    })

    // Listen for call ended
    socket.on('call_ended', () => {
      endCall()
    })

    return () => {
      socket.off('incoming_call')
      socket.off('call_accepted')
      socket.off('call_ended')
    }
  }, [peer])

  const getMedia = async () => {
    const mediaStream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true
    })
    setStream(mediaStream)
    if (myVideoRef.current) {
      myVideoRef.current.srcObject = mediaStream
    }
    return mediaStream
  }

  const startCall = async () => {
    setCallState('calling')
    const mediaStream = await getMedia()

    const p = new SimplePeer({
      initiator: true,
      trickle: false,
      stream: mediaStream
    })

    p.on('signal', (signal) => {
      socket.emit('call_user', {
        matchId,
        signal,
        callerName: user.name
      })
    })

    p.on('stream', (remoteStream) => {
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = remoteStream
      }
      setCallState('connected')
    })

    p.on('error', () => endCall())
    setPeer(p)
  }

  const acceptCall = async () => {
    setCallState('connected')
    const mediaStream = await getMedia()

    const p = new SimplePeer({
      initiator: false,
      trickle: false,
      stream: mediaStream
    })

    p.on('signal', (signal) => {
      socket.emit('accept_call', { matchId, signal })
    })

    p.on('stream', (remoteStream) => {
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = remoteStream
      }
    })

    p.signal(incomingSignal)
    p.on('error', () => endCall())
    setPeer(p)
  }

  const endCall = () => {
    socket.emit('end_call', { matchId })
    if (stream) stream.getTracks().forEach(t => t.stop())
    if (peer) peer.destroy()
    setPeer(null)
    setStream(null)
    setCallState('idle')
  }

  const toggleMute = () => {
    if (stream) {
      stream.getAudioTracks().forEach(t => t.enabled = !t.enabled)
      setIsMuted(!isMuted)
    }
  }

  const toggleVideo = () => {
    if (stream) {
      stream.getVideoTracks().forEach(t => t.enabled = !t.enabled)
      setIsVideoOff(!isVideoOff)
    }
  }

  return (
    <div>
      {/* Video Call Button */}
      {callState === 'idle' && (
        <button style={styles.callBtn} onClick={startCall}>
          📹
        </button>
      )}

      {/* Calling screen */}
      {callState === 'calling' && (
        <div style={styles.overlay}>
          <div style={styles.callBox}>
            <div style={styles.callEmoji}>📹</div>
            <h3 style={styles.callText}>Calling...</h3>
            <p style={styles.callSub}>Waiting for the other person to accept</p>
            <button style={styles.endBtn} onClick={endCall}>End Call</button>
          </div>
        </div>
      )}

      {/* Incoming call screen */}
      {callState === 'incoming' && (
        <div style={styles.overlay}>
          <div style={styles.callBox}>
            <div style={styles.callEmoji}>📹</div>
            <h3 style={styles.callText}>{callerName} is calling...</h3>
            <div style={styles.btnRow}>
              <button style={styles.acceptBtn} onClick={acceptCall}>✅ Accept</button>
              <button style={styles.endBtn} onClick={() => {
                socket.emit('end_call', { matchId })
                setCallState('idle')
              }}>❌ Decline</button>
            </div>
          </div>
        </div>
      )}

      {/* Active call screen */}
      {callState === 'connected' && (
        <div style={styles.videoOverlay}>
          {/* Remote video (big) */}
          <video
            ref={remoteVideoRef}
            autoPlay
            playsInline
            style={styles.remoteVideo}
          />

          {/* My video (small) */}
          <video
            ref={myVideoRef}
            autoPlay
            playsInline
            muted
            style={styles.myVideo}
          />

          {/* Controls */}
          <div style={styles.controls}>
            <button
              style={{ ...styles.controlBtn, background: isMuted ? '#ff6b6b' : 'rgba(255,255,255,0.2)' }}
              onClick={toggleMute}
            >
              {isMuted ? '🔇' : '🎤'}
            </button>
            <button style={styles.hangupBtn} onClick={endCall}>
              📵
            </button>
            <button
              style={{ ...styles.controlBtn, background: isVideoOff ? '#ff6b6b' : 'rgba(255,255,255,0.2)' }}
              onClick={toggleVideo}
            >
              {isVideoOff ? '📷' : '📹'}
            </button>
          </div>
        </div>
      )}

      {/* My video preview while calling */}
      {callState === 'calling' && (
        <video
          ref={myVideoRef}
          autoPlay
          playsInline
          muted
          style={{ display: 'none' }}
        />
      )}
    </div>
  )
}

const styles = {
  callBtn: { padding: '12px 16px', background: '#00b894', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '18px' },
  overlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999 },
  callBox: { background: 'white', borderRadius: '20px', padding: '48px', textAlign: 'center', minWidth: '300px' },
  callEmoji: { fontSize: '64px', marginBottom: '16px' },
  callText: { margin: '0 0 8px', fontSize: '24px', color: '#1a1a2e' },
  callSub: { margin: '0 0 24px', color: '#666' },
  btnRow: { display: 'flex', gap: '16px', justifyContent: 'center' },
  acceptBtn: { padding: '12px 24px', background: '#00b894', color: 'white', border: 'none', borderRadius: '12px', cursor: 'pointer', fontSize: '16px', fontWeight: 'bold' },
  endBtn: { padding: '12px 24px', background: '#ff6b6b', color: 'white', border: 'none', borderRadius: '12px', cursor: 'pointer', fontSize: '16px', fontWeight: 'bold' },
  videoOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: '#000', zIndex: 9999 },
  remoteVideo: { width: '100%', height: '100%', objectFit: 'cover' },
  myVideo: { position: 'absolute', bottom: '100px', right: '20px', width: '160px', height: '120px', borderRadius: '12px', objectFit: 'cover', border: '3px solid white' },
  controls: { position: 'absolute', bottom: '32px', left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: '16px', alignItems: 'center' },
  controlBtn: { width: '56px', height: '56px', borderRadius: '50%', border: 'none', cursor: 'pointer', fontSize: '22px', color: 'white' },
  hangupBtn: { width: '72px', height: '72px', borderRadius: '50%', background: '#ff6b6b', border: 'none', cursor: 'pointer', fontSize: '28px' }
}