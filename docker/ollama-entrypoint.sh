#!/bin/bash

# Ollama Entrypoint Script with NPU Optimization

echo "🚀 Starting Ollama AI Server with NPU support..."

# Display system information
echo "📊 System Information:"
lscpu | grep -i "model name" | head -1
echo "💾 Memory: $(free -h | awk 'NR==2{printf \"%.1f/%.1f GB (%.2f%%)\\n\", $3/1024/1024,$2/1024/1024,$3*100/$2}')"

# Check for NPU/GPU devices
echo "🔍 Checking for AI acceleration devices..."
if lspci | grep -i amd > /dev/null; then
    echo "✅ AMD device detected"
fi

if lshw -class display 2>/dev/null | grep -i amd > /dev/null; then
    echo "✅ AMD graphics detected"
fi

# Start Ollama service
echo "🎯 Starting Ollama service..."
ollama serve &
OLLAMA_PID=$!

# Wait for Ollama to be ready
echo "⏳ Waiting for Ollama to be ready..."
while ! curl -s http://localhost:11434/api/version > /dev/null; do
    sleep 1
done

echo "✅ Ollama is ready!"

# Pull the model if it doesn't exist
echo "📦 Ensuring llama3:8b-instruct-q4_0 model is available..."
if ! ollama list | grep -q "llama3:8b-instruct-q4_0"; then
    echo "📥 Pulling llama3:8b-instruct-q4_0 model..."
    ollama pull llama3:8b-instruct-q4_0
else
    echo "✅ Model already available"
fi

echo "🎉 Ollama AI Server is ready for requests!"
echo "🔗 API endpoint: http://localhost:11434"

# Keep the container running
wait $OLLAMA_PID