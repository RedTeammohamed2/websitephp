import { useState } from 'react';
import { useAccountingStore } from '../store';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Search,
  Filter,
  Download
} from 'lucide-react';
import toast from 'react-hot-toast';
import TransactionModal from '../components/TransactionModal';

export default function Transactions() {
  const { transactions, deleteTransaction, categories, accounts } = useAccountingStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');
  const [filterCategory, setFilterCategory] = useState('all');

  const handleAddTransaction = () => {
    setEditingTransaction(null);
    setIsModalOpen(true);
  };

  const handleEditTransaction = (transaction: any) => {
    setEditingTransaction(transaction);
    setIsModalOpen(true);
  };

  const handleDeleteTransaction = (id: string) => {
    if (window.confirm('هل أنت متأكد من حذف هذه المعاملة؟')) {
      deleteTransaction(id);
      toast.success('تم حذف المعاملة بنجاح');
    }
  };

  const filteredTransactions = transactions.filter(transaction => {
    const matchesSearch = transaction.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         transaction.reference?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || transaction.type === filterType;
    const matchesCategory = filterCategory === 'all' || transaction.category === filterCategory;
    
    return matchesSearch && matchesType && matchesCategory;
  });

  const getCategoryName = (categoryId: string) => {
    const category = categories.find(c => c.id === categoryId);
    return category?.name || 'غير محدد';
  };

  const getAccountName = (accountId: string) => {
    const account = accounts.find(a => a.id === accountId);
    return account?.name || 'غير محدد';
  };

  const getCategoryColor = (categoryId: string) => {
    const category = categories.find(c => c.id === categoryId);
    return category?.color || '#6B7280';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">المعاملات</h1>
          <p className="text-gray-600 mt-2">
            إدارة جميع المعاملات المالية
          </p>
        </div>
        <button
          onClick={handleAddTransaction}
          className="btn-primary flex items-center space-x-2 space-x-reverse"
        >
          <Plus className="h-5 w-5" />
          <span>إضافة معاملة</span>
        </button>
      </div>

      {/* فلاتر البحث */}
      <div className="card">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="البحث في المعاملات..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pr-10"
            />
          </div>
          
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as any)}
            className="input-field"
          >
            <option value="all">جميع الأنواع</option>
            <option value="income">إيرادات</option>
            <option value="expense">مصروفات</option>
          </select>

          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="input-field"
          >
            <option value="all">جميع الفئات</option>
            {categories.map(category => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>

          <button className="btn-secondary flex items-center justify-center space-x-2 space-x-reverse">
            <Download className="h-5 w-5" />
            <span>تصدير</span>
          </button>
        </div>
      </div>

      {/* جدول المعاملات */}
      <div className="card">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-header">التاريخ</th>
                <th className="table-header">الوصف</th>
                <th className="table-header">المبلغ</th>
                <th className="table-header">النوع</th>
                <th className="table-header">الفئة</th>
                <th className="table-header">الحساب</th>
                <th className="table-header">المرجع</th>
                <th className="table-header">الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-8 text-gray-500">
                    لا توجد معاملات متاحة
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((transaction) => (
                  <tr key={transaction.id} className="hover:bg-gray-50">
                    <td className="table-cell">
                      {format(new Date(transaction.date), 'dd/MM/yyyy', { locale: ar })}
                    </td>
                    <td className="table-cell font-medium">
                      {transaction.description}
                    </td>
                    <td className="table-cell">
                      <span className={`font-bold ${
                        transaction.type === 'income' ? 'text-success-600' : 'text-danger-600'
                      }`}>
                        {transaction.type === 'income' ? '+' : '-'}
                        {transaction.amount.toLocaleString()} ريال
                      </span>
                    </td>
                    <td className="table-cell">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        transaction.type === 'income' 
                          ? 'bg-success-100 text-success-800' 
                          : 'bg-danger-100 text-danger-800'
                      }`}>
                        {transaction.type === 'income' ? 'إيراد' : 'مصروف'}
                      </span>
                    </td>
                    <td className="table-cell">
                      <div className="flex items-center space-x-2 space-x-reverse">
                        <div 
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: getCategoryColor(transaction.category) }}
                        />
                        <span>{getCategoryName(transaction.category)}</span>
                      </div>
                    </td>
                    <td className="table-cell">
                      {getAccountName(transaction.account)}
                    </td>
                    <td className="table-cell text-gray-500">
                      {transaction.reference || '-'}
                    </td>
                    <td className="table-cell">
                      <div className="flex items-center space-x-2 space-x-reverse">
                        <button
                          onClick={() => handleEditTransaction(transaction)}
                          className="p-1 text-blue-600 hover:text-blue-800 transition-colors"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteTransaction(transaction.id)}
                          className="p-1 text-red-600 hover:text-red-800 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* ملخص الإحصائيات */}
        <div className="mt-6 pt-6 border-t border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <p className="text-sm text-gray-600">إجمالي الإيرادات</p>
              <p className="text-xl font-bold text-success-600">
                {filteredTransactions
                  .filter(t => t.type === 'income')
                  .reduce((sum, t) => sum + t.amount, 0)
                  .toLocaleString()} ريال
              </p>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-600">إجمالي المصروفات</p>
              <p className="text-xl font-bold text-danger-600">
                {filteredTransactions
                  .filter(t => t.type === 'expense')
                  .reduce((sum, t) => sum + t.amount, 0)
                  .toLocaleString()} ريال
              </p>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-600">صافي الربح</p>
              <p className="text-xl font-bold text-primary-600">
                {(filteredTransactions
                  .filter(t => t.type === 'income')
                  .reduce((sum, t) => sum + t.amount, 0) -
                  filteredTransactions
                    .filter(t => t.type === 'expense')
                    .reduce((sum, t) => sum + t.amount, 0))
                  .toLocaleString()} ريال
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Modal إضافة/تعديل المعاملة */}
      <TransactionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        transaction={editingTransaction}
      />
    </div>
  );
}