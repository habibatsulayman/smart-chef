import HistoryClient from '../components/history-client';

import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Recipe History',
  description: 'View, revisit and manage the recipes you have generated with Smart Chef.',
};

export default function HistoryPage() {
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black py-8">
      <HistoryClient />
    </div>
  );
}
