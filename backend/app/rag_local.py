"""Local RAG system using LiquidAI LFM2-1.2B-RAG model (GGUF format).

This runs entirely offline using llama.cpp - no API calls, completely free!
"""

from __future__ import annotations

import os
from pathlib import Path
from typing import Optional

try:
    from llama_cpp import Llama
    LLAMA_CPP_AVAILABLE = True
except ImportError:
    LLAMA_CPP_AVAILABLE = False


class LocalRAGSystem:
    """Offline RAG using LiquidAI's LFM2 model via llama.cpp."""
    
    def __init__(self, knowledge_base_path: str | Path, model_path: str | Path):
        """Initialize the local RAG system.
        
        Args:
            knowledge_base_path: Path to the knowledge base directory
            model_path: Path to the GGUF model file
        """
        if not LLAMA_CPP_AVAILABLE:
            raise ImportError(
                "llama-cpp-python not installed. "
                "Install with: pip install llama-cpp-python"
            )
        
        self.knowledge_base_path = Path(knowledge_base_path)
        self.model_path = Path(model_path)
        self.knowledge_content = ""
        self.llm = None
        self._initialized = False
        
    def initialize(self):
        """Load knowledge base and initialize the model."""
        if self._initialized:
            return
        
        print("[LocalRAG] Initializing offline RAG system...")
        
        # Load all markdown files into a single context string
        knowledge_chunks = []
        for md_file in self.knowledge_base_path.glob("*.md"):
            try:
                content = md_file.read_text(encoding='utf-8')
                knowledge_chunks.append(f"## {md_file.stem}\n{content}")
                print(f"[LocalRAG] Loaded {md_file.name}")
            except Exception as e:
                print(f"[LocalRAG] Skipping {md_file.name}: {e}")
        
        self.knowledge_content = "\n\n".join(knowledge_chunks)
        
        # Check if model file exists
        if not self.model_path.exists():
            raise FileNotFoundError(
                f"Model file not found: {self.model_path}\n"
                f"Download from: https://huggingface.co/LiquidAI/LFM2-1.2B-RAG-GGUF"
            )
        
        # Load the GGUF model
        print(f"[LocalRAG] Loading model from {self.model_path}...")
        self.llm = Llama(
            model_path=str(self.model_path),
            n_ctx=4096,  # Context window
            n_threads=4,  # CPU threads
            n_gpu_layers=0,  # Set to >0 if you have GPU
            verbose=False,
        )
        
        print(f"[LocalRAG] Ready with {len(knowledge_chunks)} documents (offline mode)")
        self._initialized = True
    
    def query(self, question: str) -> str:
        """Query the RAG system with a question.
        
        Args:
            question: User's question
            
        Returns:
            AI-generated response based on knowledge base
        """
        if not self._initialized:
            self.initialize()
        
        if not self.llm:
            return "RAG system not properly initialized."
        
        try:
            # Build prompt with knowledge context
            prompt = f"""You are Aria, an AI assistant. Answer the question concisely using the context below.

KNOWLEDGE BASE:
{self.knowledge_content}

QUESTION: {question}

ANSWER (be brief and direct):"""
            
            # Generate response
            response = self.llm(
                prompt,
                max_tokens=256,
                temperature=0.3,
                top_p=0.95,
                stop=["QUESTION:", "\n\n"],
                echo=False,
            )
            
            answer = response['choices'][0]['text'].strip()
            return answer
            
        except Exception as e:
            print(f"[LocalRAG] Error: {e}")
            return f"Error generating response: {str(e)}"


# Global RAG instance
_rag_instance: Optional[LocalRAGSystem] = None


def get_rag_system() -> Optional[LocalRAGSystem]:
    """Get or create the global RAG system instance."""
    global _rag_instance
    
    if not LLAMA_CPP_AVAILABLE:
        return None
    
    if _rag_instance is None:
        # Get paths
        backend_root = Path(__file__).parent.parent
        knowledge_path = backend_root / "app" / "knowledge"
        model_path = backend_root / "models" / "lfm2-1.2b-rag-q4_k_m.gguf"
        
        # Check if knowledge base exists
        if not knowledge_path.exists() or not any(knowledge_path.glob("*.md")):
            return None
        
        # Create RAG system
        try:
            _rag_instance = LocalRAGSystem(knowledge_path, model_path)
        except Exception as e:
            print(f"[LocalRAG] Failed to create instance: {e}")
            return None
    
    return _rag_instance


def rag_enabled() -> bool:
    """Check if local RAG is available and enabled."""
    if not LLAMA_CPP_AVAILABLE:
        return False
    
    # Check if model file exists
    backend_root = Path(__file__).parent.parent
    model_path = backend_root / "models" / "lfm2-1.2b-rag-q4_k_m.gguf"
    
    if not model_path.exists():
        return False
    
    # Check if knowledge base exists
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
        print(f"[LocalRAG] Query error: {e}")
        return None
