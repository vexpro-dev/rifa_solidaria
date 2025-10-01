import { Trophy } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface PrizesSectionProps {
  prizeFirst: number;
  prizeSecond: number;
  prizeThird: number;
}

export const PrizesSection = ({ prizeFirst, prizeSecond, prizeThird }: PrizesSectionProps) => {
  const prizes = [
    { place: '1º Prêmio', amount: prizeFirst, size: 'large' },
    { place: '2º Prêmio', amount: prizeSecond, size: 'medium' },
    { place: '3º Prêmio', amount: prizeThird, size: 'medium' },
  ];

  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8 bg-background">
      <div className="container mx-auto max-w-6xl">
        <h2 className="text-3xl font-bold text-center mb-3 flex items-center justify-center gap-2 text-primary">
          <Trophy className="w-8 h-8 text-accent drop-shadow-lg" />
          Prêmios Incríveis
        </h2>
        <p className="text-center text-muted-foreground mb-8 font-light">Concorra e faça a diferença ✨</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {prizes.map((prize, index) => (
            <Card
              key={index}
              className={`gradient-card shadow-elegant hover:shadow-elegant-xl transition-all duration-300 border-2 ${
                prize.size === 'large' ? 'md:col-span-1 md:scale-110 border-accent' : 'border-primary/20'
              }`}
            >
              <CardContent className="p-6 text-center">
                <div className="mb-4">
                  <Trophy
                    className={`mx-auto ${
                      prize.size === 'large' ? 'w-16 h-16 text-accent' : 'w-12 h-12 text-primary'
                    }`}
                  />
                </div>
                <h3 className="text-xl font-bold mb-2 text-foreground">{prize.place}</h3>
                <p className="text-4xl font-bold text-accent">
                  R$ {prize.amount.toLocaleString('pt-BR')}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};
