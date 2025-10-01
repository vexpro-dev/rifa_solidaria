import { MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface WhatsAppButtonProps {
  number: string;
}

export const WhatsAppButton = ({ number }: WhatsAppButtonProps) => {
  const handleClick = () => {
    const message = 'Olá! Gostaria de saber mais sobre a Rifa Solidária em Prol da Letícia.';
    window.open(`https://wa.me/${number}?text=${encodeURIComponent(message)}`, '_blank');
  };

  return (
    <Button
      onClick={handleClick}
      className="fixed bottom-6 right-6 rounded-full w-16 h-16 shadow-elegant-xl bg-[#25D366] hover:bg-[#20BA5A] text-white z-50 animate-pulse"
      size="icon"
    >
      <MessageCircle className="w-8 h-8" />
    </Button>
  );
};
