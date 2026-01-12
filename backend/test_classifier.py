"""Test script for Gemini classifier."""

import os
import sys
from pathlib import Path

# Add backend to path
backend_path = Path(__file__).parent
sys.path.insert(0, str(backend_path))

from dotenv import load_dotenv
load_dotenv(backend_path / ".env")

from app.gemini_classifier import classify

# Test cases
test_messages = [
    "List all clients",
    "list clients",
    "show me clients",
    "show all clients",
    "hi",
    "hello",
    "show client John",
    "get address for client id: 123",
]

print("=" * 60)
print("GEMINI CLASSIFIER TEST")
print("=" * 60)
print(f"GEMINI_KEY set: {bool(os.getenv('GEMINI_KEY'))}")
print("=" * 60)

for msg in test_messages:
    print(f"\nInput: '{msg}'")
    try:
        intent = classify(msg)
        print(f"  → Intent: {intent.name}")
        print(f"  → Value: {intent.value}")
        print(f"  → Translated: {intent.translated_message}")
    except Exception as e:
        print(f"  → ERROR: {e}")

print("\n" + "=" * 60)
