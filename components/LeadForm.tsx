
import React, { useState } from 'react';
import { UserData } from '../types';

interface LeadFormProps {
  onSubmit: (data: UserData) => void;
}

const LeadForm: React.FC<LeadFormProps> = ({ onSubmit }) => {
  const [formData, setFormData] = useState({ name: '', email: '', phone: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.name && formData.email) {
      setIsSubmitting(true);
      setTimeout(() => onSubmit(formData), 600);
    }
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-[24px] p-8 max-w-[340px] mr-auto shadow-none">
      <div className="mb-6 text-left">
        <h3 className="font-heading text-[18px] font-bold text-white tracking-tight">Persoonlijk Advies</h3>
        <p className="text-[12px] text-zinc-500 mt-2 leading-relaxed">Stel uw profiel in voor toegang tot onze volledige collectiegegevens.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-1.5">
          <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest ml-1">Naam</label>
          <input 
            required
            type="text" 
            value={formData.name}
            onChange={(e) => setFormData({...formData, name: e.target.value})}
            className="w-full bg-black border border-zinc-800 rounded-xl px-5 py-3.5 text-[14px] text-white focus:outline-none focus:border-[#c9a96e] transition-all"
            placeholder="Uw naam"
          />
        </div>
        
        <div className="space-y-1.5">
          <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest ml-1">E-mail</label>
          <input 
            required
            type="email" 
            value={formData.email}
            onChange={(e) => setFormData({...formData, email: e.target.value})}
            className="w-full bg-black border border-zinc-800 rounded-xl px-5 py-3.5 text-[14px] text-white focus:outline-none focus:border-[#c9a96e] transition-all"
            placeholder="E-mailadres"
          />
        </div>

        <button 
          type="submit"
          disabled={isSubmitting}
          className="w-full py-4 bg-[#c9a96e] text-black font-bold text-[11px] uppercase tracking-[0.2em] rounded-xl hover:bg-[#d4b984] transition-all disabled:opacity-50 flex items-center justify-center"
        >
          {isSubmitting ? "Laden..." : "Configureer Adviseur"}
        </button>
      </form>
    </div>
  );
};

export default LeadForm;
