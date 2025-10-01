import { Heart, Trophy } from 'lucide-react';

export const RaffleHeader = () => {
  return (
    <header className="gradient-hero text-white py-16 px-4 sm:px-6 lg:px-8 shadow-elegant-xl relative overflow-hidden">
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-10 left-10 w-32 h-32 rounded-full bg-white/30 blur-2xl"></div>
        <div className="absolute bottom-10 right-10 w-40 h-40 rounded-full bg-white/20 blur-3xl"></div>
        <div className="absolute top-1/2 left-1/3 w-24 h-24 rounded-full bg-white/25 blur-2xl"></div>
      </div>
      <div className="container mx-auto max-w-6xl relative z-10">
        <div className="flex items-center justify-center gap-3 mb-4 animate-fade-in">
          <Heart className="w-8 h-8 fill-current animate-pulse drop-shadow-lg" />
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-center drop-shadow-lg">
            Rifa Solidária em Prol da Letícia
          </h1>
          <Heart className="w-8 h-8 fill-current animate-pulse drop-shadow-lg" />
        </div>
        <p className="text-center text-lg sm:text-xl text-white/95 max-w-2xl mx-auto animate-slide-up drop-shadow-md font-light">
          Sua participação faz a diferença! Concorra a prêmios e ajude quem precisa. ✨
        </p>
      </div>
    </header>
  );
};
