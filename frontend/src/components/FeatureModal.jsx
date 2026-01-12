import { useState } from 'react'
import PropTypes from 'prop-types'
import { motion, AnimatePresence } from 'framer-motion'

/**
 * Feature Modal - Shows detailed information about a feature
 * Similar to Air India's popup modals
 */
export default function FeatureModal({ isOpen, onClose, title, content }) {
    if (!isOpen) return null

    return (
        <AnimatePresence>
            <div className="feature-modal-overlay" onClick={onClose}>
                <motion.div
                    className="feature-modal-content"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="modal-close-wrapper">
                        <button className="modal-close-button" onClick={onClose} aria-label="Close">
                            &times;
                        </button>
                    </div>

                    <div className="modal-body">
                        <h2>{title}</h2>
                        <div dangerouslySetInnerHTML={{ __html: content }} />
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    )
}

FeatureModal.propTypes = {
    isOpen: PropTypes.bool.isRequired,
    onClose: PropTypes.func.isRequired,
    title: PropTypes.string.isRequired,
    content: PropTypes.string.isRequired,
}
