'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Lock, User as UserIcon, AlertCircle } from 'lucide-react';
import { api } from '../../lib/api';

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Clear old auth info on mounting login page
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError('Пожалуйста, заполните все поля');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await api.post('/auth/login', { username, password });
      const { access_token, user } = response.data;

      localStorage.setItem('token', access_token);
      localStorage.setItem('user', JSON.stringify(user));

      // Redirect depending on role
      if (user.roles.includes('Администратор')) {
        router.push('/dashboard/admin');
      } else if (user.roles.includes('Кадровик')) {
        router.push('/dashboard/hr');
      } else if (user.roles.includes('Кассир')) {
        router.push('/dashboard/cashier');
      } else {
        setError('У вашей учетной записи нет роли для доступа к панелям управления');
      }
    } catch (err: any) {
      console.error(err);
      setError(
        err.response?.data?.message || 'Не удалось авторизоваться. Проверьте правильность логина и пароля.',
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 px-4">
      {/* Background Gradients */}
      <div className="absolute top-[-20%] left-[-10%] h-[600px] w-[600px] rounded-full bg-amber-500/10 blur-[150px]"></div>
      <div className="absolute bottom-[-20%] right-[-10%] h-[600px] w-[600px] rounded-full bg-emerald-500/10 blur-[150px]"></div>

      <div className="w-full max-w-md">
        {/* Brand Header */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-tr from-amber-500 to-amber-600 shadow-lg shadow-amber-500/20">
            <span className="text-2xl font-black text-slate-950 tracking-wider">T</span>
          </div>
          <h2 className="text-3xl font-black tracking-tight text-white">Теат<span className="text-amber-500 font-extrabold">PRO</span></h2>
          <p className="mt-2 text-sm text-slate-400">Информационная система управления театром</p>
        </div>

        {/* Card Form */}
        <div className="rounded-3xl border border-slate-800 bg-slate-900/50 p-8 shadow-2xl backdrop-blur-xl">
          <h3 className="mb-6 text-xl font-bold text-white">Вход в систему</h3>
          
          <form onSubmit={handleLogin} className="space-y-5">
            {error && (
              <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/20 bg-rose-500/10 p-3 text-sm text-rose-400">
                <AlertCircle className="h-5 w-5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Login Input */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Имя пользователя</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-500">
                  <UserIcon className="h-4 w-4" />
                </div>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Введите логин (напр. admin)"
                  className="w-full rounded-xl border border-slate-800 bg-slate-950/50 py-3 pl-10 pr-4 text-white placeholder-slate-600 outline-none transition-all duration-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Пароль</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-500">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Введите пароль"
                  className="w-full rounded-xl border border-slate-800 bg-slate-950/50 py-3 pl-10 pr-10 text-white placeholder-slate-600 outline-none transition-all duration-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-500 hover:text-slate-300"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="mt-2 w-full rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 py-3.5 text-center text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/10 transition-all duration-200 hover:from-amber-400 hover:to-amber-500 hover:shadow-amber-500/20 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50"
            >
              {isLoading ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-slate-950 border-t-transparent"></div>
                  <span>Вход...</span>
                </div>
              ) : (
                'Войти в панель'
              )}
            </button>
          </form>

          {/* Quick accounts help */}
          <div className="mt-8 border-t border-slate-800/80 pt-6 text-center">
            <span className="text-[11px] font-semibold uppercase tracking-widest text-slate-500">Тестовые аккаунты (пароль везде Password123)</span>
            <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
              <button
                type="button"
                onClick={() => { setUsername('admin'); setPassword('Password123'); }}
                className="rounded-lg bg-slate-950/40 py-2 border border-slate-800/50 text-slate-400 hover:border-amber-500/30 hover:text-amber-400 transition-colors"
              >
                Admin (Админ)
              </button>
              <button
                type="button"
                onClick={() => { setUsername('hr_manager'); setPassword('Password123'); }}
                className="rounded-lg bg-slate-950/40 py-2 border border-slate-800/50 text-slate-400 hover:border-amber-500/30 hover:text-amber-400 transition-colors"
              >
                HR (Кадровик)
              </button>
              <button
                type="button"
                onClick={() => { setUsername('cashier'); setPassword('Password123'); }}
                className="rounded-lg bg-slate-950/40 py-2 border border-slate-800/50 text-slate-400 hover:border-amber-500/30 hover:text-amber-400 transition-colors"
              >
                Cashier (Кассир)
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
