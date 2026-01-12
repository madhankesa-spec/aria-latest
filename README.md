# Aria - Intelligent Client Management Assistant 🚀

> A modern, AI-powered client management system with RAG capabilities, multi-language support, and beautiful UI

![Built with React](https://img.shields.io/badge/React-19.2-blue)
![FastAPI](https://img.shields.io/badge/FastAPI-0.115-green)
![Python](https://img.shields.io/badge/Python-3.11+-yellow)

## ✨ Features

### 🎯 Core Capabilities

**📊 Client Management**
- List and browse all clients with pagination
- Search by name (first or last)
- Search by unique client ID (UUID)
- View detailed client profiles
- Real-time data updates

**📍 Address Services**
- Find addresses by client name
- Find addresses by client ID
- Multiple addresses per client support  
- State and location information
- Address type classification

**🤖 AI-Powered Assistance**
- **RAG (Retrieval-Augmented Generation)**: Intelligent responses using knowledge base
- Natural language understanding
- Context-aware answers
- Fallback to smart assistance when pattern matching fails

**🌐 Multi-Language Support**
- English
- Hindi (हिंदी)
- Telugu (తెలుగు)
- Automatic translation
- Localized responses

### 🎨 Modern UI/UX

- **Glassmorphism Design**: Premium translucent cards with blur effects
- **Smooth Animations**: Framer Motion powered transitions
- **Responsive Layout**: Mobile-first, works on all devices
- **Dark Mode Ready**: Automatic theme detection
- **Interactive Feature Cards**: Showcase capabilities beautifully
- **Category Organization**: Features grouped logically
- **Accessibility**: ARIA labels, keyboard navigation

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ (for frontend)
- Python 3.11+ (for backend)
- PostgreSQL database (optional for full features)

### Installation

#### 1. Clone & Setup

```bash
cd aria
```

#### 2. Backend Setup

```bash
cd backend

# Install Python dependencies
pip install -r requirements.txt

# Set environment variables
cp .env.example .env
# Edit .env and add your DATABASE_URL and OPENAI_API_KEY

# Generate Prisma client and setup database
prisma generate --schema prisma/schema.prisma
prisma db push --schema prisma/schema.prisma

# Optional: Seed sample data
Invoke-RestMethod -Method Post -Uri "http://localhost:8000/seed?clients=20"
```

#### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

The UI will be available at `http://localhost:5173`

#### 4. Start Backend

```bash
cd backend
uvicorn app.main:app --reload --port 8000
```

---

## 🔧 Configuration

### Environment Variables

**Backend (`.env`)**

```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/dbname

# RAG & AI
OPENAI_API_KEY=sk-your-key-here
EMBEDDING_MODEL=all-MiniLM-L6-v2
CHROMA_PERSIST_DIR=./data/chroma

# Translation (optional)
TRANSLATION_ENABLED=true

# CORS
CORS_ORIGIN=*
```

### RAG System Setup

The RAG system automatically uses the knowledge base in `backend/app/knowledge/`:

- `client_management.md` - Client search & management guides
- `features.md` - System capabilities and examples

To enable RAG:
1. Set `OPENAI_API_KEY` in `.env`
2. Knowledge base markdown files will be automatically loaded
3. First query initializes the vector database

---

## 📚 Usage Examples

### Natural Language Queries

```
✅ "List all clients"
✅ "Show me clients named John"
✅ "Find client with ID: 550e8400..."
✅ "Get addresses for Mary Johnson"
✅ "How do I search for clients?"
✅ "What can you help me with?"
```

### Multi-Language Examples

**Hindi:**
```
ग्राहक सूची दिखाओ
जॉन नाम के क्लाइंट दिखाओ
```

**Telugu:**
```
క్లయింట్ల జాబితా ఇవ్వండి
జాన్ పేరు క్లయింట్ చూపించు
```

---

## 🏗️ Architecture

```
aria/
├── backend/
│   ├── app/
│   │   ├── main.py           # FastAPI app & endpoints
│   │   ├── nlp.py            # Intent classification
│   │   ├── rag.py            # RAG system (NEW!)
│   │   ├── translate.py       # Multi-language translation
│   │   ├── models.py         # Pydantic models
│   │   ├── db.py             # Database connection
│   │   └── knowledge/        # RAG knowledge base (NEW!)
│   │       ├── client_management.md
│   │       └── features.md
│   ├── prisma/
│   │   └── schema.prisma     # Database schema
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── LandingHero.jsx         # Hero section (NEW!)
│   │   │   ├── CapabilitiesGrid.jsx    # Feature showcase (NEW!)
│   │   │   ├── FeatureCard.jsx         # Feature cards (NEW!)
│   │   │   ├── ChatWindow.jsx
│   │   │   ├── QueryInput.jsx
│   │   │   └── ...
│   │   ├── styles/
│   │   │   └── modern.css              # Modern UI styles (NEW!)
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
└── IMPLEMENTATION_PLAN.md    # Detailed enhancement plan
```

---

## 🎨 UI Components

### Landing Hero
- Animated gradient backgrounds
- Eye-catching CTA buttons
- Feature highlights
- Smooth scroll interactions

### Capabilities Grid
- Categorized feature display
- Interactive feature cards
- Example queries for each capability
- Responsive grid layout

### Feature Cards
- Glassmorphism design
- Hover animations
- Icon indicators
- Quick action buttons

---

## 🔌 API Endpoints

### Chat & Query
- `POST /chat/query` - Natural language chat queries
- `POST /translate` - Text translation
- `POST /debug/echo` - Debug input processing

### Client Management
- `GET /clients?limit=50&offset=0` - List clients
- `GET /client/name/{name}` - Search by name
- `GET /client/{id}` - Get client by ID

### Address Services
- `GET /client/{id}/address` - Get addresses by client ID
- `GET /client/address/name/{name}` - Get addresses by client name

### System
- `GET /debug/db - Database diagnostics
- `POST /seed?clients=20` - Seed sample data

---

## 🧪 Development

### Running Tests
```bash
# Backend
cd backend
pytest

# Frontend
cd frontend
npm test
```

### Building for Production

```bash
# Frontend
cd frontend
npm run build

# Backend is served with uvicorn in production mode
cd backend
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

---

## 🎯 Roadmap

- [ ] Advanced analytics dashboard
- [ ] Bulk operations (import/export)
- [ ] Custom reports generation
- [ ] Enhanced data visualization
- [ ] Mobile app (React Native)
- [ ] Voice input support
- [ ] Real-time collaboration

---

## 📝 License

Proprietary - Internal Use Only

---

## 🤝 Contributing

This is an internal project. Contact the development team for contribution guidelines.

---

## 💡 Tips for Best Experience

1. **Use Natural Language**: No need for exact syntax, just ask naturally
2. **Try Different Languages**: Switch anytime to your preferred language
3. **Explore Features**: Click "Explore Features" to see all capabilities
4. **Use Quick Actions**: Suggested commands make common tasks faster
5. **Ask for Help**: When stuck, just ask "How do I...?"

---

**Built with ❤️ using React, FastAPI, LangChain, and modern web technologies**
