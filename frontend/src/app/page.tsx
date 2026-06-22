'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userJson = localStorage.getItem('user');

    if (!token || !userJson) {
      router.push('/login');
      return;
    }

    try {
      const user = JSON.parse(userJson);
      if (user.roles.includes('Администратор')) {
        router.push('/dashboard/admin');
      } else if (user.roles.includes('Кадровик')) {
        router.push('/dashboard/hr');
      } else if (user.roles.includes('Кассир')) {
        router.push('/dashboard/cashier');
      } else {
        // Fallback to login if no matched role
        router.push('/login');
      }
    } catch (e) {
      router.push('/login');
    }
  }, [router]);

  return (
    <div className="flex h-screen w-full items-center justify-center bg-slate-950">
      <div className="flex flex-col items-center gap-4">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-amber-500 border-t-transparent"></div>
        <p className="text-sm font-medium text-slate-400">Загрузка ИС «ТеатPRO»...</p>
      </div>
    </div>
  );
}
