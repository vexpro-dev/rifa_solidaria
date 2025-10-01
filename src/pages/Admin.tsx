import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Lock, Home, Check, X, RefreshCw } from 'lucide-react';
import { getRaffleData, markNumberAsSold, verifyAdminPassword, resetRaffleData } from '@/lib/raffle-storage';
import { RaffleData, RaffleNumber } from '@/types/raffle';
import { useToast } from '@/hooks/use-toast';

const Admin = () => {
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [raffleData, setRaffleData] = useState<RaffleData | null>(null);
  const [selectedNumber, setSelectedNumber] = useState<RaffleNumber | null>(null);
  const [markSoldDialogOpen, setMarkSoldDialogOpen] = useState(false);
  const [buyerName, setBuyerName] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    if (authenticated) {
      loadData();
    }
  }, [authenticated]);

  const loadData = () => {
    const data = getRaffleData();
    setRaffleData(data);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (verifyAdminPassword(password)) {
      setAuthenticated(true);
      toast({
        title: 'Acesso autorizado',
      });
    } else {
      toast({
        title: 'Senha incorreta',
        variant: 'destructive',
      });
    }
  };

  const handleMarkAsSold = (number: RaffleNumber) => {
    setSelectedNumber(number);
    setMarkSoldDialogOpen(true);
  };

  const confirmMarkAsSold = () => {
    if (!selectedNumber || !buyerName || !buyerPhone || !buyerEmail) {
      toast({
        title: 'Preencha todos os campos',
        variant: 'destructive',
      });
      return;
    }

    markNumberAsSold(selectedNumber.number, buyerName, buyerPhone, buyerEmail);
    toast({
      title: 'Número marcado como vendido!',
    });
    
    setBuyerName('');
    setBuyerPhone('');
    setBuyerEmail('');
    setMarkSoldDialogOpen(false);
    setSelectedNumber(null);
    loadData();
  };

  const handleReset = () => {
    if (window.confirm('Tem certeza que deseja resetar TODOS os dados da rifa? Esta ação não pode ser desfeita!')) {
      resetRaffleData();
      loadData();
      toast({
        title: 'Dados resetados com sucesso',
      });
    }
  };

  if (!authenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl">
              <Lock className="w-6 h-6" />
              Painel Administrativo
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <Label htmlFor="password">Senha</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Digite a senha"
                  autoFocus
                />
              </div>
              <Button type="submit" className="w-full">
                Entrar
              </Button>
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => navigate('/')}
              >
                <Home className="w-4 h-4 mr-2" />
                Voltar para a Rifa
              </Button>
              <p className="text-xs text-muted-foreground text-center">
                Senha padrão: admin123
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!raffleData) {
    return <div className="min-h-screen flex items-center justify-center">Carregando...</div>;
  }

  const soldNumbers = raffleData.numbers.filter((n) => n.status === 'sold');
  const availableNumbers = raffleData.numbers.filter((n) => n.status === 'available');
  const totalRevenue = soldNumbers.length * raffleData.ticketPrice;

  return (
    <div className="min-h-screen bg-background p-4 sm:p-6 lg:p-8">
      <div className="container mx-auto max-w-7xl">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <h1 className="text-3xl font-bold">Painel Administrativo</h1>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleReset}>
              <RefreshCw className="w-4 h-4 mr-2" />
              Resetar Dados
            </Button>
            <Button variant="outline" onClick={() => navigate('/')}>
              <Home className="w-4 h-4 mr-2" />
              Ver Rifa
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Números Vendidos</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-bold text-primary">{soldNumbers.length}</p>
              <p className="text-sm text-muted-foreground">de {raffleData.totalNumbers}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Números Disponíveis</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-bold text-accent">{availableNumbers.length}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Arrecadação</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-bold text-primary">R$ {totalRevenue.toFixed(2)}</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Gerenciar Vendas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-10 gap-2">
              {raffleData.numbers.map((num) => (
                <button
                  key={num.number}
                  onClick={() => num.status === 'available' && handleMarkAsSold(num)}
                  disabled={num.status !== 'available'}
                  className={`
                    aspect-square rounded-lg font-semibold text-sm transition-all
                    flex items-center justify-center relative
                    ${num.status === 'sold' ? 'bg-destructive text-destructive-foreground cursor-not-allowed' : ''}
                    ${num.status === 'available' ? 'bg-primary text-primary-foreground hover:scale-110 cursor-pointer' : ''}
                  `}
                  title={num.status === 'sold' ? `Vendido para ${num.buyerName}` : 'Clique para marcar como vendido'}
                >
                  {String(num.number).padStart(3, '0')}
                  {num.status === 'sold' && <Check className="absolute inset-0 m-auto w-6 h-6" />}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {soldNumbers.length > 0 && (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Números Vendidos - Detalhes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-2">Número</th>
                      <th className="text-left p-2">Nome</th>
                      <th className="text-left p-2">Telefone</th>
                      <th className="text-left p-2">Email</th>
                      <th className="text-left p-2">Data</th>
                    </tr>
                  </thead>
                  <tbody>
                    {soldNumbers.map((num) => (
                      <tr key={num.number} className="border-b hover:bg-muted/50">
                        <td className="p-2 font-bold">{String(num.number).padStart(3, '0')}</td>
                        <td className="p-2">{num.buyerName}</td>
                        <td className="p-2">{num.buyerPhone}</td>
                        <td className="p-2">{num.buyerEmail}</td>
                        <td className="p-2">
                          {num.soldAt ? new Date(num.soldAt).toLocaleDateString('pt-BR') : '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <Dialog open={markSoldDialogOpen} onOpenChange={setMarkSoldDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Marcar Número {selectedNumber ? String(selectedNumber.number).padStart(3, '0') : ''} como Vendido
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="buyer-name">Nome do Comprador *</Label>
              <Input
                id="buyer-name"
                value={buyerName}
                onChange={(e) => setBuyerName(e.target.value)}
                placeholder="Nome completo"
              />
            </div>
            <div>
              <Label htmlFor="buyer-phone">Telefone *</Label>
              <Input
                id="buyer-phone"
                value={buyerPhone}
                onChange={(e) => setBuyerPhone(e.target.value)}
                placeholder="(00) 00000-0000"
              />
            </div>
            <div>
              <Label htmlFor="buyer-email">Email *</Label>
              <Input
                id="buyer-email"
                type="email"
                value={buyerEmail}
                onChange={(e) => setBuyerEmail(e.target.value)}
                placeholder="email@exemplo.com"
              />
            </div>
            <div className="flex gap-2">
              <Button onClick={confirmMarkAsSold} className="flex-1">
                <Check className="w-4 h-4 mr-2" />
                Confirmar
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setMarkSoldDialogOpen(false);
                  setBuyerName('');
                  setBuyerPhone('');
                  setBuyerEmail('');
                }}
                className="flex-1"
              >
                <X className="w-4 h-4 mr-2" />
                Cancelar
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Admin;
