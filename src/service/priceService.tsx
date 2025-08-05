import axios from 'axios';


const BASE_URL = 'http://192.168.1.21:3000/api';


const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});


export interface PriceResponse {
  flipkartPrice: number;
  wowDealPrice: string | null;
  productImgUri: string;
  savingsPercentage: number;
}

/**
 * Save product pricing data to server
 * @param productTitle - Title of the product
 * @param wowDealPrice - Price string like "₹69999"
 */
export const savePrice = async (
  productTitle: string,
  wowDealPrice: string
): Promise<{ message: string }> => {
  try {
    const res = await api.post<{ message: string }>('/prices', {
      productTitle,
      wowDealPrice,
    });
    return res.data;
  } catch (err: any) {
    console.error('[savePrice] Error:', err.response?.data || err.message);
    throw err;
  }
};

/**
 * Fetch product pricing details
 * @param productTitle - Product title to look up
 * @returns Backend-calculated price info
 */
export const fetchPrice = async (
  productTitle: string
): Promise<PriceResponse> => {
  try {
    const res = await api.get<PriceResponse>(
      `/prices/${encodeURIComponent(productTitle)}`
    );
    return res.data;
  } catch (err: any) {
    console.error('[fetchPrice] Error:', err.response?.data || err.message);
    throw err;
  }
};
