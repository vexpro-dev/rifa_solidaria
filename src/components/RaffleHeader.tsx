import { Heart, Trophy } from 'lucide-react';

export const RaffleHeader = () => {
  return (
    <header className="gradient-hero text-white py-12 px-4 sm:px-6 lg:px-8 shadow-elegant-xl">
      <div className="container mx-auto max-w-6xl">
        <div className="flex items-center justify-center gap-3 mb-4 animate-fade-in">
          <Heart className="w-8 h-8 fill-current animate-pulse" />
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-center">
            Rifa Solidária em Prol da Letícia
          </h1>
          <Heart className="w-8 h-8 fill-current animate-pulse" />
        </div>
        <p className="text-center text-lg sm:text-xl text-white/90 max-w-2xl mx-auto animate-slide-up">
          Sua participação faz a diferença! Concorra a prêmios e ajude quem precisa.
        </p>
      </div>
    </header>
  );
};
