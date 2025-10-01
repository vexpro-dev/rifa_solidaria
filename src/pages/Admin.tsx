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
import { CacheManager } from '@/lib/cache-manager';
import { useToast } from '@/hooks/use-toast';

const Admin = () => {
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [raffleData, setRaffleData] = useState<RaffleData | null>(null);
  const [selectedNumber, setSelectedNumber] = useState<RaffleNumber | null>(null);
  const [markSoldDialogOpen, setMarkSoldDialogOpen] = useState(false);
  const [buyerName, setBuyerName] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    if (authenticated) {
      // Limpar cache ao autenticar para garantir dados frescos
      CacheManager.clearAllCache();
      loadData();
      
      // Configurar polling para sincronização automática a cada 15 segundos no admin
      const interval = setInterval(() => {
        loadData();
      }, 15000);

      // Limpar interval quando o componente for desmontado ou usuário sair
      return () => clearInterval(interval);
    }
  }, [authenticated]);

  // Adicionar listener para quando a aba volta ao foco
  useEffect(() => {
    if (authenticated) {
      const handleFocus = () => {
        loadData();
      };

      window.addEventListener('focus', handleFocus);
      return () => window.removeEventListener('focus', handleFocus);
    }
  }, [authenticated]);

  const loadData = async () => {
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

  const confirmMarkAsSold = async () => {
    if (!selectedNumber || !buyerName || !buyerPhone) {
      toast({
        title: 'Preencha todos os campos',
        variant: 'destructive',
      });
      return;
    }

    try {
      await markNumberAsSold(selectedNumber.number, buyerName, buyerPhone);
      toast({
        title: 'Número marcado como vendido!',
      });
      
      setBuyerName('');
      setBuyerPhone('');
      setMarkSoldDialogOpen(false);
      setSelectedNumber(null);
      await loadData();
    } catch (error) {
      console.error('Erro ao marcar número como vendido:', error);
      toast({
        title: 'Erro ao marcar número',
        description: 'Não foi possível marcar o número como vendido.',
        variant: 'destructive',
      });
    }
  };

  const handleReset = async () => {
    if (window.confirm('Tem certeza que deseja resetar TODOS os dados da rifa? Esta ação não pode ser desfeita!')) {
      try {
        await resetRaffleData();
        await loadData();
        toast({
          title: 'Dados resetados com sucesso',
        });
      } catch (error) {
        console.error('Erro ao resetar dados:', error);
        toast({
          title: 'Erro ao resetar dados',
          description: 'Não foi possível resetar os dados da rifa.',
          variant: 'destructive',
        });
      }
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

  const handleApprovePurchase = async (purchaseId: string) => {
    try {
      await approvePurchase(purchaseId);
      toast({
        title: 'Compra aprovada!',
        description: 'Os números foram marcados como vendidos.',
      });
      await loadData();
    } catch (error) {
      console.error('Erro ao aprovar compra:', error);
      toast({
        title: 'Erro ao aprovar compra',
        description: 'Não foi possível aprovar a compra.',
        variant: 'destructive',
      });
    }
  };

  const handleRejectPurchase = async (purchaseId: string) => {
    if (window.confirm('Tem certeza que deseja rejeitar esta compra? Os números serão liberados.')) {
      try {
        await rejectPurchase(purchaseId);
        toast({
          title: 'Compra rejeitada',
          description: 'Os números foram liberados.',
        });
        await loadData();
      } catch (error) {
        console.error('Erro ao rejeitar compra:', error);
        toast({
          title: 'Erro ao rejeitar compra',
          description: 'Não foi possível rejeitar a compra.',
          variant: 'destructive',
        });
      }
    }
  };

  const handlePerformDraw = async () => {
    if (window.confirm('Tem certeza que deseja realizar o sorteio? Esta ação não pode ser desfeita!')) {
      try {
        await performDraw();
        toast({
          title: 'Sorteio realizado!',
          description: 'Os vencedores foram sorteados com sucesso.',
        });
        await loadData();
      } catch (error) {
        console.error('Erro ao realizar sorteio:', error);
        toast({
          title: 'Erro ao realizar sorteio',
          description: error instanceof Error ? error.message : 'Erro desconhecido',
          variant: 'destructive',
        });
      }
    }
  };

  const handleUnmarkSale = async (numbers: number[], buyerName: string) => {
    if (window.confirm(`Tem certeza que deseja desconfirmar a venda de ${buyerName}? Os números serão liberados.`)) {
      try {
        await unmarkNumberAsSold(numbers);
        toast({
          title: 'Venda desconfirmada',
          description: 'Os números foram liberados novamente.',
        });
        await loadData();
      } catch (error) {
        console.error('Erro ao desmarcar venda:', error);
        toast({
          title: 'Erro ao desmarcar venda',
          description: 'Não foi possível desmarcar a venda.',
          variant: 'destructive',
        });
      }
    }
  };

  return (
    <div className="min-h-screen bg-background p-4 sm:p-6 lg:p-8">
      <div className="container mx-auto max-w-7xl">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <h1 className="text-3xl font-bold">Painel Administrativo</h1>
          <div className="flex gap-2">
            <Button variant="outline" onClick={loadData}>
              <RefreshCw className="w-4 h-4 mr-2" />
              Atualizar Dados
            </Button>
            {raffleData.drawResult && (
              <Button variant="outline" onClick={handleReset}>
                <RefreshCw className="w-4 h-4 mr-2" />
                Resetar Dados
              </Button>
            )}
            <Button variant="outline" onClick={() => navigate('/')}>
              <Home className="w-4 h-4 mr-2" />
              Voltar para a Rifa
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Números Vendidos</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary">{soldNumbers.length}</div>
              <p className="text-xs text-muted-foreground">de {raffleData.totalNumbers} números</p>
              <div className="mt-2 text-xs text-muted-foreground">
                Última atualização: {new Date().toLocaleTimeString()}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Números Disponíveis</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{availableNumbers.length}</div>
              <p className="text-xs text-muted-foreground">números livres</p>
              <div className="mt-2 text-xs text-muted-foreground">
                {((availableNumbers.length / raffleData.totalNumbers) * 100).toFixed(1)}% disponível
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Números Reservados</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">{reservedNumbers.length}</div>
              <p className="text-xs text-muted-foreground">aguardando pagamento</p>
              <div className="mt-2 text-xs text-muted-foreground">
                R$ {(reservedNumbers.length * raffleData.ticketPrice).toFixed(2)} em reserva
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Receita Total</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                R$ {totalRevenue.toFixed(2)}
              </div>
              <p className="text-xs text-muted-foreground">
                + R$ {pendingRevenue.toFixed(2)} pendente
              </p>
              <div className="mt-2 text-xs text-muted-foreground">
                Meta: R$ {(raffleData.totalNumbers * raffleData.ticketPrice).toFixed(2)}
              </div>
            </CardContent>
          </Card>
        </div>

        {raffleData.pendingPurchases.length > 0 && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5" />
                Compras Pendentes ({raffleData.pendingPurchases.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {raffleData.pendingPurchases.map((purchase) => (
                  <div key={purchase.id} className="border rounded-lg p-4">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <div className="flex-1">
                        <h3 className="font-semibold">{purchase.buyerName}</h3>
                        <p className="text-sm text-muted-foreground">{purchase.buyerPhone}</p>
                        <p className="text-sm">
                          Números: {purchase.numbers.map(n => String(n).padStart(3, '0')).join(', ')}
                        </p>
                        <p className="text-sm font-medium">
                          Total: R$ {purchase.totalAmount.toFixed(2)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Criado em: {new Date(purchase.createdAt).toLocaleString()}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          onClick={() => handleApprovePurchase(purchase.id)}
                          size="sm"
                          className="bg-green-600 hover:bg-green-700"
                        >
                          <Check className="w-4 h-4 mr-1" />
                          Aprovar
                        </Button>
                        <Button
                          onClick={() => handleRejectPurchase(purchase.id)}
                          variant="outline"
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

        {/* Debug Information */}
        <Card className="mb-8 border-dashed border-2">
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">
              🔧 Informações de Debug (Sincronização)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <p className="font-medium">Status dos Números:</p>
                <p>Vendidos: {soldNumbers.length}</p>
                <p>Reservados: {reservedNumbers.length}</p>
                <p>Disponíveis: {availableNumbers.length}</p>
              </div>
              <div>
                <p className="font-medium">Compras Pendentes:</p>
                <p>Total: {raffleData.pendingPurchases.length}</p>
                <p>Valor Pendente: R$ {pendingRevenue.toFixed(2)}</p>
              </div>
              <div>
                <p className="font-medium">Última Sincronização:</p>
                <p>{new Date().toLocaleString()}</p>
                <p className="text-xs text-green-600">✅ Conectado ao Supabase</p>
              </div>
            </div>
          </CardContent>
        </Card>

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
                  <h3 className="font-bold text-lg text-amber-800 dark:text-amber-200">1º Lugar</h3>
                  <p className="text-2xl font-bold text-amber-900 dark:text-amber-100">
                    {String(raffleData.drawResult.firstPlace).padStart(3, '0')}
                  </p>
                  <p className="text-sm text-amber-700 dark:text-amber-300">{raffleData.prizeFirst}</p>
                </div>
                <div className="bg-gray-100 dark:bg-gray-800 p-6 rounded-lg text-center border-2 border-gray-400">
                  <Trophy className="w-8 h-8 text-gray-600 mx-auto mb-2" />
                  <h3 className="font-bold text-lg text-gray-800 dark:text-gray-200">2º Lugar</h3>
                  <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                    {String(raffleData.drawResult.secondPlace).padStart(3, '0')}
                  </p>
                  <p className="text-sm text-gray-700 dark:text-gray-300">{raffleData.prizeSecond}</p>
                </div>
                <div className="bg-orange-100 dark:bg-orange-900/20 p-6 rounded-lg text-center border-2 border-orange-400">
                  <Trophy className="w-8 h-8 text-orange-600 mx-auto mb-2" />
                  <h3 className="font-bold text-lg text-orange-800 dark:text-orange-200">3º Lugar</h3>
                  <p className="text-2xl font-bold text-orange-900 dark:text-orange-100">
                    {String(raffleData.drawResult.thirdPlace).padStart(3, '0')}
                  </p>
                  <p className="text-sm text-orange-700 dark:text-orange-300">{raffleData.prizeThird}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Números Vendidos ({soldNumbers.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {soldNumbers.length === 0 ? (
              <p className="text-muted-foreground">Nenhum número vendido ainda.</p>
            ) : (
              <div className="space-y-2">
                {Object.entries(
                  soldNumbers.reduce((acc, num) => {
                    const key = `${num.buyerName}-${num.buyerPhone}`;
                    if (!acc[key]) {
                      acc[key] = {
                        buyerName: num.buyerName!,
                        buyerPhone: num.buyerPhone!,
                        numbers: [],
                      };
                    }
                    acc[key].numbers.push(num.number);
                    return acc;
                  }, {} as Record<string, { buyerName: string; buyerPhone: string; numbers: number[] }>)
                ).map(([key, sale]) => (
                  <div key={key} className="flex justify-between items-center p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">{sale.buyerName}</p>
                      <p className="text-sm text-muted-foreground">{sale.buyerPhone}</p>
                      <p className="text-sm">
                        Números: {sale.numbers.map(n => String(n).padStart(3, '0')).join(', ')}
                      </p>
                      <p className="text-sm font-medium">
                        Total: R$ {(sale.numbers.length * raffleData.ticketPrice).toFixed(2)}
                      </p>
                    </div>
                    <Button
                      onClick={() => handleUnmarkSale(sale.numbers, sale.buyerName)}
                      variant="outline"
                      size="sm"
                    >
                      <Trash2 className="w-4 h-4 mr-1" />
                      Desconfirmar
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Todos os Números</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-10 sm:grid-cols-15 md:grid-cols-20 gap-2 mb-6">
              {raffleData.numbers.map((num) => (
                <button
                  key={num.number}
                  onClick={() => num.status === 'available' && handleMarkAsSold(num)}
                  disabled={num.status !== 'available'}
                  className={`
                    aspect-square rounded text-xs font-semibold transition-all
                    ${num.status === 'sold' ? 'bg-destructive text-destructive-foreground cursor-not-allowed' : ''}
                    ${num.status === 'reserved' ? 'bg-warning text-warning-foreground cursor-not-allowed' : ''}
                    ${num.status === 'available' ? 'bg-primary text-primary-foreground hover:bg-primary/90 cursor-pointer' : ''}
                  `}
                >
                  {String(num.number).padStart(3, '0')}
                </button>
              ))}
            </div>

            {!raffleData.drawResult && soldNumbers.length >= 3 && (
              <div className="text-center">
                <Button onClick={handlePerformDraw} size="lg" className="bg-primary hover:bg-primary/90">
                  <Trophy className="w-5 h-5 mr-2" />
                  Realizar Sorteio
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Dialog open={markSoldDialogOpen} onOpenChange={setMarkSoldDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                Marcar Número {selectedNumber?.number.toString().padStart(3, '0')} como Vendido
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="buyerName">Nome do Comprador</Label>
                <Input
                  id="buyerName"
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  placeholder="Digite o nome completo"
                />
              </div>
              <div>
                <Label htmlFor="buyerPhone">Telefone</Label>
                <Input
                  id="buyerPhone"
                  value={buyerPhone}
                  onChange={(e) => setBuyerPhone(e.target.value)}
                  placeholder="(00) 00000-0000"
                />
              </div>
              <div className="flex gap-2">
                <Button onClick={confirmMarkAsSold} className="flex-1">
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Confirmar Venda
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setMarkSoldDialogOpen(false)}
                  className="flex-1"
                >
                  <XCircle className="w-4 h-4 mr-2" />
                  Cancelar
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default Admin;
