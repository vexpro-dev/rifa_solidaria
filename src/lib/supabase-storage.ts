import { supabase, TABLES } from './supabase';
import { RaffleData, RaffleNumber, PendingPurchase, DrawResult } from '../types/raffle';

// Interface para os resultados do sorteio no banco
interface DrawResultDB {
  id: string;
  firstPlace: number;
  secondPlace: number;
  thirdPlace: number;
  drawnAt: string;
}

export class SupabaseStorage {
  // Raffle Configuration
  static async getRaffleData(): Promise<RaffleData | null> {
    try {
      const { data, error } = await supabase
        .from(TABLES.RAFFLE_CONFIG)
        .select('*')
        .single();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      if (!data) {
        return null;
      }

      // Get raffle numbers
      const numbers = await this.getRaffleNumbers();
      
      // Get pending purchases
      const pendingPurchases = await this.getPendingPurchases();

      // Get draw result if exists
      const drawResults = await this.getDrawResults();
      const drawResult = drawResults.length > 0 ? {
        firstPlace: drawResults[0].firstPlace,
        secondPlace: drawResults[0].secondPlace,
        thirdPlace: drawResults[0].thirdPlace,
        drawnAt: drawResults[0].drawnAt,
      } : undefined;

      return {
        numbers,
        pendingPurchases,
        pixKey: data.pix_key,
        pixName: data.pix_name,
        whatsappNumber: data.whatsapp_number,
        prizeFirst: data.prize_first,
        prizeSecond: data.prize_second,
        prizeThird: data.prize_third,
        ticketPrice: data.ticket_price,
        totalNumbers: data.total_numbers,
        drawResult,
      };
    } catch (error) {
      console.error('Error fetching raffle data:', error);
      return null;
    }
  }

  static async saveRaffleData(data: RaffleData): Promise<void> {
    try {
      // Save raffle config
      const { error: configError } = await supabase
        .from(TABLES.RAFFLE_CONFIG)
        .upsert({
          pix_key: data.pixKey,
          pix_name: data.pixName,
          whatsapp_number: data.whatsappNumber,
          prize_first: data.prizeFirst,
          prize_second: data.prizeSecond,
          prize_third: data.prizeThird,
          ticket_price: data.ticketPrice,
          total_numbers: data.totalNumbers,
        });

      if (configError) throw configError;

      // Save raffle numbers
      await this.saveRaffleNumbers(data.numbers);

      // Save pending purchases
      await this.savePendingPurchases(data.pendingPurchases);

      // Save draw result if exists
      if (data.drawResult) {
        await this.saveDrawResults([{
          id: crypto.randomUUID(),
          firstPlace: data.drawResult.firstPlace,
          secondPlace: data.drawResult.secondPlace,
          thirdPlace: data.drawResult.thirdPlace,
          drawnAt: data.drawResult.drawnAt,
        }]);
      }
    } catch (error) {
      console.error('Error saving raffle data:', error);
      throw error;
    }
  }

  // Raffle Numbers
  static async getRaffleNumbers(): Promise<RaffleNumber[]> {
    try {
      const { data, error } = await supabase
        .from(TABLES.RAFFLE_NUMBERS)
        .select('*')
        .order('number');

      if (error) throw error;

      return data?.map(item => ({
        number: item.number,
        status: item.status,
        buyerName: item.buyer_name,
        buyerPhone: item.buyer_phone,
        soldAt: item.sold_at,
      })) || [];
    } catch (error) {
      console.error('Error fetching raffle numbers:', error);
      return [];
    }
  }

  static async saveRaffleNumbers(numbers: RaffleNumber[]): Promise<void> {
    try {
      const dataToInsert = numbers.map(number => ({
        number: number.number,
        status: number.status,
        buyer_name: number.buyerName,
        buyer_phone: number.buyerPhone,
        sold_at: number.soldAt,
      }));

      const { error } = await supabase
        .from(TABLES.RAFFLE_NUMBERS)
        .upsert(dataToInsert, { onConflict: 'number' });

      if (error) throw error;
    } catch (error) {
      console.error('Error saving raffle numbers:', error);
      throw error;
    }
  }

  // Pending Purchases
  static async getPendingPurchases(): Promise<PendingPurchase[]> {
    try {
      const { data, error } = await supabase
        .from(TABLES.PENDING_PURCHASES)
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      return data?.map(item => ({
        id: item.id,
        numbers: item.numbers,
        buyerName: item.buyer_name,
        buyerPhone: item.buyer_phone,
        createdAt: item.created_at,
        totalAmount: item.total_amount,
      })) || [];
    } catch (error) {
      console.error('Error fetching pending purchases:', error);
      return [];
    }
  }

  static async savePendingPurchases(purchases: PendingPurchase[]): Promise<void> {
    try {
      const dataToInsert = purchases.map(purchase => ({
        id: purchase.id,
        numbers: purchase.numbers,
        buyer_name: purchase.buyerName,
        buyer_phone: purchase.buyerPhone,
        total_amount: purchase.totalAmount,
        created_at: purchase.createdAt,
      }));

      const { error } = await supabase
        .from(TABLES.PENDING_PURCHASES)
        .upsert(dataToInsert, { onConflict: 'id' });

      if (error) throw error;
    } catch (error) {
      console.error('Error saving pending purchases:', error);
      throw error;
    }
  }

  // Draw Results
  static async getDrawResults(): Promise<DrawResultDB[]> {
    try {
      const { data, error } = await supabase
        .from(TABLES.DRAW_RESULTS)
        .select('*')
        .order('draw_date', { ascending: false });

      if (error) throw error;

      return data?.map(item => ({
        id: item.id,
        firstPlace: item.first_place,
        secondPlace: item.second_place,
        thirdPlace: item.third_place,
        drawnAt: item.drawn_at,
      })) || [];
    } catch (error) {
      console.error('Error fetching draw results:', error);
      return [];
    }
  }

  static async saveDrawResults(results: DrawResultDB[]): Promise<void> {
    try {
      const dataToInsert = results.map(result => ({
        id: result.id,
        first_place: result.firstPlace,
        second_place: result.secondPlace,
        third_place: result.thirdPlace,
        drawn_at: result.drawnAt,
      }));

      const { error } = await supabase
        .from(TABLES.DRAW_RESULTS)
        .upsert(dataToInsert, { onConflict: 'id' });

      if (error) throw error;
    } catch (error) {
      console.error('Error saving draw results:', error);
      throw error;
    }
  }

  // Migration helper - move data from localStorage to Supabase
  static async migrateFromLocalStorage(): Promise<void> {
    try {
      // Get data from localStorage
      const localRaffleData = localStorage.getItem('raffleData');
      const localRaffleNumbers = localStorage.getItem('raffleNumbers');
      const localPendingPurchases = localStorage.getItem('pendingPurchases');
      const localDrawResults = localStorage.getItem('drawResults');

      // Migrate raffle data
      if (localRaffleData) {
        const raffleData = JSON.parse(localRaffleData);
        await this.saveRaffleData(raffleData);
        console.log('Raffle data migrated successfully');
      }

      // Migrate raffle numbers
      if (localRaffleNumbers) {
        const raffleNumbers = JSON.parse(localRaffleNumbers);
        await this.saveRaffleNumbers(raffleNumbers);
        console.log('Raffle numbers migrated successfully');
      }

      // Migrate pending purchases
      if (localPendingPurchases) {
        const pendingPurchases = JSON.parse(localPendingPurchases);
        await this.savePendingPurchases(pendingPurchases);
        console.log('Pending purchases migrated successfully');
      }

      // Migrate draw results
      if (localDrawResults) {
        const drawResults = JSON.parse(localDrawResults);
        await this.saveDrawResults(drawResults);
        console.log('Draw results migrated successfully');
      }

      console.log('Migration completed successfully!');
    } catch (error) {
      console.error('Error during migration:', error);
      throw error;
    }
  }
}