"""OpenRouter-based intent classifier with built-in translation.

Uses DeepSeek R1 via OpenRouter API (free tier).
"""

from __future__ import annotations

import os
import json
from typing import Optional
from dataclasses import dataclass

try:
    import requests
    REQUESTS_AVAILABLE = True
except ImportError:
    REQUESTS_AVAILABLE = False


@dataclass
class Intent:
    """Represents a classified user intent."""
    name: str
    value: Optional[str] = None
    translated_message: Optional[str] = None


def classify(message: str) -> Intent:
    """Classify user intent using DeepSeek R1 via OpenRouter.
    
    Args:
        message: User's input message in any language
        
    Returns:
        Intent object with name, value, and optional translation
    """
    if not message or not message.strip():
        return Intent("unknown")
    
    if not REQUESTS_AVAILABLE:
        print("[OpenRouterClassifier] requests library not available")
        return Intent("unknown")
    
    openrouter_key = os.getenv("OPENROUTER_API_KEY")
    if not openrouter_key:
        print("[OpenRouterClassifier] OPENROUTER_API_KEY not set")
        return Intent("unknown")
    
    try:
        # Build simple classification prompt - DeepSeek R1 needs concise instructions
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
{{
  "intent": "intent_name",
  "value": "extracted_value_or_null",
  "translated": "english_translation_or_null"
}}
```

**User Message:** {message}

**Your JSON Response:**"""

        # DEBUG: Print request details
        print(f"[OpenRouterClassifier] DEBUG - Sending message: '{message}'")
        
        # Call OpenRouter API with JSON mode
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
                "temperature": 0.1,
                "max_tokens": 1000,
                "response_format": {"type": "json_object"},
            },
            timeout=15,
        )
        
        response.raise_for_status()
        result = response.json()
        
        # Extract content - DeepSeek R1 may put answer in reasoning or content
        message_data = result["choices"][0]["message"]
        content = message_data.get("content", "").strip()
        
        # If content is empty, try to extract from reasoning fields
        if not content:
            # Check 'reasoning' field (common in OpenRouter)
            reasoning = message_data.get("reasoning", "")
            
            # Check 'reasoning_details' (alternative format)
            if not reasoning and message_data.get("reasoning_details"):
                reasoning = message_data["reasoning_details"][0].get("text", "")
            
            if reasoning:
                print(f"[OpenRouterClassifier] DEBUG - Found reasoning (len={len(reasoning)})")
                # Try to find JSON in reasoning
                start = reasoning.find('{')
                end = reasoning.rfind('}') + 1
                if start >= 0 and end > start:
                    content = reasoning[start:end]
                    print(f"[OpenRouterClassifier] DEBUG - Extracted JSON from reasoning")
        
        print(f"[OpenRouterClassifier] DEBUG - Final content: '{content}'")
        
        if not content:
            print(f"[OpenRouterClassifier] Empty response from API")
            return Intent("unknown")
        
        # Parse JSON
        try:
            parsed = json.loads(content)
        except json.JSONDecodeError:
            # Try to find JSON object in response
            start = content.find('{')
            end = content.rfind('}') + 1
            if start >= 0 and end > start:
                json_str = content[start:end]
                parsed = json.loads(json_str)
            else:
                raise ValueError(f"No JSON found in response: {content}")
        
        intent_name = parsed.get("intent", "unknown")
        value = parsed.get("value")
        translated = parsed.get("translated")
        
        print(f"[OpenRouterClassifier] Message: '{message}' → Intent: {intent_name}, Value: {value}, Translated: {translated}")
        
        return Intent(
            name=intent_name,
            value=value,
            translated_message=translated
        )
        
    except json.JSONDecodeError as e:
        print(f"[OpenRouterClassifier] JSON Parse Error: {e}")
        print(f"[OpenRouterClassifier] Raw response: {content if 'content' in locals() else 'No response'}")
        return Intent("unknown")
    except requests.RequestException as e:
        print(f"[OpenRouterClassifier] API Error: {e}")
        return Intent("unknown")
    except Exception as e:
        print(f"[OpenRouterClassifier] Error: {type(e).__name__}: {e}")
        return Intent("unknown")


def openrouter_classifier_enabled() -> bool:
    """Check if OpenRouter classifier is available."""
    if not REQUESTS_AVAILABLE:
        return False
    
    openrouter_key = os.getenv("OPENROUTER_API_KEY", "")
    return bool(openrouter_key)


# Alias for compatibility
gemini_classifier_enabled = openrouter_classifier_enabled
