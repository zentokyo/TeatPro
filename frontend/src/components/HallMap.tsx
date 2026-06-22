'use client';
import React, { useState, useEffect, useCallback } from 'react';
import { CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react';
import { api } from '../lib/api';
import { SeatInHall } from '../lib/types';

interface HallMapProps {
  showId: number;
  hallId: number;
  basePrice: number;
  audienceCoefficient: number;
  statusCoefficient: number;
  onTicketPurchased: () => void;
}

export default function HallMap({
  showId,
  hallId,
  basePrice,
  audienceCoefficient,
  statusCoefficient,
  onTicketPurchased,
}: HallMapProps) {
  const [seats, setSeats] = useState<SeatInHall[]>([]);
  const [selectedSeat, setSelectedSeat] = useState<SeatInHall | null>(null);
  const [finalPrice, setFinalPrice] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Fetch seats status
  const fetchSeats = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await api.get<SeatInHall[]>('/tickets/seats', {
        params: { showId, hallId },
      });
      setSeats(response.data);
      setSelectedSeat(null);
      setFinalPrice(0);
    } catch (err: any) {
      console.error(err);
      setError('Не удалось загрузить схему зала');
    } finally {
      setIsLoading(false);
    }
  }, [showId, hallId]);

  useEffect(() => {
    fetchSeats();
    setSuccessMessage(null);
  }, [showId, hallId, fetchSeats]);

  const handleSelectSeat = (seat: SeatInHall) => {
    if (seat.isBooked) return;
    setSuccessMessage(null);
    setError(null);
    setSelectedSeat(seat);

    // Calculate final price using coefficients
    const calculatedPrice =
      basePrice *
      audienceCoefficient *
      statusCoefficient *
      seat.seatType.priceCoefficient;
    setFinalPrice(Math.round(calculatedPrice * 100) / 100);
  };

  const handlePurchase = async () => {
    if (!selectedSeat) return;
    setIsPurchasing(true);
    setError(null);
    setSuccessMessage(null);

    try {
      await api.post('/tickets/purchase', {
        showId,
        rowId: selectedSeat.rowId,
        hallId,
        seatNumber: selectedSeat.seatNumber,
      });

      setSuccessMessage(
        `Билет успешно куплен! Ряд ${selectedSeat.rowId}, Место ${selectedSeat.seatNumber}`,
      );
      setSelectedSeat(null);
      setFinalPrice(0);
      
      // Refresh seats and notify parent dashboard
      await fetchSeats();
      onTicketPurchased();
    } catch (err: any) {
      console.error(err);
      setError(
        err.response?.data?.message ||
          'Ошибка покупки билета. Возможно, место уже выкуплено.',
      );
    } finally {
      setIsPurchasing(false);
    }
  };

  // Group seats by row for correct rendering
  const rowsMap: { [rowId: number]: SeatInHall[] } = {};
  seats.forEach((seat) => {
    if (!rowsMap[seat.rowId]) {
      rowsMap[seat.rowId] = [];
    }
    rowsMap[seat.rowId].push(seat);
  });

  const rowIds = Object.keys(rowsMap)
    .map(Number)
    .sort((a, b) => a - b);

  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-900/40 p-6 shadow-2xl backdrop-blur-xl max-w-2xl mx-auto">
      {/* Screen/Stage */}
      <div className="relative mb-12 text-center">
        <div className="h-2.5 w-full rounded-full bg-gradient-to-r from-amber-500/20 via-amber-500 to-amber-500/20 shadow-[0_4px_20px_rgba(245,158,11,0.4)]"></div>
        <span className="absolute left-1/2 top-4 -translate-x-1/2 text-[10px] font-black uppercase tracking-[0.2em] text-amber-500/80">
          Сцена Театра PRO
        </span>
      </div>

      {isLoading ? (
        <div className="my-16 flex flex-col items-center justify-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-amber-500 border-t-transparent"></div>
          <span className="text-sm text-slate-400">Загрузка мест...</span>
        </div>
      ) : (
        <div className="space-y-4 mb-8">
          {rowIds.map((rowId) => {
            const sortedSeats = rowsMap[rowId].sort(
              (a, b) => a.seatNumber - b.seatNumber,
            );
            return (
              <div key={rowId} className="flex items-center justify-between gap-3">
                {/* Row Left Label */}
                <span className="w-6 text-xs font-bold text-slate-500 text-center select-none">
                  Ряд {rowId}
                </span>

                {/* Seats Grid Row */}
                <div className="flex flex-1 justify-center gap-2">
                  {sortedSeats.map((seat) => {
                    const isSelected =
                      selectedSeat?.rowId === seat.rowId &&
                      selectedSeat?.seatNumber === seat.seatNumber;
                    const isParter = seat.seatType.name.toLowerCase() === 'партер';
                    
                    return (
                      <button
                        key={seat.seatNumber}
                        disabled={seat.isBooked}
                        onClick={() => handleSelectSeat(seat)}
                        className={`group relative h-9 w-9 text-xs font-bold rounded-t-xl transition-all duration-200 transform hover:scale-105 active:scale-95 ${
                          seat.isBooked
                            ? 'bg-slate-800 text-slate-600 border border-slate-800/40 cursor-not-allowed'
                            : isSelected
                            ? 'bg-amber-500 text-slate-950 ring-4 ring-amber-400/50 shadow-lg shadow-amber-500/30'
                            : isParter
                            ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                            : 'bg-cyan-600 hover:bg-cyan-500 text-slate-950'
                        }`}
                      >
                        {seat.seatNumber}

                        {/* Tooltip */}
                        <span className="pointer-events-none absolute bottom-full left-1/2 mb-2 w-32 -translate-x-1/2 rounded-lg bg-slate-950 px-2.5 py-1.5 text-center text-[10px] font-medium text-white opacity-0 shadow-xl transition-opacity group-hover:opacity-100 border border-slate-800 z-10">
                          {seat.seatType.name}
                          <br />
                          Ряд {seat.rowId}, Место {seat.seatNumber}
                          <br />
                          {seat.isBooked ? 'Выкуплено' : 'Свободно'}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Row Right Label */}
                <span className="w-6 text-xs font-bold text-slate-500 text-center select-none">
                  Ряд {rowId}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {/* Legend */}
      <div className="mb-6 flex flex-wrap items-center justify-center gap-6 border-t border-slate-800/80 pt-6 text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <div className="h-4 w-4 rounded-t-md bg-emerald-500"></div>
          <span>Партер (к: 1.6)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-4 w-4 rounded-t-md bg-cyan-600"></div>
          <span>Балкон (к: 1.1)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-4 w-4 rounded-t-md bg-amber-500"></div>
          <span>Выбранное</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-4 w-4 rounded-t-md bg-slate-800"></div>
          <span>Занято</span>
        </div>
      </div>

      {/* Booking Form Card */}
      {selectedSeat && (
        <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-5 shadow-inner transition-all duration-300">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-3 mb-4">
            <div>
              <h4 className="text-sm font-bold text-amber-500 uppercase tracking-wider">
                Оформление билета
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">
                Проверьте выбранные параметры перед подтверждением
              </p>
            </div>
            <span className="rounded-full bg-amber-500/10 px-2.5 py-1 text-[10px] font-bold text-amber-500 border border-amber-500/20">
              Выбрано
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm mb-5 text-slate-300">
            <div>
              <span className="text-xs text-slate-500 block">Ряд и место:</span>
              <span className="font-bold text-white">
                Ряд {selectedSeat.rowId}, Место {selectedSeat.seatNumber}
              </span>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">Категория места:</span>
              <span className="font-bold text-white">
                {selectedSeat.seatType.name} (x{selectedSeat.seatType.priceCoefficient})
              </span>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">Ценовые коэффициенты:</span>
              <span className="font-mono text-slate-400">
                База: {basePrice} ₽ | Ауд: x{audienceCoefficient} | Статус: x{statusCoefficient}
              </span>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">К оплате:</span>
              <span className="text-xl font-black text-white">{finalPrice} ₽</span>
            </div>
          </div>

          {/* Checkout Button */}
          <button
            onClick={handlePurchase}
            disabled={isPurchasing}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/10 transition-all duration-200 hover:from-amber-400 hover:to-amber-500 hover:shadow-amber-500/20 disabled:opacity-50 disabled:pointer-events-none active:scale-[0.99]"
          >
            {isPurchasing ? (
              <>
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-slate-950 border-t-transparent"></div>
                <span>Проведение транзакции...</span>
              </>
            ) : (
              <>
                <ShieldCheck className="h-4 w-4" />
                <span>Подтвердить и выкупить место</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Success Notification */}
      {successMessage && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-400 shadow-lg mt-4 animate-fade-in">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Error Notification */}
      {error && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-rose-500/20 bg-rose-500/10 p-4 text-sm text-rose-400 shadow-lg mt-4 animate-fade-in">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
