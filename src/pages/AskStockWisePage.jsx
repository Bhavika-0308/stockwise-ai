import React, { useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  MessageSquareIcon,
  SendIcon,
  SparklesIcon,
  TrashIcon,
} from '../components/Icons';
import {
  getFirestoreErrorMessage,
  subscribeToProducts,
} from '../services/productService';
import { subscribeToAllSales } from '../services/salesService';
import {
  DEFAULT_REORDER_SETTINGS,
  subscribeToReorderSettings,
} from '../services/settingsService';
import {
  generateStockWiseReply,
  SUGGESTED_QUESTIONS,
} from '../utils/stockwiseAssistant';

function createWelcomeMessage(ownerName) {
  return {
    id: 'welcome-msg',
    role: 'assistant',
    title: `Hello${ownerName ? `, ${ownerName}` : ''}!`,
    lines: [
      'I am StockWise AI. Ask me about your store inventory, low-stock items, sales rankings, demand forecasts, or reorder recommendations.',
      'All answers are calculated directly from your Cloud Firestore records—never guessed or fabricated.',
    ],
    timestamp: new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    }),
  };
}

export default function AskStockWisePage() {
  const { currentUser } = useAuth();
  const chatEndRef = useRef(null);
  const replyTimerRef = useRef(null);

  const [products, setProducts] = useState([]);
  const [salesRecords, setSalesRecords] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_REORDER_SETTINGS);

  const [productsLoaded, setProductsLoaded] = useState(false);
  const [salesLoaded, setSalesLoaded] = useState(false);
  const [settingsLoaded, setSettingsLoaded] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [retryToken, setRetryToken] = useState(0);

  const ownerName =
    currentUser?.displayName ||
    currentUser?.email?.split('@')[0] ||
    '';

  const [messages, setMessages] = useState(() => [
    createWelcomeMessage(ownerName),
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    return () => {
      if (replyTimerRef.current) {
        clearTimeout(replyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!currentUser?.uid) return undefined;

    setProductsLoaded(false);
    setSalesLoaded(false);
    setSettingsLoaded(false);
    setLoadError('');

    const onError = (error) => {
      setLoadError(
        getFirestoreErrorMessage(
          error,
          'Could not load your store data from Cloud Firestore.'
        )
      );
      setProductsLoaded(true);
      setSalesLoaded(true);
      setSettingsLoaded(true);
    };

    const unsubProducts = subscribeToProducts(
      currentUser.uid,
      (items) => {
        setProducts(items);
        setProductsLoaded(true);
      },
      onError
    );

    const unsubSales = subscribeToAllSales(
      currentUser.uid,
      (items) => {
        setSalesRecords(items);
        setSalesLoaded(true);
      },
      onError
    );

    const unsubSettings = subscribeToReorderSettings(
      currentUser.uid,
      (data) => {
        setSettings(data);
        setSettingsLoaded(true);
      },
      onError
    );

    return () => {
      unsubProducts();
      unsubSales();
      unsubSettings();
    };
  }, [currentUser?.uid, retryToken]);

  const dataLoading = !productsLoaded || !salesLoaded || !settingsLoaded;

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const sendQuestion = (questionText) => {
    const trimmed = String(questionText || '').trim();
    if (!trimmed || isTyping || dataLoading) return;

    const nowTime = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

    const userMsg = {
      id: `user-${Date.now()}`,
      role: 'user',
      lines: [trimmed],
      timestamp: nowTime,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsTyping(true);

    replyTimerRef.current = setTimeout(() => {
      const reply = generateStockWiseReply(trimmed, {
        products,
        salesRecords,
        settings,
      });

      const assistantMsg = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        title: reply.title,
        lines: reply.lines,
        timestamp: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
      };

      setMessages((prev) => [...prev, assistantMsg]);
      setIsTyping(false);
    }, 300);
  };

  const handleFormSubmit = (event) => {
    event.preventDefault();
    sendQuestion(inputText);
  };

  const handleClearChat = () => {
    if (replyTimerRef.current) {
      clearTimeout(replyTimerRef.current);
    }
    setIsTyping(false);
    setMessages([createWelcomeMessage(ownerName)]);
  };

  return (
    <div className="dash-page">
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">Ask StockWise AI</h1>
          <p className="dash-page-subtitle">
            Query your live Cloud Firestore inventory, sales history, demand
            forecasts, and reorder plan.
          </p>
        </div>

        <div className="ask-header-actions">
          <span className="badge badge-teal">
            {dataLoading
              ? 'Syncing Firestore...'
              : `${products.length} product(s) · ${salesRecords.length} sale(s)`}
          </span>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleClearChat}
            disabled={isTyping}
          >
            <TrashIcon size={16} />
            Clear Chat
          </button>
        </div>
      </div>

      {loadError && (
        <div className="auth-alert auth-alert-error inv-feedback-banner" role="alert">
          <span>{loadError}</span>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setRetryToken((prev) => prev + 1)}
          >
            Retry
          </button>
        </div>
      )}

      <div className="ask-layout">
        {/* Suggested Questions Sidebar */}
        <aside className="dash-card ask-suggestions-card" aria-label="Suggested questions">
          <div className="ask-suggestions-header">
            <span className="icon-box icon-box-teal" style={{ marginBottom: 0, width: 38, height: 38 }}>
              <SparklesIcon />
            </span>
            <div>
              <h2 className="dash-card-title">Suggested Questions</h2>
              <p className="dash-card-subtitle">
                Click any question to query your store data
              </p>
            </div>
          </div>

          <div className="ask-suggestions-list">
            {SUGGESTED_QUESTIONS.map((question) => (
              <button
                key={question}
                type="button"
                className="ask-suggestion-btn"
                onClick={() => sendQuestion(question)}
                disabled={dataLoading || isTyping}
              >
                <MessageSquareIcon size={16} />
                <span>{question}</span>
              </button>
            ))}
          </div>
        </aside>

        {/* Main Chat Container */}
        <section className="dash-card ask-chat-card" aria-label="StockWise AI chat">
          <div className="ask-messages-scroll">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`ask-msg-row ${
                  msg.role === 'user' ? 'ask-msg-row-user' : 'ask-msg-row-bot'
                }`}
              >
                <div
                  className={`ask-bubble ${
                    msg.role === 'user' ? 'ask-bubble-user' : 'ask-bubble-bot'
                  }`}
                >
                  {msg.title && (
                    <div className="ask-bubble-title">{msg.title}</div>
                  )}
                  <div className="ask-bubble-lines">
                    {msg.lines.map((line, idx) => (
                      <p key={idx} className="ask-bubble-line">
                        {line}
                      </p>
                    ))}
                  </div>
                  <div className="ask-bubble-time">{msg.timestamp}</div>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="ask-msg-row ask-msg-row-bot" aria-live="polite">
                <div className="ask-bubble ask-bubble-bot ask-typing-bubble">
                  <span className="typing-dot" />
                  <span className="typing-dot" />
                  <span className="typing-dot" />
                  <span className="ask-typing-label">
                    Checking your Firestore records...
                  </span>
                </div>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          <form className="ask-input-bar" onSubmit={handleFormSubmit}>
            <input
              type="text"
              className="form-input ask-input"
              placeholder={
                dataLoading
                  ? 'Loading your Firestore store data...'
                  : 'Ask about reordering, low stock, sales, forecasts, or a product...'
              }
              value={inputText}
              onChange={(event) => setInputText(event.target.value)}
              disabled={dataLoading || isTyping}
              aria-label="Ask StockWise AI a question"
            />
            <button
              type="submit"
              className="btn btn-primary ask-send-btn"
              disabled={!inputText.trim() || dataLoading || isTyping}
            >
              <SendIcon size={17} />
              <span>Send</span>
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
