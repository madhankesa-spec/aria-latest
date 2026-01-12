import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import FeatureModal from './FeatureModal'
import Header from './Header'


/**
 * Professional Features Page
 * Exact match to Air India's corporate design style
 */
export default function ProfessionalFeaturesPage() {
    const { t } = useTranslation()
    const [selectedFeature, setSelectedFeature] = useState(null)

    const features = [
        {
            id: 'list-clients',
            title: 'List All Clients',
            content: `
        <h2>List All Clients</h2>
        <p>View and browse all clients in your database with pagination support.</p>
        <p>You can ask:</p>
        <ul>
          <li>List all clients</li>
          <li>Show me clients</li>
          <li>Display client list</li>
          <li>Get all customers</li>
        </ul>
        <p>And many more…</p>
      `,
        },
        {
            id: 'search-by-name',
            title: 'Search by Name',
            content: `
        <h2>Search by Name</h2>
        <p>Find clients quickly by searching their first or last name with flexible matching.</p>
        <p>Examples:</p>
        <ul>
          <li>Show client named John</li>
          <li>Find client Smith</li>
          <li>Search for Mary Johnson</li>
        </ul>
        <p>And many more…</p>
      `,
        },
        {
            id: 'search-by-id',
            title: 'Search by ID',
            content: `
        <h2>Search by ID</h2>
        <p>Lookup specific clients using their unique identifier.</p>
        <p>Examples:</p>
        <ul>
          <li>Show client ID: abc123</li>
          <li>Get client 550e8400...</li>
        </ul>
      `,
        },
        {
            id: 'address-services',
            title: 'Address Services',
            content: `
        <h2>Address Services</h2>
        <p>Retrieve address information for clients by name or ID.</p>
        <p>Examples:</p>
        <ul>
          <li>Get addresses for John Smith</li>
          <li>Show addresses for client ID</li>
        </ul>
      `,
        },
        {
            id: 'multi-language',
            title: 'Multi-Language Support',
            content: `
        <h2>Multi-Language Support</h2>
        <p>Full support for English, Hindi (हिंदी), and Telugu (తెలుగు).</p>
        <p>The system automatically detects and responds in your language.</p>
      `,
        },
        {
            id: 'natural-language',
            title: 'Natural Language Queries',
            content: `
        <h2>Natural Language Queries</h2>
        <p>Ask questions naturally without specific commands.</p>
        <p>The system understands context and provides relevant information.</p>
      `,
        },
    ]

    return (
        <>
            <Header />

            <div className="professional-page">
                {/* Breadcrumb */}
                <div className="breadcrumb-wrapper">
                    <div className="container-professional">
                        <nav className="breadcrumb">
                            <span style={{ cursor: 'default' }}>HOME</span>
                            <span className="separator">/</span>
                            <span className="current">CLIENT MANAGEMENT CAPABILITIES</span>
                        </nav>
                    </div>
                </div>

                {/* Main Content */}
                <div className="container-professional">
                    {/* Page Title */}
                    <h1 className="page-title-pro">Client Management System</h1>

                    {/* Intro Section */}
                    <div className="content-box" id="about">
                        <h2 className="section-heading">Meet our intelligent assistant for effortless client management</h2>

                        <p className="intro-text">
                            Be it searching for specific clients or managing address records, our intelligent assistant can answer all
                            your queries about client data management. The system is designed to understand natural language queries
                            in multiple languages, making it easier than ever to access and manage your client information.
                        </p>

                        <p className="intro-text">
                            Our system combines traditional client management with cutting-edge AI technology, offering you a seamless
                            experience from simple searches to complex data operations.
                        </p>

                        <h3 className="subsection-heading">What can our system help you with?</h3>

                        <p className="intro-text">
                            Whether it's a quick search for a client record, viewing detailed information, or managing addresses,
                            our system is your data companion, here to clarify all your client management queries.
                        </p>

                        <h4 className="features-heading" id="features">Features and Capabilities</h4>
                    </div>

                    {/* Features Grid */}
                    <div className="features-list-pro">
                        {features.map((feature) => (
                            <div key={feature.id} className="feature-list-item">
                                <button
                                    className="feature-button-pro"
                                    onClick={() => setSelectedFeature(feature)}
                                    id={feature.id}
                                >
                                    {feature.title}
                                </button>
                            </div>
                        ))}
                    </div>

                    {/* Footer Section */}

                </div>
            </div>

            {/* Feature Modal */}
            <FeatureModal
                isOpen={!!selectedFeature}
                onClose={() => setSelectedFeature(null)}
                title={selectedFeature?.title || ''}
                content={selectedFeature?.content || ''}
            />
        </>
    )
}
