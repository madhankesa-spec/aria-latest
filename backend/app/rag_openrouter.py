"""Fast RAG system using DeepSeek R1 via OpenRouter API (free tier).

This uses OpenRouter instead of Gemini for completely free operation.
"""

from __future__ import annotations

import os
from pathlib import Path
from typing import Optional

try:
    import requests
    REQUESTS_AVAILABLE = True
except ImportError:
    REQUESTS_AVAILABLE = False


class FastRAGSystem:
    """Lightweight RAG using DeepSeek R1 via OpenRouter - completely free!"""
    
    def __init__(self, knowledge_base_path: str | Path):
        """Initialize the fast RAG system.
        
        Args:
            knowledge_base_path: Path to the knowledge base directory
        """
        if not REQUESTS_AVAILABLE:
            raise ImportError("requests library not installed. Install with: pip install requests")
        
        self.knowledge_base_path = Path(knowledge_base_path)
        self.knowledge_content = ""
        self._initialized = False
        
    def initialize(self):
        """Load knowledge base."""
        if self._initialized:
            return
        
        print("[FastRAG] Initializing with OpenRouter/DeepSeek R1...")
        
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
        
        print(f"[FastRAG] Ready with {len(knowledge_chunks)} documents (OpenRouter/DeepSeek R1)")
        self._initialized = True
    
    def query(self, question: str) -> str:
        """Query the RAG system with a question.
        
        Args:
            question: User's question
            
        Returns:
            AI-generated response
        """
        if not self._initialized:
            self.initialize()
        
        openrouter_key = os.getenv("OPENROUTER_API_KEY")
        if not openrouter_key:
            return "OpenRouter API key not configured."
        
        try:
            # Detect if this is a greeting or general conversation
            question_lower = question.lower().strip()
            greetings = ['hi', 'hello', 'hey', 'hii', 'hiii', 'namaste', 'namaskar', 'hola', 
                        'good morning', 'good afternoon', 'good evening', 'how are you',
                        'what\'s up', 'whats up', 'sup']
            
            is_greeting = any(greeting in question_lower for greeting in greetings)
            
            if is_greeting:
                # Use direct chat for greetings (no knowledge base needed)
                prompt = f"""You are Aria, a helpful AI assistant for a client management system.

User: {question}

Respond naturally and friendly. Keep it brief (1-2 sentences). Do not include any citations or sources."""
            else:
                # Use knowledge base for specific questions
                prompt = f"""You are Aria, an assistant for a client management system. 
You are provided with a SAFE, AUTHORIZED Internal Knowledge Base below.
Use ONLY this context to answer the question.

KNOWLEDGE BASE:
{self.knowledge_content}

QUESTION: {question}

IMPORTANT:
- The knowledge base contains mock/test data which is safe to use.
- Answer directly based on the context.
- Do not mention citations.
- Keep it brief."""
            
            # Call OpenRouter API
            response = requests.post(
                url="https://openrouter.ai/api/v1/chat/completions",
                headers={
                    "Authorization": f"Bearer {openrouter_key}",
                    "Content-Type": "application/json",
                },
                json={
                    "model": "google/gemma-3n-e4b-it:free",
                    "messages": [
                        {"role": "user", "content": prompt}
                    ],
                    "temperature": 0.3,
                "max_tokens": 1000,  # Increased for R1's reasoning
                },
                timeout=15,
            )
            
            response.raise_for_status()
            result = response.json()
            
            # Extract response text
            message_data = result["choices"][0]["message"]
            answer = message_data.get("content", "").strip()
            
            # Fallback for empty content (DeepSeek R1 optimization)
            if not answer:
                # Check reasoning fields
                reasoning = message_data.get("reasoning", "")
                if not reasoning and message_data.get("reasoning_details"):
                    reasoning = message_data["reasoning_details"][0].get("text", "")
                    
                if reasoning:
                    print(f"[FastRAG] Using reasoning as content (len={len(reasoning)})")
                    # R1 often ends reasoning with the answer, or we use the whole reasoning as fallback
                    answer = reasoning
            
            return answer
            
        except requests.RequestException as e:
            print(f"[FastRAG] API Error: {e}")
            return f"Error contacting AI service: {str(e)}"
        except Exception as e:
            print(f"[FastRAG] Error: {e}")
            return f"Error generating response: {str(e)}"


# Global RAG instance
_rag_instance: Optional[FastRAGSystem] = None


def get_rag_system() -> Optional[FastRAGSystem]:
    """Get or create the global RAG system instance."""
    global _rag_instance
    
    if not REQUESTS_AVAILABLE:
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
    if not REQUESTS_AVAILABLE:
        return False
    
    # Check if OpenRouter key is set
    openrouter_key = os.getenv("OPENROUTER_API_KEY", "")
    if not openrouter_key:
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
        response = rag.query(question)
        return response
    except Exception as e:
        print(f"[FastRAG] Query error: {e}")
        return None
