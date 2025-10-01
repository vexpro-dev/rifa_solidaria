import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Lock, Home, Check, X, RefreshCw, Clock, CheckCircle, XCircle, Trophy, Trash2 } from 'lucide-react';
import { getRaffleData, markNumberAsSold, verifyAdminPassword, resetRaffleData, approvePurchase, rejectPurchase, performDraw, unmarkNumberAsSold } from '@/lib/raffle-storage';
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
  const reservedNumbers = raffleData.numbers.filter((n) => n.status === 'reserved');
  const totalRevenue = soldNumbers.length * raffleData.ticketPrice;
  const pendingRevenue = raffleData.pendingPurchases.reduce((sum, p) => sum + p.totalAmount, 0);

  const handleApprovePurchase = (purchaseId: string) => {
    approvePurchase(purchaseId);
    toast({
      title: 'Compra aprovada!',
      description: 'Os números foram marcados como vendidos.',
    });
    loadData();
  };

  const handleRejectPurchase = (purchaseId: string) => {
    if (window.confirm('Tem certeza que deseja rejeitar esta compra? Os números serão liberados.')) {
      rejectPurchase(purchaseId);
      toast({
        title: 'Compra rejeitada',
        description: 'Os números foram liberados.',
      });
      loadData();
    }
  };

  const handlePerformDraw = () => {
    if (window.confirm('Tem certeza que deseja realizar o sorteio? Esta ação não pode ser desfeita!')) {
      try {
        performDraw();
        toast({
          title: 'Sorteio realizado!',
          description: 'Os vencedores foram sorteados com sucesso.',
        });
        loadData();
      } catch (error) {
        toast({
          title: 'Erro ao realizar sorteio',
          description: error instanceof Error ? error.message : 'Erro desconhecido',
          variant: 'destructive',
        });
      }
    }
  };

  const handleUnmarkSale = (numbers: number[], buyerName: string) => {
    if (window.confirm(`Tem certeza que deseja desconfirmar a venda de ${buyerName}? Os números serão liberados.`)) {
      unmarkNumberAsSold(numbers);
      toast({
        title: 'Venda desconfirmada',
        description: 'Os números foram liberados novamente.',
      });
      loadData();
    }
  };

  return (
    <div className="min-h-screen bg-background p-4 sm:p-6 lg:p-8">
      <div className="container mx-auto max-w-7xl">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <h1 className="text-3xl font-bold">Painel Administrativo</h1>
          <div className="flex gap-2">
            {raffleData.drawResult && (
              <Button variant="outline" onClick={handleReset}>
                <RefreshCw className="w-4 h-4 mr-2" />
                Resetar Dados
              </Button>
            )}
            <Button variant="outline" onClick={() => navigate('/')}>
              <Home className="w-4 h-4 mr-2" />
              Ver Rifa
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-primary" />
                Vendidos
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-bold text-primary">{soldNumbers.length}</p>
              <p className="text-sm text-muted-foreground">de {raffleData.totalNumbers}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Clock className="w-5 h-5 text-amber-500" />
                Reservados
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-bold text-amber-500">{reservedNumbers.length}</p>
              <p className="text-sm text-muted-foreground">{raffleData.pendingPurchases.length} compras pendentes</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Disponíveis</CardTitle>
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
              <p className="text-2xl font-bold text-primary">R$ {totalRevenue.toFixed(2)}</p>
              {pendingRevenue > 0 && (
                <p className="text-sm text-amber-600">+ R$ {pendingRevenue.toFixed(2)} pendente</p>
              )}
            </CardContent>
          </Card>
        </div>

        {raffleData.pendingPurchases.length > 0 && (
          <Card className="mb-8 border-amber-200 bg-amber-50/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5" />
                Compras Pendentes de Confirmação
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {raffleData.pendingPurchases.map((purchase) => (
                  <div key={purchase.id} className="bg-background p-4 rounded-lg border shadow-sm">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-start gap-3">
                          <div className="flex-1">
                            <h4 className="font-semibold text-lg">{purchase.buyerName}</h4>
                            <p className="text-sm text-muted-foreground">{purchase.buyerPhone}</p>
                            <p className="text-sm text-muted-foreground">{purchase.buyerEmail}</p>
                            <div className="flex flex-wrap gap-2 mt-2">
                              {purchase.numbers.map((num) => (
                                <span key={num} className="bg-amber-100 text-amber-900 px-2 py-1 rounded text-xs font-semibold">
                                  {String(num).padStart(3, '0')}
                                </span>
                              ))}
                            </div>
                            <p className="text-sm mt-2">
                              <span className="font-semibold">Total: R$ {purchase.totalAmount.toFixed(2)}</span>
                              <span className="text-muted-foreground ml-2">
                                • {new Date(purchase.createdAt).toLocaleString('pt-BR')}
                              </span>
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          onClick={() => handleApprovePurchase(purchase.id)}
                          size="sm"
                          className="bg-primary hover:bg-primary/90"
                        >
                          <Check className="w-4 h-4 mr-1" />
                          Aprovar
                        </Button>
                        <Button
                          onClick={() => handleRejectPurchase(purchase.id)}
                          variant="destructive"
                          size="sm"
                        >
                          <X className="w-4 h-4 mr-1" />
                          Rejeitar
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {raffleData.drawResult && (
          <Card className="mb-8 border-primary bg-primary/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="w-6 h-6 text-primary" />
                Resultado do Sorteio
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-amber-100 dark:bg-amber-900/20 p-6 rounded-lg text-center border-2 border-amber-400">
                  <Trophy className="w-8 h-8 text-amber-600 mx-auto mb-2" />
                  <h3 className="text-lg font-bold mb-2">1º Lugar</h3>
                  <p className="text-4xl font-bold text-amber-600">
                    {String(raffleData.drawResult.firstPlace).padStart(3, '0')}
                  </p>
                  <p className="text-sm mt-2 text-muted-foreground">R$ {raffleData.prizeFirst.toFixed(2)}</p>
                </div>
                <div className="bg-gray-100 dark:bg-gray-800 p-6 rounded-lg text-center border-2 border-gray-400">
                  <Trophy className="w-8 h-8 text-gray-600 mx-auto mb-2" />
                  <h3 className="text-lg font-bold mb-2">2º Lugar</h3>
                  <p className="text-4xl font-bold text-gray-600">
                    {String(raffleData.drawResult.secondPlace).padStart(3, '0')}
                  </p>
                  <p className="text-sm mt-2 text-muted-foreground">R$ {raffleData.prizeSecond.toFixed(2)}</p>
                </div>
                <div className="bg-orange-100 dark:bg-orange-900/20 p-6 rounded-lg text-center border-2 border-orange-400">
                  <Trophy className="w-8 h-8 text-orange-600 mx-auto mb-2" />
                  <h3 className="text-lg font-bold mb-2">3º Lugar</h3>
                  <p className="text-4xl font-bold text-orange-600">
                    {String(raffleData.drawResult.thirdPlace).padStart(3, '0')}
                  </p>
                  <p className="text-sm mt-2 text-muted-foreground">R$ {raffleData.prizeThird.toFixed(2)}</p>
                </div>
              </div>
              <p className="text-center text-sm text-muted-foreground mt-4">
                Sorteio realizado em {new Date(raffleData.drawResult.drawnAt).toLocaleString('pt-BR')}
              </p>
            </CardContent>
          </Card>
        )}

        <Card className="mt-6">
          <CardHeader>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <CardTitle>Lista de Vendas</CardTitle>
              {!raffleData.drawResult && soldNumbers.length === raffleData.totalNumbers && (
                <Button onClick={handlePerformDraw} className="bg-primary hover:bg-primary/90">
                  <Trophy className="w-4 h-4 mr-2" />
                  Realizar Sorteio
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {soldNumbers.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-2">Números</th>
                      <th className="text-left p-2">Nome</th>
                      <th className="text-left p-2">Telefone</th>
                      <th className="text-left p-2">Email</th>
                      <th className="text-left p-2">Data</th>
                      {!raffleData.drawResult && <th className="text-left p-2">Ações</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {Object.values(
                      soldNumbers.reduce((acc, num) => {
                        const key = `${num.buyerName}-${num.buyerPhone}-${num.buyerEmail}`;
                        if (!acc[key]) {
                          acc[key] = {
                            ...num,
                            numbers: [num.number],
                          };
                        } else {
                          acc[key].numbers.push(num.number);
                        }
                        return acc;
                      }, {} as Record<string, RaffleNumber & { numbers: number[] }>)
                    ).map((sale, index) => (
                      <tr key={index} className="border-b hover:bg-muted/50">
                        <td className="p-2">
                          <div className="flex flex-wrap gap-1">
                            {sale.numbers.map((num) => (
                              <span key={num} className="bg-primary/10 text-primary px-2 py-1 rounded text-xs font-semibold">
                                {String(num).padStart(3, '0')}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="p-2">{sale.buyerName}</td>
                        <td className="p-2">{sale.buyerPhone}</td>
                        <td className="p-2">{sale.buyerEmail}</td>
                        <td className="p-2">
                          {sale.soldAt ? new Date(sale.soldAt).toLocaleDateString('pt-BR') : '-'}
                        </td>
                        {!raffleData.drawResult && (
                          <td className="p-2">
                            <Button
                              onClick={() => handleUnmarkSale(sale.numbers, sale.buyerName || '')}
                              variant="ghost"
                              size="sm"
                              className="text-destructive hover:text-destructive hover:bg-destructive/10"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-8">Nenhuma venda confirmada ainda.</p>
            )}
          </CardContent>
        </Card>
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
