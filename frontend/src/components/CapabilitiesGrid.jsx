import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import FeatureCard from './FeatureCard'

/**
 * Capabilities Grid - Showcases all system features in a categorized layout
 * Inspired by Air India's capabilities page
 */
export default function CapabilitiesGrid({ onFeatureSelect }) {
    const { t } = useTranslation()

    const features = [
        {
            category: t('capabilities.clientManagement.title', 'Client Management'),
            items: [
                {
                    icon: '📋',
                    title: t('capabilities.listClients.title', 'List All Clients'),
                    description: t(
                        'capabilities.listClients.desc',
                        'View and browse all clients in your database with pagination support.'
                    ),
                    examples: ['List all clients', 'Show me clients', 'Display client list'],
                    action: () => onFeatureSelect?.('list_clients'),
                },
                {
                    icon: '🔍',
                    title: t('capabilities.searchByName.title', 'Search by Name'),
                    description: t(
                        'capabilities.searchByName.desc',
                        'Find clients quickly by searching their first or last name with flexible matching.'
                    ),
                    examples: ['Show client named John', 'Find client Smith', 'Search for Mary Johnson'],
                    action: () => onFeatureSelect?.('client_by_name'),
                },
                {
                    icon: '🆔',
                    title: t('capabilities.searchById.title', 'Search by ID'),
                    description: t(
                        'capabilities.searchById.desc',
                        'Lookup specific clients using their unique identifier for precise results.'
                    ),
                    examples: ['Show client ID: abc123', 'Get client 550e8400...', 'Client details for UUID'],
                    action: () => onFeatureSelect?.('client_by_id'),
                },
            ],
        },
        {
            category: t('capabilities.addressServices.title', 'Address Services'),
            items: [
                {
                    icon: '📍',
                    title: t('capabilities.addressByName.title', 'Address by Name'),
                    description: t(
                        'capabilities.addressByName.desc',
                        'Retrieve all address records for a client by searching their name.'
                    ),
                    examples: [
                        'Get addresses for John Smith',
                        'Show addresses for Mary',
                        'Find where client Johnson lives',
                    ],
                    action: () => onFeatureSelect?.('address_by_name'),
                },
                {
                    icon: '🏠',
                    title: t('capabilities.addressById.title', 'Address by ID'),
                    description: t(
                        'capabilities.addressById.desc',
                        'Get precise address information using a client\'s unique identifier.'
                    ),
                    examples: [
                        'Get address for client ID: abc123',
                        'Show addresses for 550e8400...',
                        'Address for client UUID',
                    ],
                    action: () => onFeatureSelect?.('address_by_id'),
                },
                {
                    icon: '🗺️',
                    title: t('capabilities.locationInfo.title', 'Location Information'),
                    description: t(
                        'capabilities.locationInfo.desc',
                        'View detailed location data including city, state, and postal codes.'
                    ),
                    examples: ['View client locations', 'Show address details', 'Get geographic information'],
                    action: null,
                },
            ],
        },
        {
            category: t('capabilities.smartAssistance.title', 'Smart Assistance'),
            items: [
                {
                    icon: '💬',
                    title: t('capabilities.naturalLanguage.title', 'Natural Language'),
                    description: t(
                        'capabilities.naturalLanguage.desc',
                        'Ask questions naturally in your preferred language - English, Hindi, or Telugu.'
                    ),
                    examples: ['Help me find clients', 'What can you do?', 'How do I search?'],
                    action: null,
                },
                {
                    icon: '🌐',
                    title: t('capabilities.multiLanguage.title', 'Multi-Language Support'),
                    description: t(
                        'capabilities.multiLanguage.desc',
                        'Full support for English, Hindi (हिंदी), and Telugu (తెలుగు) languages.'
                    ),
                    examples: ['ग्राहक सूची दिखाओ', 'క్లయింట్ల జాబితా', 'List clients'],
                    action: null,
                },
                {
                    icon: '⚡',
                    title: t('capabilities.quickActions.title', 'Quick Actions'),
                    description: t(
                        'capabilities.quickActions.desc',
                        'Access common tasks instantly with suggested commands and shortcuts.'
                    ),
                    examples: ['Quick client search', 'Fast address lookup', 'One-click listings'],
                    action: null,
                },
            ],
        },
    ]

    return (
        <div className="capabilities-container">
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="capabilities-header"
            >
                <h2 className="capabilities-title">
                    {t('capabilities.title', 'What can I help you with?')}
                </h2>
                <p className="capabilities-subtitle">
                    {t(
                        'capabilities.subtitle',
                        'Explore all the features and capabilities available to manage your client data effectively.'
                    )}
                </p>
            </motion.div>

            {features.map((category, catIdx) => (
                <div key={catIdx} className="capability-category">
                    <motion.h3
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.4, delay: catIdx * 0.1 }}
                        className="category-title"
                    >
                        {category.category}
                    </motion.h3>

                    <div className="features-grid">
                        {category.items.map((feature, idx) => (
                            <FeatureCard
                                key={idx}
                                icon={feature.icon}
                                title={feature.title}
                                description={feature.description}
                                examples={feature.examples}
                                onClick={feature.action}
                                delay={catIdx * 0.1 + idx * 0.05}
                            />
                        ))}
                    </div>
                </div>
            ))}
        </div>
    )
}
