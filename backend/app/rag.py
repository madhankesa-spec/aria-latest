"""RAG (Retrieval-Augmented Generation) system for intelligent client management assistance.

This module provides context-aware responses using a knowledge base and LLM.
"""

from __future__ import annotations

import os
from pathlib import Path
from typing import Optional

try:
    from langchain_text_splitters import RecursiveCharacterTextSplitter
    from langchain_community.document_loaders import DirectoryLoader, TextLoader
    from langchain_chroma import Chroma
    from langchain_huggingface import HuggingFaceEmbeddings
    from langchain_openai import ChatOpenAI
    from langchain_google_genai import ChatGoogleGenerativeAI
    from langchain_core.prompts import ChatPromptTemplate
    from langchain_core.runnables import RunnablePassthrough
    from langchain_core.output_parsers import StrOutputParser

    RAG_AVAILABLE = True
except ImportError as e:
    print(f"RAG Import Error: {e}")
    RAG_AVAILABLE = False


class RAGSystem:
    """Retrieval-Augmented Generation system for intelligent responses."""
    
    def __init__(self, knowledge_base_path: str | Path, persist_directory: str | Path = "./data/chroma"):
        """Initialize the RAG system.
        
        Args:
            knowledge_base_path: Path to the knowledge base directory
            persist_directory: Path to persist the vector database
        """
        if not RAG_AVAILABLE:
            raise ImportError(
                "RAG dependencies not installed. "
                "Install with: pip install langchain chromadb sentence-transformers openai langchain-google-genai"
            )
        
        self.knowledge_base_path = Path(knowledge_base_path)
        self.persist_directory = Path(persist_directory)
        self.vectorstore = None
        self.qa_chain = None
        self._initialized = False
        
    def initialize(self):
        """Load knowledge base and initialize the RAG pipeline."""
        if self._initialized:
            return
            
        # Create persist directory
        self.persist_directory.mkdir(parents=True, exist_ok=True)
        
        # Load documents from knowledge base
        try:
            loader = DirectoryLoader(
                str(self.knowledge_base_path),
                glob="**/*.md",
                loader_cls=TextLoader,
                show_progress=False,
            )
            documents = loader.load()
        except Exception as e:
            print(f"[RAG] Error loading knowledge base: {e}")
            # Fallback: load each markdown file individually, skipping failures
            documents = []
            for md_path in self.knowledge_base_path.glob("*.md"):
                try:
                    docs = TextLoader(str(md_path)).load()
                    documents.extend(docs)
                except Exception as fe:
                    print(f"[RAG] Skipping unreadable file {md_path}: {fe}")
        
        # Split documents into smaller chunks for faster retrieval
        text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=500,  # Reduced from 1000 for faster processing
            chunk_overlap=100,  # Reduced from 200
            length_function=len
        )
        chunks = text_splitter.split_documents(documents)
        
        # Create embeddings with caching enabled
        embeddings = HuggingFaceEmbeddings(
            model_name=os.getenv("EMBEDDING_MODEL", "all-MiniLM-L6-v2"),
            model_kwargs={"device": "cpu"},
            encode_kwargs={"normalize_embeddings": True}  # Faster similarity search
        )
        
        # Create or load vector store
        self.vectorstore = Chroma.from_documents(
            documents=chunks,
            embedding=embeddings,
            persist_directory=str(self.persist_directory)
        )
        
        # Initialize LLM (Gemini or OpenAI)
        llm = self._get_llm()
        
        # Create streamlined prompt for faster generation
        prompt_template = """You are Aria, an AI assistant. Answer concisely using the context below.

Context: {context}

Question: {question}

Answer:"""
        
        prompt = ChatPromptTemplate.from_template(prompt_template)
        
        # Create Retrieval Chain using LCEL
        def format_docs(docs):
            return "\n\n".join(doc.page_content for doc in docs)
            
        # Use fewer documents for faster retrieval
        retriever = self.vectorstore.as_retriever(search_kwargs={"k": 2})  # Reduced from 3
        
        self.qa_chain = (
            {"context": retriever | format_docs, "question": RunnablePassthrough()}
            | prompt
            | llm
            | StrOutputParser()
        )
        
        self._initialized = True
    
    def _get_llm(self):
        """Get the LLM instance (Gemini Flash by default)."""
        gemini_key = os.getenv("GEMINI_KEY")
        openai_key = os.getenv("OPENAI_API_KEY")
        
        if gemini_key:
            try:
                # Use the correct Gemini Flash model name
                model_name = "gemini-2.0-flash-lite"
                print(f"[RAG] Using Gemini model {model_name}")
                return ChatGoogleGenerativeAI(
                    model=model_name,
                    google_api_key=gemini_key,
                    temperature=0.3,  # Lower temperature for faster, more focused responses
                    convert_system_message_to_human=True,
                )
            except Exception as e:
                print(f"[RAG] Gemini model error: {e}. Falling back to OpenAI if available.")
                # Continue to OpenAI fallback below
        if openai_key and openai_key.startswith("sk-"):
            print("[RAG] Using OpenAI model")
            return ChatOpenAI(
                model_name=os.getenv("OPENAI_MODEL", "gpt-3.5-turbo"),
                temperature=0.3,  # Lower temperature for faster responses
                openai_api_key=openai_key,
            )
        else:
            # Fallback to a simple response without LLM
            # In production, you might want to use a different model or raise an error
            raise ValueError(
                "GEMINI_KEY or OPENAI_API_KEY not configured. Set it in your .env file to enable RAG responses."
            )
    
    def query(self, question: str) -> str:
        """Query the RAG system with a question.
        
        Args:
            question: User's question
            
        Returns:
            AI-generated response based on knowledge base
        """
        if not self._initialized:
            self.initialize()
        
        if not self.qa_chain:
            return "RAG system not properly initialized."
        
        try:
            # Invoke chain with question string
            return self.qa_chain.invoke(question)
        except Exception as e:
            return f"Error generating response: {str(e)}"
    
    def get_relevant_context(self, question: str, k: int = 3) -> list[str]:
        """Retrieve relevant context chunks without generation.
        
        Args:
            question: User's question
            k: Number of relevant chunks to retrieve
            
        Returns:
            List of relevant text chunks
        """
        if not self._initialized:
            self.initialize()
        
        if not self.vectorstore:
            return []
        
        docs = self.vectorstore.similarity_search(question, k=k)
        return [doc.page_content for doc in docs]


# Global RAG instance
_rag_instance: Optional[RAGSystem] = None


def get_rag_system() -> Optional[RAGSystem]:
    """Get or create the global RAG system instance."""
    global _rag_instance
    
    if not RAG_AVAILABLE:
        return None
    
    if _rag_instance is None:
        # Get paths
        backend_root = Path(__file__).parent.parent
        knowledge_path = backend_root / "app" / "knowledge"
        persist_path = backend_root / "data" / "chroma"
        
        # Check if knowledge base exists
        if not knowledge_path.exists() or not any(knowledge_path.glob("*.md")):
            return None
        
        # Create and initialize RAG system
        try:
            _rag_instance = RAGSystem(knowledge_path, persist_path)
            # Don't initialize yet - wait for first query (lazy loading)
        except Exception:
            return None
    
    return _rag_instance


def rag_enabled() -> bool:
    """Check if RAG is available and enabled."""
    if not RAG_AVAILABLE:
        return False
    
    # Check if API Keys are set
    openai_key = os.getenv("OPENAI_API_KEY", "")
    gemini_key = os.getenv("GEMINI_KEY", "")
    
    has_openai = openai_key and openai_key.startswith("sk-")
    has_gemini = bool(gemini_key)
    
    if not (has_openai or has_gemini):
        print("Not avaliable")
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
        # For now, we'll query in English and translate if needed
        # You could enhance this to translate question to English first
        response = rag.query(question)
        return response
    except Exception:
        return None
