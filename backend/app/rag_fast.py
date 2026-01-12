"""Fast RAG system using Gemini API directly without vector database overhead.

This simplified approach leverages Gemini's large context window for instant responses.
"""

from __future__ import annotations

import os
from pathlib import Path
from typing import Optional

try:
    import google.generativeai as genai
    RAG_AVAILABLE = True
except ImportError as e:
    print(f"RAG Import Error: {e}")
    RAG_AVAILABLE = False


from google.generativeai.types import HarmCategory, HarmBlockThreshold

class FastRAGSystem:
    """Lightweight RAG using Gemini's context window - no vector DB needed."""
    
    def __init__(self, knowledge_base_path: str | Path):
        """Initialize the fast RAG system.
        
        Args:
            knowledge_base_path: Path to the knowledge base directory
        """
        if not RAG_AVAILABLE:
            raise ImportError("google-generativeai not installed. Install with: pip install google-generativeai")
        
        self.knowledge_base_path = Path(knowledge_base_path)
        self.knowledge_content = ""
        self.model = None
        self._initialized = False
        
    def initialize(self):
        """Load knowledge base and initialize Gemini model."""
        if self._initialized:
            return
        
        print("[FastRAG] Initializing...")
        
        # Load all markdown files into a single context string
        knowledge_chunks = []
        for md_file in self.knowledge_base_path.glob("*.md"):
            try:
                content = md_file.read_text(encoding='utf-8')
                knowledge_chunks.append(f"## {md_file.stem}\n{content}")
                print(f"[FastRAG] Loaded {md_file.name}")
            except Exception as e:
                print(f"[FastRAG] Skipping {md_file.name}: {e}")
        
        self.knowledge_content = "\n\n".join(knowledge_chunks)
        
        # Configure Gemini
        gemini_key = os.getenv("GEMINI_KEY")
        if not gemini_key:
            raise ValueError("GEMINI_KEY not set in environment")
        
        genai.configure(api_key=gemini_key)
        
        # Use Gemini 1.5 Flash for stability and speed
        # Disable safety filters to prevent blocks
        self.model = genai.GenerativeModel(
            'gemini-2.5-flash-preview-09-2025',
            generation_config={
                'temperature': 0.3,
                'top_p': 0.95,
                'top_k': 40,
                'max_output_tokens': 1000,
            },
            safety_settings={
                HarmCategory.HARM_CATEGORY_HARASSMENT: HarmBlockThreshold.BLOCK_NONE,
                HarmCategory.HARM_CATEGORY_HATE_SPEECH: HarmBlockThreshold.BLOCK_NONE,
                HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT: HarmBlockThreshold.BLOCK_NONE,
                HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT: HarmBlockThreshold.BLOCK_NONE,
            }
        )
        
        print(f"[FastRAG] Ready with {len(knowledge_chunks)} documents")
        self._initialized = True
    def query(self, question: str, lang: str = "en") -> str:
        """Query the RAG system with a question."""
        if not self._initialized:
            self.initialize()
        
        if not self.model:
            return "RAG system not properly initialized."
        
        try:
            # Language name for prompt
            lang_name = "English"
            if "te" in (lang or "").lower(): lang_name = "Telugu"
            if "hi" in (lang or "").lower(): lang_name = "Hindi"

            # Detect if this is a greeting or general conversation
            question_lower = question.lower().strip()
            # Expanded greetings list
            greetings = ['hi', 'hello', 'hey', 'hii', 'hiii', 'namaste', 'namaskar', 'hola', 
                        'good morning', 'good afternoon', 'good evening', 'how are you',
                        'what\'s up', 'whats up', 'sup', 'talk', 'speak', 'can you', 'help']
            
            is_greeting = any(greeting in question_lower for greeting in greetings)
            
            if is_greeting:
                prompt = f"""You are Aria, a helpful AI assistant.
User: {question}
Respond naturally and helpful in {lang_name}. You MUST respond in {lang_name} language only. Keep it brief."""
            else:
                prompt = f"""You are Aria, an assistant for a client management system. 
You are provided with a SAFE, AUTHORIZED Internal Knowledge Base below.
Use ONLY this context to answer the question.

KNOWLEDGE BASE:
{self.knowledge_content}

QUESTION: {question}

IMPORTANT:
- Answer directly based on the context.
- Do not mention citations.
- Keep it brief.
- Answer in {lang_name} language ONLY. This is mandatory."""

            # Generate response
            response = self.model.generate_content(prompt)
            
            # Debug: Print raw candidates
            if response.candidates:
                content = response.candidates[0].content
                # print(f"[FastRAG] DEBUG - Raw parts: {content.parts}")
            
            # Robust extraction
            try:
                return response.text
            except ValueError:
                # Handle cases where .text fails (empty parts)
                if response.candidates:
                    parts = response.candidates[0].content.parts
                    if parts:
                        return parts[0].text
                    
                    finish_reason = response.candidates[0].finish_reason
                    print(f"[FastRAG] DEBUG - Empty response. Finish reason: {finish_reason}")
                    return f"I couldn't generate a response (Status: {finish_reason}). Please try again."
                return "No response from AI."
            
        except Exception as e:
            print(f"[FastRAG] Error: {e}")
            return f"Error generating response: {str(e)}"


# Global RAG instance
_rag_instance: Optional[FastRAGSystem] = None


def get_rag_system() -> Optional[FastRAGSystem]:
    """Get or create the global RAG system instance."""
    global _rag_instance
    
    if not RAG_AVAILABLE:
        return None
    
    if _rag_instance is None:
        # Get paths
        backend_root = Path(__file__).parent.parent
        knowledge_path = backend_root / "app" / "knowledge"
        
        # Check if knowledge base exists
        if not knowledge_path.exists() or not any(knowledge_path.glob("*.md")):
            return None
        
        # Create RAG system
        try:
            _rag_instance = FastRAGSystem(knowledge_path)
        except Exception as e:
            print(f"[FastRAG] Failed to create instance: {e}")
            return None
    
    return _rag_instance


def rag_enabled() -> bool:
    """Check if RAG is available and enabled."""
    if not RAG_AVAILABLE:
        return False
    
    # Check if Gemini key is set
    gemini_key = os.getenv("GEMINI_KEY", "")
    if not gemini_key:
        return False
    
    # Check if knowledge base exists
    backend_root = Path(__file__).parent.parent
    knowledge_path = backend_root / "app" / "knowledge"
    
    return knowledge_path.exists() and any(knowledge_path.glob("*.md"))


async def get_rag_response(question: str, lang: str = "en") -> Optional[str]:
    """Get a RAG-powered response for a question.
    
    Args:
        question: User's question
        lang: Language code (en, hi, te)
        
    Returns:
        AI-generated response or None if RAG not available
    """
    if not rag_enabled():
        return None
    
    rag = get_rag_system()
    if not rag:
        return None
    
    try:
        response = rag.query(question, lang)
        return response
    except Exception as e:
        print(f"[FastRAG] Query error: {e}")
        return None
