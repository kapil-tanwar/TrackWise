'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AppShell } from '@/components/app-shell';
import { PageHeader } from '@/components/page-header';
import { EmptyState } from '@/components/empty-state';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  ArrowDownLeft,
  ArrowUpRight,
  ReceiptText,
  Loader2,
} from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { PageLoading } from '@/components/loading';
import { cn } from '@/lib/utils';

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'income', label: 'Income' },
  { value: 'expense', label: 'Expenses' },
];

export default function TransactionsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  useEffect(() => {
    if (session) {
      fetchTransactions();
    }
  }, [session]);

  const fetchTransactions = async () => {
    try {
      const response = await fetch('/api/transactions');
      const data = await response.json();
      setTransactions(data);
    } catch (error) {
      console.error('Error fetching transactions:', error);
      toast.error('Failed to fetch transactions');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    setDeleting(true);
    // Optimistically remove from UI immediately
    const prevTransactions = transactions;
    setTransactions(prev => prev.filter(t => t._id !== id));
    setPendingDelete(null);

    try {
      const response = await fetch(`/api/transactions/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        toast.success('Transaction deleted');
      } else {
        // Rollback if failed
        setTransactions(prevTransactions);
        toast.error('Failed to delete transaction');
      }
    } catch (error) {
      console.error('Error deleting transaction:', error);
      setTransactions(prevTransactions);
      toast.error('Failed to delete transaction');
    } finally {
      setDeleting(false);
    }
  };

  const filteredTransactions = transactions.filter(transaction => {
    const matchesSearch = transaction.notes?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         transaction.category?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterType === 'all' || transaction.type === filterType;
    return matchesSearch && matchesFilter;
  });

  if (status === 'loading') {
    return <PageLoading text="Loading transactions…" />;
  }

  if (!session) {
    return null;
  }

  return (
    <AppShell>
      <PageHeader
        title="Transactions"
        description="Everything that came in and went out."
        actions={
          <Button asChild>
            <Link href="/transactions/new">
              <Plus />
              Add transaction
            </Link>
          </Button>
        }
      />

      <div className="rise mb-4 flex flex-col gap-3 sm:flex-row sm:items-center" style={{ '--i': 1 }}>
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-subtle-foreground" />
          <Input
            placeholder="Search by category or note"
            aria-label="Search transactions"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <div role="group" aria-label="Filter by type" className="inline-flex shrink-0 rounded-lg border bg-surface p-1">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => setFilterType(f.value)}
              aria-pressed={filterType === f.value}
              className={cn(
                'h-8 flex-1 rounded-md px-3.5 text-[0.8125rem] font-medium sm:flex-none',
                filterType === f.value
                  ? 'bg-raised text-foreground shadow-[var(--highlight),var(--shadow-1)] ring-1 ring-border'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <Card className="rise gap-0 overflow-hidden py-0" style={{ '--i': 2 }}>
        <div className="flex items-center justify-between border-b px-5 py-3.5">
          <h2 className="text-sm font-semibold">History</h2>
          <span className="num text-xs text-muted-foreground" aria-live="polite">
            {loading ? 'Loading…' : `${filteredTransactions.length} ${filteredTransactions.length === 1 ? 'transaction' : 'transactions'}`}
          </span>
        </div>
        <CardContent className="p-0">
          {loading ? (
            <ul className="divide-y" aria-busy="true">
              {[...Array(6)].map((_, i) => (
                <li key={i} className="flex items-center gap-4 px-5 py-4">
                  <Skeleton className="size-9 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-3.5 w-32" />
                    <Skeleton className="h-3 w-20" />
                  </div>
                  <Skeleton className="h-4 w-20" />
                </li>
              ))}
            </ul>
          ) : filteredTransactions.length === 0 ? (
            <EmptyState
              icon={ReceiptText}
              title={transactions.length === 0 ? 'No transactions yet' : 'Nothing matches your filters'}
              description={
                transactions.length === 0
                  ? 'Add your first income or expense to start building your history.'
                  : 'Try a different search term or switch the type filter.'
              }
              action={
                transactions.length === 0 ? (
                  <Button asChild>
                    <Link href="/transactions/new">Add your first transaction</Link>
                  </Button>
                ) : null
              }
            />
          ) : (
            <ul className="divide-y">
              {filteredTransactions.map((transaction) => {
                const isIncome = transaction.type === 'income';
                return (
                  <li
                    key={transaction._id}
                    className="group flex items-center gap-3 px-4 py-3.5 hover:bg-muted/50 sm:gap-4 sm:px-5"
                  >
                    <span
                      className={cn(
                        'flex size-9 shrink-0 items-center justify-center rounded-full',
                        isIncome ? 'bg-income-soft text-income' : 'bg-expense-soft text-expense'
                      )}
                    >
                      {isIncome ? <ArrowDownLeft className="size-4" /> : <ArrowUpRight className="size-4" />}
                      <span className="sr-only">{isIncome ? 'Income' : 'Expense'}</span>
                    </span>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{transaction.category}</p>
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">
                        {new Date(transaction.date).toLocaleDateString()}
                        {transaction.notes ? ` · ${transaction.notes}` : ''}
                      </p>
                    </div>

                    <div className={cn('num shrink-0 text-sm font-semibold sm:text-base', isIncome ? 'text-income' : 'text-expense')}>
                      {isIncome ? '+' : '−'}₹{transaction.amount.toLocaleString()}
                    </div>

                    <div className="flex shrink-0 gap-0.5 sm:opacity-0 sm:transition-opacity sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
                      <Button asChild variant="ghost" size="icon" className="size-8">
                        <Link href={`/transactions/${transaction._id}/edit`} aria-label={`Edit ${transaction.category} transaction`}>
                          <Pencil />
                        </Link>
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-8 hover:bg-expense-soft hover:text-expense"
                        onClick={() => setPendingDelete(transaction)}
                        aria-label={`Delete ${transaction.category} transaction`}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!pendingDelete} onOpenChange={(open) => !open && !deleting && setPendingDelete(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete this transaction?</DialogTitle>
            <DialogDescription>
              {pendingDelete
                ? `${pendingDelete.category} · ${pendingDelete.type === 'income' ? '+' : '−'}₹${pendingDelete.amount.toLocaleString()} will be removed permanently.`
                : ''}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPendingDelete(null)} disabled={deleting}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={() => handleDelete(pendingDelete._id)} disabled={deleting}>
              {deleting && <Loader2 className="animate-spin" />}
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
