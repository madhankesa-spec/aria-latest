"""Gemini-based intent classifier with built-in translation.

This replaces the regex-based NLP classifier with an AI-powered one that:
1. Detects user intent
2. Translates to English if needed
3. Extracts relevant values
All in a single fast API call.
"""

from __future__ import annotations

import os
import json
from typing import Optional
from dataclasses import dataclass

try:
    import google.generativeai as genai
    GEMINI_AVAILABLE = True
except ImportError:
    GEMINI_AVAILABLE = False


@dataclass
class Intent:
    """Represents a classified user intent."""
    name: str
    value: Optional[str] = None
    translated_message: Optional[str] = None  # English translation if input was non-English


# Initialize Gemini model (singleton)
_model = None


def _get_model():
    """Get or create the Gemini model for classification."""
    global _model
    
    if _model is not None:
        return _model
    
    if not GEMINI_AVAILABLE:
        raise ImportError("google-generativeai not installed")
    
    gemini_key = os.getenv("GEMINI_KEY")
    if not gemini_key:
        raise ValueError("GEMINI_KEY not set in environment")
    
    genai.configure(api_key=gemini_key)
    
    # Use fast model with JSON output
    _model = genai.GenerativeModel(
        'gemini-2.5-flash-preview-09-2025',
        generation_config={
            'temperature': 0.1,  # Very low for consistent classification
            'top_p': 0.95,
            'top_k': 40,
            'max_output_tokens': 256,
            'response_mime_type': 'application/json',  # Force JSON response
        }
    )
    
    return _model


CLASSIFICATION_PROMPT = """You are an intent classifier for a client management system. Analyze the user's message and return a JSON object with:
- "intent": one of the following intents
- "value": extracted value (if applicable)
- "translated": English translation of the message (if not already in English)

**Available Intents:**

1. **list_clients** - User wants to see all clients
   - Examples: "list clients", "show all clients", "क्लाइंट सूची", "క్లయింట్ల జాబితా"
   
2. **client_by_name** - User wants to find a client by name
   - Extract the name as "value"
   - Examples: "show client John", "find client named Smith", "जॉन नाम के क्लाइंट"
   
3. **client_by_id** - User wants to find a client by ID
   - Extract the ID as "value"
   - Examples: "show client id: 123", "client ID abc-def", "क्लाइंट आईडी: 456"
   
4. **address_by_client_id** - User wants addresses for a client ID
   - Extract the ID as "value"
   - Examples: "get address for client id: 123", "address for ID abc"
   
5. **address_by_client_name** - User wants addresses for a client name
   - Extract the name as "value"
   - Examples: "get address for John", "address for client Smith"
   
6. **unknown** - None of the above intents match
   - Use this for greetings, questions, or anything else
   - Examples: "hi", "hello", "what can you do?", "help"

**Important:**
- If the message is in Hindi (हिंदी) or Telugu (తెలుగు), translate it to English in the "translated" field
- Extract only the relevant value (name or ID), not the entire command
- Be flexible with variations and typos
- Default to "unknown" if unsure

**Output Format:**
```json
{
  "intent": "intent_name",
  "value": "extracted_value_or_null",
  "translated": "english_translation_or_null"
}
```

**User Message:** {message}

**Your JSON Response:**"""


def classify(message: str) -> Intent:
    """Classify user intent using Gemini AI.
    
    Args:
        message: User's input message in any language
        
    Returns:
        Intent object with name, value, and optional translation
    """
    if not message or not message.strip():
        return Intent("unknown")
    
    try:
        model = _get_model()
        
        # Build prompt using f-string to safely handle JSON braces
        prompt = f"""You are an intent classifier for a client management system. Analyze the user's message and return a JSON object with:
- "intent": one of the following intents
- "value": extracted value (if applicable)
- "translated": English translation of the message (if not already in English)

**Available Intents:**

1. **list_clients** - User wants to see all clients
   - Examples: "list clients", "show all clients", "क्लाइंट सूची", "క్లయింట్ల జాబితా"
   
2. **client_by_name** - User wants to find a client by name
   - Extract the name as "value"
   - Examples: "show client John", "find client named Smith", "जॉन नाम के क्लाइंट"
   
3. **client_by_id** - User wants to find a client by ID
   - Extract the ID as "value"
   - Examples: "show client id: 123", "client ID abc-def", "क्लाइंट आईडी: 456"
   
4. **address_by_client_id** - User wants addresses for a client ID
   - Extract the ID as "value"
   - Examples: "get address for client id: 123", "address for ID abc"
   
5. **address_by_client_name** - User wants addresses for a client name
   - Extract the name as "value"
   - Examples: "get address for John", "address for client Smith"
   
6. **change_language** - User wants to switch language
   - Extract code as "value": "hi" (Hindi), "te" (Telugu), "en" (English)
   - Examples: "speak in hindi", "talk in telugu", "switch to english", "తెలుగులో మాట్లాడు"

7. **unknown** - None of the above intents match
   - Use this for greetings, questions, or anything else
   - Examples: "hi", "hello", "what can you do?", "help"

**Important:**
- If the message is in Hindi (हिंदी) or Telugu (తెలుగు), translate it to English in the "translated" field
- Extract only the relevant value (name or ID), not the entire command
- Be flexible with variations and typos
- Default to "unknown" if unsure

**Output Format:**
```json
{{
  "intent": "intent_name",
  "value": "extracted_value_or_null",
  "translated": "english_translation_or_null"
}}
```

**User Message:** {message}

**Your JSON Response:**"""
        response = model.generate_content(prompt)
        
        # Parse JSON response
        result = json.loads(response.text)
        
        intent_name = result.get("intent", "unknown")
        value = result.get("value")
        translated = result.get("translated")
        
        print(f"[GeminiClassifier] Message: '{message}' → Intent: {intent_name}, Value: {value}, Translated: {translated}")
        
        return Intent(
            name=intent_name,
            value=value,
            translated_message=translated
        )
        
    except json.JSONDecodeError as e:
        print(f"[GeminiClassifier] JSON Parse Error: {e}")
        print(f"[GeminiClassifier] Raw response: {response.text if 'response' in locals() else 'No response'}")
        return Intent("unknown")
    except Exception as e:
        print(f"[GeminiClassifier] Error: {type(e).__name__}: {e}")
        import traceback
        traceback.print_exc()
        return Intent("unknown")


def gemini_classifier_enabled() -> bool:
    """Check if Gemini classifier is available."""
    if not GEMINI_AVAILABLE:
        return False
    
    gemini_key = os.getenv("GEMINI_KEY", "")
    return bool(gemini_key)
