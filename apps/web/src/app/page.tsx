import { getCurrentUser } from '@/lib/auth';
import { redirect } from 'next/navigation';
import AuthPage from '@/components/AuthPage';
import HomePage from '@/components/HomePage';

export default async function Home() {
  const user = await getCurrentUser();
  
  if (!user) {
    return <AuthPage />;
  }
  
  return <HomePage user={user} />;
}
