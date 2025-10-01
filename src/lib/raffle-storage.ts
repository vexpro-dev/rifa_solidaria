import { RaffleData, RaffleNumber, PendingPurchase } from '@/types/raffle';

const STORAGE_KEY = 'raffle_data';
const ADMIN_PASSWORD = 'admin123'; // Senha simples para o painel admin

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

export const getRaffleData = (): RaffleData => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    const initialData = initializeRaffleData();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initialData));
    return initialData;
  }
  const data = JSON.parse(stored);
  // Garantir compatibilidade com dados antigos
  if (!data.pendingPurchases) {
    data.pendingPurchases = [];
  }
  return data;
};

export const saveRaffleData = (data: RaffleData): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

export const markNumberAsSold = (
  numberValue: number,
  buyerName: string,
  buyerPhone: string,
  buyerEmail: string
): void => {
  const data = getRaffleData();
  const numberIndex = data.numbers.findIndex((n) => n.number === numberValue);
  
  if (numberIndex !== -1) {
    data.numbers[numberIndex] = {
      ...data.numbers[numberIndex],
      status: 'sold',
      buyerName,
      buyerPhone,
      buyerEmail,
      soldAt: new Date().toISOString(),
    };
    saveRaffleData(data);
  }
};

export const unmarkNumberAsSold = (numberValues: number[]): void => {
  const data = getRaffleData();
  numberValues.forEach((num) => {
    const numberIndex = data.numbers.findIndex((n) => n.number === num);
    if (numberIndex !== -1 && data.numbers[numberIndex].status === 'sold') {
      data.numbers[numberIndex] = {
        number: data.numbers[numberIndex].number,
        status: 'available',
      };
    }
  });
  saveRaffleData(data);
};

export const reserveNumbers = (numberValues: number[]): void => {
  const data = getRaffleData();
  numberValues.forEach((num) => {
    const numberIndex = data.numbers.findIndex((n) => n.number === num);
    if (numberIndex !== -1 && data.numbers[numberIndex].status === 'available') {
      data.numbers[numberIndex].status = 'reserved';
    }
  });
  saveRaffleData(data);
};

export const unreserveNumbers = (numberValues: number[]): void => {
  const data = getRaffleData();
  numberValues.forEach((num) => {
    const numberIndex = data.numbers.findIndex((n) => n.number === num);
    if (numberIndex !== -1 && data.numbers[numberIndex].status === 'reserved') {
      data.numbers[numberIndex].status = 'available';
    }
  });
  saveRaffleData(data);
};

export const verifyAdminPassword = (password: string): boolean => {
  return password === ADMIN_PASSWORD;
};

export const createPendingPurchase = (
  numbers: number[],
  buyerName: string,
  buyerPhone: string,
  buyerEmail: string,
  ticketPrice: number
): string => {
  const data = getRaffleData();
  const purchaseId = crypto.randomUUID();
  
  const purchase: PendingPurchase = {
    id: purchaseId,
    numbers,
    buyerName,
    buyerPhone,
    buyerEmail,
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
  saveRaffleData(data);
  return purchaseId;
};

export const approvePurchase = (purchaseId: string): void => {
  const data = getRaffleData();
  const purchase = data.pendingPurchases.find((p) => p.id === purchaseId);
  
  if (!purchase) return;

  // Marcar números como vendidos
  purchase.numbers.forEach((num) => {
    const numberIndex = data.numbers.findIndex((n) => n.number === num);
    if (numberIndex !== -1) {
      data.numbers[numberIndex] = {
        ...data.numbers[numberIndex],
        status: 'sold',
        buyerName: purchase.buyerName,
        buyerPhone: purchase.buyerPhone,
        buyerEmail: purchase.buyerEmail,
        soldAt: new Date().toISOString(),
      };
    }
  });

  // Remover da lista de pendentes
  data.pendingPurchases = data.pendingPurchases.filter((p) => p.id !== purchaseId);
  saveRaffleData(data);
};

export const rejectPurchase = (purchaseId: string): void => {
  const data = getRaffleData();
  const purchase = data.pendingPurchases.find((p) => p.id === purchaseId);
  
  if (!purchase) return;

  // Liberar os números reservados
  purchase.numbers.forEach((num) => {
    const numberIndex = data.numbers.findIndex((n) => n.number === num);
    if (numberIndex !== -1 && data.numbers[numberIndex].status === 'reserved') {
      data.numbers[numberIndex].status = 'available';
    }
  });

  // Remover da lista de pendentes
  data.pendingPurchases = data.pendingPurchases.filter((p) => p.id !== purchaseId);
  saveRaffleData(data);
};

export const resetRaffleData = (): void => {
  const initialData = initializeRaffleData();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(initialData));
};

export const performDraw = (): void => {
  const data = getRaffleData();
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

  saveRaffleData(data);
};
