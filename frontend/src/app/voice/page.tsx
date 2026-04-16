'use client'

import { useState, useRef, useEffect } from 'react'
import Layout from '../layout'
import { 
  Mic, MicOff, Volume2, VolumeX, Settings, Play, Pause,
  Waveform, Speech, Languages, Voice, Download, Upload,
  AlertCircle, Check, X
} from 'lucide-react'

interface VoiceConfig {
  inputDevice: string
  outputDevice: string
  inputLanguage: string
  outputLanguage: string
  voiceModel: string
  autoActivate: boolean
  soundEffects: boolean
}

interface VoicePreset {
  id: string
  name: string
  description: string
  icon: string
}

const VOICE_PRESETS: VoicePreset[] = [
  { id: 'assistant', name: 'Assistant', description: 'Professional AI assistant', icon: '🤖' },
  { id: 'narrator', name: 'Narrator', description: 'Storytelling voice', icon: '📖' },
  { id: 'technical', name: 'Technical', description: 'Clear technical explanations', icon: '💻' },
  { id: 'friendly', name: 'Friendly', description: 'Casual and warm', icon: '😊' },
]

const LANGUAGES = [
  { code: 'en-US', name: 'English (US)' },
  { code: 'en-GB', name: 'English (UK)' },
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'ja', name: 'Japanese' },
  { code: 'ko', name: 'Korean' },
  { code: 'zh', name: 'Chinese' },
]

const VOICE_MODELS = [
  { id: 'tts-1', name: 'TTS-1 (Fast)', description: 'Low latency, good quality' },
  { id: 'tts-1-hd', name: 'TTS-1 HD (High Quality)', description: 'Best quality, slower' },
  { id: 'eleven', name: 'Eleven Labs', description: 'Natural sounding voices' },
]

export default function VoicePage() {
  const [isListening, setIsListening] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [audioLevel, setAudioLevel] = useState(0)
  const [config, setConfig] = useState<VoiceConfig>({
    inputDevice: 'default',
    outputDevice: 'default',
    inputLanguage: 'en-US',
    outputLanguage: 'en-US',
    voiceModel: 'tts-1',
    autoActivate: true,
    soundEffects: true,
  })
  const [selectedPreset, setSelectedPreset] = useState('assistant')
  const [history, setHistory] = useState<{role: 'user' | 'assistant', text: string, timestamp: string}[]>([
    { role: 'user', text: 'Build a web scraper in Python', timestamp: '2:30 PM' },
    { role: 'assistant', text: 'I\'ll create a web scraper with error handling and rate limiting.', timestamp: '2:30 PM' },
    { role: 'user', text: 'Add CSV export functionality', timestamp: '2:31 PM' },
    { role: 'assistant', text: 'Done! I\'ve added CSV export with configurable columns.', timestamp: '2:31 PM' },
  ])

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number>()

  useEffect(() => {
    if (isListening && canvasRef.current) {
      const canvas = canvasRef.current
      const ctx = canvas.getContext('2d')
      if (!ctx) return

      const draw = () => {
        ctx.fillStyle = '#1e293b'
        ctx.fillRect(0, 0, canvas.width, canvas.height)
        
        const barCount = 40
        const barWidth = canvas.width / barCount - 2
        
        for (let i = 0; i < barCount; i++) {
          const height = Math.random() * (isListening ? 60 : 10) + 10
          const hue = 200 + Math.random() * 40
          ctx.fillStyle = `hsl(${hue}, 70%, 60%)`
          ctx.fillRect(
            i * (barWidth + 2),
            canvas.height - height,
            barWidth,
            height
          )
        }
        
        animationRef.current = requestAnimationFrame(draw)
      }
      
      draw()
    } else if (canvasRef.current) {
      const canvas = canvasRef.current
      const ctx = canvas.getContext('2d')
      if (ctx) {
        ctx.fillStyle = '#1e293b'
        ctx.fillRect(0, 0, canvas.width, canvas.height)
      }
    }

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current)
    }
  }, [isListening])

  const toggleListening = () => {
    setIsListening(!isListening)
    if (!isListening) {
      setTranscript('')
    }
  }

  const toggleSpeaking = () => {
    setIsSpeaking(!isSpeaking)
  }

  const speakText = (text: string) => {
    setIsSpeaking(true)
    setTimeout(() => setIsSpeaking(false), 2000)
  }

  return (
    <Layout>
      <div className="page-header">
        <div>
          <h1>🎤 Voice</h1>
          <p style={{ color: '#94a3b8', marginTop: '0.25rem' }}>
            Voice input/output for agents
          </p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button className="btn btn-secondary">
            <Settings size={16} /> Settings
          </button>
        </div>
      </div>

      <div className="voice-container">
        <div className="voice-main">
          <div className="voice-control-panel">
            <div className="voice-visualizer">
              <canvas 
                ref={canvasRef}
                width={600}
                height={100}
                className="audio-canvas"
              />
            </div>

            <div className="voice-buttons">
              <button 
                className={`voice-btn input ${isListening ? 'active' : ''}`}
                onClick={toggleListening}
              >
                {isListening ? <Mic size={32} /> : <MicOff size={32} />}
                <span>{isListening ? 'Listening...' : 'Click to speak'}</span>
              </button>

              <button 
                className={`voice-btn output ${isSpeaking ? 'active' : ''}`}
                onClick={toggleSpeaking}
              >
                {isSpeaking ? <Volume2 size={32} /> : <VolumeX size={32} />}
                <span>{isSpeaking ? 'Speaking...' : 'Test output'}</span>
              </button>
            </div>

            {transcript && (
              <div className="transcript-box">
                <div className="transcript-label">Live Transcript:</div>
                <p>{transcript}</p>
              </div>
            )}
          </div>

          <div className="voice-history">
            <h3>Conversation History</h3>
            <div className="history-list">
              {history.map((msg, i) => (
                <div key={i} className={`history-item ${msg.role}`}>
                  <div className="history-header">
                    <span className="history-role">
                      {msg.role === 'user' ? <Mic size={14} /> : <Speech size={14} />}
                      {msg.role === 'user' ? 'You' : 'Assistant'}
                    </span>
                    <span className="history-time">{msg.timestamp}</span>
                  </div>
                  <p className="history-text">{msg.text}</p>
                  <div className="history-actions">
                    <button className="btn-icon" onClick={() => speakText(msg.text)}>
                      <Volume2 size={14} />
                    </button>
                    <button className="btn-icon">
                      <Download size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="voice-sidebar">
          <div className="sidebar-section">
            <h4>Voice Presets</h4>
            <div className="preset-grid">
              {VOICE_PRESETS.map(preset => (
                <button 
                  key={preset.id}
                  className={`preset-btn ${selectedPreset === preset.id ? 'selected' : ''}`}
                  onClick={() => setSelectedPreset(preset.id)}
                >
                  <span className="preset-icon">{preset.icon}</span>
                  <span className="preset-name">{preset.name}</span>
                  <span className="preset-desc">{preset.description}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="sidebar-section">
            <h4>Input Settings</h4>
            <div className="config-field">
              <label>Microphone</label>
              <select 
                className="input"
                value={config.inputDevice}
                onChange={(e) => setConfig({...config, inputDevice: e.target.value})}
              >
                <option value="default">Default Microphone</option>
                <option value="mic1">Built-in Microphone</option>
                <option value="mic2">USB Microphone</option>
              </select>
            </div>

            <div className="config-field">
              <label>Input Language</label>
              <select 
                className="input"
                value={config.inputLanguage}
                onChange={(e) => setConfig({...config, inputLanguage: e.target.value})}
              >
                {LANGUAGES.map(lang => (
                  <option key={lang.code} value={lang.code}>{lang.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="sidebar-section">
            <h4>Output Settings</h4>
            <div className="config-field">
              <label>Speaker</label>
              <select 
                className="input"
                value={config.outputDevice}
                onChange={(e) => setConfig({...config, outputDevice: e.target.value})}
              >
                <option value="default">Default Speaker</option>
                <option value="speaker1">Built-in Speakers</option>
                <option value="speaker2">External Speakers</option>
              </select>
            </div>

            <div className="config-field">
              <label>Voice Model</label>
              <select 
                className="input"
                value={config.voiceModel}
                onChange={(e) => setConfig({...config, voiceModel: e.target.value})}
              >
                {VOICE_MODELS.map(model => (
                  <option key={model.id} value={model.id}>{model.name}</option>
                ))}
              </select>
            </div>

            <div className="config-toggle">
              <div>
                <label>Auto-activate</label>
                <p>Start listening automatically</p>
              </div>
              <input 
                type="checkbox"
                checked={config.autoActivate}
                onChange={(e) => setConfig({...config, autoActivate: e.target.checked})}
              />
            </div>

            <div className="config-toggle">
              <div>
                <label>Sound effects</label>
                <p>Play audio feedback</p>
              </div>
              <input 
                type="checkbox"
                checked={config.soundEffects}
                onChange={(e) => setConfig({...config, soundEffects: e.target.checked})}
              />
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}