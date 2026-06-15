import { NextResponse } from 'next/server';
import { fetchYahooData } from '@/services/yahoo-finance';
import { transformToStockData } from '@/services/stock-transformer';

const ALLOWED_TICKERS = ['AMD', 'MSFT', 'AMZN', 'GOOGL', 'QQQM', 'SMH', 'VOO'];

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ ticker: string }> }
) {
  const { ticker } = await params;
  const symbol = ticker.toUpperCase();

  if (!ALLOWED_TICKERS.includes(symbol)) {
    return NextResponse.json({ error: `Ticker ${symbol} not supported` }, { status: 400 });
  }

  try {
    const rawData = await fetchYahooData(symbol);
    const stockData = transformToStockData(rawData);
    return NextResponse.json(stockData, {
      headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' },
    });
  } catch (error) {
    console.error(`Failed to fetch data for ${symbol}:`, error);
    return NextResponse.json(
      { error: `Failed to fetch data for ${symbol}` },
      { status: 500 }
    );
  }
}
