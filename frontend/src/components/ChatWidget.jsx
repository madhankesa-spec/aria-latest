import { motion, AnimatePresence } from 'framer-motion'
import FeedbackModal from './FeedbackModal'
import PropTypes from 'prop-types'
import { useState, useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useChatStore } from '../store/chatStore'
import ReactMarkdown from 'react-markdown'


import InlineClientGrid from './InlineClientGrid'
import InlineAddressGrid from './InlineAddressGrid'

/**
 * Air India Chat Widget - Exact replica
 */
export default function ChatWidget({ isOpen, onClose, onSend, sending, actionItems }) {
    const { i18n } = useTranslation()
    const [showFeedback, setShowFeedback] = useState(false)
    const messages = useChatStore(state => state.messages)
    const customLang = useChatStore(state => state.customLang)
    const clearMessages = useChatStore(state => state.clearMessages)

    // We keep local inputText for the typing field
    const [inputText, setInputText] = useState('')
    const [loadingStage, setLoadingStage] = useState(0) // 0=all skeleton, 1=message, 2=buttons, 3=all content
    const [isMenuOpen, setIsMenuOpen] = useState(false)
    const [isTyping, setIsTyping] = useState(false)

    // Voice Input State
    const [isListening, setIsListening] = useState(false)
    const recognitionRef = useRef(null)
    const inputRef = useRef(null)

    const scrollRef = useRef(null)
    const animatedIds = useRef(new Set())

    // Voice Input Handler - Create instance on demand for stability
    const handleVoiceInput = () => {
        if (isListening) {
            recognitionRef.current?.stop()
            return
        }

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
        if (!SpeechRecognition) {
            alert("Your browser does not support voice input.")
            return
        }

        const recognition = new SpeechRecognition()
        recognition.continuous = false
        recognition.interimResults = false

        // Determine language
        const lang = customLang || i18n.language || 'en'
        let recognitionLang = 'en-US'
        if (lang.includes('te')) recognitionLang = 'te-IN'
        if (lang.includes('hi')) recognitionLang = 'hi-IN'
        recognition.lang = recognitionLang
        console.log(`[ChatWidget] Listening in: ${recognitionLang}`)

        recognition.onstart = () => setIsListening(true)
        recognition.onend = () => setIsListening(false)
        recognition.onresult = (event) => {
            const results = event.results
            const result = results[results.length - 1]
            if (result.isFinal) {
                const transcript = result[0].transcript
                setInputText(prev => {
                    const cleanPrev = (prev || '').trim()
                    return cleanPrev ? `${cleanPrev} ${transcript}` : transcript
                })
            } else if (results.length === 1 && result[0]) {
                // Fallback for single result often being final
                const transcript = result[0].transcript
                setInputText(prev => {
                    const cleanPrev = (prev || '').trim()
                    return cleanPrev ? `${cleanPrev} ${transcript}` : transcript
                })
            }
        }
        recognition.onerror = (event) => {
            console.error("Speech recognition error", event.error)
            setIsListening(false)
            if (event.error === 'not-allowed') alert("Please allow microphone access.")
        }

        recognitionRef.current = recognition
        try {
            recognition.start()
        } catch (e) { console.error(e) }
    }

    // Progressive content reveal and state reset on open
    useEffect(() => {
        if (isOpen && loadingStage === 0) {
            const timer1 = setTimeout(() => setLoadingStage(1), 500)
            const timer2 = setTimeout(() => setLoadingStage(2), 1000)
            const timer3 = setTimeout(() => setLoadingStage(3), 1500)
            return () => {
                clearTimeout(timer1); clearTimeout(timer2); clearTimeout(timer3);
            }
        }
    }, [isOpen])

    // Auto-scroll to bottom after content loads
    useEffect(() => {
        if (scrollRef.current) {
            setTimeout(() => {
                scrollRef.current.scrollTo({
                    top: scrollRef.current.scrollHeight,
                    behavior: 'smooth'
                })
            }, 100)
        }
    }, [loadingStage, messages, isTyping])

    // Sync typing indicator with sending prop
    useEffect(() => {
        setIsTyping(sending)
    }, [sending])

    const handleClose = () => setShowFeedback(true)
    const handleFeedbackClose = () => {
        setShowFeedback(false);
        onClose();
        clearMessages?.();
        setLoadingStage(0);
        setInputText('');
        setIsTyping(false);
    }
    const handleFeedbackSubmit = (data) => console.log('Feedback:', data)

    const handleLocalSend = (text) => {
        if (!text.trim()) return

        // Pass to parent/store handler
        onSend?.(text)

        setInputText('')
        setIsMenuOpen(false)
        // isTyping state usually handled by prop 'sending' or store 'status.sending'
    }

    return (
        <AnimatePresence>
            <style>
                {`
                @keyframes spin {
                    to { transform: rotate(360deg); }
                }
                `}
            </style>
            {isOpen && (
                <>
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={handleClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0, 0, 0, 0.4)', zIndex: 9998 }} />

                    <motion.div
                        initial={{ opacity: 0, x: 400 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 400 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                        style={{ position: 'fixed', top: 'auto', right: '10px', bottom: '10px', width: '390px', height: '650px', background: messages.length > 0 ? '#98002E' : '#fce4dd', borderRadius: '16px', boxShadow: '0 12px 48px rgba(0, 0, 0, 0.25)', zIndex: 9999, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
                    >
                        <AnimatePresence>{showFeedback && <FeedbackModal onClose={handleFeedbackClose} onSubmit={handleFeedbackSubmit} />}</AnimatePresence>

                        {/* Header */}
                        <div style={{ background: 'transparent', padding: messages.length > 0 ? '12px 16px' : '16px 20px', transition: 'all 0.3s ease' }}>
                            {messages.length > 0 ? (
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#fce4dd', overflow: 'hidden' }}>
                                            <img src="/aria-bot.png" alt="Aria" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                        </div>
                                        <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: 'white' }}>Aria</h2>
                                    </div>
                                    <div style={{ display: 'flex', gap: '12px' }}>
                                        <button onClick={onClose} style={{ color: 'white', background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '24px', padding: 0 }}>−</button>
                                        <button onClick={handleClose} style={{ color: 'white', background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '24px', padding: 0 }}>×</button>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginBottom: '16px' }}>
                                        <button onClick={onClose} style={{ width: '32px', height: '32px', borderRadius: '4px', background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '20px', color: '#333', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>−</button>
                                        <button onClick={handleClose} style={{ width: '32px', height: '32px', borderRadius: '4px', background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '20px', color: '#333' }}>×</button>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                        <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'linear-gradient(135deg, #fce4dd, #f9d5c6)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                                            <img src="/aria-bot.png" alt="Aria Bot" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                        </div>
                                        <h2 style={{ margin: 0, fontSize: '28px', fontWeight: 700, color: '#C41E3A' }}>Aria</h2>
                                    </div>
                                </>
                            )}
                        </div>

                        {/* Relative Container for Body and Slide-up Menu */}
                        <div style={{ flex: 1, position: 'relative', overflow: 'hidden', display: 'flex', flexDirection: 'column', background: '#fce4dd', borderRadius: messages.length > 0 ? '24px 24px 0 0' : '0' }}>

                            {/* Main Chat Body - Scrollable */}
                            <div ref={scrollRef} className='chat-widget-scroll' style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>

                                {messages.length === 0 ? (
                                    /* LANDING VIEW */
                                    <div style={{ display: 'flex', gap: '12px' }}>
                                        {/* Left Column: Avatar */}
                                        <div style={{ flexShrink: 0 }}>
                                            {loadingStage === 0 ? (
                                                <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#e5e7eb', animation: 'pulse 1.5s ease-in-out infinite' }} />
                                            ) : (
                                                <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'linear-gradient(135deg, #fce4dd, #f9d5c6)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                                                    <img src="/aria-bot.png" alt="Aria Bot" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                </div>
                                            )}
                                        </div>

                                        {/* Right Column: Content Flow */}
                                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '16px' }}>

                                            {/* Greeting Message */}
                                            {loadingStage >= 1 ? (
                                                <div style={{ background: 'white', borderRadius: '16px', padding: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
                                                    <p style={{ margin: 0, fontSize: '14px', color: '#333', lineHeight: 1.8 }}>
                                                        <strong>Greetings! I'm Aria</strong><br />
                                                        I'm here to answer any questions you may have about client management. Talk to me in English, Hindi, or Telugu.<br /><br />
                                                        Choose one of these popular topics or type your question below.
                                                    </p>
                                                </div>
                                            ) : (
                                                <div style={{ background: 'white', borderRadius: '16px', padding: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
                                                    <div style={{ width: '50%', height: '16px', background: '#e5e7eb', borderRadius: '4px', marginBottom: '12px', animation: 'pulse 1.5s ease-in-out infinite' }} />
                                                    <div style={{ width: '100%', height: '12px', background: '#e5e7eb', borderRadius: '4px', marginBottom: '8px', animation: 'pulse 1.5s ease-in-out infinite', animationDelay: '0.1s' }} />
                                                    <div style={{ width: '95%', height: '12px', background: '#e5e7eb', borderRadius: '4px', marginBottom: '8px', animation: 'pulse 1.5s ease-in-out infinite', animationDelay: '0.2s' }} />
                                                    <div style={{ width: '70%', height: '12px', background: '#e5e7eb', borderRadius: '4px', marginBottom: '12px', animation: 'pulse 1.5s ease-in-out infinite', animationDelay: '0.3s' }} />
                                                    <div style={{ width: '60%', height: '12px', background: '#e5e7eb', borderRadius: '4px', marginBottom: '8px', animation: 'pulse 1.5s ease-in-out infinite', animationDelay: '0.4s' }} />
                                                    <div style={{ width: '85%', height: '12px', background: '#e5e7eb', borderRadius: '4px', marginBottom: '8px', animation: 'pulse 1.5s ease-in-out infinite', animationDelay: '0.5s' }} />
                                                    <div style={{ width: '55%', height: '12px', background: '#e5e7eb', borderRadius: '4px', animation: 'pulse 1.5s ease-in-out infinite', animationDelay: '0.6s' }} />
                                                </div>
                                            )}

                                            {/* Quick Action Buttons */}
                                            {loadingStage >= 2 ? (
                                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                                                    <button onClick={() => handleLocalSend('List all clients')} style={{ background: 'white', border: '1px solid #e5e7eb', borderRadius: '20px', padding: '10px 20px', fontSize: '13px', fontWeight: 500, color: '#333', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', transition: 'all 0.2s' }}>
                                                        <svg width="16" height="16" viewBox="0 0 16 16" style={{ flexShrink: 0 }}><rect x="2" y="2" width="12" height="12" rx="1" fill="none" stroke="#C41E3A" strokeWidth="1.5" /><line x1="5" y1="5" x2="11" y2="5" stroke="#C41E3A" strokeWidth="1.5" /><line x1="5" y1="8" x2="11" y2="8" stroke="#C41E3A" strokeWidth="1.5" /><line x1="5" y1="11" x2="9" y2="11" stroke="#C41E3A" strokeWidth="1.5" /></svg> List All Clients
                                                    </button>
                                                    <button onClick={() => handleLocalSend('Search clients')} style={{ background: 'white', border: '1px solid #e5e7eb', borderRadius: '20px', padding: '10px 20px', fontSize: '13px', fontWeight: 500, color: '#333', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', transition: 'all 0.2s' }}>
                                                        <svg width="16" height="16" viewBox="0 0 16 16" style={{ flexShrink: 0 }}><circle cx="6.5" cy="6.5" r="4.5" fill="none" stroke="#C41E3A" strokeWidth="1.5" /><line x1="9.5" y1="9.5" x2="14" y2="14" stroke="#C41E3A" strokeWidth="1.5" strokeLinecap="round" /></svg> Search
                                                    </button>
                                                    <button onClick={() => handleLocalSend('Get address')} style={{ background: 'white', border: '1px solid #e5e7eb', borderRadius: '20px', padding: '10px 20px', fontSize: '13px', fontWeight: 500, color: '#333', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', transition: 'all 0.2s', position: 'relative' }}>
                                                        <svg width="16" height="16" viewBox="0 0 16 16" style={{ flexShrink: 0 }}><path d="M8 2C5.8 2 4 3.8 4 6c0 3 4 8 4 8s4-5 4-8c0-2.2-1.8-4-4-4z" fill="none" stroke="#C41E3A" strokeWidth="1.5" /><circle cx="8" cy="6" r="1.5" fill="#C41E3A" /></svg> Address <span style={{ position: 'absolute', top: '-6px', right: '-6px', background: '#C41E3A', color: 'white', fontSize: '9px', fontWeight: 700, padding: '2px 6px', borderRadius: '4px' }}>NEW</span>
                                                    </button>
                                                    <button onClick={() => handleLocalSend('Change language')} style={{ background: 'white', border: '1px solid #e5e7eb', borderRadius: '20px', padding: '10px 20px', fontSize: '13px', fontWeight: 500, color: '#333', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', transition: 'all 0.2s' }}>
                                                        <svg width="16" height="16" viewBox="0 0 16 16" style={{ flexShrink: 0 }}><circle cx="8" cy="8" r="6" fill="none" stroke="#C41E3A" strokeWidth="1.5" /><path d="M2 8h12M8 2c-2 2-2 10 0 12M8 2c2 2 2 10 0 12" stroke="#C41E3A" strokeWidth="1.5" fill="none" /></svg> Language
                                                    </button>

                                                </div>
                                            ) : (
                                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                                                    {[1, 2, 3, 4].map(i => (
                                                        <div key={i} style={{ background: '#e5e7eb', borderRadius: '20px', padding: '10px 20px', height: '40px', width: i === 3 ? '105px' : '140px', animation: 'pulse 1.5s ease-in-out infinite', animationDelay: `${i * 0.1}s` }} />
                                                    ))}
                                                </div>
                                            )}

                                            {/* Spotlight & Closing */}
                                            {loadingStage >= 3 ? (
                                                <>
                                                    <div style={{ background: 'white', borderRadius: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', overflow: 'hidden', border: '1px solid #f0f0f0' }}>
                                                        {/* Header Portion */}
                                                        <div style={{ padding: '15px 20px 10px' }}>
                                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                                                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#b61032" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                                    <circle cx="12" cy="12" r="3" />
                                                                    <path d="M12 9V5" /><circle cx="12" cy="3" r="2" />
                                                                    <path d="M10 14L7 18" /><circle cx="6" cy="19" r="2" />
                                                                    <path d="M14 14L17 18" /><circle cx="18" cy="19" r="2" />
                                                                </svg>
                                                                <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 700, color: '#b61032', fontFamily: 'NunitoSans, sans-serif' }}>Skill Spotlight</h3>
                                                            </div>
                                                            <p style={{ margin: 0, fontSize: '13px', color: '#666', fontWeight: 600 }}>Do you know I can help you to..</p>
                                                        </div>

                                                        {/* List Items */}
                                                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                                                            <div style={{ padding: '11px 20px', borderTop: '1px solid #f0f0f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', transition: 'background 0.2s' }} onClick={() => handleLocalSend('List all clients')} onMouseEnter={(e) => e.currentTarget.style.background = '#f9fafb'} onMouseLeave={(e) => e.currentTarget.style.background = 'white'}>
                                                                <span style={{ fontSize: '13px', color: '#4b5563', fontWeight: 700, lineHeight: 1.4, flex: 1 }}>Search and manage client records</span>
                                                                <span style={{ color: '#9ca3af', fontWeight: 'bold', paddingLeft: '12px' }}>›</span>
                                                            </div>
                                                            <div style={{ padding: '11px 20px', borderTop: '1px solid #f0f0f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', transition: 'background 0.2s' }} onClick={() => handleLocalSend('Get address information')} onMouseEnter={(e) => e.currentTarget.style.background = '#f9fafb'} onMouseLeave={(e) => e.currentTarget.style.background = 'white'}>
                                                                <span style={{ fontSize: '13px', color: '#4b5563', fontWeight: 700, lineHeight: 1.4, flex: 1 }}>Get address information</span>
                                                                <span style={{ color: '#9ca3af', fontWeight: 'bold', paddingLeft: '12px' }}>›</span>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div style={{ background: 'white', borderRadius: '16px', padding: '16px 20px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', width: 'fit-content', maxWidth: '90%' }}>
                                                        <p style={{ margin: 0, fontSize: '14px', color: '#333', lineHeight: 1.6 }}>Something else on your mind? Please type it in the text box below.</p>
                                                    </div>
                                                </>
                                            ) : (
                                                <div style={{ width: '100%', height: '150px', background: '#e5e7eb', borderRadius: '16px', animation: 'pulse 1.5s ease-in-out infinite' }} />
                                            )}
                                        </div>
                                    </div>
                                ) : (
                                    /* ACTIVE CHAT VIEW */
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                                        {messages.map((m) => ({
                                            ...m,
                                            type: m.role === 'user' ? 'user' : 'bot',
                                            text: m.content
                                        })).map((msg, index) => (
                                            <div key={index} style={{ display: 'flex', flexDirection: 'column', alignItems: msg.type === 'user' ? 'flex-end' : 'flex-start' }}>

                                                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', maxWidth: '100%' }}>
                                                    {/* Left Logo for Bot Bubble */}
                                                    {msg.type === 'bot' && (
                                                        <div style={{ width: '28px', height: '28px', borderRadius: '50%', overflow: 'hidden', background: '#fce4dd', flexShrink: 0, marginTop: '2px' }}>
                                                            <img src="/aria-bot.png" alt="Aria" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                        </div>
                                                    )}

                                                    <div style={{
                                                        background: msg.type === 'user' ? '#C41E3A' : 'white',
                                                        color: msg.type === 'user' ? 'white' : '#333',
                                                        padding: '12px 16px',
                                                        borderRadius: msg.type === 'user' ? '16px 16px 4px 16px' : '4px 16px 16px 16px',
                                                        fontSize: '14px',
                                                        lineHeight: 1.6,
                                                        maxWidth: (msg.meta && msg.meta.type === 'grid') ? '92%' : '85%',
                                                        boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                                                    }}>
                                                        {msg.type === 'bot' ? (
                                                            <>
                                                                <Typewriter
                                                                    text={msg.text}
                                                                    animate={!animatedIds.current.has(msg.id) && (Date.now() - (msg.ts || 0) < 60000)}
                                                                    onComplete={() => msg.id && animatedIds.current.add(msg.id)}
                                                                />
                                                                {msg.meta?.type === 'grid' && msg.meta?.payload?.kind === 'clients' && (
                                                                    <div style={{ marginTop: '12px', background: '#f9fafb', borderRadius: '8px', overflow: 'hidden' }}>
                                                                        <InlineClientGrid
                                                                            rows={msg.meta.payload.rows || []}
                                                                            pageSize={5}
                                                                        />
                                                                    </div>
                                                                )}
                                                                {msg.meta?.type === 'grid' && msg.meta?.payload?.kind === 'addresses' && (
                                                                    <div style={{ marginTop: '12px', background: '#f9fafb', borderRadius: '8px', overflow: 'hidden' }}>
                                                                        <InlineAddressGrid
                                                                            rows={msg.meta.payload.rows || []}
                                                                            pageSize={5}
                                                                        />
                                                                    </div>
                                                                )}
                                                                <MessageActions text={msg.text} lang={customLang || i18n.language} />

                                                            </>
                                                        ) : msg.text}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}

                                        {/* Typing Indicator */}
                                        {isTyping && (
                                            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                                                <div style={{ width: '28px', height: '28px', borderRadius: '50%', overflow: 'hidden', background: '#fce4dd' }}>
                                                    <img src="/aria-bot.png" alt="Aria" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                </div>
                                                <div style={{ display: 'flex', gap: '4px', padding: '10px 0' }}>
                                                    {[0, 1, 2].map((i) => (
                                                        <motion.div
                                                            key={i}
                                                            style={{ width: '8px', height: '8px', background: '#fecaca', borderRadius: '50%' }}
                                                            animate={{ y: [0, -6, 0] }}
                                                            transition={{ duration: 0.6, repeat: Infinity, ease: 'easeInOut', delay: i * 0.2 }}
                                                        />
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* Slide-up Menu */}
                            <AnimatePresence>
                                {isMenuOpen && (
                                    <motion.div
                                        initial={{ y: '100%' }}
                                        animate={{ y: 0 }}
                                        exit={{ y: '100%' }}
                                        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                                        style={{ position: 'absolute', inset: 0, top: '20px', background: 'white', zIndex: 10, overflowY: 'auto', padding: '20px', borderTopLeftRadius: '24px', borderTopRightRadius: '24px', boxShadow: '0 -4px 20px rgba(0,0,0,0.1)' }}
                                    >
                                        <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#333', marginBottom: '16px' }}>Client Management</h3>
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '24px' }}>
                                            <div onClick={() => { handleLocalSend('List all clients'); setIsMenuOpen(false); }} style={{ background: '#f9fafb', padding: '12px', borderRadius: '12px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', cursor: 'pointer', textAlign: 'center' }}>
                                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#C41E3A" strokeWidth="1.5"><rect x="3" y="3" width="18" height="18" rx="2" /><line x1="3" y1="9" x2="21" y2="9" /><line x1="9" y1="21" x2="9" y2="9" /></svg>
                                                <span style={{ fontSize: '11px', fontWeight: 600, color: '#4b5563' }}>All Clients</span>
                                            </div>
                                            <div onClick={() => { handleLocalSend('Search clients'); setIsMenuOpen(false); }} style={{ background: '#f9fafb', padding: '12px', borderRadius: '12px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', cursor: 'pointer', textAlign: 'center' }}>
                                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#C41E3A" strokeWidth="1.5"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
                                                <span style={{ fontSize: '11px', fontWeight: 600, color: '#4b5563' }}>Search</span>
                                            </div>
                                        </div>

                                        <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#333', marginBottom: '16px' }}>General</h3>
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>

                                            <div onClick={() => { handleLocalSend('Get address'); setIsMenuOpen(false); }} style={{ background: '#f9fafb', padding: '12px', borderRadius: '12px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', cursor: 'pointer', textAlign: 'center' }}>
                                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#C41E3A" strokeWidth="1.5"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>
                                                <span style={{ fontSize: '11px', fontWeight: 600, color: '#4b5563' }}>Address</span>
                                            </div>

                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* Footer */}
                        <div style={{ background: 'white', borderTop: '1px solid rgba(0,0,0,0.1)', padding: '12px 16px' }}>
                            {/* Input Box */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'white', border: '1px solid #e5e7eb', borderRadius: '8px', padding: '8px 12px' }}>
                                <button onClick={() => setIsMenuOpen(!isMenuOpen)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
                                    {isMenuOpen ? (
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#C41E3A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
                                    ) : (
                                        <svg width="20" height="20" viewBox="0 0 20 20"><rect x="2" y="4" width="16" height="1.5" fill="#C41E3A" rx="0.5" /><rect x="2" y="9.25" width="16" height="1.5" fill="#C41E3A" rx="0.5" /><rect x="2" y="14.5" width="9" height="1.5" fill="#C41E3A" rx="0.5" /></svg>
                                    )}
                                </button>

                                {/* Voice Input Button */}
                                <button
                                    onClick={handleVoiceInput}
                                    style={{
                                        background: isListening ? '#ffebee' : 'none',
                                        border: 'none',
                                        cursor: 'pointer',
                                        padding: '4px',
                                        borderRadius: '50%',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        transition: 'all 0.2s',
                                        color: '#C41E3A'
                                    }}
                                    title="Voice Input"
                                >
                                    {isListening ? (
                                        <div style={{ width: '20px', height: '20px', border: '2px solid #C41E3A', borderRadius: '50%', borderTopColor: 'transparent', animation: 'spin 1s linear infinite' }} />
                                    ) : (
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                                            <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                                            <line x1="12" y1="19" x2="12" y2="23" />
                                            <line x1="8" y1="23" x2="16" y2="23" />
                                        </svg>
                                    )}
                                </button>

                                <textarea ref={inputRef} value={inputText} onChange={(e) => setInputText(e.target.value)} onKeyPress={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleLocalSend(inputText); } }} placeholder={isListening ? "Listening..." : "Type your question here..."} disabled={sending} style={{ flex: 1, border: 'none', outline: 'none', fontSize: '13px', color: '#666', background: 'transparent', resize: 'none', fontFamily: 'inherit', minHeight: '20px', maxHeight: '60px' }} rows="1" />
                                <button onClick={() => handleLocalSend(inputText)} disabled={sending || !inputText.trim()} style={{ background: 'none', border: 'none', cursor: sending || !inputText.trim() ? 'default' : 'pointer', padding: 0, opacity: sending || !inputText.trim() ? 0.3 : 1 }}>
                                    <svg width="20" height="20" viewBox="0 0 20 20"><path d="M2 18l18-8L2 2v6l13 2L2 12v6z" fill="#C41E3A" /></svg>
                                </button>
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    )
}




const MessageActions = ({ text, lang }) => {
    const [liked, setLiked] = useState(false)
    const [disliked, setDisliked] = useState(false)
    const [reported, setReported] = useState(false)
    const [speaking, setSpeaking] = useState(false)




    const handleSpeak = () => {
        if (speaking) {
            window.speechSynthesis.cancel();
            setSpeaking(false)
            return
        }

        let l = 'en-US'
        if (lang && typeof lang === 'string') {
            if (lang.includes('te')) l = 'te-IN'
            else if (lang.includes('hi')) l = 'hi-IN'
        }

        const utterance = new SpeechSynthesisUtterance(text)
        utterance.lang = l

        // Select Voice (Native)
        const voices = window.speechSynthesis.getVoices()
        const targetVoice = voices.find(v =>
            (v.lang.replace('_', '-') === l || v.lang.startsWith(l.split('-')[0])) &&
            (v.name.includes('Google') || v.name.includes('Zira') || v.name.includes('Female'))
        ) || voices.find(v => v.lang.startsWith(l.split('-')[0]));

        if (targetVoice) utterance.voice = targetVoice

        utterance.onend = () => setSpeaking(false)
        utterance.onerror = () => setSpeaking(false)

        setSpeaking(true)
        window.speechSynthesis.speak(utterance)
    }

    const btnStyle = (active) => ({
        background: 'none',
        border: 'none',
        cursor: 'pointer',
        padding: '4px',
        color: active ? '#C41E3A' : '#9ca3af',
        transition: 'color 0.2s',
        display: 'flex', alignItems: 'center'
    })

    return (
        <div style={{ display: 'flex', gap: '12px', marginTop: '12px', borderTop: '1px solid #f3f4f6', paddingTop: '8px' }}>
            {/* Hidden container for Talkify */}


            <button onClick={handleSpeak} style={btnStyle(speaking)} title="Read Aloud">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg>
            </button>
            <div style={{ flex: 1 }} />
            <button onClick={() => { setLiked(!liked); setDisliked(false); }} style={btnStyle(liked)} title="Helpful">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"></path></svg>
            </button>
            <button onClick={() => { setDisliked(!disliked); setLiked(false); }} style={btnStyle(disliked)} title="Not Helpful">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3zm7-13h2.67A2.31 2.31 0 0 1 22 4v7a2.31 2.31 0 0 1-2.33 2H17"></path></svg>
            </button>
            <button onClick={() => setReported(!reported)} style={btnStyle(reported)} title="Report">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
            </button>
        </div>
    )
}

// Simple Typewriter Component
const Typewriter = ({ text, animate = true, onComplete }) => {
    const [displayedText, setDisplayedText] = useState(animate ? '' : text)
    const onCompleteRef = useRef(onComplete)

    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])

    useEffect(() => {
        if (!animate) {
            setDisplayedText(text)
            return
        }

        let index = 0
        setDisplayedText('')
        const interval = setInterval(() => {
            index++
            setDisplayedText(text.slice(0, index))
            if (index === text.length) {
                clearInterval(interval)
                onCompleteRef.current?.()
            }
        }, 30) // Speed of typing
        return () => clearInterval(interval)
    }, [text, animate]) // Removed onComplete from dependencies

    return (
        <ReactMarkdown
            components={{
                // Custom styles for markdown elements
                p: ({ node, ...props }) => <p style={{ margin: 0 }} {...props} />,
                strong: ({ node, ...props }) => <strong style={{ fontWeight: 700 }} {...props} />,
                em: ({ node, ...props }) => <em style={{ fontStyle: 'italic' }} {...props} />,
                ul: ({ node, ...props }) => <ul style={{ margin: '8px 0', paddingLeft: '20px' }} {...props} />,
                ol: ({ node, ...props }) => <ol style={{ margin: '8px 0', paddingLeft: '20px' }} {...props} />,
                li: ({ node, ...props }) => <li style={{ marginBottom: '4px' }} {...props} />,
                code: ({ node, inline, ...props }) =>
                    inline
                        ? <code style={{ background: '#f3f4f6', padding: '2px 6px', borderRadius: '4px', fontSize: '13px' }} {...props} />
                        : <code style={{ display: 'block', background: '#f3f4f6', padding: '12px', borderRadius: '8px', fontSize: '13px', overflowX: 'auto' }} {...props} />,
            }}
        >
            {displayedText}
        </ReactMarkdown>
    )
}

ChatWidget.propTypes = {
    isOpen: PropTypes.bool.isRequired,
    onClose: PropTypes.func.isRequired,
    onSend: PropTypes.func.isRequired,
    sending: PropTypes.bool,
    actionItems: PropTypes.arrayOf(PropTypes.shape({ key: PropTypes.string.isRequired, label: PropTypes.string.isRequired, onClick: PropTypes.func.isRequired })),
}
