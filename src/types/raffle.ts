export interface RaffleNumber {
  number: number;
  status: 'available' | 'sold' | 'reserved';
  buyerName?: string;
  buyerPhone?: string;
  buyerEmail?: string;
  soldAt?: string;
}

export interface PendingPurchase {
  id: string;
  numbers: number[];
  buyerName: string;
  buyerPhone: string;
  buyerEmail: string;
  createdAt: string;
  totalAmount: number;
}

export interface DrawResult {
  firstPlace: number;
  secondPlace: number;
  thirdPlace: number;
  drawnAt: string;
}

export interface RaffleData {
  numbers: RaffleNumber[];
  pendingPurchases: PendingPurchase[];
  pixKey: string;
  pixName: string;
  whatsappNumber: string;
  prizeFirst: number;
  prizeSecond: number;
  prizeThird: number;
  ticketPrice: number;
  totalNumbers: number;
  drawResult?: DrawResult;
}
