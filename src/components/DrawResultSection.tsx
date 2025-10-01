import { Trophy, Award } from 'lucide-react';
import { DrawResult, RaffleNumber } from '@/types/raffle';
import { maskName, maskPhone } from '@/lib/format-utils';

interface DrawResultSectionProps {
  drawResult: DrawResult;
  numbers: RaffleNumber[];
  prizeFirst: number;
  prizeSecond: number;
  prizeThird: number;
}

export const DrawResultSection = ({
  drawResult,
  numbers,
  prizeFirst,
  prizeSecond,
  prizeThird,
}: DrawResultSectionProps) => {
  const getWinnerInfo = (numberValue: number) => {
    const winner = numbers.find((n) => n.number === numberValue);
    return winner
      ? {
          name: maskName(winner.buyerName || ''),
          phone: maskPhone(winner.buyerPhone || ''),
        }
      : null;
  };

  const firstWinner = getWinnerInfo(drawResult.firstPlace);
  const secondWinner = getWinnerInfo(drawResult.secondPlace);
  const thirdWinner = getWinnerInfo(drawResult.thirdPlace);

  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-primary/5 via-background to-primary/10">
      <div className="container mx-auto max-w-6xl">
        <div className="text-center mb-12 animate-fade-in">
          <div className="inline-flex items-center justify-center p-3 bg-primary/10 rounded-full mb-4">
            <Award className="w-12 h-12 text-primary" />
          </div>
          <h2 className="text-4xl font-bold mb-2 bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-transparent">
            🎉 Resultado Final do Sorteio 🎉
          </h2>
          <p className="text-muted-foreground text-lg">
            Rifa finalizada • Sorteio realizado em {new Date(drawResult.drawnAt).toLocaleDateString('pt-BR')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* 1º Lugar */}
          <div className="relative overflow-hidden rounded-2xl border-4 border-amber-400 bg-gradient-to-br from-amber-50 to-amber-100 dark:from-amber-900/30 dark:to-amber-800/20 p-8 text-center shadow-elegant-xl animate-slide-up">
            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-300/20 rounded-full blur-3xl"></div>
            <Trophy className="w-16 h-16 text-amber-500 mx-auto mb-4 animate-bounce-gentle" />
            <h3 className="text-2xl font-bold mb-3 text-amber-700 dark:text-amber-400">🥇 1º Lugar</h3>
            <div className="bg-white/50 dark:bg-black/20 rounded-xl p-6 mb-4">
              <p className="text-6xl font-bold text-amber-600 mb-2">
                {String(drawResult.firstPlace).padStart(3, '0')}
              </p>
              {firstWinner && (
                <div className="text-sm text-muted-foreground space-y-1">
                  <p className="font-semibold">{firstWinner.name}</p>
                  <p>{firstWinner.phone}</p>
                </div>
              )}
            </div>
            <div className="bg-amber-500 text-white rounded-lg py-3 px-4 font-bold text-xl">
              R$ {prizeFirst.toFixed(2)}
            </div>
          </div>

          {/* 2º Lugar */}
          <div className="relative overflow-hidden rounded-2xl border-4 border-gray-400 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800/30 dark:to-gray-700/20 p-8 text-center shadow-elegant-xl animate-slide-up" style={{ animationDelay: '0.1s' }}>
            <div className="absolute top-0 right-0 w-32 h-32 bg-gray-300/20 rounded-full blur-3xl"></div>
            <Trophy className="w-14 h-14 text-gray-500 mx-auto mb-4" />
            <h3 className="text-xl font-bold mb-3 text-gray-700 dark:text-gray-400">🥈 2º Lugar</h3>
            <div className="bg-white/50 dark:bg-black/20 rounded-xl p-6 mb-4">
              <p className="text-5xl font-bold text-gray-600 mb-2">
                {String(drawResult.secondPlace).padStart(3, '0')}
              </p>
              {secondWinner && (
                <div className="text-sm text-muted-foreground space-y-1">
                  <p className="font-semibold">{secondWinner.name}</p>
                  <p>{secondWinner.phone}</p>
                </div>
              )}
            </div>
            <div className="bg-gray-500 text-white rounded-lg py-3 px-4 font-bold text-lg">
              R$ {prizeSecond.toFixed(2)}
            </div>
          </div>

          {/* 3º Lugar */}
          <div className="relative overflow-hidden rounded-2xl border-4 border-orange-400 bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/30 dark:to-orange-800/20 p-8 text-center shadow-elegant-xl animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <div className="absolute top-0 right-0 w-32 h-32 bg-orange-300/20 rounded-full blur-3xl"></div>
            <Trophy className="w-12 h-12 text-orange-500 mx-auto mb-4" />
            <h3 className="text-lg font-bold mb-3 text-orange-700 dark:text-orange-400">🥉 3º Lugar</h3>
            <div className="bg-white/50 dark:bg-black/20 rounded-xl p-6 mb-4">
              <p className="text-4xl font-bold text-orange-600 mb-2">
                {String(drawResult.thirdPlace).padStart(3, '0')}
              </p>
              {thirdWinner && (
                <div className="text-sm text-muted-foreground space-y-1">
                  <p className="font-semibold">{thirdWinner.name}</p>
                  <p>{thirdWinner.phone}</p>
                </div>
              )}
            </div>
            <div className="bg-orange-500 text-white rounded-lg py-3 px-4 font-bold">
              R$ {prizeThird.toFixed(2)}
            </div>
          </div>
        </div>

        <div className="bg-primary/5 border border-primary/20 rounded-xl p-6 text-center">
          <p className="text-lg font-semibold mb-2">✅ Rifa Concluída com Sucesso!</p>
          <p className="text-muted-foreground">
            Parabéns aos ganhadores! Os dados exibidos são parcialmente ocultados para proteção de privacidade.
          </p>
        </div>
      </div>
    </section>
  );
};
