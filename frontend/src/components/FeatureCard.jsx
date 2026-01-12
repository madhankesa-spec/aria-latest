import { motion } from 'framer-motion'
import PropTypes from 'prop-types'

/**
 * Feature Card Component - Displays a capability with icon, title, description, and examples
 * Inspired by Air India's feature cards
 */
export default function FeatureCard({ icon, title, description, examples, onClick, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      whileHover={{ y: -5, scale: 1.02 }}
      className="feature-card"
      onClick={onClick}
      role={onClick ? "button" : "article"}
      tabIndex={onClick ? 0 : undefined}
      onKeyPress={(e) => onClick && e.key === 'Enter' && onClick()}
    >
      <div className="feature-icon-wrapper">
        <span className="feature-icon" role="img" aria-label={title}>
          {icon}
        </span>
      </div>
      
      <h3 className="feature-title">{title}</h3>
      
      <p className="feature-description">{description}</p>
      
      {examples && examples.length > 0 && (
        <div className="feature-examples">
          <p className="examples-label">Try asking:</p>
          <ul className="examples-list">
            {examples.slice(0, 3).map((example, idx) => (
              <li key={idx} className="example-item">
                "{example}"
              </li>
            ))}
          </ul>
        </div>
      )}
      
      {onClick && (
        <div className="feature-action">
          <span className="action-text">Try it</span>
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            className="action-arrow"
          >
            <path
              d="M6 12l4-4-4-4"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      )}
    </motion.div>
  )
}

FeatureCard.propTypes = {
  icon: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  description: PropTypes.string.isRequired,
  examples: PropTypes.arrayOf(PropTypes.string),
  onClick: PropTypes.func,
  delay: PropTypes.number,
}
