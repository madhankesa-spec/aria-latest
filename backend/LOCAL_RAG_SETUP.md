# Local RAG Setup - LiquidAI LFM2-1.2B-RAG

## Overview

This setup uses **LiquidAI's LFM2-1.2B-RAG** model in GGUF format, running completely **offline** via `llama.cpp`. No API calls, no internet required after setup, completely free!

## Why Local RAG?

### Advantages:
- ✅ **100% Free** - No API costs
- ✅ **Offline** - Works without internet
- ✅ **Privacy** - Data never leaves your machine
- ✅ **Fast** - No network latency (0.5-2s response time)
- ✅ **No Rate Limits** - Unlimited queries
- ✅ **Optimized for RAG** - LFM2 is specifically designed for retrieval tasks

### Comparison:

| Feature | Gemini API | Local LFM2 |
|---------|------------|------------|
| **Cost** | $0.001/query | Free |
| **Speed** | 1-2s | 0.5-2s |
| **Privacy** | Cloud | Local |
| **Internet** | Required | Not required |
| **Rate Limits** | Yes | No |

## Setup Instructions

### Step 1: Install llama-cpp-python

```powershell
# Activate virtual environment
.\venv\Scripts\activate

# Install llama-cpp-python (CPU version)
pip install llama-cpp-python

# For GPU support (NVIDIA CUDA):
# $env:CMAKE_ARGS="-DLLAMA_CUBLAS=on"
# pip install llama-cpp-python --force-reinstall --no-cache-dir
```

### Step 2: Download the Model

1. **Create models directory**:
   ```powershell
   mkdir backend\models
   ```

2. **Download LFM2-1.2B-RAG GGUF**:
   - Go to: https://huggingface.co/LiquidAI/LFM2-1.2B-RAG-GGUF
   - Download: `lfm2-1.2b-rag-q4_k_m.gguf` (recommended, ~700MB)
   - Or download: `lfm2-1.2b-rag-q8_0.gguf` (higher quality, ~1.3GB)

3. **Place the file**:
   ```
   backend/
   ├── models/
   │   └── lfm2-1.2b-rag-q4_k_m.gguf  ← Put it here
   ├── app/
   └── ...
   ```

### Step 3: Update main.py

Replace the import in `backend/app/main.py`:

```python
# Change this:
from .rag_fast import rag_enabled, get_rag_response

# To this:
from .rag_local import rag_enabled, get_rag_response
```

### Step 4: Restart Backend

```powershell
uvicorn backend.app.main:app --reload --port 8000
```

## Model Variants

LiquidAI provides several quantization levels:

| File | Size | Quality | Speed | RAM |
|------|------|---------|-------|-----|
| `q4_k_m.gguf` | ~700MB | Good | Fast | 2GB |
| `q5_k_m.gguf` | ~900MB | Better | Medium | 2.5GB |
| `q8_0.gguf` | ~1.3GB | Best | Slower | 3GB |

**Recommended**: `q4_k_m.gguf` for best speed/quality balance.

## Configuration Options

Edit `rag_local.py` to tune performance:

```python
self.llm = Llama(
    model_path=str(self.model_path),
    n_ctx=4096,        # Context window (increase for larger KB)
    n_threads=4,       # CPU threads (increase for faster CPU)
    n_gpu_layers=0,    # GPU layers (set to 35 for full GPU offload)
    verbose=False,
)
```

### For GPU Acceleration:

1. **Install CUDA version**:
   ```powershell
   $env:CMAKE_ARGS="-DLLAMA_CUBLAS=on"
   pip install llama-cpp-python --force-reinstall --no-cache-dir
   ```

2. **Set GPU layers**:
   ```python
   n_gpu_layers=35,  # Offload all layers to GPU
   ```

## Performance Tuning

### CPU Optimization:
```python
n_threads=os.cpu_count(),  # Use all CPU cores
n_batch=512,               # Larger batch for throughput
```

### Memory Optimization:
```python
n_ctx=2048,    # Smaller context window
use_mmap=True, # Memory-map the model file
use_mlock=True,# Lock model in RAM (faster)
```

### Speed Optimization:
```python
max_tokens=128,      # Shorter responses
temperature=0.1,     # More deterministic (faster)
top_p=0.9,          # Reduce sampling space
```

## Testing

1. **Check model loaded**:
   ```
   [LocalRAG] Loading model from backend\models\lfm2-1.2b-rag-q4_k_m.gguf...
   [LocalRAG] Ready with X documents (offline mode)
   ```

2. **Test query**:
   - Send: "hi"
   - Should get response in 0.5-2 seconds
   - No internet connection needed!

3. **Monitor performance**:
   - First query: 2-3s (model loading)
   - Subsequent: 0.5-1s (cached)

## Troubleshooting

### Model not found:
```
FileNotFoundError: Model file not found
```
**Solution**: Download the GGUF file and place it in `backend/models/`

### Out of memory:
```
RuntimeError: Failed to allocate memory
```
**Solution**: Use smaller quantization (`q4_k_m`) or reduce `n_ctx`

### Slow responses:
```
Response takes >5 seconds
```
**Solution**: 
- Increase `n_threads`
- Use GPU acceleration
- Use smaller quantization

### Import error:
```
ImportError: llama-cpp-python not installed
```
**Solution**: `pip install llama-cpp-python`

## Switching Between RAG Implementations

You have 3 options:

### 1. **Gemini API** (Fast, Cloud):
```python
from .rag_fast import rag_enabled, get_rag_response
```

### 2. **Local LFM2** (Free, Offline):
```python
from .rag_local import rag_enabled, get_rag_response
```

### 3. **LangChain + Vector DB** (Complex, Slow):
```python
from .rag import rag_enabled, get_rag_response
```

**Recommended**: Start with **Local LFM2** for development, switch to **Gemini API** for production if needed.

## Next Steps

1. Download the model
2. Update `main.py` import
3. Restart backend
4. Test with queries
5. Tune performance settings

Enjoy your **free, offline, private RAG system**! 🚀
