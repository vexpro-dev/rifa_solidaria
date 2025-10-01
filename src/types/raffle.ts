export interface RaffleNumber {
  number: number;
  status: 'available' | 'sold' | 'reserved';
  buyerName?: string;
  buyerPhone?: string;
  buyerEmail?: string;
  soldAt?: string;
}

export interface RaffleData {
  numbers: RaffleNumber[];
  pixKey: string;
  pixName: string;
  whatsappNumber: string;
  prizeFirst: number;
  prizeSecond: number;
  prizeThird: number;
  ticketPrice: number;
  totalNumbers: number;
}
