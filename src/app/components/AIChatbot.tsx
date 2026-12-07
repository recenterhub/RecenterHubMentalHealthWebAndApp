import React, { useState, useEffect, useRef } from "react";
import { projectId } from "../utils/supabase/info";
import {
  MessageSquare,
  Send,
  Bot,
  User,
  Lock,
  Sparkles,
  Brain,
  ChevronRight,
  Loader,
} from "lucide-react";
import { PremiumModal } from "./PremiumModal";

interface AIChatbotProps {
  session: any;
}

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

export function AIChatbot({ session }: AIChatbotProps) {
  const [isPremium, setIsPremium] = useState(false);
  const [showPremiumModal, setShowPremiumModal] =
    useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [messageCount, setMessageCount] = useState(0);
  const [dailyLimit] = useState(5); // Free users get 5 messages per day
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    checkPremiumStatus();
    loadChatHistory();

    // Add welcome message
    if (messages.length === 0) {
      addMessage(
        "assistant",
        "Hello! I'm RecenterHub AI, your mental health companion powered by advanced language models similar to ChatGPT. I'm here to provide support, guidance, and evidence-based mental health resources.\n\nI can help you with:\n\n• Managing anxiety, stress, and depression\n• Developing coping strategies\n• Sleep and relaxation techniques\n• Connecting with licensed therapists\n• Understanding mental health conditions\n• Building emotional resilience\n\nHow can I support you today? Feel free to share what's on your mind.",
      );
    }
  }, [session]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const checkPremiumStatus = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-6291effd/profile`,
        {
          headers: {
            Authorization: `Bearer ${session.access_token}`,
          },
        },
      );
      if (response.ok) {
        const data = await response.json();
        setIsPremium(data?.isPremium || false);
      }
    } catch (error) {
      console.error("Error fetching premium status:", error);
      // Default to free tier on error
      setIsPremium(false);
    }
  };

  const loadChatHistory = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-6291effd/chatbot-history`,
        {
          headers: {
            Authorization: `Bearer ${session.access_token}`,
          },
        },
      );

      if (response.ok) {
        const data = await response.json();
        if (data.messages) {
          setMessages(data.messages);
          setMessageCount(data.todayCount || 0);
        }
      }
    } catch (error) {
      console.error("Error loading chat history:", error);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  };

  const addMessage = (
    role: "user" | "assistant",
    content: string,
  ) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      role,
      content,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, newMessage]);
  };

  const generateAIResponse = async (
    userMessage: string,
  ): Promise<string> => {
    // Simulate AI response generation
    // In a real app, this would call an AI API like OpenAI, Claude, etc.

    const responses = {
      anxiety:
        "I understand that you're experiencing anxiety. It's important to know that anxiety is a common experience, and there are effective ways to manage it. Some techniques that might help include:\n\n• Deep breathing exercises (try the 4-7-8 technique)\n• Progressive muscle relaxation\n• Mindfulness meditation\n• Regular physical exercise\n• Limiting caffeine intake\n\nWould you like me to guide you through a breathing exercise right now?",

      depression:
        "I hear that you're going through a difficult time. Depression can feel overwhelming, but please know that help is available and recovery is possible. Some steps that might help include:\n\n• Reaching out to a mental health professional\n• Maintaining a regular sleep schedule\n• Engaging in physical activity, even light walks\n• Connecting with supportive friends or family\n• Setting small, achievable daily goals\n\nRemember, you don't have to face this alone. Would you like information about connecting with a therapist?",

      stress:
        "Stress can definitely take a toll on our mental and physical health. Here are some evidence-based strategies for managing stress:\n\n• Practice time management and prioritization\n• Take regular breaks throughout the day\n• Engage in activities you enjoy\n• Maintain healthy boundaries\n• Use relaxation techniques like meditation or yoga\n• Ensure you're getting adequate sleep\n\nWhat specific area of stress management would you like to focus on?",

      sleep:
        "Sleep is crucial for mental health and overall well-being. Here are some tips for better sleep hygiene:\n\n• Maintain a consistent sleep schedule\n• Create a relaxing bedtime routine\n• Keep your bedroom cool, dark, and quiet\n• Avoid screens 1 hour before bed\n• Limit caffeine after 2 PM\n• Avoid large meals close to bedtime\n• Try relaxation exercises before sleep\n\nWould you like me to share a guided sleep meditation technique?",

      default:
        "Thank you for sharing that with me. Mental health is a journey, and I'm here to support you. Based on what you've told me, I can offer some general guidance, but please remember that I'm an AI assistant and not a replacement for professional mental health care.\n\nWould you like me to:\n• Suggest some coping strategies?\n• Provide information about mental health resources?\n• Help you connect with a licensed therapist?\n• Guide you through a relaxation exercise?\n\nWhat would be most helpful for you right now?",
    };

    const lowerMessage = userMessage.toLowerCase();

    if (
      lowerMessage.includes("anxious") ||
      lowerMessage.includes("anxiety") ||
      lowerMessage.includes("worried") ||
      lowerMessage.includes("panic")
    ) {
      return responses.anxiety;
    } else if (
      lowerMessage.includes("depress") ||
      lowerMessage.includes("sad") ||
      lowerMessage.includes("hopeless")
    ) {
      return responses.depression;
    } else if (
      lowerMessage.includes("stress") ||
      lowerMessage.includes("overwhelm")
    ) {
      return responses.stress;
    } else if (
      lowerMessage.includes("sleep") ||
      lowerMessage.includes("insomnia") ||
      lowerMessage.includes("tired")
    ) {
      return responses.sleep;
    } else {
      return responses.default;
    }
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    // Check message limits for free users
    if (!isPremium && messageCount >= dailyLimit) {
      setShowPremiumModal(true);
      return;
    }

    const userMessage = inputMessage.trim();
    setInputMessage("");

    // Add user message
    addMessage("user", userMessage);
    setMessageCount((prev) => prev + 1);

    // Show typing indicator
    setIsTyping(true);

    // Save message to backend
    try {
      await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-6291effd/chatbot-message`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({
            message: userMessage,
            role: "user",
          }),
        },
      );
    } catch (error) {
      console.error("Error saving message:", error);
    }

    // Simulate AI thinking time
    await new Promise((resolve) => setTimeout(resolve, 1500));

    // Generate AI response
    const aiResponse = await generateAIResponse(userMessage);

    setIsTyping(false);
    addMessage("assistant", aiResponse);

    // Save AI response to backend
    try {
      await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-6291effd/chatbot-message`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({
            message: aiResponse,
            role: "assistant",
          }),
        },
      );
    } catch (error) {
      console.error("Error saving AI response:", error);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const quickPrompts = [
    "I'm feeling anxious",
    "Tips for better sleep",
    "Managing stress at work",
    "Dealing with depression",
    "Coping with grief",
    "Building self-esteem",
  ];

  // Format message content with better styling
  const formatMessageContent = (content: string) => {
    // Split by double newlines for paragraphs
    const paragraphs = content.split('\n\n');

    return paragraphs.map((para, pIndex) => {
      // Check if it's a bullet list
      if (para.includes('•') || para.includes('*')) {
        const items = para.split('\n').filter(item => item.trim());
        return (
          <ul key={pIndex} className="space-y-2 my-3">
            {items.map((item, iIndex) => {
              const cleanItem = item.replace(/^[•*]\s*/, '').trim();
              return cleanItem ? (
                <li key={iIndex} className="flex items-start gap-2">
                  <span className="text-emerald-600 mt-1">•</span>
                  <span className="flex-1">{cleanItem}</span>
                </li>
              ) : null;
            })}
          </ul>
        );
      }

      // Regular paragraph
      return para.trim() ? (
        <p key={pIndex} className="mb-3 last:mb-0 leading-relaxed">
          {para}
        </p>
      ) : null;
    });
  };

  return (
    <div className="max-w-6xl mx-auto h-[calc(100vh-200px)] flex flex-col bg-white rounded-xl shadow-lg overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-4 shadow-md">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">
                RecenterHub AI Assistant
              </h1>
              <p className="text-emerald-50 text-xs">
                ChatGPT-powered mental health support • Available 24/7
              </p>
            </div>
          </div>
          {isPremium ? (
            <div className="flex items-center space-x-2 bg-white/20 px-4 py-2 rounded-lg backdrop-blur-sm">
              <Sparkles className="w-5 h-5" />
              <span className="font-semibold">Premium</span>
            </div>
          ) : (
            <div className="text-right">
              <div className="text-xs text-emerald-100 mb-1">
                Free Tier
              </div>
              <div className="font-semibold">
                {messageCount}/{dailyLimit} messages today
              </div>
              <button
                onClick={() => setShowPremiumModal(true)}
                className="text-xs bg-white/20 hover:bg-white/30 px-3 py-1 rounded mt-1 transition-colors"
              >
                Upgrade
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Message Limit Warning for Free Users */}
      {!isPremium &&
        messageCount >= dailyLimit - 2 &&
        messageCount < dailyLimit && (
          <div className="bg-amber-50 border-b border-amber-200 px-6 py-3">
            <div className="flex items-center justify-between">
              <p className="text-sm text-amber-800">
                You have {dailyLimit - messageCount} message
                {dailyLimit - messageCount !== 1 ? "s" : ""}{" "}
                remaining today. Upgrade to Premium for
                unlimited access.
              </p>
              <button
                onClick={() => setShowPremiumModal(true)}
                className="text-sm font-semibold text-amber-700 hover:text-amber-900 flex items-center space-x-1"
              >
                <span>Upgrade</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

      {/* Quick Prompts (shown when no messages) */}
      {messages.length <= 1 && (
        <div className="bg-gradient-to-b from-white to-gray-50 border-b border-gray-200 px-6 py-6">
          <div className="max-w-4xl mx-auto">
            <p className="text-sm font-medium text-gray-700 mb-4 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              Suggested prompts to get started:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {quickPrompts.map((prompt, index) => (
                <button
                  key={index}
                  onClick={() => setInputMessage(prompt)}
                  className="px-4 py-3 bg-white text-gray-700 rounded-xl text-sm hover:bg-emerald-50 hover:text-emerald-700 transition-all border border-gray-200 hover:border-emerald-200 hover:shadow-sm text-left"
                >
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 opacity-60" />
                    <span>{prompt}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Messages Area - ChatGPT Style */}
      <div className="flex-1 overflow-y-auto bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-4xl mx-auto">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`group ${
                message.role === "user"
                  ? "bg-white"
                  : "bg-gray-50/80"
              } border-b border-gray-100 hover:bg-gray-50/50 transition-colors`}
            >
              <div className="max-w-full px-6 py-6">
                <div className="flex gap-6">
                  {/* Avatar */}
                  <div className="flex-shrink-0">
                    <div
                      className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        message.role === "user"
                          ? "bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-md"
                          : "bg-gradient-to-br from-purple-500 to-purple-600 shadow-md"
                      }`}
                    >
                      {message.role === "user" ? (
                        <User className="w-5 h-5 text-white" />
                      ) : (
                        <Bot className="w-6 h-6 text-white" />
                      )}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0 pt-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-semibold text-gray-900 text-sm">
                        {message.role === "user" ? "You" : "RecenterHub AI"}
                      </span>
                      <span className="text-xs text-gray-400">
                        {message.timestamp.toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                    <div className="prose prose-sm max-w-none text-gray-800 leading-relaxed">
                      {formatMessageContent(message.content)}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}

          {/* Typing Indicator - ChatGPT Style */}
          {isTyping && (
            <div className="bg-gray-50/80 border-b border-gray-100">
              <div className="max-w-full px-6 py-6">
                <div className="flex gap-6">
                  <div className="flex-shrink-0">
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-gradient-to-br from-purple-500 to-purple-600 shadow-md">
                      <Bot className="w-6 h-6 text-white" />
                    </div>
                  </div>
                  <div className="flex-1 pt-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-semibold text-gray-900 text-sm">
                        RecenterHub AI
                      </span>
                      <span className="text-xs text-gray-400">typing...</span>
                    </div>
                    <div className="flex items-center gap-1.5 py-2">
                      <div
                        className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                        style={{ animationDelay: "0ms" }}
                      ></div>
                      <div
                        className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                        style={{ animationDelay: "150ms" }}
                      ></div>
                      <div
                        className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                        style={{ animationDelay: "300ms" }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
        <div ref={messagesEndRef} />
      </div>

      {/* Limit Reached Overlay */}
      {!isPremium && messageCount >= dailyLimit && (
        <div className="bg-gradient-to-r from-purple-50 to-pink-50 border-t-2 border-purple-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Lock className="w-6 h-6 text-purple-600" />
              <div>
                <p className="font-semibold text-gray-900">
                  Daily message limit reached
                </p>
                <p className="text-sm text-gray-600">
                  Upgrade to Premium for unlimited AI
                  conversations
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowPremiumModal(true)}
              className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-semibold"
            >
              Upgrade Now
            </button>
          </div>
        </div>
      )}

      {/* Input Area - ChatGPT Style */}
      <div className="border-t border-gray-200 bg-white px-6 py-4 shadow-lg">
        <div className="max-w-4xl mx-auto">
          <div className="relative">
            <textarea
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={!isPremium && messageCount >= dailyLimit}
              rows={1}
              placeholder={
                !isPremium && messageCount >= dailyLimit
                  ? "Upgrade to Premium to continue..."
                  : "Message RecenterHub AI..."
              }
              className="w-full px-4 py-3.5 pr-12 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none disabled:bg-gray-100 disabled:cursor-not-allowed resize-none text-gray-900 placeholder-gray-400 text-[15px] leading-relaxed"
              style={{ minHeight: '52px', maxHeight: '200px' }}
              onInput={(e) => {
                const target = e.target as HTMLTextAreaElement;
                target.style.height = 'auto';
                target.style.height = Math.min(target.scrollHeight, 200) + 'px';
              }}
            />
            <button
              onClick={handleSendMessage}
              disabled={
                !inputMessage.trim() ||
                (!isPremium && messageCount >= dailyLimit) ||
                isTyping
              }
              className="absolute right-2 bottom-2 p-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
              title="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>

          {!isPremium && (
            <div className="mt-2 flex items-center justify-between text-xs text-gray-500">
              <span>Press Enter to send • Shift+Enter for new line</span>
              <span className="font-medium">
                {messageCount}/{dailyLimit} messages today
              </span>
            </div>
          )}
          {isPremium && (
            <div className="mt-2 text-xs text-gray-400 text-center">
              Press Enter to send • Shift+Enter for new line
            </div>
          )}
        </div>
      </div>

      {/* Premium Modal */}
      {showPremiumModal && (
        <PremiumModal
          isOpen={showPremiumModal}
          onClose={() => setShowPremiumModal(false)}
          session={session}
          onUpgradeSuccess={() => {
            setShowPremiumModal(false);
            checkPremiumStatus();
          }}
        />
      )}
    </div>
  );
}