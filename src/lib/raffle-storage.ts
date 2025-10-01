import { RaffleData, RaffleNumber } from '@/types/raffle';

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
  return JSON.parse(stored);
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

export const resetRaffleData = (): void => {
  const initialData = initializeRaffleData();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(initialData));
};
