
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Header from './components/Header';
import ChatWindow from './components/ChatWindow';
import InputArea from './components/InputArea';
import Suggestions from './components/Suggestions';
import { Message, UserData, Source } from './types';
import { getChatResponse, laadVoorraad } from './services/geminiService';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [userData, setUserData] = useState<Partial<UserData>>({});
  const pendingQuery = useRef<string>("");

  useEffect(() => {
    laadVoorraad();
    const savedUser = localStorage.getItem('prins_lead_data');
    if (savedUser) {
      const parsed = JSON.parse(savedUser);
      setUserData(parsed);
      setMessages([{
        id: '1',
        role: 'bot',
        text: `Welkom terug, **${parsed.name}**. Hoe kan ik u vandaag assisteren bij uw zoektocht?`,
        timestamp: new Date()
      }]);
    } else {
      setMessages([{
        id: '1',
        role: 'bot',
        text: "Welkom bij **Wim Prins**. Wij zijn gespecialiseerd in auto's met een ziel. Hoe kan ik u vandaag adviseren?",
        timestamp: new Date()
      }]);
    }
  }, []);

  const handleFormSubmit = async (data: UserData) => {
    localStorage.setItem('prins_lead_data', JSON.stringify(data));
    setUserData(data);
    setShowForm(false);
    
    const query = pendingQuery.current;
    const userMsg: Message = { id: Date.now().toString(), role: 'user', text: query, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    
    setIsTyping(true);
    try {
      const { text, sources } = await getChatResponse(query, messages, data);
      setMessages(prev => [...prev, { id: (Date.now()+1).toString(), role: 'bot', text, timestamp: new Date(), sources }]);
    } catch (err) {
      setMessages(prev => [...prev, { id: (Date.now()+1).toString(), role: 'bot', text: "Er is een technische storing.", timestamp: new Date() }]);
    } finally {
      setIsTyping(false);
    }
  };

  const sendMessage = useCallback(async (text: string) => {
    if (showForm || !text.trim() || isTyping) return;
    
    if (!userData.name) {
      pendingQuery.current = text;
      setShowForm(true);
      return;
    }

    const currentHistory = [...messages];
    const userMsg: Message = { id: Date.now().toString(), role: 'user', text, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);

    setIsTyping(true);
    try {
      const { text: responseText, sources } = await getChatResponse(text, currentHistory, userData as UserData);
      setMessages(prev => [...prev, { id: (Date.now()+1).toString(), role: 'bot', text: responseText, timestamp: new Date(), sources }]);
    } catch (err) {
      setMessages(prev => [...prev, { id: (Date.now()+1).toString(), role: 'bot', text: "Excuses, de verbinding is weg.", timestamp: new Date() }]);
    } finally {
      setIsTyping(false);
    }
  }, [messages, userData, showForm, isTyping]);

  return (
    <div className="fixed inset-0 pointer-events-none flex items-end justify-end p-4 md:p-8 z-[99999]">
      <div className="relative flex flex-col items-end w-full max-w-[440px] pointer-events-none">
        <AnimatePresence>
          {isOpen && (
            <motion.div 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 20, opacity: 0 }}
              className="pointer-events-auto w-full h-[85vh] max-h-[720px] bg-[#0c0c0c] rounded-[24px] flex flex-col overflow-hidden border border-zinc-800 mb-6 shadow-none"
            >
              <Header onClose={() => setIsOpen(false)} />
              <div className="flex-1 flex flex-col overflow-hidden">
                <ChatWindow 
                  messages={messages} 
                  isTyping={isTyping} 
                  userName={userData.name} 
                  showForm={showForm}
                  onFormSubmit={handleFormSubmit}
                />
                <div className="bg-[#0c0c0c] border-t border-zinc-800/50">
                  {!showForm && <Suggestions onSelect={sendMessage} disabled={isTyping} />}
                  <InputArea onSend={sendMessage} disabled={isTyping || showForm} />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsOpen(!isOpen)}
          className="pointer-events-auto h-16 w-16 md:h-18 md:w-18 bg-[#0c0c0c] rounded-full flex items-center justify-center border-2 border-zinc-800 hover:border-[#c9a96e] transition-all shadow-none"
        >
          <img 
            src="https://wimprins.nl/assets/uploads/logos/logo-wim-prins.svg" 
            alt="Wim Prins" 
            className="w-7 h-7 object-contain brightness-0 invert opacity-80"
          />
        </motion.button>
      </div>
    </div>
  );
};

export default App;
