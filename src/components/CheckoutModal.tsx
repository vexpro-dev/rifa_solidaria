import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Copy, Check, MessageCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface CheckoutModalProps {
  open: boolean;
  onClose: () => void;
  selectedNumbers: number[];
  ticketPrice: number;
  pixKey: string;
  pixName: string;
  whatsappNumber: string;
  onConfirm: (name: string, phone: string, email: string) => void;
}

export const CheckoutModal = ({
  open,
  onClose,
  selectedNumbers,
  ticketPrice,
  pixKey,
  pixName,
  whatsappNumber,
  onConfirm,
}: CheckoutModalProps) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const totalAmount = selectedNumbers.length * ticketPrice;

  const handleCopyPix = () => {
    navigator.clipboard.writeText(pixKey);
    setCopied(true);
    toast({
      title: 'Chave PIX copiada!',
      description: 'Cole no seu aplicativo de pagamento',
    });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleWhatsApp = () => {
    const message = `Olá! Realizei o pagamento da Rifa Solidária.\n\nNúmeros: ${selectedNumbers.join(', ')}\nValor: R$ ${totalAmount.toFixed(2)}\nNome: ${name}\nTelefone: ${phone}\nEmail: ${email}\n\nSegue o comprovante em anexo.`;
    window.open(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`, '_blank');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone || !email) {
      toast({
        title: 'Preencha todos os campos',
        variant: 'destructive',
      });
      return;
    }
    onConfirm(name, phone, email);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">Finalizar Compra</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <div className="bg-muted/50 p-4 rounded-lg">
            <h3 className="font-semibold mb-2">Números Selecionados:</h3>
            <div className="flex flex-wrap gap-2 mb-3">
              {selectedNumbers.map((num) => (
                <span key={num} className="bg-accent text-accent-foreground px-3 py-1 rounded-full text-sm font-semibold">
                  {String(num).padStart(3, '0')}
                </span>
              ))}
            </div>
            <p className="text-lg font-bold text-primary">
              Total: R$ {totalAmount.toFixed(2)}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="name">Nome Completo *</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Seu nome completo"
                required
              />
            </div>

            <div>
              <Label htmlFor="phone">Telefone/WhatsApp *</Label>
              <Input
                id="phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="(00) 00000-0000"
                required
              />
            </div>

            <div>
              <Label htmlFor="email">E-mail *</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seu@email.com"
                required
              />
            </div>

            <div className="bg-primary/10 p-4 rounded-lg space-y-3 border-2 border-primary/20">
              <h4 className="font-semibold text-primary">Dados para Pagamento PIX:</h4>
              <div>
                <p className="text-sm text-muted-foreground">Nome:</p>
                <p className="font-semibold">{pixName}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Chave PIX (Telefone):</p>
                <div className="flex items-center gap-2">
                  <code className="flex-1 bg-background px-3 py-2 rounded font-mono text-sm">
                    {pixKey}
                  </code>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={handleCopyPix}
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </Button>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <Button type="submit" className="w-full" size="lg">
                Confirmar Dados
              </Button>
              
              <Button
                type="button"
                onClick={handleWhatsApp}
                className="w-full bg-[#25D366] hover:bg-[#20BA5A] text-white"
                size="lg"
              >
                <MessageCircle className="w-5 h-5 mr-2" />
                Enviar Comprovante via WhatsApp
              </Button>
            </div>

            <p className="text-xs text-muted-foreground text-center">
              * Após realizar o pagamento PIX, envie o comprovante pelo WhatsApp para validação
            </p>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
};
