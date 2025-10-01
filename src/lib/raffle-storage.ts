import { RaffleData, RaffleNumber, PendingPurchase } from '@/types/raffle';
import { SupabaseStorage } from './supabase-storage';

const STORAGE_KEY = 'raffle_data';
const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD || 'leo123456';

const initializeRaffleData = (): RaffleData => {
  const numbers: RaffleNumber[] = [];
  for (let i = 1; i <= 300; i++) {
    numbers.push({
      number: i,
      status: 'available',
    });
  }

  return {
    numbers,
    pendingPurchases: [],
    pixKey: '(42) 99841-8858',
    pixName: 'Leonardo Bolner Pereira',
    whatsappNumber: '5542998418858',
    prizeFirst: 1000,
    prizeSecond: 250,
    prizeThird: 250,
    ticketPrice: 20,
    totalNumbers: 300,
  };
};

export const getRaffleData = async (): Promise<RaffleData> => {
  try {
    // Always try to get data from Supabase first
    const supabaseData = await SupabaseStorage.getRaffleData();
    if (supabaseData) {
      // Clear localStorage to avoid conflicts
      localStorage.removeItem(STORAGE_KEY);
      return supabaseData;
    }
  } catch (error) {
    console.error('Failed to fetch from Supabase:', error);
    throw new Error('Erro ao conectar com o servidor. Tente novamente.');
  }

  // If no data in Supabase, initialize and save
  const initialData = initializeRaffleData();
  try {
    await SupabaseStorage.saveRaffleData(initialData);
    return initialData;
  } catch (error) {
    console.error('Failed to initialize data in Supabase:', error);
    throw new Error('Erro ao inicializar dados. Tente novamente.');
  }
};

export const saveRaffleData = async (data: RaffleData): Promise<void> => {
  try {
    // Save to Supabase only - no localStorage backup
    await SupabaseStorage.saveRaffleData(data);
  } catch (error) {
    console.error('Failed to save to Supabase:', error);
    throw new Error('Erro ao salvar dados. Tente novamente.');
  }
};

export const markNumberAsSold = async (
  numberValue: number,
  buyerName: string,
  buyerPhone: string
): Promise<void> => {
  const data = await getRaffleData();
  const numberIndex = data.numbers.findIndex((n) => n.number === numberValue);
  
  if (numberIndex !== -1) {
    data.numbers[numberIndex] = {
      ...data.numbers[numberIndex],
      status: 'sold',
      buyerName,
      buyerPhone,
      soldAt: new Date().toISOString(),
    };
    await saveRaffleData(data);
  }
};

export const unmarkNumberAsSold = async (numberValues: number[]): Promise<void> => {
  const data = await getRaffleData();
  numberValues.forEach((num) => {
    const numberIndex = data.numbers.findIndex((n) => n.number === num);
    if (numberIndex !== -1 && data.numbers[numberIndex].status === 'sold') {
      data.numbers[numberIndex] = {
        number: data.numbers[numberIndex].number,
        status: 'available',
      };
    }
  });
  await saveRaffleData(data);
};

export const reserveNumbers = async (numberValues: number[]): Promise<void> => {
  const data = await getRaffleData();
  numberValues.forEach((num) => {
    const numberIndex = data.numbers.findIndex((n) => n.number === num);
    if (numberIndex !== -1 && data.numbers[numberIndex].status === 'available') {
      data.numbers[numberIndex].status = 'reserved';
    }
  });
  await saveRaffleData(data);
};

export const unreserveNumbers = async (numberValues: number[]): Promise<void> => {
  const data = await getRaffleData();
  numberValues.forEach((num) => {
    const numberIndex = data.numbers.findIndex((n) => n.number === num);
    if (numberIndex !== -1 && data.numbers[numberIndex].status === 'reserved') {
      data.numbers[numberIndex].status = 'available';
    }
  });
  await saveRaffleData(data);
};

export const verifyAdminPassword = (password: string): boolean => {
  return password === ADMIN_PASSWORD;
};

export const createPendingPurchase = async (
  numbers: number[],
  buyerName: string,
  buyerPhone: string,
  ticketPrice: number
): Promise<string> => {
  const data = await getRaffleData();
  const purchaseId = crypto.randomUUID();
  
  const purchase: PendingPurchase = {
    id: purchaseId,
    numbers,
    buyerName,
    buyerPhone,
    createdAt: new Date().toISOString(),
    totalAmount: numbers.length * ticketPrice,
  };

  // Reservar os números
  numbers.forEach((num) => {
    const numberIndex = data.numbers.findIndex((n) => n.number === num);
    if (numberIndex !== -1 && data.numbers[numberIndex].status === 'available') {
      data.numbers[numberIndex].status = 'reserved';
    }
  });

  data.pendingPurchases.push(purchase);
  
  // Salvar dados atualizados
  await saveRaffleData(data);
  
  // Forçar atualização no Supabase para garantir sincronização
  await SupabaseStorage.saveRaffleData(data);
  
  return purchaseId;
};

export const approvePurchase = async (purchaseId: string): Promise<void> => {
  const data = await getRaffleData();
  const purchase = data.pendingPurchases.find((p) => p.id === purchaseId);
  
  if (!purchase) return;

  // Marcar números como vendidos no Supabase diretamente
  for (const num of purchase.numbers) {
    await SupabaseStorage.updateRaffleNumber(num, {
      status: 'sold',
      buyerName: purchase.buyerName,
      buyerPhone: purchase.buyerPhone,
      soldAt: new Date().toISOString(),
    });
  }

  // Remover compra pendente diretamente do Supabase
  await SupabaseStorage.deletePendingPurchase(purchaseId);

  // Atualizar dados locais
  purchase.numbers.forEach((num) => {
    const numberIndex = data.numbers.findIndex((n) => n.number === num);
    if (numberIndex !== -1) {
      data.numbers[numberIndex] = {
        ...data.numbers[numberIndex],
        status: 'sold',
        buyerName: purchase.buyerName,
        buyerPhone: purchase.buyerPhone,
        soldAt: new Date().toISOString(),
      };
    }
  });

  // Remover da lista de pendentes local
  data.pendingPurchases = data.pendingPurchases.filter((p) => p.id !== purchaseId);
  
  // Salvar dados atualizados localmente
  await saveRaffleData(data);
};

export const rejectPurchase = async (purchaseId: string): Promise<void> => {
  const data = await getRaffleData();
  const purchase = data.pendingPurchases.find((p) => p.id === purchaseId);
  
  if (!purchase) return;

  // Liberar os números reservados no Supabase diretamente
  for (const num of purchase.numbers) {
    const numberIndex = data.numbers.findIndex((n) => n.number === num);
    if (numberIndex !== -1 && data.numbers[numberIndex].status === 'reserved') {
      await SupabaseStorage.updateRaffleNumber(num, {
        status: 'available',
        buyerName: null,
        buyerPhone: null,
        soldAt: null,
      });
    }
  }

  // Remover compra pendente diretamente do Supabase
  await SupabaseStorage.deletePendingPurchase(purchaseId);

  // Atualizar dados locais
  purchase.numbers.forEach((num) => {
    const numberIndex = data.numbers.findIndex((n) => n.number === num);
    if (numberIndex !== -1 && data.numbers[numberIndex].status === 'reserved') {
      data.numbers[numberIndex].status = 'available';
    }
  });

  // Remover da lista de pendentes local
  data.pendingPurchases = data.pendingPurchases.filter((p) => p.id !== purchaseId);
  
  // Salvar dados atualizados localmente
  await saveRaffleData(data);
};

export const resetRaffleData = async (): Promise<void> => {
  const initialData = initializeRaffleData();
  
  // Clear localStorage completely
  localStorage.removeItem(STORAGE_KEY);
  
  try {
    await SupabaseStorage.saveRaffleData(initialData);
  } catch (error) {
    console.error('Failed to reset data in Supabase:', error);
    throw new Error('Erro ao resetar dados. Tente novamente.');
  }
};

export const performDraw = async (): Promise<void> => {
  const data = await getRaffleData();
  const soldNumbers = data.numbers.filter((n) => n.status === 'sold').map((n) => n.number);
  
  if (soldNumbers.length < 3) {
    throw new Error('É necessário ter pelo menos 3 números vendidos para realizar o sorteio');
  }

  // Embaralhar e selecionar 3 números
  const shuffled = [...soldNumbers].sort(() => Math.random() - 0.5);
  
  data.drawResult = {
    firstPlace: shuffled[0],
    secondPlace: shuffled[1],
    thirdPlace: shuffled[2],
    drawnAt: new Date().toISOString(),
  };

  await saveRaffleData(data);
};

// Migration function to move data from localStorage to Supabase
export const migrateToSupabase = async (): Promise<void> => {
  try {
    await SupabaseStorage.migrateFromLocalStorage();
    console.log('Migration to Supabase completed successfully!');
  } catch (error) {
    console.error('Migration failed:', error);
    throw error;
  }
};
