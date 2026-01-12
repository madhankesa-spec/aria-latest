/**
 * Professional Header Component
 * Matches Air India's clean corporate navigation style
 */
export default function Header() {
    return (
        <header className="ai-header">
            <div className="header-top-bar">
                <div className="container-header">
                    <div className="header-logo">
                        <h1 className="logo-text">ARIA</h1>
                    </div>

                    <nav className="header-nav">
                        <button className="nav-link" onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}>FEATURES</button>
                        <button className="nav-link" onClick={() => document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' })}>ABOUT</button>
                        <button className="nav-link" onClick={() => window.openChat?.()}>SUPPORT</button>
                    </nav>

                    <div className="header-actions">
                        <button className="header-btn search-btn" onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}>SEARCH</button>
                        <button className="header-btn support-btn" onClick={() => window.openChat?.()}>SUPPORT</button>
                    </div>
                </div>
            </div>
        </header>
    )
}

