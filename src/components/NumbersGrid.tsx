import { useState, useEffect } from 'react';
import { RaffleNumber } from '@/types/raffle';
import { Button } from '@/components/ui/button';
import { CheckCircle2, XCircle, Lock } from 'lucide-react';

interface NumbersGridProps {
  numbers: RaffleNumber[];
  selectedNumbers: number[];
  onNumberSelect: (number: number) => void;
}

export const NumbersGrid = ({ numbers, selectedNumbers, onNumberSelect }: NumbersGridProps) => {
  const [filter, setFilter] = useState<'all' | 'available' | 'sold' | 'reserved'>('all');
  
  const filteredNumbers = numbers.filter((num) => {
    if (filter === 'all') return true;
    if (filter === 'available') return num.status === 'available';
    if (filter === 'sold') return num.status === 'sold';
    if (filter === 'reserved') return num.status === 'reserved';
    return true;
  });

  const availableCount = numbers.filter((n) => n.status === 'available').length;
  const soldCount = numbers.filter((n) => n.status === 'sold').length;
  const reservedCount = numbers.filter((n) => n.status === 'reserved').length;

  return (
    <section className="py-12 px-4 sm:px-6 lg:px-8">
      <div className="container mx-auto max-w-6xl">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-center mb-4">Escolha seus números</h2>
          <div className="flex flex-wrap items-center justify-center gap-4 mb-6">
            <div className="flex items-center gap-2 text-sm">
              <div className="w-4 h-4 rounded bg-primary"></div>
              <span>Disponível ({availableCount})</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <div className="w-4 h-4 rounded bg-destructive"></div>
              <span>Vendido ({soldCount})</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <div className="w-4 h-4 rounded bg-warning"></div>
              <span>Reservado ({reservedCount})</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <div className="w-4 h-4 rounded bg-accent"></div>
              <span>Selecionado ({selectedNumbers.length})</span>
            </div>
          </div>
          
          <div className="flex justify-center gap-2 mb-6">
            <Button
              variant={filter === 'all' ? 'default' : 'outline'}
              onClick={() => setFilter('all')}
              size="sm"
            >
              Todos
            </Button>
            <Button
              variant={filter === 'available' ? 'default' : 'outline'}
              onClick={() => setFilter('available')}
              size="sm"
            >
              Disponíveis
            </Button>
            <Button
              variant={filter === 'sold' ? 'default' : 'outline'}
              onClick={() => setFilter('sold')}
              size="sm"
            >
              Vendidos
            </Button>
            <Button
              variant={filter === 'reserved' ? 'default' : 'outline'}
              onClick={() => setFilter('reserved')}
              size="sm"
            >
              Reservados
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-5 sm:grid-cols-10 md:grid-cols-15 lg:grid-cols-20 gap-2">
          {filteredNumbers.map((num) => {
            const isSelected = selectedNumbers.includes(num.number);
            const isSold = num.status === 'sold';
            const isReserved = num.status === 'reserved';
            const isAvailable = num.status === 'available';

            return (
              <button
                key={num.number}
                onClick={() => isAvailable && onNumberSelect(num.number)}
                disabled={isSold || isReserved}
                className={`
                  aspect-square rounded-lg font-semibold text-sm transition-all duration-200
                  flex items-center justify-center relative
                  ${isSold ? 'bg-destructive text-destructive-foreground cursor-not-allowed opacity-60' : ''}
                  ${isReserved ? 'bg-warning text-warning-foreground cursor-not-allowed opacity-80' : ''}
                  ${isSelected ? 'bg-accent text-accent-foreground scale-110 shadow-elegant' : ''}
                  ${isAvailable && !isSelected ? 'bg-primary text-primary-foreground hover:scale-110 hover:shadow-elegant cursor-pointer' : ''}
                `}
              >
                {String(num.number).padStart(3, '0')}
                {isSold && (
                  <XCircle className="absolute inset-0 m-auto w-6 h-6 text-white/80" />
                )}
                {isReserved && (
                  <Lock className="absolute inset-0 m-auto w-6 h-6 text-white/80" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
