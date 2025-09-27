import { useState, useEffect, useRef, useCallback } from 'react';
import { Bot, Send, Loader2, AlertCircle, CheckCircle, Copy, RefreshCw, Zap } from 'lucide-react';

/**
 * AiQueries Component - Advanced AI Query Interface
 *
 * A sophisticated AI assistant component for sugar mill operations with:
 * - Real-time keyword extraction
 * - Context-aware responses
 * - Modern UI with theme integration
 * - Error handling and recovery
 * - Conversation history
 * - Accessibility features
 * - Performance optimizations
 */
const AiQueries = ({ 
  className = '', 
  onQueryComplete,
  user,
  selectedCompany,
  theme,
  themeClasses
}) => {
  // Destructure theme classes or use defaults
  const {
    getInputClasses = () => "border border-gray-300 rounded-lg px-3 py-2",
    getButtonClasses = () => "bg-blue-600 text-white px-4 py-2 rounded-lg",
    getCardClasses = () => "bg-white border border-gray-200 rounded-lg",
    getTextClasses = (type) => type === 'primary' ? 'text-gray-900' : 'text-gray-600',
    getErrorClasses = () => "bg-red-50 text-red-800 border border-red-200"
  } = themeClasses || {};

  // State management
  const [input, setInput] = useState('');
  const [keywords, setKeywords] = useState([]);
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [conversation, setConversation] = useState([]);
  const [copiedText, setCopiedText] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  // Refs
  const inputRef = useRef(null);
  const resultRef = useRef(null);

  // Enhanced keyword extraction with sugar mill domain knowledge
  const extractKeywords = useCallback((text) => {
    if (!text.trim()) return [];

    const sugarMillTerms = [
      'sugar', 'cane', 'mill', 'production', 'inventory', 'stock', 'sales',
      'purchase', 'supplier', 'customer', 'quality', 'maintenance', 'equipment',
      'processing', 'crushing', 'boiling', 'centrifugal', 'drying', 'packaging',
      'warehouse', 'transport', 'logistics', 'yield', 'efficiency', 'cost',
      'profit', 'margin', 'revenue', 'expense', 'budget', 'forecast', 'report'
    ];

    const commonStopwords = [
      'the', 'is', 'at', 'which', 'on', 'a', 'an', 'and', 'or', 'of', 'to', 'in',
      'for', 'with', 'as', 'by', 'from', 'that', 'this', 'it', 'be', 'are', 'was',
      'were', 'has', 'have', 'had', 'will', 'would', 'could', 'should', 'can',
      'may', 'might', 'must', 'shall', 'do', 'does', 'did', 'doing', 'done'
    ];

    return Array.from(
      new Set(
        text
          .toLowerCase()
          .replace(/[^\\w\\s]/g, ' ')
          .split(/\\s+/)
          .filter(word => {
            const isValidLength = word.length > 2;
            const isNotStopword = !commonStopwords.includes(word);
            const isSugarMillTerm = sugarMillTerms.some(term =>
              word.includes(term) || term.includes(word)
            );
            return isValidLength && (isNotStopword || isSugarMillTerm);
          })
          .slice(0, 10) // Limit to top 10 keywords
      )
    );
  }, []);

  // Handle input changes with debounced keyword extraction
  const handleInputChange = useCallback((e) => {
    const value = e.target.value;
    setInput(value);
    setKeywords(extractKeywords(value));
    setError('');
  }, [extractKeywords]);

  // Copy text to clipboard
  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedText(text);
      setTimeout(() => setCopiedText(''), 2000);
    } catch (err) {
      console.error('Failed to copy text:', err);
    }
  };

  // Enhanced AI query with better error handling and context
  const handleQuery = async () => {
    if (!input.trim() || loading) return;

    setLoading(true);
    setError('');
    setIsTyping(true);

    // Add user query to conversation
    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: input,
      timestamp: new Date(),
      keywords: [...keywords]
    };

    setConversation(prev => [...prev, userMessage]);

    try {
      // Build enhanced context-aware prompt
      const context = {
        user: user?.name || 'User',
        company: selectedCompany?.name || 'Sugar Mill',
        currentPage: 'AI Assistant',
        businessData: {
          hasCompany: !!selectedCompany,
          userRole: user?.role || 'User'
        }
      };

      const enhancedPrompt = `
You are an expert AI assistant for sugar mill operations and asset management.

USER CONTEXT:
- Name: ${context.user}
- Company: ${context.company}
- Current Page: ${context.currentPage}
- User Role: ${context.businessData.userRole}

USER QUERY: "${input}"
EXTRACTED KEYWORDS: [${keywords.join(', ')}]

INSTRUCTIONS:
Provide a comprehensive, actionable response specifically tailored to sugar mill operations. Focus on:
- Inventory management and stock optimization
- Production processes and efficiency
- Quality control and maintenance
- Sales and purchase management
- Financial analysis and reporting
- Operational best practices

Be professional, data-driven, and provide specific recommendations when possible. If the query is unclear, ask for clarification about specific aspects of sugar mill operations.

Response should be structured, concise, and immediately actionable.
      `.trim();

      // Use the existing API endpoint from AiWindow
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "llama3:8b-instruct-q4_0",
          prompt: enhancedPrompt
        }),
      });

      if (!response.ok) {
        throw new Error(`API request failed: ${response.status}`);
      }

      const data = await response.json();
      const aiResponse = data.response || 'No response generated';

      // Add AI response to conversation
      const aiMessage = {
        id: Date.now() + 1,
        type: 'ai',
        content: aiResponse,
        timestamp: new Date(),
        keywords: keywords
      };

      setConversation(prev => [...prev, aiMessage]);
      setResult(aiResponse);

      // Call completion callback if provided
      if (onQueryComplete) {
        onQueryComplete({ query: input, response: aiResponse, keywords });
      }

    } catch (err) {
      console.error('AI Query Error:', err);
      const errorMessage = err.message.includes('fetch')
        ? 'Unable to connect to AI service. Please check your connection.'
        : 'Failed to process your query. Please try again.';

      setError(errorMessage);

      // Add error message to conversation
      const errorMsg = {
        id: Date.now() + 1,
        type: 'error',
        content: errorMessage,
        timestamp: new Date()
      };

      setConversation(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
      setIsTyping(false);
    }
  };

  // Handle keyboard shortcuts
  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleQuery();
    }
  };

  // Clear conversation
  const clearConversation = () => {
    setConversation([]);
    setResult('');
    setError('');
    setInput('');
    setKeywords([]);
  };

  // Auto-focus input on mount
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  // Scroll to result when it changes
  useEffect(() => {
    if (result && resultRef.current) {
      resultRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [result]);

  return (
    <div className={`ai-queries-container ${className}`}>
      {/* Header */}
      <div className={`flex items-center justify-between mb-6 p-4 rounded-lg ${getCardClasses()}`}>
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
            <Bot className="w-6 h-6 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h2 className={`text-xl font-bold ${getTextClasses('primary')}`}>
              Sugar Mill AI Assistant
            </h2>
            <p className={`text-sm ${getTextClasses('secondary')}`}>
              Ask questions about inventory, production, maintenance, and more
            </p>
          </div>
        </div>

        {conversation.length > 0 && (
          <button
            onClick={clearConversation}
            className={`p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors`}
            title="Clear conversation"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Input Section */}
      <div className={`mb-6 p-4 rounded-lg ${getCardClasses()}`}>
        <div className="space-y-4">
          <div className="relative">
            <textarea
              ref={inputRef}
              value={input}
              onChange={handleInputChange}
              onKeyPress={handleKeyPress}
              placeholder="Ask me about inventory levels, production processes, maintenance schedules, sales analysis..."
              className={`w-full min-h-[100px] p-4 pr-12 rounded-lg border resize-none focus:ring-2 focus:ring-blue-500 transition-all ${getInputClasses()}`}
              disabled={loading}
            />
            <button
              onClick={handleQuery}
              disabled={loading || !input.trim()}
              className={`absolute bottom-3 right-3 p-2 rounded-lg transition-all ${
                loading || !input.trim()
                  ? 'bg-gray-300 dark:bg-gray-600 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg hover:shadow-xl'
              }`}
              title="Send query"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </button>
          </div>

          {/* Keywords Display */}
          {keywords.length > 0 && (
            <div className="flex flex-wrap gap-2">
              <span className={`text-sm font-medium ${getTextClasses('secondary')}`}>
                Keywords detected:
              </span>
              {keywords.map((keyword, index) => (
                <span
                  key={index}
                  className="px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full text-xs font-medium"
                >
                  {keyword}
                </span>
              ))}
            </div>
          )}

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap gap-2">
            {[
              "Show current inventory levels",
              "Analyze production efficiency",
              "Check maintenance schedule",
              "Generate sales report"
            ].map((suggestion, index) => (
              <button
                key={index}
                onClick={() => setInput(suggestion)}
                disabled={loading}
                className={`px-3 py-1 text-xs rounded-full border hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors ${getTextClasses('secondary')}`}
              >
                <Zap className="w-3 h-3 inline mr-1" />
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className={`mb-6 p-4 rounded-lg ${getErrorClasses()}`}>
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span className="font-medium">Error:</span>
            <span>{error}</span>
          </div>
        </div>
      )}

      {/* Results Section */}
      {conversation.length > 0 && (
        <div ref={resultRef} className={`space-y-4 ${getCardClasses()} p-4 rounded-lg`}>
          <h3 className={`text-lg font-semibold ${getTextClasses('primary')}`}>
            Conversation History
          </h3>

          {conversation.map((message) => (
            <div
              key={message.id}
              className={`p-4 rounded-lg ${
                message.type === 'user'
                  ? 'bg-blue-50 dark:bg-blue-900/20 ml-8'
                  : message.type === 'error'
                  ? 'bg-red-50 dark:bg-red-900/20'
                  : 'bg-gray-50 dark:bg-gray-800 mr-8'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 flex-1">
                  <div className={`p-2 rounded-lg ${
                    message.type === 'user'
                      ? 'bg-blue-100 dark:bg-blue-800'
                      : message.type === 'error'
                      ? 'bg-red-100 dark:bg-red-800'
                      : 'bg-gray-100 dark:bg-gray-700'
                  }`}>
                    {message.type === 'user' ? (
                      <Bot className="w-4 h-4 text-blue-600" />
                    ) : message.type === 'error' ? (
                      <AlertCircle className="w-4 h-4 text-red-600" />
                    ) : (
                      <CheckCircle className="w-4 h-4 text-green-600" />
                    )}
                  </div>

                  <div className="flex-1">
                    <div className={`text-sm font-medium mb-1 ${getTextClasses('primary')}`}>
                      {message.type === 'user' ? 'You' : message.type === 'error' ? 'Error' : 'AI Assistant'}
                      <span className={`text-xs ml-2 ${getTextClasses('secondary')}`}>
                        {message.timestamp.toLocaleTimeString()}
                      </span>
                    </div>

                    <div className={`text-sm whitespace-pre-wrap ${getTextClasses('primary')}`}>
                      {message.content}
                    </div>

                    {message.keywords && message.keywords.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {message.keywords.map((keyword, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-1 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded text-xs"
                          >
                            #{keyword}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => copyToClipboard(message.content)}
                  className={`p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors`}
                  title="Copy message"
                >
                  {copiedText === message.content ? (
                    <CheckCircle className="w-4 h-4 text-green-600" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg mr-8">
              <div className="p-2 bg-gray-100 dark:bg-gray-700 rounded-lg">
                <CheckCircle className="w-4 h-4 text-green-600" />
              </div>
              <div className="flex items-center gap-1">
                <span className={`text-sm ${getTextClasses('secondary')}`}>AI is thinking</span>
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Footer */}
      <div className={`mt-6 p-4 rounded-lg ${getCardClasses()} text-center`}>
        <p className={`text-sm ${getTextClasses('secondary')}`}>
          💡 <strong>Pro tip:</strong> Be specific about what you need help with.
          For example: "Show me inventory levels for sugar cane" or "Analyze production efficiency for last month"
        </p>
      </div>
    </div>
  );
};

export default AiQueries;