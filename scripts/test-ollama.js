#!/usr/bin/env node

/**
 * Test Ollama Connection Script for AI Module
 */

const API_BASE = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';

async function testOllamaConnection() {
  console.log('🔍 Testing Ollama Connection...');
  console.log(`📍 API Base: ${API_BASE}`);

  try {
    // Test version endpoint
    const versionResponse = await fetch(`${API_BASE}/api/version`);
    if (versionResponse.ok) {
      const version = await versionResponse.json();
      console.log('✅ Ollama server is running');
      console.log(`📦 Version: ${version.version || 'Unknown'}`);
    } else {
      throw new Error(`Version check failed: ${versionResponse.status}`);
    }

    // Test model availability
    const modelsResponse = await fetch(`${API_BASE}/api/tags`);
    if (modelsResponse.ok) {
      const models = await modelsResponse.json();
      const llamaModel = models.models?.find(m => m.name.includes('llama3'));
      
      if (llamaModel) {
        console.log('✅ LLaMA 3 model available');
        console.log(`🤖 Model: ${llamaModel.name}`);
        console.log(`💾 Size: ${(llamaModel.size / (1024*1024*1024)).toFixed(1)} GB`);
      } else {
        console.log('⚠️  LLaMA 3 model not found');
        console.log('📝 Available models:', models.models?.map(m => m.name) || []);
      }
    }

    // Test generation endpoint
    console.log('🧠 Testing AI generation...');
    const testResponse = await fetch(`${API_BASE}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'llama3:8b-instruct-q4_0',
        prompt: 'Hello, this is a test message.',
        stream: false
      })
    });

    if (testResponse.ok) {
      const result = await testResponse.json();
      console.log('✅ AI generation working');
      console.log(`💬 Response: ${result.response?.substring(0, 100)}...`);
    } else {
      console.log('❌ AI generation failed');
    }

  } catch (error) {
    console.log('❌ Connection failed:', error.message);
    console.log('');
    console.log('🛠️  Troubleshooting:');
    console.log('1. Make sure Ollama is running: `ollama serve`');
    console.log('2. Check if port 11434 is accessible');
    console.log('3. Pull LLaMA model: `ollama pull llama3:8b-instruct-q4_0`');
    console.log('4. Or use Docker: `docker-compose -f docker/docker-compose.ai.yml up`');
  }
}

testOllamaConnection();