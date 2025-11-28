import { useState, useEffect, useRef } from 'react';
import { MessageCircle, Send, Bot, User as UserIcon } from 'lucide-react';
import { supabase, UserProfile } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export default function AIDoctor() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadProfile();
    loadConversation();
  }, [user]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadProfile = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();

    if (data) setProfile(data);
  };

  const loadConversation = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('chat_conversations')
      .select('*')
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (data && data.messages) {
      setMessages(data.messages);
    } else {
      const welcomeMessage: Message = {
        id: '1',
        role: 'assistant',
        content: `Hello! I'm your AI Health Assistant. I have access to your health profile and I'm here to answer any medical questions you might have. How can I help you today?`,
        timestamp: new Date(),
      };
      setMessages([welcomeMessage]);
    }
  };

  const generateResponse = (userMessage: string): string => {
    const lowerMessage = userMessage.toLowerCase();

    if (lowerMessage.includes('diet') || lowerMessage.includes('food') || lowerMessage.includes('eat')) {
      return `Based on your health profile${
        profile?.has_diabetes ? ' and your diabetes condition' : ''
      }${
        profile?.has_heart_condition ? ' and your heart condition' : ''
      }, I recommend focusing on:\n\n• Whole foods rich in fiber\n• Lean proteins like fish and poultry\n• Plenty of vegetables and fruits\n• Limited processed foods and added sugars${
        profile?.has_hypertension ? '\n• Low-sodium options to help manage blood pressure' : ''
      }\n\nWould you like specific meal suggestions?`;
    }

    if (lowerMessage.includes('exercise') || lowerMessage.includes('workout') || lowerMessage.includes('activity')) {
      return `For someone with your activity level (${
        profile?.activity_level || 'moderate'
      }), I recommend:\n\n• 150 minutes of moderate aerobic activity per week\n• Strength training 2-3 times per week\n• Daily stretching and flexibility exercises${
        profile?.has_heart_condition
          ? '\n• Consult with your doctor before starting new exercise routines'
          : ''
      }\n\nStart gradually and listen to your body!`;
    }

    if (lowerMessage.includes('blood pressure') || lowerMessage.includes('bp')) {
      return `Your last recorded blood pressure was ${
        profile?.blood_pressure_systolic && profile?.blood_pressure_diastolic
          ? `${profile.blood_pressure_systolic}/${profile.blood_pressure_diastolic} mmHg`
          : 'not available'
      }.\n\n${
        profile?.has_hypertension
          ? 'Since you have hypertension, focus on:\n• Reducing sodium intake\n• Regular physical activity\n• Stress management\n• Taking medications as prescribed'
          : 'Your blood pressure appears to be in a healthy range. Keep maintaining a healthy lifestyle!'
      }`;
    }

    if (lowerMessage.includes('weight') || lowerMessage.includes('bmi')) {
      const bmi = profile?.weight_kg && profile?.height_cm
        ? (profile.weight_kg / Math.pow(profile.height_cm / 100, 2)).toFixed(1)
        : null;

      return `Your current weight is ${profile?.weight_kg || 'not recorded'} kg${
        bmi ? ` with a BMI of ${bmi}` : ''
      }.\n\n${
        bmi
          ? parseFloat(bmi) < 18.5
            ? 'Your BMI suggests you may be underweight. Consider consulting with a nutritionist for healthy weight gain strategies.'
            : parseFloat(bmi) < 25
            ? 'Your BMI is in the healthy range. Keep up the good work!'
            : parseFloat(bmi) < 30
            ? 'Your BMI suggests you may be overweight. A combination of balanced diet and regular exercise can help.'
            : 'Your BMI indicates obesity. Please consult with healthcare professionals for a comprehensive weight management plan.'
          : 'Update your profile with weight and height for BMI calculation.'
      }`;
    }

    if (lowerMessage.includes('diabetes') || lowerMessage.includes('sugar') || lowerMessage.includes('glucose')) {
      return profile?.has_diabetes
        ? `As someone with ${profile.diabetes_type || 'diabetes'}, here are key management tips:\n\n• Monitor blood glucose regularly\n• Follow a balanced, low-glycemic diet\n• Stay physically active\n• Take medications as prescribed\n• Maintain a healthy weight\n• Regular check-ups with your healthcare team\n\nWould you like specific dietary recommendations for diabetes management?`
        : `You haven't indicated diabetes in your profile. If you're concerned about blood sugar levels, consider:\n\n• Regular screening if you have risk factors\n• Maintaining a healthy weight\n• Eating a balanced diet\n• Regular physical activity\n\nConsult your doctor if you have specific concerns.`;
    }

    if (lowerMessage.includes('medication') || lowerMessage.includes('medicine')) {
      return profile?.current_medications
        ? `Based on your profile, you're currently taking:\n${profile.current_medications}\n\nRemember to:\n• Take medications as prescribed\n• Don't skip doses\n• Report any side effects to your doctor\n• Keep track of refills\n\nNever adjust medications without consulting your healthcare provider.`
        : `You haven't listed any current medications in your profile. If you're taking medications, please update your profile for better personalized recommendations.`;
    }

    return `Thank you for your question. Based on your health profile${
      profile?.has_diabetes || profile?.has_heart_condition || profile?.has_hypertension
        ? ` which includes ${[
            profile.has_diabetes && 'diabetes',
            profile.has_heart_condition && 'heart condition',
            profile.has_hypertension && 'hypertension',
          ]
            .filter(Boolean)
            .join(', ')}`
        : ''
    }, I recommend:\n\n• Maintaining a balanced, nutritious diet\n• Regular physical activity appropriate for your fitness level\n• Consistent sleep schedule\n• Stress management techniques\n• Regular health check-ups\n\nFor specific medical concerns, always consult with your healthcare provider. Would you like information about any particular health topic?`;
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput('');
    setLoading(true);

    setTimeout(async () => {
      const response = generateResponse(input);

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response,
        timestamp: new Date(),
      };

      const finalMessages = [...updatedMessages, assistantMessage];
      setMessages(finalMessages);

      await supabase.from('chat_conversations').upsert({
        user_id: user?.id,
        messages: finalMessages,
        updated_at: new Date().toISOString(),
      });

      setLoading(false);
    }, 1000);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="h-[calc(100vh-12rem)] flex flex-col">
      <div className="flex items-center gap-4 mb-6">
        <div className="bg-gradient-to-br from-violet-500 to-purple-600 p-3 rounded-2xl">
          <MessageCircle className="w-8 h-8 text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-800">AI Medical Assistant</h1>
          <p className="text-gray-600">Ask health questions based on your profile</p>
        </div>
      </div>

      <div className="flex-1 bg-white/80 backdrop-blur-lg rounded-2xl border border-gray-200 shadow-sm flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {message.role === 'assistant' && (
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
                    <Bot className="w-6 h-6 text-white" />
                  </div>
                </div>
              )}

              <div
                className={`max-w-[70%] rounded-2xl p-4 ${
                  message.role === 'user'
                    ? 'bg-gradient-to-r from-teal-500 to-blue-600 text-white'
                    : 'bg-gray-100 text-gray-800'
                }`}
              >
                <p className="whitespace-pre-line">{message.content}</p>
                <p
                  className={`text-xs mt-2 ${
                    message.role === 'user' ? 'text-white/70' : 'text-gray-500'
                  }`}
                >
                  {new Date(message.timestamp).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>

              {message.role === 'user' && (
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-teal-500 to-blue-600 flex items-center justify-center">
                    <UserIcon className="w-6 h-6 text-white" />
                  </div>
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex gap-3">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
                  <Bot className="w-6 h-6 text-white" />
                </div>
              </div>
              <div className="bg-gray-100 rounded-2xl p-4">
                <div className="flex gap-2">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-100" />
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-200" />
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        <div className="border-t border-gray-200 p-4">
          <div className="flex gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask me anything about your health..."
              className="flex-1 px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-violet-500 focus:border-transparent"
              disabled={loading}
            />
            <button
              onClick={handleSend}
              disabled={loading || !input.trim()}
              className="px-6 py-3 bg-gradient-to-r from-violet-500 to-purple-600 text-white rounded-xl font-semibold hover:shadow-lg transform hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:transform-none flex items-center gap-2"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-2 text-center">
            This AI assistant provides general information. Always consult healthcare professionals for medical advice.
          </p>
        </div>
      </div>
    </div>
  );
}
