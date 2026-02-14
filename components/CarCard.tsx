
import React from 'react';
import { motion } from 'framer-motion';
import { Car } from '../types';

interface CarCardProps {
  car: Car;
}

const CarCard: React.FC<CarCardProps> = ({ car }) => {
  return (
    <motion.a 
      href={car.url} 
      target="_blank" 
      rel="noopener noreferrer" 
      whileTap={{ scale: 0.98 }}
      className="group relative flex flex-col w-[260px] bg-zinc-900 rounded-[20px] overflow-hidden border border-zinc-800 shrink-0 snap-start transition-all hover:border-[#c9a96e]/50 shadow-none"
    >
      <div className="relative aspect-[16/9] overflow-hidden bg-zinc-950">
        {car.imageUrl ? (
          <img 
            src={car.imageUrl} 
            alt={`${car.brand} ${car.model}`} 
            className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-all duration-500" 
            onError={(e) => {
              (e.target as HTMLImageElement).src = 'https://wimprins.nl/assets/uploads/logos/logo-wim-prins.svg';
              (e.target as HTMLImageElement).classList.add('p-12', 'opacity-20');
            }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center p-12 opacity-20">
             <img src="https://wimprins.nl/assets/uploads/logos/logo-wim-prins.svg" alt="Placeholder" className="w-full h-auto brightness-0 invert" />
          </div>
        )}
        <div className="absolute top-3 left-3">
          <div className="bg-black/80 backdrop-blur-md text-white px-2.5 py-1 rounded-md text-[10px] font-bold border border-white/10 uppercase tracking-tighter">
            {car.year}
          </div>
        </div>
      </div>
      
      <div className="p-5 flex flex-col gap-4">
        <div>
          <span className="text-[10px] text-[#c9a96e] font-bold uppercase tracking-[0.2em] block mb-1.5">{car.brand}</span>
          <h3 className="text-white font-semibold text-[15px] leading-snug line-clamp-1 group-hover:text-[#c9a96e] transition-colors">
            {car.model}
          </h3>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-zinc-800/60">
          <div className="flex flex-col">
            <span className="text-[9px] text-zinc-600 font-bold uppercase tracking-widest">Investering</span>
            <span className="text-[16px] font-bold text-[#c9a96e] tracking-tight">{car.price}</span>
          </div>
          
          <div className="w-9 h-9 flex items-center justify-center bg-zinc-800 text-white rounded-full group-hover:bg-[#c9a96e] group-hover:text-black transition-all shadow-none">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </div>
        </div>
      </div>
    </motion.a>
  );
};

export default CarCard;
