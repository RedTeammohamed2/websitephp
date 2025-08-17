import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';
import type { 
  Transaction, 
  Account, 
  Category, 
  Customer, 
  Supplier, 
  Invoice, 
  DashboardStats 
} from '../types';

interface AccountingStore {
  // State
  transactions: Transaction[];
  accounts: Account[];
  categories: Category[];
  customers: Customer[];
  suppliers: Supplier[];
  invoices: Invoice[];
  
  // Actions
  addTransaction: (transaction: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateTransaction: (id: string, transaction: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;
  
  addAccount: (account: Omit<Account, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateAccount: (id: string, account: Partial<Account>) => void;
  deleteAccount: (id: string) => void;
  
  addCategory: (category: Omit<Category, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateCategory: (id: string, category: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
  
  addCustomer: (customer: Omit<Customer, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateCustomer: (id: string, customer: Partial<Customer>) => void;
  deleteCustomer: (id: string) => void;
  
  addSupplier: (supplier: Omit<Supplier, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateSupplier: (id: string, supplier: Partial<Supplier>) => void;
  deleteSupplier: (id: string) => void;
  
  addInvoice: (invoice: Omit<Invoice, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateInvoice: (id: string, invoice: Partial<Invoice>) => void;
  deleteInvoice: (id: string) => void;
  
  // Computed
  getDashboardStats: () => DashboardStats;
  getTransactionsByDateRange: (startDate: string, endDate: string) => Transaction[];
  getAccountBalance: (accountId: string) => number;
}

const now = format(new Date(), 'yyyy-MM-dd HH:mm:ss');

export const useAccountingStore = create<AccountingStore>()(
  persist(
    (set, get) => ({
      // Initial State
      transactions: [],
      accounts: [
        {
          id: uuidv4(),
          name: 'البنك الرئيسي',
          type: 'asset',
          balance: 0,
          currency: 'SAR',
          description: 'الحساب البنكي الرئيسي',
          isActive: true,
          createdAt: now,
          updatedAt: now,
        },
        {
          id: uuidv4(),
          name: 'الصندوق',
          type: 'asset',
          balance: 0,
          currency: 'SAR',
          description: 'صندوق النقد',
          isActive: true,
          createdAt: now,
          updatedAt: now,
        }
      ],
      categories: [
        {
          id: uuidv4(),
          name: 'المبيعات',
          type: 'income',
          color: '#10B981',
          isActive: true,
          createdAt: now,
          updatedAt: now,
        },
        {
          id: uuidv4(),
          name: 'الخدمات',
          type: 'income',
          color: '#3B82F6',
          isActive: true,
          createdAt: now,
          updatedAt: now,
        },
        {
          id: uuidv4(),
          name: 'الرواتب',
          type: 'expense',
          color: '#EF4444',
          isActive: true,
          createdAt: now,
          updatedAt: now,
        },
        {
          id: uuidv4(),
          name: 'الإيجار',
          type: 'expense',
          color: '#F59E0B',
          isActive: true,
          createdAt: now,
          updatedAt: now,
        },
        {
          id: uuidv4(),
          name: 'المرافق',
          type: 'expense',
          color: '#8B5CF6',
          isActive: true,
          createdAt: now,
          updatedAt: now,
        }
      ],
      customers: [],
      suppliers: [],
      invoices: [],

      // Actions
      addTransaction: (transaction) => {
        const newTransaction: Transaction = {
          ...transaction,
          id: uuidv4(),
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({
          transactions: [newTransaction, ...state.transactions],
        }));
      },

      updateTransaction: (id, transaction) => {
        set((state) => ({
          transactions: state.transactions.map((t) =>
            t.id === id ? { ...t, ...transaction, updatedAt: now } : t
          ),
        }));
      },

      deleteTransaction: (id) => {
        set((state) => ({
          transactions: state.transactions.filter((t) => t.id !== id),
        }));
      },

      addAccount: (account) => {
        const newAccount: Account = {
          ...account,
          id: uuidv4(),
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({
          accounts: [...state.accounts, newAccount],
        }));
      },

      updateAccount: (id, account) => {
        set((state) => ({
          accounts: state.accounts.map((a) =>
            a.id === id ? { ...a, ...account, updatedAt: now } : a
          ),
        }));
      },

      deleteAccount: (id) => {
        set((state) => ({
          accounts: state.accounts.filter((a) => a.id !== id),
        }));
      },

      addCategory: (category) => {
        const newCategory: Category = {
          ...category,
          id: uuidv4(),
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({
          categories: [...state.categories, newCategory],
        }));
      },

      updateCategory: (id, category) => {
        set((state) => ({
          categories: state.categories.map((c) =>
            c.id === id ? { ...c, ...category, updatedAt: now } : c
          ),
        }));
      },

      deleteCategory: (id) => {
        set((state) => ({
          categories: state.categories.filter((c) => c.id !== id),
        }));
      },

      addCustomer: (customer) => {
        const newCustomer: Customer = {
          ...customer,
          id: uuidv4(),
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({
          customers: [...state.customers, newCustomer],
        }));
      },

      updateCustomer: (id, customer) => {
        set((state) => ({
          customers: state.customers.map((c) =>
            c.id === id ? { ...c, ...customer, updatedAt: now } : c
          ),
        }));
      },

      deleteCustomer: (id) => {
        set((state) => ({
          customers: state.customers.filter((c) => c.id !== id),
        }));
      },

      addSupplier: (supplier) => {
        const newSupplier: Supplier = {
          ...supplier,
          id: uuidv4(),
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({
          suppliers: [...state.suppliers, newSupplier],
        }));
      },

      updateSupplier: (id, supplier) => {
        set((state) => ({
          suppliers: state.suppliers.map((s) =>
            s.id === id ? { ...s, ...supplier, updatedAt: now } : s
          ),
        }));
      },

      deleteSupplier: (id) => {
        set((state) => ({
          suppliers: state.suppliers.filter((s) => s.id !== id),
        }));
      },

      addInvoice: (invoice) => {
        const newInvoice: Invoice = {
          ...invoice,
          id: uuidv4(),
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({
          invoices: [newInvoice, ...state.invoices],
        }));
      },

      updateInvoice: (id, invoice) => {
        set((state) => ({
          invoices: state.invoices.map((i) =>
            i.id === id ? { ...i, ...invoice, updatedAt: now } : i
          ),
        }));
      },

      deleteInvoice: (id) => {
        set((state) => ({
          invoices: state.invoices.filter((i) => i.id !== id),
        }));
      },

      // Computed
      getDashboardStats: () => {
        const state = get();
        const currentMonth = format(new Date(), 'yyyy-MM');
        const monthTransactions = state.transactions.filter(t => 
          t.date.startsWith(currentMonth)
        );

        const totalRevenue = monthTransactions
          .filter(t => t.type === 'income')
          .reduce((sum, t) => sum + t.amount, 0);

        const totalExpenses = monthTransactions
          .filter(t => t.type === 'expense')
          .reduce((sum, t) => sum + t.amount, 0);

        const netProfit = totalRevenue - totalExpenses;
        const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;

        const pendingInvoices = state.invoices.filter(i => i.status === 'sent').length;
        const overdueInvoices = state.invoices.filter(i => i.status === 'overdue').length;

        return {
          totalRevenue,
          totalExpenses,
          netProfit,
          profitMargin,
          totalCustomers: state.customers.length,
          totalSuppliers: state.suppliers.length,
          pendingInvoices,
          overdueInvoices,
        };
      },

      getTransactionsByDateRange: (startDate, endDate) => {
        const state = get();
        return state.transactions.filter(t => 
          t.date >= startDate && t.date <= endDate
        );
      },

      getAccountBalance: (accountId) => {
        const state = get();
        const account = state.accounts.find(a => a.id === accountId);
        if (!account) return 0;

        const transactions = state.transactions.filter(t => t.account === accountId);
        const balance = transactions.reduce((sum, t) => {
          if (t.type === 'income') return sum + t.amount;
          return sum - t.amount;
        }, account.balance);

        return balance;
      },
    }),
    {
      name: 'accounting-store',
    }
  )
);