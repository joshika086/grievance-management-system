import React, { useEffect, useRef, useState } from 'react';
import { MessageSquareText, X, Send, Sparkles, Trash2, AlertTriangle, Bot, User } from 'lucide-react';
import { aiService } from '../services/aiService';
import { getErrorMessage } from '../services/api';
import { useLanguage } from '../context/LanguageContext';

export default function ChatbotWidget({ open, onToggle }) {
  const { language, t } = useLanguage();
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: t('chatbotWelcome'),
      isWelcome: true,
    },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);

  // Refresh welcome message when language changes if no user conversation started
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].isWelcome) {
        return [{ role: 'assistant', content: t('chatbotWelcome'), isWelcome: true }];
      }
      return prev;
    });
  }, [language]);

  useEffect(() => {
    if (open) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open, sending]);

  const sendMessage = async (textOverride) => {
    const content = (textOverride ?? input).trim();
    if (!content || sending) return;

    const history = messages
      .filter((m) => !m.isWelcome && !m.isError)
      .slice(-8)
      .map((m) => ({ role: m.role, content: m.content }));

    const nextMessages = [...messages, { role: 'user', content }];
    setMessages(nextMessages);
    setInput('');
    setSending(true);

    try {
      const response = await aiService.chat({
        message: content,
        language,
        history,
      });

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: response.reply,
          suggestedDepartment: response.suggestedDepartment,
          suggestedCategory: response.suggestedCategory,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          isError: true,
          content: getErrorMessage(
            err,
            'Could not process your message. Please try again.'
          ),
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  const clearChat = () => {
    setMessages([{ role: 'assistant', content: t('chatbotWelcome'), isWelcome: true }]);
  };

  const suggestions = [
    t('chatbotSuggested1'),
    t('chatbotSuggested2'),
    t('chatbotSuggested3'),
  ];

  return (
    <>
      {/* Floating Action Button */}
      {!open && (
        <button
          type="button"
          onClick={() => onToggle(true)}
          className="fixed bottom-6 right-6 z-40 flex items-center gap-2.5 rounded-full bg-gradient-to-r from-primary-600 to-accent-600 px-5 py-3.5 text-sm font-semibold text-white shadow-xl shadow-primary-500/25 transition hover:scale-[1.03] hover:from-primary-700 hover:to-accent-700"
          aria-label={t('askAiAssistant')}
        >
          <Sparkles className="h-4 w-4" />
          <span>{t('askAiAssistant')}</span>
          <MessageSquareText className="h-4 w-4" />
        </button>
      )}

      {/* Chatbot Drawer Window */}
      {open && (
        <div className="fixed bottom-6 right-6 z-50 flex h-[560px] w-[410px] flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between bg-gradient-to-r from-primary-600 to-accent-600 px-5 py-4 text-white">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-sm">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold">{t('chatbotTitle')}</h3>
                <p className="text-[11px] text-blue-100">{t('chatbotSubtitle')}</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={clearChat}
                title={t('chatbotClear')}
                className="rounded-xl p-2 text-white/80 transition hover:bg-white/15 hover:text-white"
              >
                <Trash2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onToggle(false)}
                aria-label={t('close')}
                className="rounded-xl p-2 text-white/80 transition hover:bg-white/15 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-4 overflow-y-auto bg-slate-50/60 p-4">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'assistant' && (
                  <div
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                      msg.isError ? 'bg-rose-100 text-rose-600' : 'bg-primary-100 text-primary-700'
                    }`}
                  >
                    {msg.isError ? <AlertTriangle className="h-3.5 w-3.5" /> : <Bot className="h-3.5 w-3.5" />}
                  </div>
                )}

                <div
                  className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed shadow-sm ${
                    msg.role === 'user'
                      ? 'rounded-br-md bg-gradient-to-r from-primary-600 to-accent-600 text-white'
                      : msg.isError
                      ? 'rounded-bl-md border border-rose-200 bg-rose-50 text-rose-800'
                      : 'rounded-bl-md border border-slate-100 bg-white text-slate-700'
                  }`}
                >
                  {msg.isError && (
                    <p className="mb-1 text-[11px] font-bold uppercase tracking-wide text-rose-700">
                      {t('chatbotErrorTitle')}
                    </p>
                  )}
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                  {(msg.suggestedDepartment || msg.suggestedCategory) && (
                    <div className="mt-2 flex flex-wrap gap-1.5 border-t border-slate-100 pt-2">
                      {msg.suggestedCategory && (
                        <span className="rounded-lg bg-primary-50 px-2 py-0.5 text-[10px] font-semibold text-primary-700">
                          {msg.suggestedCategory}
                        </span>
                      )}
                      {msg.suggestedDepartment && (
                        <span className="rounded-lg bg-accent-50 px-2 py-0.5 text-[10px] font-semibold text-accent-700">
                          {msg.suggestedDepartment}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {msg.role === 'user' && (
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-200 text-slate-600">
                    <User className="h-3.5 w-3.5" />
                  </div>
                )}
              </div>
            ))}

            {sending && (
              <div className="flex items-center gap-2.5">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-100 text-primary-700">
                  <Bot className="h-3.5 w-3.5" />
                </div>
                <div className="rounded-2xl rounded-bl-md border border-slate-100 bg-white px-4 py-2.5 text-xs text-slate-500 shadow-sm">
                  {t('chatbotThinking')}
                </div>
              </div>
            )}

            {/* Quick suggestions when chat is fresh */}
            {messages.length === 1 && !sending && (
              <div className="space-y-1.5 pt-1">
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => sendMessage(suggestion)}
                    className="block w-full rounded-xl border border-primary-100 bg-white px-3 py-2 text-left text-xs font-medium text-primary-700 transition hover:border-primary-300 hover:bg-primary-50"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <form onSubmit={handleSubmit} className="border-t border-slate-100 bg-white p-3">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t('chatbotPlaceholder')}
                disabled={sending}
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:border-primary-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-primary-600 to-accent-600 text-white shadow-sm transition hover:from-primary-700 hover:to-accent-700 disabled:opacity-50"
                aria-label={t('chatbotSend')}
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
