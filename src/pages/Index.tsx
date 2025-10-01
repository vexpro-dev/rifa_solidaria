import { useState, useEffect } from 'react';
import { RaffleHeader } from '@/components/RaffleHeader';
import { PrizesSection } from '@/components/PrizesSection';
import { NumbersGrid } from '@/components/NumbersGrid';
import { CheckoutModal } from '@/components/CheckoutModal';
import { WhatsAppButton } from '@/components/WhatsAppButton';
import { DrawResultSection } from '@/components/DrawResultSection';
import { Button } from '@/components/ui/button';
import { ShoppingCart, Lock } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { getRaffleData, createPendingPurchase } from '@/lib/raffle-storage';
import { CacheManager } from '@/lib/cache-manager';
import { RaffleData } from '@/types/raffle';
import { Link } from 'react-router-dom';

const Index = () => {
  const [raffleData, setRaffleData] = useState<RaffleData | null>(null);
  const [selectedNumbers, setSelectedNumbers] = useState<number[]>([]);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    // Limpar cache ao inicializar para garantir dados frescos
    CacheManager.clearAllCache();
    loadRaffleData();
    
    // Configurar polling para sincronização automática a cada 10 segundos
    const interval = setInterval(() => {
      loadRaffleData();
    }, 10000);

    // Limpar interval quando o componente for desmontado
    return () => clearInterval(interval);
  }, []);

  // Adicionar listener para quando a aba volta ao foco
  useEffect(() => {
    const handleFocus = () => {
      loadRaffleData();
    };

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, []);

  const loadRaffleData = async () => {
    try {
      const data = await getRaffleData();
      setRaffleData(data);
    } catch (error) {
      console.error('Erro ao carregar dados da rifa:', error);
      toast({
        title: 'Erro ao carregar dados',
        description: 'Não foi possível carregar os dados da rifa.',
        variant: 'destructive',
      });
    }
  };

  const handleNumberSelect = (number: number) => {
    if (selectedNumbers.includes(number)) {
      setSelectedNumbers(selectedNumbers.filter((n) => n !== number));
    } else {
      setSelectedNumbers([...selectedNumbers, number]);
    }
  };

  const handleCheckout = () => {
    if (selectedNumbers.length === 0) {
      toast({
        title: 'Selecione ao menos um número',
        variant: 'destructive',
      });
      return;
    }
    setCheckoutOpen(true);
  };

  const handleConfirmPurchase = async (name: string, phone: string) => {
    if (!raffleData) return;
    
    try {
      await createPendingPurchase(
        selectedNumbers,
        name,
        phone,
        raffleData.ticketPrice
      );
      
      toast({
        title: 'Compra registrada!',
        description: 'Seus números foram reservados. Aguarde a confirmação do pagamento.',
      });
      
      setSelectedNumbers([]);
      setCheckoutOpen(false);
      await loadRaffleData();
    } catch (error) {
      console.error('Erro ao criar compra pendente:', error);
      toast({
        title: 'Erro ao registrar compra',
        description: 'Não foi possível registrar sua compra. Tente novamente.',
        variant: 'destructive',
      });
    }
  };

  if (!raffleData) {
    return <div className="min-h-screen flex items-center justify-center">Carregando...</div>;
  }

  return (
    <div className="min-h-screen bg-background">
      <RaffleHeader />
      
      <div className="container mx-auto px-4 py-4 flex justify-end">
        <Link to="/admin">
          <Button variant="outline" size="sm">
            <Lock className="w-4 h-4 mr-2" />
            Painel Admin
          </Button>
        </Link>
      </div>

      {raffleData.drawResult ? (
        <DrawResultSection
          drawResult={raffleData.drawResult}
          numbers={raffleData.numbers}
          prizeFirst={raffleData.prizeFirst}
          prizeSecond={raffleData.prizeSecond}
          prizeThird={raffleData.prizeThird}
        />
      ) : (
        <>
          <PrizesSection
            prizeFirst={raffleData.prizeFirst}
            prizeSecond={raffleData.prizeSecond}
            prizeThird={raffleData.prizeThird}
          />

          <NumbersGrid
            numbers={raffleData.numbers}
            selectedNumbers={selectedNumbers}
            onNumberSelect={handleNumberSelect}
          />
        </>
      )}

      {selectedNumbers.length > 0 && (
        <div className="fixed bottom-6 left-6 right-6 md:left-auto md:right-24 md:w-auto z-40 animate-slide-up">
          <Button
            onClick={handleCheckout}
            size="lg"
            className="w-full md:w-auto shadow-elegant-xl"
          >
            <ShoppingCart className="w-5 h-5 mr-2" />
            Finalizar Compra ({selectedNumbers.length} {selectedNumbers.length === 1 ? 'número' : 'números'})
          </Button>
        </div>
      )}

      <CheckoutModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        selectedNumbers={selectedNumbers}
        ticketPrice={raffleData.ticketPrice}
        pixKey={raffleData.pixKey}
        pixName={raffleData.pixName}
        whatsappNumber={raffleData.whatsappNumber}
        onConfirm={handleConfirmPurchase}
      />

      <WhatsAppButton number={raffleData.whatsappNumber} />
    </div>
  );
};

export default Index;
