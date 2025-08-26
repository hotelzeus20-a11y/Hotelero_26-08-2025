import React, { useState, useRef, useEffect } from 'react';
import { cn } from '../utils/cn';
import { SendIcon, AiChipIcon, AlertTriangleIcon } from './Icons';

const WEBHOOK_URL = 'https://paneln8n.funerariacaminoalapaz.com/webhook-test/964cdfb1-0c5b-4060-8e80-bf4183c1d887';
// En una aplicación real, este ID provendría de un sistema de autenticación (Context, Redux, etc.).
const USER_ID = 'user_hotelero_pro_001';

type MessageSender = 'usuario' | 'ia' | 'error';

interface Message {
  id: number;
  text: string;
  sender: MessageSender;
}

const ChatOrquestador: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    { id: 1, text: '¡Hola! Soy el Orquestador IA de Hotelero Pro. ¿En qué puedo ayudarte hoy?', sender: 'ia' },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const userText = inputValue.trim();
    if (!userText || isLoading) return;

    const newUserMessage: Message = {
      id: Date.now(),
      text: userText,
      sender: 'usuario',
    };

    setMessages(prev => [...prev, newUserMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      const response = await fetch(WEBHOOK_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        // Se envía tanto la pregunta como el ID del usuario
        body: JSON.stringify({ pregunta: userText, userID: USER_ID }),
      });

      if (!response.ok) {
        throw new Error(`Error en la red: ${response.status} ${response.statusText}`);
      }

      const result = await response.json();
      // El componente espera una respuesta JSON con una clave 'respuesta'.
      const aiText = result.respuesta || 'No he podido procesar tu solicitud.';

      const newAiMessage: Message = {
        id: Date.now() + 1,
        text: aiText,
        sender: 'ia',
      };
      setMessages(prev => [...prev, newAiMessage]);

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Ocurrió un error desconocido.';
      const newErrorMessage: Message = {
        id: Date.now() + 1,
        text: `Error al conectar con el servicio de IA: ${errorMessage}`,
        sender: 'error',
      };
      setMessages(prev => [...prev, newErrorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[65vh] bg-white rounded-2xl">
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.map((msg) => {
          const isUser = msg.sender === 'usuario';
          const isIA = msg.sender === 'ia';
          const isError = msg.sender === 'error';

          return (
            <div key={msg.id} className={cn('flex items-end gap-3', isUser ? 'justify-end' : 'justify-start')}>
              {!isUser && (
                <div className={cn(
                  'flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center',
                  isIA && 'bg-slate-100 text-slate-500',
                  isError && 'bg-danger-light text-danger'
                )}>
                  {isIA && <AiChipIcon className="w-5 h-5" />}
                  {isError && <AlertTriangleIcon className="w-5 h-5" />}
                </div>
              )}
              <div
                className={cn(
                  'max-w-md p-3 rounded-xl text-sm leading-relaxed',
                  isUser && 'bg-primary text-white rounded-br-none',
                  isIA && 'bg-slate-100 text-slate-800 rounded-bl-none',
                  isError && 'bg-danger-light text-danger-dark rounded-bl-none'
                )}
              >
                {msg.text}
              </div>
            </div>
          );
        })}

        {isLoading && (
          <div className="flex items-end gap-3 justify-start">
            <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center bg-slate-100 text-slate-500">
                <AiChipIcon className="w-5 h-5" />
            </div>
            <div className="bg-slate-100 text-slate-800 rounded-xl rounded-bl-none p-3 text-sm">
              <div className="flex items-center gap-1">
                <span className="font-medium">IA está escribiendo</span>
                <span className="animate-bounce delay-0">.</span>
                <span className="animate-bounce delay-150">.</span>
                <span className="animate-bounce delay-300">.</span>
              </div>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      <div className="p-4 border-t border-slate-200/80 bg-slate-50/50 rounded-b-2xl">
        <form onSubmit={handleSubmit} className="flex items-center gap-3">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Haz una pregunta al Orquestador AI..."
            className="flex-1 w-full px-4 py-2.5 bg-white text-slate-900 border border-slate-300/70 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary sm:text-sm transition"
            aria-label="Escribe tu pregunta"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !inputValue.trim()}
            className="flex-shrink-0 w-11 h-11 flex items-center justify-center bg-primary text-white rounded-xl shadow-sm transition-all duration-200 hover:bg-primary-dark disabled:bg-slate-300 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
            aria-label="Enviar pregunta"
          >
            <SendIcon className="w-5 h-5" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatOrquestador;