# AI Module README

## SugarMillFE AI Module

This is a standalone AI module for the SugarMillFE frontend that provides AI assistant functionality using Ollama with NPU support.

### Features

- **AI Chat Interface**: Interactive chat window with streaming responses
- **Context-Aware Queries**: Advanced query interface with keyword extraction
- **Ollama Integration**: Support for LLaMA 3 models via Ollama
- **NPU Acceleration**: Optimized for AMD Ryzen AI NPU
- **Modular Design**: Can be used as a standalone module or integrated into other React applications

### Quick Start

#### Standalone Development

```bash
cd ai-module
npm install
npm run dev
```

#### Docker AI Service

```bash
cd ai-module
docker-compose -f docker/docker-compose.ai.yml up --build
```

#### Integration with Main App

The AI module is designed to be integrated into the main SugarMillFE application through wrapper components that provide the necessary context (user, theme, services).

### Project Structure

```
ai-module/
├── src/
│   ├── components/
│   │   ├── AiWindow.jsx      # Main AI chat interface
│   │   ├── AiQueries.jsx     # Advanced query interface
│   │   └── index.js          # Component exports
│   ├── services/
│   │   └── index.js          # AI services (placeholder)
│   └── index.js              # Main module entry point
├── docker/
│   ├── Dockerfile.ollama     # Ollama Docker configuration
│   ├── docker-compose.ai.yml # AI service composition
│   └── ollama-entrypoint.sh  # Ollama startup script
├── package.json
├── vite.config.js
└── README.md
```

### Integration Guide

To integrate the AI module into another React application:

1. **Install as dependency** (if published to npm):
   ```bash
   npm install @sugarmillfe/ai-module
   ```

2. **Import components**:
   ```jsx
   import { AiWindow, AiQueries } from '@sugarmillfe/ai-module';
   ```

3. **Provide required props**:
   ```jsx
   <AiWindow
     user={user}
     selectedCompany={selectedCompany}
     theme={theme}
     themeClasses={themeClasses}
     axiosInstance={axiosInstance}
   />
   ```

### Configuration

The AI module expects:
- An Ollama API endpoint at `/api/generate` (configurable via Vite proxy)
- LLaMA 3 model: `llama3:8b-instruct-q4_0`
- Context props for user information and theming

### Docker AI Service

The included Docker configuration provides:
- Ollama server with NPU optimization
- Automatic model pulling
- Performance monitoring
- Health checks

#### Environment Variables

- `OLLAMA_NUM_PARALLEL`: Number of parallel requests (default: 4)
- `OLLAMA_GPU_LAYERS`: GPU layers for acceleration (default: 35)
- `OLLAMA_USE_NPU`: Enable NPU acceleration (default: 1)

### Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Lint code
npm run lint

# Test Ollama connection
npm run test:ollama
```

### API Integration

The AI module communicates with Ollama via REST API:

```javascript
// Example API call
const response = await fetch("/api/generate", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    model: "llama3:8b-instruct-q4_0",
    prompt: "Your query here"
  }),
});
```

### Performance Optimization

- NPU acceleration for AMD Ryzen AI processors
- Streaming responses for better UX
- Context-aware prompts for relevant responses
- Keyword extraction for improved query processing

### License

ISC License - Same as parent SugarMillFE project