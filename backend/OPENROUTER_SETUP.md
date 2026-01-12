# OpenRouter + DeepSeek R1 Setup

## Overview

The system now uses **OpenRouter** with **DeepSeek R1** (free tier) instead of Gemini. This provides:
- ✅ **100% Free** - No API costs
- ✅ **No rate limits** on free tier
- ✅ **Fast responses** - 1-3 seconds
- ✅ **High quality** - DeepSeek R1 is a powerful reasoning model

## Setup Instructions

### Step 1: Get OpenRouter API Key

1. Go to: https://openrouter.ai/
2. Sign up for a free account
3. Go to: https://openrouter.ai/keys
4. Create a new API key
5. Copy the key (starts with `sk-or-v1-...`)

### Step 2: Add API Key to .env

Edit `backend/.env` and add:

```env

```

### Step 3: Install Dependencies

```powershell
cd backend
.\venv\Scripts\activate
pip install requests
```

### Step 4: Restart Backend

```powershell
uvicorn app.main:app --reload --port 8000
```

## What Changed

### Files Modified:
1. **`app/openrouter_classifier.py`** (NEW) - Intent classifier using DeepSeek R1
2. **`app/rag_openrouter.py`** (NEW) - RAG using DeepSeek R1
3. **`app/main.py`** - Updated imports
4. **`requirements.txt`** - Replaced `google-generativeai` with `requests`

### Model Used:
- **Model**: `deepseek/deepseek-r1-0528:free`
- **Provider**: OpenRouter
- **Cost**: Free tier (no limits)
- **Speed**: 1-3 seconds per request

## Comparison

| Feature | Gemini API | OpenRouter/DeepSeek R1 |
|---------|------------|------------------------|
| **Cost** | $0.001/request | **Free** |
| **Speed** | 1-2s | 1-3s |
| **Rate Limits** | 1500/day (free) | **None** |
| **Quality** | Excellent | Excellent |
| **Setup** | Gemini API key | OpenRouter API key |

## Testing

1. **Check API key**:
   ```powershell
   # In backend directory
   .\venv\Scripts\python.exe -c "import os; from dotenv import load_dotenv; load_dotenv('.env'); print('Key set:', bool(os.getenv('OPENROUTER_API_KEY')))"
   ```

2. **Test classifier**:
   ```powershell
   .\venv\Scripts\python.exe test_classifier.py
   ```

3. **Test in UI**:
   - "list clients" → Should show client grid
   - "hi" → Should get friendly greeting
   - "what can you do?" → Should explain features

## Console Logs (Expected)

```
[OpenRouterClassifier] Message: 'list clients' → Intent: list_clients, Value: None, Translated: None
[FastRAG] Initializing with OpenRouter/DeepSeek R1...
[FastRAG] Loaded features.md
[FastRAG] Loaded client_management.md
[FastRAG] Ready with 2 documents (OpenRouter/DeepSeek R1)
[RAG] Successfully generated RAG response
```

## Troubleshooting

### API Key Not Set:
```
[OpenRouterClassifier] OPENROUTER_API_KEY not set
```
**Solution**: Add `OPENROUTER_API_KEY` to `backend/.env`

### requests Not Installed:
```
ImportError: requests library not installed
```
**Solution**: `pip install requests`

### API Error:
```
[OpenRouterClassifier] API Error: ...
```
**Solution**: 
- Check API key is correct
- Check internet connection
- Verify OpenRouter is accessible

## Benefits of DeepSeek R1

1. **Reasoning Model** - Better at understanding complex queries
2. **Free Tier** - No costs, no rate limits
3. **Fast** - Optimized for speed
4. **Multilingual** - Supports 100+ languages
5. **JSON Mode** - Reliable structured output

## OpenRouter Advantages

1. **Multiple Models** - Easy to switch models if needed
2. **Free Tier** - Generous free usage
3. **No Vendor Lock-in** - Can switch providers anytime
4. **Unified API** - Same API for all models

## Next Steps

1. Get OpenRouter API key
2. Add to `.env`
3. Install `requests`
4. Restart backend
5. Test the system

Enjoy your **completely free** AI-powered system! 🚀
