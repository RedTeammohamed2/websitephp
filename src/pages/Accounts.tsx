import { useState } from 'react';
import { useAccountingStore } from '../store';
import { Plus, Edit, Trash2, Eye, X } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Accounts() {
  const { accounts, deleteAccount, getAccountBalance } = useAccountingStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<any>(null);

  const handleAddAccount = () => {
    setEditingAccount(null);
    setIsModalOpen(true);
  };

  const handleEditAccount = (account: any) => {
    setEditingAccount(account);
    setIsModalOpen(true);
  };

  const handleDeleteAccount = (id: string) => {
    if (window.confirm('هل أنت متأكد من حذف هذا الحساب؟')) {
      deleteAccount(id);
      toast.success('تم حذف الحساب بنجاح');
    }
  };

  const getAccountTypeName = (type: string) => {
    const types = {
      asset: 'أصول',
      liability: 'خصوم',
      equity: 'حقوق ملكية',
      revenue: 'إيرادات',
      expense: 'مصروفات'
    };
    return types[type as keyof typeof types] || type;
  };

  const getAccountTypeColor = (type: string) => {
    const colors = {
      asset: 'bg-blue-100 text-blue-800',
      liability: 'bg-red-100 text-red-800',
      equity: 'bg-green-100 text-green-800',
      revenue: 'bg-purple-100 text-purple-800',
      expense: 'bg-orange-100 text-orange-800'
    };
    return colors[type as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">الحسابات</h1>
          <p className="text-gray-600 mt-2">
            إدارة الحسابات المالية
          </p>
        </div>
        <button
          onClick={handleAddAccount}
          className="btn-primary flex items-center space-x-2 space-x-reverse"
        >
          <Plus className="h-5 w-5" />
          <span>إضافة حساب</span>
        </button>
      </div>

      {/* ملخص الحسابات */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {['asset', 'liability', 'equity', 'revenue'].map(type => {
          const typeAccounts = accounts.filter(acc => acc.type === type);
          const totalBalance = typeAccounts.reduce((sum, acc) => sum + getAccountBalance(acc.id), 0);
          
          return (
            <div key={type} className="card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{getAccountTypeName(type)}</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {totalBalance.toLocaleString()} ريال
                  </p>
                  <p className="text-sm text-gray-500">{typeAccounts.length} حساب</p>
                </div>
                <div className={`p-3 rounded-full ${getAccountTypeColor(type).split(' ')[0]}`}>
                  <div className={`w-6 h-6 rounded-full ${getAccountTypeColor(type).split(' ')[1]}`} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* جدول الحسابات */}
      <div className="card">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-header">اسم الحساب</th>
                <th className="table-header">النوع</th>
                <th className="table-header">الرصيد</th>
                <th className="table-header">العملة</th>
                <th className="table-header">الحالة</th>
                <th className="table-header">الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {accounts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-gray-500">
                    لا توجد حسابات متاحة
                  </td>
                </tr>
              ) : (
                accounts.map((account) => (
                  <tr key={account.id} className="hover:bg-gray-50">
                    <td className="table-cell">
                      <div>
                        <p className="font-medium text-gray-900">{account.name}</p>
                        {account.description && (
                          <p className="text-sm text-gray-500">{account.description}</p>
                        )}
                      </div>
                    </td>
                    <td className="table-cell">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getAccountTypeColor(account.type)}`}>
                        {getAccountTypeName(account.type)}
                      </span>
                    </td>
                    <td className="table-cell">
                      <span className={`font-bold ${
                        getAccountBalance(account.id) >= 0 ? 'text-success-600' : 'text-danger-600'
                      }`}>
                        {getAccountBalance(account.id).toLocaleString()} ريال
                      </span>
                    </td>
                    <td className="table-cell">
                      {account.currency}
                    </td>
                    <td className="table-cell">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        account.isActive 
                          ? 'bg-success-100 text-success-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {account.isActive ? 'نشط' : 'غير نشط'}
                      </span>
                    </td>
                    <td className="table-cell">
                      <div className="flex items-center space-x-2 space-x-reverse">
                        <button
                          onClick={() => handleEditAccount(account)}
                          className="p-1 text-blue-600 hover:text-blue-800 transition-colors"
                          title="تعديل"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteAccount(account.id)}
                          className="p-1 text-red-600 hover:text-red-800 transition-colors"
                          title="حذف"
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
      </div>

      {/* Modal إضافة/تعديل الحساب */}
      {isModalOpen && (
        <AccountModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          account={editingAccount}
        />
      )}
    </div>
  );
}

// مكون Modal للحسابات
function AccountModal({ isOpen, onClose, account }: any) {
  const { addAccount, updateAccount } = useAccountingStore();
  
  const [formData, setFormData] = useState({
    name: '',
    type: 'asset' as any,
    balance: '',
    currency: 'SAR',
    description: '',
    isActive: true
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name) {
      toast.error('يرجى إدخال اسم الحساب');
      return;
    }

    const accountData = {
      name: formData.name,
      type: formData.type,
      balance: parseFloat(formData.balance) || 0,
      currency: formData.currency,
      description: formData.description || undefined,
      isActive: formData.isActive
    };

    if (account) {
      updateAccount(account.id, accountData);
      toast.success('تم تحديث الحساب بنجاح');
    } else {
      addAccount(accountData);
      toast.success('تم إضافة الحساب بنجاح');
    }

    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            {account ? 'تعديل الحساب' : 'إضافة حساب جديد'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              اسم الحساب *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              نوع الحساب *
            </label>
            <select
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              className="input-field"
              required
            >
              <option value="asset">أصول</option>
              <option value="liability">خصوم</option>
              <option value="equity">حقوق ملكية</option>
              <option value="revenue">إيرادات</option>
              <option value="expense">مصروفات</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              الرصيد الافتتاحي
            </label>
            <input
              type="number"
              step="0.01"
              value={formData.balance}
              onChange={(e) => setFormData({ ...formData, balance: e.target.value })}
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              العملة
            </label>
            <select
              value={formData.currency}
              onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
              className="input-field"
            >
              <option value="SAR">ريال سعودي</option>
              <option value="USD">دولار أمريكي</option>
              <option value="EUR">يورو</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              الوصف
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
              className="input-field resize-none"
            />
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              id="isActive"
              checked={formData.isActive}
              onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
              className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
            />
            <label htmlFor="isActive" className="mr-2 text-sm text-gray-700">
              حساب نشط
            </label>
          </div>

          <div className="flex items-center justify-end space-x-3 space-x-reverse pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="btn-primary"
            >
              {account ? 'تحديث' : 'إضافة'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}