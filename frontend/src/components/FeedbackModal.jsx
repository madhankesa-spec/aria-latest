import { motion } from 'framer-motion'
import PropTypes from 'prop-types'
import { useState } from 'react'

/**
 * Feedback Modal - Air India exact style
 */
function FeedbackModal({ onClose, onSubmit }) {
    const [helpful, setHelpful] = useState(null)
    const [feedback, setFeedback] = useState('')

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(180deg, #C41E3A 0%, #7D1F3E 100%)',
                borderRadius: '16px',
                zIndex: 10,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'flex-end',
                padding: '0',
            }}
        >
            {/* Close button */}
            <button
                onClick={onClose}
                style={{
                    position: 'absolute',
                    top: '20px',
                    right: '20px',
                    background: 'transparent',
                    border: 'none',
                    color: 'white',
                    fontSize: '28px',
                    cursor: 'pointer',
                    width: '40px',
                    height: '40px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    lineHeight: 1,
                    zIndex: 20
                }}
            >×</button>

            {/* Peach feedback card with avatar inside */}
            <div style={{
                background: '#fce4dd',
                borderRadius: '24px 24px 0 0',
                padding: '65px 40px 36px 40px',
                width: '100%',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                flex: 1,
                maxHeight: '85%',
            }}>
                {/* Avatar - positioned at top center INSIDE card */}
                <div style={{
                    position: 'absolute',
                    top: '-60px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: '130px',
                    height: '130px',
                    borderRadius: '50%',
                    background: 'white',
                    padding: '6px',
                    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.3)',
                }}>
                    <div style={{
                        width: '100%',
                        height: '100%',
                        borderRadius: '50%',
                        overflow: 'hidden',
                        background: 'linear-gradient(135deg, #fce4dd, #f9d5c6)',
                    }}>
                        <img src="/aria-bot.png" alt="Aria Bot" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                </div>

                <h3 style={{
                    margin: '0 0 28px 0',
                    fontSize: '22px',
                    fontWeight: 600,
                    color: '#2563eb',
                    textAlign: 'center',
                    lineHeight: 1.3,
                }}>
                    Was I able to help you with your questions?
                </h3>

                {/* Yes/No buttons */}
                <div style={{ display: 'flex', gap: '12px', marginBottom: '28px', justifyContent: 'center' }}>
                    <button
                        onClick={() => setHelpful(false)}
                        style={{
                            padding: '13px 42px',
                            borderRadius: '8px',
                            border: '2px solid #C41E3A', background: helpful === false ? '#C41E3A' : 'white', color: helpful === false ? 'white' : '#C41E3A', fontSize: '17px', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s',
                        }}>No</button>
                    <button
                        onClick={() => setHelpful(true)}
                        style={{
                            padding: '13px 42px',
                            borderRadius: '8px',
                            border: '2px solid #C41E3A', background: helpful === true ? '#C41E3A' : 'white', color: helpful === true ? 'white' : '#C41E3A', fontSize: '17px', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s',
                        }}>Yes</button>
                </div>

                {/* Feedback label */}
                <p style={{
                    margin: '0 0 12px 0',
                    fontSize: '14px',
                    color: '#333',
                    fontWeight: 400,
                    lineHeight: 1.4,
                }}>
                    Please share your suggestions and feedback (Optional)
                </p>

                {/* Textarea */}
                <textarea
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    placeholder="Type your message here..."
                    style={{
                        width: '100%',
                        minHeight: '100px',
                        padding: '16px',
                        borderRadius: '8px',
                        border: '1px solid #d1d5db',
                        fontSize: '14px',
                        color: '#999',
                        resize: 'vertical',
                        fontFamily: 'inherit',
                        marginBottom: '24px',
                        boxSizing: 'border-box',
                        background: 'white',
                    }}
                />

                {/* Exit/Submit buttons */}
                <div style={{ display: 'flex', gap: '12px' }}>
                    <button
                        onClick={onClose}
                        style={{
                            flex: 1,
                            padding: '16px',
                            borderRadius: '8px',
                            border: '2px solid #C41E3A',
                            background: 'white',
                            color: '#C41E3A',
                            fontSize: '17px',
                            fontWeight: 600,
                            cursor: 'pointer',
                            transition: 'all 0.2s',
                        }}
                    >Exit</button>
                    <button
                        onClick={() => { onSubmit({ helpful, feedback }); onClose(); }}
                        style={{
                            flex: 1,
                            padding: '16px',
                            borderRadius: '8px',
                            border: 'none',
                            background: '#C41E3A',
                            color: 'white',
                            fontSize: '17px',
                            fontWeight: 600,
                            cursor: 'pointer',
                            transition: 'all 0.2s',
                        }}
                    >Submit</button>
                </div>
            </div>
        </motion.div>
    )
}

FeedbackModal.propTypes = {
    onClose: PropTypes.func.isRequired,
    onSubmit: PropTypes.func.isRequired,
}

export default FeedbackModal


