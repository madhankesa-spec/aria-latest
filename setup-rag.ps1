# RAG System Setup Script
# Run this to install RAG dependencies and enable intelligent responses

Write-Host "==================================" -ForegroundColor Cyan
Write-Host "  RAG System Setup" -ForegroundColor Cyan
Write-Host "==================================" -ForegroundColor Cyan
Write-Host ""

# Check if we're in the backend directory
if (-not (Test-Path "requirements.txt")) {
    Write-Host "❌ Error: Run this script from the backend directory" -ForegroundColor Red
    Write-Host "Usage: cd backend; ..\setup-rag.ps1" -ForegroundColor Yellow
    exit 1
}

Write-Host "📦 Installing RAG dependencies..." -ForegroundColor Yellow
Write-Host ""

# Install dependencies
pip install langchain==0.1.0 langchain-community==0.0.10 langchain-openai==0.0.2 chromadb==0.4.22 sentence-transformers==2.3.1 faiss-cpu==1.7.4 openai==1.10.0

Write-Host ""
Write-Host "✅ Dependencies installed!" -ForegroundColor Green
Write-Host ""

# Check for .env file
if (-not (Test-Path ".env")) {
    Write-Host "⚠️  Warning: .env file not found" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "To enable RAG, create a .env file with:" -ForegroundColor Cyan
    Write-Host "OPENAI_API_KEY=sk-your-key-here" -ForegroundColor White
    Write-Host "EMBEDDING_MODEL=all-MiniLM-L6-v2" -ForegroundColor White
    Write-Host ""
} else {
    # Check if OPENAI_API_KEY is set
    $envContent = Get-Content ".env" -Raw
    if ($envContent -notmatch "OPENAI_API_KEY") {
        Write-Host "⚠️  Warning: OPENAI_API_KEY not found in .env" -ForegroundColor Yellow
        Write-Host ""
        Write-Host "Add to your .env file:" -ForegroundColor Cyan
        Write-Host "OPENAI_API_KEY=sk-your-key-here" -ForegroundColor White
        Write-Host ""
    } else {
        Write-Host "✅ OPENAI_API_KEY found in .env" -ForegroundColor Green
        Write-Host ""
    }
}

# Check knowledge base
$knowledgePath = "app/knowledge"
if (Test-Path $knowledgePath) {
    $mdFiles = Get-ChildItem $knowledgePath -Filter "*.md"
    Write-Host "✅ Knowledge base found: $($mdFiles.Count) documents" -ForegroundColor Green
    foreach ($file in $mdFiles) {
        Write-Host "   📄 $($file.Name)" -ForegroundColor Gray
    }
    Write-Host ""
} else {
    Write-Host "❌ Knowledge base directory not found" -ForegroundColor Red
    Write-Host "   Expected: $knowledgePath" -ForegroundColor Gray
    Write-Host ""
}

Write-Host "==================================" -ForegroundColor Cyan
Write-Host "  Setup Complete!" -ForegroundColor Green
Write-Host "==================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "1. Make sure OPENAI_API_KEY is set in .env" -ForegroundColor White
Write-Host "2. Start the backend: uvicorn app.main:app --reload --port 8000" -ForegroundColor White
Write-Host "3. Ask the bot: 'How do I search for clients?'" -ForegroundColor White
Write-Host ""
Write-Host "The RAG system will automatically initialize on first query!" -ForegroundColor Cyan
Write-Host ""
