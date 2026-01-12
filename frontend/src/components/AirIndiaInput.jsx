import { useState } from 'react'
import PropTypes from 'prop-types'

/**
 * Air India style input box with menu icon and send button
 */
export default function AirIndiaInput({ onSend, sending }) {
    const [text, setText] = useState('')

    const handleSubmit = () => {
        if (!text.trim() || sending) return
        onSend(text.trim())
        setText('')
    }

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            handleSubmit()
        }
    }

    return (
        <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '12px 16px',
            background: 'white',
            borderRadius: '8px',
        }}>
            {/* Menu Icon */}
            <button
                onClick={(e) => e.preventDefault()}
                style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    padding: '4px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                }}
            >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <rect x="3" y="5" width="18" height="2" fill="#C41E3A" rx="1" />
                    <rect x="3" y="11" width="18" height="2" fill="#C41E3A" rx="1" />
                    <rect x="3" y="17" width="18" height="2" fill="#C41E3A" rx="1" />
                </svg>
            </button>

            {/* Input Field */}
            <input
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Type your question here..."
                disabled={sending}
                style={{
                    flex: 1,
                    border: 'none',
                    outline: 'none',
                    fontSize: '14px',
                    color: '#666',
                    background: 'transparent',
                    fontFamily: 'inherit',
                }}
            />

            {/* Send Button */}
            <button
                onClick={handleSubmit}
                disabled={sending || !text.trim()}
                style={{
                    background: 'none',
                    border: 'none',
                    cursor: sending || !text.trim() ? 'default' : 'pointer',
                    padding: '4px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    opacity: sending || !text.trim() ? 0.3 : 1,
                    transition: 'opacity 0.2s',
                }}
            >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <path d="M2 21l21-9L2 3v7l15 2-15 2v7z" fill="#C41E3A" />
                </svg>
            </button>
        </div>
    )
}

AirIndiaInput.propTypes = {
    onSend: PropTypes.func.isRequired,
    sending: PropTypes.bool,
}
