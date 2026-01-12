import { motion, AnimatePresence } from 'framer-motion'
import { useState } from 'react'
import PropTypes from 'prop-types'

/**
 * Floating Chat Button - Bottom-right corner chat bot trigger
 * Similar to Air India's floating bot icon
 */
export default function FloatingChatButton({ onClick, isOpen, unreadCount = 0 }) {
    const [isHovered, setIsHovered] = useState(false)

    return (
        <motion.div
            className="floating-chat-button"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.5, type: 'spring', stiffness: 260, damping: 20 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onHoverStart={() => setIsHovered(true)}
            onHoverEnd={() => setIsHovered(false)}
        >
            <button
                className="chat-button"
                onClick={onClick}
                aria-label={isOpen ? 'Close chat' : 'Open chat'}
            >
                {/* Bot Icon/Logo */}
                <AnimatePresence mode="wait">
                    {isOpen ? (
                        <motion.svg
                            key="close"
                            initial={{ rotate: -90, opacity: 0 }}
                            animate={{ rotate: 0, opacity: 1 }}
                            exit={{ rotate: 90, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            width="28"
                            height="28"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <line x1="18" y1="6" x2="6" y2="18" />
                            <line x1="6" y1="6" x2="18" y2="18" />
                        </motion.svg>
                    ) : (
                        <motion.div
                            key="bot"
                            initial={{ rotate: 90, opacity: 0 }}
                            animate={{ rotate: 0, opacity: 1 }}
                            exit={{ rotate: -90, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="bot-icon"
                            style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderRadius: '50%' }}
                        >
                            <img src="/aria-bot.png" alt="Aria Bot" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Unread Badge */}
                {unreadCount > 0 && !isOpen && (
                    <motion.div
                        className="unread-badge"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    >
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </motion.div>
                )}
            </button>

            {/* Pulse Animation */}
            {!isOpen && (
                <motion.div
                    className="chat-pulse"
                    animate={{
                        scale: [1, 1.5, 1.5, 1],
                        opacity: [0.5, 0, 0, 0.5],
                    }}
                    transition={{
                        duration: 2,
                        repeat: Infinity,
                        repeatDelay: 1,
                    }}
                />
            )}
        </motion.div>
    )
}

FloatingChatButton.propTypes = {
    onClick: PropTypes.func.isRequired,
    isOpen: PropTypes.bool,
    unreadCount: PropTypes.number,
}

