import { motion } from 'framer-motion'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import CapabilitiesGrid from './CapabilitiesGrid'

/**
 * Landing Hero Component - Modern, animated landing page
 * Inspired by Air India's clean and engaging design
 */
export default function LandingHero({ onFeatureSelect, onGetStarted }) {
    const { t } = useTranslation()
    const [showCapabilities, setShowCapabilities] = useState(false)

    const handleGetStarted = () => {
        if (onGetStarted) {
            onGetStarted()
        } else {
            setShowCapabilities(true)
        }
    }

    const handleFeatureSelect = (feature) => {
        if (onFeatureSelect) {
            onFeatureSelect(feature)
        }
    }

    if (showCapabilities) {
        return (
            <div className="landing-container">
                <CapabilitiesGrid onFeatureSelect={handleFeatureSelect} />
            </div>
        )
    }

    return (
        <div className="landing-hero">
            {/* Animated Background Elements */}
            <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
                <motion.div
                    className="absolute -left-24 -top-24 h-96 w-96 rounded-full opacity-25 blur-3xl aria-gradient"
                    animate={{
                        x: [0, 50, 0],
                        y: [0, 30, 0],
                    }}
                    transition={{
                        duration: 20,
                        repeat: Infinity,
                        ease: "easeInOut",
                    }}
                />
                <motion.div
                    className="absolute -right-24 top-1/3 h-96 w-96 rounded-full opacity-20 blur-3xl aria-gradient"
                    animate={{
                        x: [0, -50, 0],
                        y: [0, 50, 0],
                    }}
                    transition={{
                        duration: 25,
                        repeat: Infinity,
                        ease: "easeInOut",
                    }}
                />
                <motion.div
                    className="absolute bottom-0 left-1/2 h-64 w-160 -translate-x-1/2 rounded-full opacity-15 blur-3xl aria-gradient"
                    animate={{
                        scale: [1, 1.2, 1],
                    }}
                    transition={{
                        duration: 15,
                        repeat: Infinity,
                        ease: "easeInOut",
                    }}
                />
            </div>

            {/* Main Content */}
            <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                className="relative z-10"
            >
                <motion.h1
                    className="hero-title"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.6, delay: 0.2 }}
                >
                    {t('hero.title', 'Your Intelligent Client Assistant')}
                </motion.h1>

                <motion.p
                    className="hero-subtitle"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.6, delay: 0.4 }}
                >
                    {t(
                        'hero.subtitle',
                        'Manage client data effortlessly with natural language. Search, browse, and organize with AI-powered assistance in multiple languages.'
                    )}
                </motion.p>

                <motion.div
                    className="hero-cta-group"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.6 }}
                >
                    <button className="hero-cta-primary" onClick={handleGetStarted}>
                        {t('hero.getStarted', 'Get Started')}
                        <svg
                            width="20"
                            height="20"
                            viewBox="0 0 20 20"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                        >
                            <path
                                d="M7.5 15l5-5-5-5"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>
                    </button>

                    <button className="hero-cta-secondary" onClick={() => setShowCapabilities(true)}>
                        {t('hero.exploreFeatures', 'Explore Features')}
                        <svg
                            width="20"
                            height="20"
                            viewBox="0 0 20 20"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                        >
                            <path
                                d="M10 5v10m-5-5h10"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                            />
                        </svg>
                    </button>
                </motion.div>
            </motion.div>

            {/* Feature Highlights */}
            <motion.div
                className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl w-full"
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.8 }}
            >
                {[
                    {
                        icon: '🔍',
                        title: t('highlights.search.title', 'Smart Search'),
                        description: t(
                            'highlights.search.desc',
                            'Find clients instantly with natural language queries'
                        ),
                    },
                    {
                        icon: '🌐',
                        title: t('highlights.multilingual.title', 'Multi-Language'),
                        description: t(
                            'highlights.multilingual.desc',
                            'Communicate in English, Hindi, and Telugu'
                        ),
                    },
                    {
                        icon: '⚡',
                        title: t('highlights.fast.title', 'Lightning Fast'),
                        description: t('highlights.fast.desc', 'Get results in seconds with optimized queries'),
                    },
                ].map((highlight, idx) => (
                    <motion.div
                        key={idx}
                        className="stat-card"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 1 + idx * 0.1 }}
                        whileHover={{ y: -5 }}
                    >
                        <div className="text-5xl mb-4">{highlight.icon}</div>
                        <h3 className="text-lg font-semibold mb-2 text-gray-800 dark:text-gray-100">
                            {highlight.title}
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">{highlight.description}</p>
                    </motion.div>
                ))}
            </motion.div>
        </div>
    )
}
