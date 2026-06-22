'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { LogOut, User as UserIcon, Calendar, Clock, MapPin, DollarSign, RefreshCw, FileText } from 'lucide-react';
import { api } from '../../../lib/api';
import { Show, Ticket } from '../../../lib/types';
import HallMap from '../../../components/HallMap';

export default function CashierDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [shows, setShows] = useState<Show[]>([]);
  const [selectedShow, setSelectedShow] = useState<Show | null>(null);
  const [sales, setSales] = useState<Ticket[]>([]);
  const [isLoadingShows, setIsLoadingShows] = useState(false);
  const [isLoadingSales, setIsLoadingSales] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Authentication check
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    if (!storedUser || !token) {
      router.push('/login');
      return;
    }
    const parsedUser = JSON.parse(storedUser);
    if (!parsedUser.rights.includes('SELL_TICKETS')) {
      router.push('/login');
      return;
    }
    setUser(parsedUser);
  }, [router]);

  // Fetch shows
  const fetchShows = async () => {
    setIsLoadingShows(true);
    try {
      const response = await api.get<Show[]>('/repertoire/shows');
      setShows(response.data);
      if (response.data.length > 0 && !selectedShow) {
        setSelectedShow(response.data[0]);
      }
    } catch (err: any) {
      console.error(err);
      setError('Не удалось загрузить расписание показов');
    } finally {
      setIsLoadingShows(false);
    }
  };

  // Fetch sales
  const fetchSales = async () => {
    setIsLoadingSales(true);
    try {
      const response = await api.get<Ticket[]>('/tickets/sales');
      setSales(response.data);
    } catch (err: any) {
      console.error(err);
    } finally {
      setIsLoadingSales(false);
    }
  };

  useEffect(() => {
    fetchShows();
    fetchSales();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  if (!user) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-slate-950">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-amber-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Premium Header */}
      <header className="border-b border-slate-800 bg-slate-900/30 backdrop-blur-md sticky top-0 z-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500 font-black text-slate-950">
                T
              </div>
              <span className="text-xl font-bold tracking-tight text-white">
                Теат<span className="text-amber-500 font-extrabold">PRO</span>
                <span className="ml-2 text-xs font-semibold text-slate-500 uppercase tracking-widest border-l border-slate-800 pl-2">Касса</span>
              </span>
            </div>

            <div className="flex items-center gap-4">
              <div className="hidden md:flex items-center gap-2 rounded-xl bg-slate-900 border border-slate-800/80 px-3 py-1.5 text-xs text-slate-300">
                <UserIcon className="h-4.5 w-4.5 text-amber-500" />
                <span className="font-semibold">{user.fullName}</span>
                <span className="text-slate-600">|</span>
                <span className="text-slate-500">Кассир</span>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 rounded-xl bg-slate-900 border border-slate-800 px-3.5 py-1.5 text-xs font-bold text-slate-400 hover:text-white hover:border-slate-700 transition-all active:scale-95"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Выйти</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Shows list & Selected show info */}
          <div className="space-y-6 lg:col-span-1">
            <div className="rounded-3xl border border-slate-800 bg-slate-900/40 p-6 backdrop-blur-xl">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-white">Сеансы в продаже</h3>
                <button
                  onClick={fetchShows}
                  disabled={isLoadingShows}
                  className="p-1.5 rounded-lg border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                >
                  <RefreshCw className={`h-4.5 w-4.5 ${isLoadingShows ? 'animate-spin' : ''}`} />
                </button>
              </div>

              {isLoadingShows ? (
                <div className="py-10 text-center text-slate-500 text-xs">Загрузка сеансов...</div>
              ) : shows.length === 0 ? (
                <div className="py-10 text-center text-slate-500 text-xs">Нет активных показов в системе</div>
              ) : (
                <div className="space-y-2 max-h-[280px] overflow-y-auto pr-1">
                  {shows.map((show) => {
                    const isSelected = selectedShow?.id === show.id;
                    const dateStr = new Date(show.startTime).toLocaleDateString('ru-RU', {
                      day: 'numeric',
                      month: 'short',
                    });
                    const timeStr = new Date(show.startTime).toLocaleTimeString('ru-RU', {
                      hour: '2-digit',
                      minute: '2-digit',
                    });

                    return (
                      <button
                        key={show.id}
                        onClick={() => { setSelectedShow(show); setError(null); }}
                        className={`w-full text-left p-3.5 rounded-2xl border transition-all ${
                          isSelected
                            ? 'bg-amber-500/10 border-amber-500 text-white shadow-lg shadow-amber-500/5'
                            : 'bg-slate-950/40 border-slate-800/80 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex justify-between items-start mb-1.5">
                          <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                            isSelected ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-400'
                          }`}>
                            {show.status.name}
                          </span>
                          <span className="text-xs text-slate-500 font-mono">ID: {show.id}</span>
                        </div>
                        <h4 className="font-bold text-sm line-clamp-1">{show.performance.name}</h4>
                        <div className="flex gap-4 mt-2 text-xs text-slate-400">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5 text-slate-500" />
                            {dateStr}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-slate-500" />
                            {timeStr}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Show Details Card */}
            {selectedShow && (
              <div className="rounded-3xl border border-slate-800 bg-slate-900/40 p-6 backdrop-blur-xl space-y-4">
                <h3 className="text-base font-bold text-white border-b border-slate-800/80 pb-2">Детали спектакля</h3>
                <div>
                  <h4 className="text-xl font-extrabold text-amber-500 leading-tight">
                    {selectedShow.performance.name}
                  </h4>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-3">
                    {selectedShow.performance.description || 'Описание отсутствует.'}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs pt-2">
                  <div className="bg-slate-950/30 p-2.5 rounded-xl border border-slate-800/60">
                    <span className="text-slate-500 block">Жанр</span>
                    <span className="font-bold text-slate-200">{selectedShow.performance.genre.name}</span>
                  </div>
                  <div className="bg-slate-950/30 p-2.5 rounded-xl border border-slate-800/60">
                    <span className="text-slate-500 block">Аудитория</span>
                    <span className="font-bold text-slate-200">{selectedShow.performance.audience.name} (x{selectedShow.performance.audience.priceCoefficient})</span>
                  </div>
                  <div className="bg-slate-950/30 p-2.5 rounded-xl border border-slate-800/60">
                    <span className="text-slate-500 block">Зал</span>
                    <span className="font-bold text-slate-200 flex items-center gap-1 mt-0.5">
                      <MapPin className="h-3 w-3 text-amber-500" />
                      {selectedShow.hall.name}
                    </span>
                  </div>
                  <div className="bg-slate-950/30 p-2.5 rounded-xl border border-slate-800/60">
                    <span className="text-slate-500 block">Базовая цена</span>
                    <span className="font-bold text-slate-200 flex items-center gap-0.5 mt-0.5">
                      <DollarSign className="h-3.5 w-3.5 text-emerald-500" />
                      {selectedShow.performance.basePrice} ₽
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Middle/Right Column: Interactive Hall Map & Tickets list */}
          <div className="lg:col-span-2 space-y-6">
            {selectedShow ? (
              <div className="space-y-6">
                {/* interactive Map */}
                <HallMap
                  showId={selectedShow.id}
                  hallId={selectedShow.hallId}
                  basePrice={Number(selectedShow.performance.basePrice)}
                  audienceCoefficient={selectedShow.performance.audience.priceCoefficient}
                  statusCoefficient={selectedShow.status.priceCoefficient}
                  onTicketPurchased={fetchSales}
                />

                {/* Sales Ledger */}
                <div className="rounded-3xl border border-slate-800 bg-slate-900/40 p-6 backdrop-blur-xl">
                  <div className="flex items-center justify-between mb-4 border-b border-slate-800/80 pb-3">
                    <div className="flex items-center gap-2">
                      <FileText className="h-5 w-5 text-amber-500" />
                      <h3 className="text-base font-bold text-white">Реестр недавних продаж</h3>
                    </div>
                    <button
                      onClick={fetchSales}
                      disabled={isLoadingSales}
                      className="p-1.5 rounded-lg border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                    >
                      <RefreshCw className={`h-4 w-4 ${isLoadingSales ? 'animate-spin' : ''}`} />
                    </button>
                  </div>

                  {isLoadingSales ? (
                    <div className="py-8 text-center text-slate-500 text-xs">Загрузка продаж...</div>
                  ) : sales.length === 0 ? (
                    <div className="py-8 text-center text-slate-500 text-xs">Продажи билетов отсутствуют</div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="border-b border-slate-800 text-slate-500">
                            <th className="py-2.5 px-3 font-semibold uppercase">ID</th>
                            <th className="py-2.5 px-3 font-semibold uppercase">Спектакль</th>
                            <th className="py-2.5 px-3 font-semibold uppercase">Зал</th>
                            <th className="py-2.5 px-3 font-semibold uppercase">Место</th>
                            <th className="py-2.5 px-3 font-semibold uppercase">Цена</th>
                            <th className="py-2.5 px-3 font-semibold uppercase">Дата покупки</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/50">
                          {sales.slice(0, 5).map((sale) => {
                            const date = new Date(sale.purchaseDate).toLocaleString('ru-RU', {
                              day: '2-digit',
                              month: '2-digit',
                              hour: '2-digit',
                              minute: '2-digit',
                            });
                            return (
                              <tr key={sale.uuid} className="text-slate-300 hover:bg-slate-900/20 transition-colors">
                                <td className="py-3 px-3 font-mono text-slate-500" title={sale.uuid}>
                                  {sale.uuid.slice(0, 8)}...
                                </td>
                                <td className="py-3 px-3 font-bold text-white">{sale.show?.performance?.name}</td>
                                <td className="py-3 px-3">{sale.show?.hall?.name}</td>
                                <td className="py-3 px-3 font-medium">
                                  Ряд {sale.rowId}, Место {sale.seatNumber}
                                </td>
                                <td className="py-3 px-3 font-bold text-emerald-400">{sale.price} ₽</td>
                                <td className="py-3 px-3 text-slate-500">{date}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="rounded-3xl border border-slate-800 bg-slate-900/20 py-24 text-center">
                <Calendar className="mx-auto h-12 w-12 text-slate-600 mb-4" />
                <h3 className="text-lg font-bold text-white">Показ не выбран</h3>
                <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
                  Выберите активный сеанс в левой панели для начала работы с интерактивной картой зала.
                </p>
              </div>
            )}
          </div>
          
        </div>
      </main>
    </div>
  );
}
