'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { LogOut, User as UserIcon, Plus, Film, Calendar, Trash2, Tag, Smile, Compass, DollarSign, Clock, MapPin, AlertCircle, CheckCircle } from 'lucide-react';
import { api } from '../../../lib/api';
import { Performance, Show, Genre, Audience, Hall, PerformanceStatus } from '../../../lib/types';

export default function AdminDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);

  // Data lists
  const [performances, setPerformances] = useState<Performance[]>([]);
  const [shows, setShows] = useState<Show[]>([]);
  
  // Dictionaries
  const [genres, setGenres] = useState<Genre[]>([]);
  const [audiences, setAudiences] = useState<Audience[]>([]);
  const [halls, setHalls] = useState<Hall[]>([]);
  const [statuses, setStatuses] = useState<PerformanceStatus[]>([]);

  // UI Tabs / View states
  const [activeTab, setActiveTab] = useState<'performances' | 'shows'>('performances');
  const [showAddPerfForm, setShowAddPerfForm] = useState(false);
  const [showAddShowForm, setShowAddShowForm] = useState(false);

  // Form states
  const [newPerf, setNewPerf] = useState({
    name: '',
    description: '',
    duration: '',
    basePrice: '',
    audienceId: '',
    genreId: '',
  });

  const [newShow, setNewShow] = useState({
    performanceId: '',
    statusId: '',
    hallId: '',
    showDate: '',
    startTime: '',
  });

  // Messages
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Auth check
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    if (!storedUser || !token) {
      router.push('/login');
      return;
    }
    const parsedUser = JSON.parse(storedUser);
    if (!parsedUser.rights.includes('MANAGE_REPERTOIRE')) {
      router.push('/login');
      return;
    }
    setUser(parsedUser);
  }, [router]);

  const fetchData = async () => {
    try {
      const [perfRes, showsRes, genresRes, audRes, hallsRes, statRes] = await Promise.all([
        api.get<Performance[]>('/repertoire/performances'),
        api.get<Show[]>('/repertoire/shows'),
        api.get<Genre[]>('/repertoire/genres'),
        api.get<Audience[]>('/repertoire/audiences'),
        api.get<Hall[]>('/repertoire/halls'),
        api.get<PerformanceStatus[]>('/repertoire/statuses'),
      ]);

      setPerformances(perfRes.data);
      setShows(showsRes.data);
      setGenres(genresRes.data);
      setAudiences(audRes.data);
      setHalls(hallsRes.data);
      setStatuses(statRes.data);
    } catch (err) {
      console.error('Error loading admin data:', err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  // Create Performance
  const handleAddPerformance = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setIsSubmitting(true);

    try {
      await api.post('/repertoire/performances', {
        name: newPerf.name,
        description: newPerf.description,
        duration: Number(newPerf.duration),
        basePrice: Number(newPerf.basePrice),
        audienceId: Number(newPerf.audienceId),
        genreId: Number(newPerf.genreId),
      });
      setSuccess('Спектакль успешно создан!');
      setNewPerf({ name: '', description: '', duration: '', basePrice: '', audienceId: '', genreId: '' });
      setShowAddPerfForm(false);
      await fetchData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Не удалось создать спектакль');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete Performance
  const handleDeletePerformance = async (id: number) => {
    if (!confirm('Вы уверены, что хотите удалить этот спектакль? Это приведет к удалению связанных ролей.')) return;
    setError(null);
    setSuccess(null);

    try {
      await api.delete(`/repertoire/performances/${id}`);
      setSuccess('Спектакль успешно удален.');
      await fetchData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Ошибка удаления спектакля');
    }
  };

  // Create Show (Show)
  const handleAddShow = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setIsSubmitting(true);

    // Combine showDate and startTime into ISO string
    // e.g. showDate = '2026-06-16', startTime = '19:00'
    const startDateTime = new Date(`${newShow.showDate}T${newShow.startTime}:00`).toISOString();

    try {
      await api.post('/repertoire/shows', {
        performanceId: Number(newShow.performanceId),
        statusId: Number(newShow.statusId),
        hallId: Number(newShow.hallId),
        showDate: new Date(`${newShow.showDate}T00:00:00`).toISOString(),
        startTime: startDateTime,
      });
      setSuccess('Показ спектакля добавлен в расписание!');
      setNewShow({ performanceId: '', statusId: '', hallId: '', showDate: '', startTime: '' });
      setShowAddShowForm(false);
      await fetchData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Не удалось создать показ');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete Show
  const handleDeleteShow = async (id: number) => {
    if (!confirm('Вы уверены, что хотите удалить этот показ? Все купленные билеты будут аннулированы.')) return;
    setError(null);
    setSuccess(null);

    try {
      await api.delete(`/repertoire/shows/${id}`);
      setSuccess('Показ успешно удален из репертуарной сетки.');
      await fetchData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Ошибка удаления показа');
    }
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
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/30 backdrop-blur-md sticky top-0 z-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500 font-black text-slate-950">
                T
              </div>
              <span className="text-xl font-bold tracking-tight text-white">
                Теат<span className="text-amber-500 font-extrabold">PRO</span>
                <span className="ml-2 text-xs font-semibold text-slate-500 uppercase tracking-widest border-l border-slate-800 pl-2">Администрирование</span>
              </span>
            </div>

            <div className="flex items-center gap-4">
              <div className="hidden md:flex items-center gap-2 rounded-xl bg-slate-900 border border-slate-800 px-3 py-1.5 text-xs text-slate-300">
                <UserIcon className="h-4.5 w-4.5 text-amber-500" />
                <span className="font-semibold">{user.fullName}</span>
                <span className="text-slate-600">|</span>
                <span className="text-slate-500">Администратор</span>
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

      {/* Content */}
      <main className="flex-1 mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Messages */}
        {error && (
          <div className="flex items-start gap-2.5 rounded-2xl border border-rose-500/20 bg-rose-500/10 p-4 text-xs text-rose-400">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}
        {success && (
          <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-xs text-emerald-400">
            <CheckCircle className="h-5 w-5 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {/* Tab Controls */}
        <div className="flex border-b border-slate-800/80 gap-6">
          <button
            onClick={() => { setActiveTab('performances'); setError(null); setSuccess(null); }}
            className={`pb-4 text-sm font-bold tracking-wide transition-all border-b-2 px-1 ${
              activeTab === 'performances'
                ? 'border-amber-500 text-white'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <span className="flex items-center gap-2">
              <Film className="h-4.5 w-4.5" />
              Спектакли ({performances.length})
            </span>
          </button>
          <button
            onClick={() => { setActiveTab('shows'); setError(null); setSuccess(null); }}
            className={`pb-4 text-sm font-bold tracking-wide transition-all border-b-2 px-1 ${
              activeTab === 'shows'
                ? 'border-amber-500 text-white'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <span className="flex items-center gap-2">
              <Calendar className="h-4.5 w-4.5" />
              Расписание показов ({shows.length})
            </span>
          </button>
        </div>

        {/* Tab content 1: Performances */}
        {activeTab === 'performances' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-white">Управление репертуаром спектаклей</h3>
                <p className="text-xs text-slate-400 mt-0.5">Добавляйте и редактируйте театральные постановки</p>
              </div>
              <button
                onClick={() => setShowAddPerfForm(!showAddPerfForm)}
                className="flex items-center gap-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-4 py-2.5 rounded-xl text-xs transition-colors shadow-lg shadow-amber-500/10"
              >
                <Plus className="h-4 w-4" />
                Новый спектакль
              </button>
            </div>

            {showAddPerfForm && (
              <div className="rounded-3xl border border-slate-800 bg-slate-900/40 p-6 backdrop-blur-xl max-w-xl">
                <h4 className="font-bold text-white mb-4">Добавить спектакль</h4>
                <form onSubmit={handleAddPerformance} className="space-y-4 text-xs">
                  <div className="space-y-1">
                    <label className="text-slate-400 block">Название спектакля:</label>
                    <input
                      type="text"
                      required
                      value={newPerf.name}
                      onChange={(e) => setNewPerf({ ...newPerf, name: e.target.value })}
                      placeholder="Напр. Вишневый сад"
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-slate-400 block">Описание спектакля:</label>
                    <textarea
                      value={newPerf.description}
                      onChange={(e) => setNewPerf({ ...newPerf, description: e.target.value })}
                      placeholder="Краткая аннотация постановки..."
                      rows={3}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-slate-400 block">Длительность (минуты):</label>
                      <input
                        type="number"
                        required
                        value={newPerf.duration}
                        onChange={(e) => setNewPerf({ ...newPerf, duration: e.target.value })}
                        placeholder="Напр. 120"
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-slate-400 block">Базовая цена (₽):</label>
                      <input
                        type="number"
                        required
                        value={newPerf.basePrice}
                        onChange={(e) => setNewPerf({ ...newPerf, basePrice: e.target.value })}
                        placeholder="Напр. 1000"
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white outline-none"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-slate-400 block">Жанр:</label>
                      <select
                        required
                        value={newPerf.genreId}
                        onChange={(e) => setNewPerf({ ...newPerf, genreId: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white outline-none"
                      >
                        <option value="">Выбрать жанр</option>
                        {genres.map((g) => (
                          <option key={g.id} value={g.id}>{g.name}</option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-slate-400 block">Целевая аудитория:</label>
                      <select
                        required
                        value={newPerf.audienceId}
                        onChange={(e) => setNewPerf({ ...newPerf, audienceId: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white outline-none"
                      >
                        <option value="">Выбрать аудиторию</option>
                        {audiences.map((a) => (
                          <option key={a.id} value={a.id}>{a.name} (x{a.priceCoefficient})</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="flex gap-3 pt-2">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="flex-1 bg-amber-500 text-slate-950 py-2.5 rounded-xl font-bold hover:bg-amber-400 transition-colors"
                    >
                      Создать спектакль
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAddPerfForm(false)}
                      className="border border-slate-800 hover:border-slate-700 px-4 rounded-xl font-bold"
                    >
                      Отмена
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Performances list grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {performances.map((perf) => (
                <div
                  key={perf.id}
                  className="rounded-3xl border border-slate-800/80 bg-slate-900/30 p-5 flex flex-col justify-between hover:border-slate-750 transition-all group"
                >
                  <div>
                    <div className="flex justify-between items-start mb-2.5">
                      <span className="bg-slate-950 text-slate-400 border border-slate-850 px-2 py-0.5 rounded text-[10px] font-semibold">
                        ID: {perf.id}
                      </span>
                      <button
                        onClick={() => handleDeletePerformance(perf.id)}
                        className="opacity-0 group-hover:opacity-100 p-1.5 text-slate-500 hover:text-rose-400 rounded-lg transition-all"
                        title="Удалить спектакль"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <h4 className="text-base font-bold text-white group-hover:text-amber-500 transition-colors leading-tight">
                      {perf.name}
                    </h4>
                    <p className="text-xs text-slate-400 line-clamp-3 mt-1.5 leading-relaxed">
                      {perf.description || 'Описание отсутствует.'}
                    </p>
                  </div>

                  <div className="mt-5 border-t border-slate-800/80 pt-4 space-y-2 text-[11px] text-slate-400">
                    <div className="flex justify-between">
                      <span className="flex items-center gap-1"><Smile className="h-3.5 w-3.5 text-slate-500" /> Жанр:</span>
                      <span className="font-semibold text-slate-200">{perf.genre.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="flex items-center gap-1"><Compass className="h-3.5 w-3.5 text-slate-500" /> Возраст:</span>
                      <span className="font-semibold text-slate-200">{perf.audience.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5 text-slate-500" /> Длительность:</span>
                      <span className="font-semibold text-slate-200">{perf.duration} минут</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="flex items-center gap-1"><DollarSign className="h-3.5 w-3.5 text-slate-500" /> Базовая цена:</span>
                      <span className="font-bold text-emerald-400">{perf.basePrice} ₽</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab content 2: Shows list */}
        {activeTab === 'shows' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-white">Театральное расписание показов</h3>
                <p className="text-xs text-slate-400 mt-0.5">Управляйте датами, залами и статусами сеансов</p>
              </div>
              <button
                onClick={() => setShowAddShowForm(!showAddShowForm)}
                className="flex items-center gap-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-4 py-2.5 rounded-xl text-xs transition-colors shadow-lg shadow-amber-500/10"
              >
                <Plus className="h-4 w-4" />
                Запланировать показ
              </button>
            </div>

            {showAddShowForm && (
              <div className="rounded-3xl border border-slate-800 bg-slate-900/40 p-6 backdrop-blur-xl max-w-xl">
                <h4 className="font-bold text-white mb-4">Запланировать сеанс</h4>
                <form onSubmit={handleAddShow} className="space-y-4 text-xs">
                  <div className="space-y-1">
                    <label className="text-slate-400 block">Выберите спектакль:</label>
                    <select
                      required
                      value={newShow.performanceId}
                      onChange={(e) => setNewShow({ ...newShow, performanceId: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white outline-none"
                    >
                      <option value="">-- Выберите спектакль --</option>
                      {performances.map((perf) => (
                        <option key={perf.id} value={perf.id}>{perf.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-slate-400 block">Зал проведения:</label>
                      <select
                        required
                        value={newShow.hallId}
                        onChange={(e) => setNewShow({ ...newShow, hallId: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white outline-none"
                      >
                        <option value="">Выберите зал</option>
                        {halls.map((h) => (
                          <option key={h.id} value={h.id}>{h.name}</option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-slate-400 block">Статус показа (цена):</label>
                      <select
                        required
                        value={newShow.statusId}
                        onChange={(e) => setNewShow({ ...newShow, statusId: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white outline-none"
                      >
                        <option value="">Выберите статус</option>
                        {statuses.map((s) => (
                          <option key={s.id} value={s.id}>{s.name} (x{s.priceCoefficient})</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-slate-400 block">День проведения:</label>
                      <input
                        type="date"
                        required
                        value={newShow.showDate}
                        onChange={(e) => setNewShow({ ...newShow, showDate: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-slate-400 block">Точное время начала:</label>
                      <input
                        type="time"
                        required
                        value={newShow.startTime}
                        onChange={(e) => setNewShow({ ...newShow, startTime: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white outline-none"
                      />
                    </div>
                  </div>
                  <div className="flex gap-3 pt-2">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="flex-1 bg-amber-500 text-slate-950 py-2.5 rounded-xl font-bold hover:bg-amber-400 transition-colors"
                    >
                      Добавить показ в сетку
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAddShowForm(false)}
                      className="border border-slate-800 hover:border-slate-700 px-4 rounded-xl font-bold"
                    >
                      Отмена
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Shows Table list */}
            <div className="rounded-3xl border border-slate-800 bg-slate-900/30 p-6 overflow-hidden">
              {shows.length === 0 ? (
                <div className="py-12 text-center text-slate-500 text-sm">Расписание показов пусто</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-500">
                        <th className="py-3 px-4 font-semibold uppercase">ID</th>
                        <th className="py-3 px-4 font-semibold uppercase">Спектакль</th>
                        <th className="py-3 px-4 font-semibold uppercase">Зал</th>
                        <th className="py-3 px-4 font-semibold uppercase">Дата</th>
                        <th className="py-3 px-4 font-semibold uppercase">Время начала</th>
                        <th className="py-3 px-4 font-semibold uppercase">Статус сеанса</th>
                        <th className="py-3 px-4 font-semibold uppercase text-right">Управление</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/40">
                      {shows.map((show) => {
                        const date = new Date(show.startTime).toLocaleDateString('ru-RU', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        });
                        const time = new Date(show.startTime).toLocaleTimeString('ru-RU', {
                          hour: '2-digit',
                          minute: '2-digit',
                        });
                        return (
                          <tr key={show.id} className="text-slate-300 hover:bg-slate-900/10 transition-colors">
                            <td className="py-3.5 px-4 font-mono text-slate-500">{show.id}</td>
                            <td className="py-3.5 px-4 font-bold text-white">{show.performance.name}</td>
                            <td className="py-3.5 px-4 flex items-center gap-1 mt-1.5">
                              <MapPin className="h-3.5 w-3.5 text-amber-500" />
                              {show.hall.name}
                            </td>
                            <td className="py-3.5 px-4">{date}</td>
                            <td className="py-3.5 px-4 font-semibold">{time}</td>
                            <td className="py-3.5 px-4">
                              <span className="bg-amber-500/10 border border-amber-500/20 text-amber-400 font-bold px-2.5 py-0.5 rounded text-[10px] uppercase">
                                {show.status.name} (x{show.status.priceCoefficient})
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <button
                                onClick={() => handleDeleteShow(show.id)}
                                className="p-1.5 text-slate-500 hover:text-rose-400 rounded-lg transition-all"
                                title="Удалить показ"
                              >
                                <Trash2 className="h-4.5 w-4.5" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

      </main>
    </div>
  );
}
