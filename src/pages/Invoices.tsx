import { useState } from 'react';
import { useAccountingStore } from '../store';
import { Plus, Edit, Trash2, Eye, FileText } from 'lucide-react';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';
import toast from 'react-hot-toast';

export default function Invoices() {
  const { invoices, deleteInvoice } = useAccountingStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<any>(null);

  const handleAddInvoice = () => {
    setEditingInvoice(null);
    setIsModalOpen(true);
  };

  const handleEditInvoice = (invoice: any) => {
    setEditingInvoice(invoice);
    setIsModalOpen(true);
  };

  const handleDeleteInvoice = (id: string) => {
    if (window.confirm('هل أنت متأكد من حذف هذه الفاتورة؟')) {
      deleteInvoice(id);
      toast.success('تم حذف الفاتورة بنجاح');
    }
  };

  const getStatusColor = (status: string) => {
    const colors = {
      draft: 'bg-gray-100 text-gray-800',
      sent: 'bg-blue-100 text-blue-800',
      paid: 'bg-success-100 text-success-800',
      overdue: 'bg-danger-100 text-danger-800',
      cancelled: 'bg-red-100 text-red-800'
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getStatusName = (status: string) => {
    const names = {
      draft: 'مسودة',
      sent: 'مرسلة',
      paid: 'مدفوعة',
      overdue: 'متأخرة',
      cancelled: 'ملغية'
    };
    return names[status as keyof typeof names] || status;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">الفواتير</h1>
          <p className="text-gray-600 mt-2">
            إدارة فواتير العملاء
          </p>
        </div>
        <button
          onClick={handleAddInvoice}
          className="btn-primary flex items-center space-x-2 space-x-reverse"
        >
          <Plus className="h-5 w-5" />
          <span>إنشاء فاتورة</span>
        </button>
      </div>

      {/* ملخص الفواتير */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { status: 'draft', label: 'مسودات', color: 'bg-gray-500' },
          { status: 'sent', label: 'مرسلة', color: 'bg-blue-500' },
          { status: 'paid', label: 'مدفوعة', color: 'bg-success-500' },
          { status: 'overdue', label: 'متأخرة', color: 'bg-danger-500' }
        ].map(({ status, label, color }) => {
          const count = invoices.filter(inv => inv.status === status).length;
          const total = invoices
            .filter(inv => inv.status === status)
            .reduce((sum, inv) => sum + inv.total, 0);
          
          return (
            <div key={status} className="card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{label}</p>
                  <p className="text-2xl font-bold text-gray-900">{count}</p>
                  <p className="text-sm text-gray-500">{total.toLocaleString()} ريال</p>
                </div>
                <div className={`p-3 rounded-full ${color}`}>
                  <FileText className="h-6 w-6 text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* جدول الفواتير */}
      <div className="card">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-header">رقم الفاتورة</th>
                <th className="table-header">التاريخ</th>
                <th className="table-header">العميل</th>
                <th className="table-header">المبلغ</th>
                <th className="table-header">الحالة</th>
                <th className="table-header">تاريخ الاستحقاق</th>
                <th className="table-header">الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {invoices.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-gray-500">
                    لا توجد فواتير متاحة
                  </td>
                </tr>
              ) : (
                invoices.map((invoice) => (
                  <tr key={invoice.id} className="hover:bg-gray-50">
                    <td className="table-cell font-medium">
                      {invoice.number}
                    </td>
                    <td className="table-cell">
                      {format(new Date(invoice.date), 'dd/MM/yyyy', { locale: ar })}
                    </td>
                    <td className="table-cell">
                      {invoice.customerName}
                    </td>
                    <td className="table-cell font-bold">
                      {invoice.total.toLocaleString()} ريال
                    </td>
                    <td className="table-cell">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(invoice.status)}`}>
                        {getStatusName(invoice.status)}
                      </span>
                    </td>
                    <td className="table-cell">
                      {format(new Date(invoice.dueDate), 'dd/MM/yyyy', { locale: ar })}
                    </td>
                    <td className="table-cell">
                      <div className="flex items-center space-x-2 space-x-reverse">
                        <button
                          onClick={() => handleEditInvoice(invoice)}
                          className="p-1 text-blue-600 hover:text-blue-800 transition-colors"
                          title="تعديل"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteInvoice(invoice.id)}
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

      {isModalOpen && (
        <InvoiceModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          invoice={editingInvoice}
        />
      )}
    </div>
  );
}

function InvoiceModal({ isOpen, onClose, invoice }: any) {
  const { addInvoice, updateInvoice, customers } = useAccountingStore();
  
  const [formData, setFormData] = useState({
    number: '',
    date: '',
    dueDate: '',
    customerId: '',
    status: 'draft',
    items: [{ description: '', quantity: 1, unitPrice: 0, total: 0 }],
    notes: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.number || !formData.customerId) {
      toast.error('يرجى ملء جميع الحقول المطلوبة');
      return;
    }

    const customer = customers.find(c => c.id === formData.customerId);
    const subtotal = formData.items.reduce((sum, item) => sum + item.total, 0);
    const tax = subtotal * 0.15; // 15% ضريبة
    const total = subtotal + tax;

    const invoiceData = {
      number: formData.number,
      date: formData.date,
      dueDate: formData.dueDate,
      customerId: formData.customerId,
      customerName: customer?.name || '',
      items: formData.items,
      subtotal,
      tax,
      total,
      status: formData.status,
      notes: formData.notes || undefined
    };

    if (invoice) {
      updateInvoice(invoice.id, invoiceData);
      toast.success('تم تحديث الفاتورة بنجاح');
    } else {
      addInvoice(invoiceData);
      toast.success('تم إنشاء الفاتورة بنجاح');
    }

    onClose();
  };

  const updateItem = (index: number, field: string, value: any) => {
    const newItems = [...formData.items];
    newItems[index] = { ...newItems[index], [field]: value };
    
    // حساب المجموع
    if (field === 'quantity' || field === 'unitPrice') {
      newItems[index].total = newItems[index].quantity * newItems[index].unitPrice;
    }
    
    setFormData({ ...formData, items: newItems });
  };

  const addItem = () => {
    setFormData({
      ...formData,
      items: [...formData.items, { description: '', quantity: 1, unitPrice: 0, total: 0 }]
    });
  };

  const removeItem = (index: number) => {
    if (formData.items.length > 1) {
      const newItems = formData.items.filter((_, i) => i !== index);
      setFormData({ ...formData, items: newItems });
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            {invoice ? 'تعديل الفاتورة' : 'إنشاء فاتورة جديدة'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                رقم الفاتورة *
              </label>
              <input
                type="text"
                value={formData.number}
                onChange={(e) => setFormData({ ...formData, number: e.target.value })}
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                تاريخ الفاتورة *
              </label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                تاريخ الاستحقاق *
              </label>
              <input
                type="date"
                value={formData.dueDate}
                onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                className="input-field"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                العميل *
              </label>
              <select
                value={formData.customerId}
                onChange={(e) => setFormData({ ...formData, customerId: e.target.value })}
                className="input-field"
                required
              >
                <option value="">اختر العميل</option>
                {customers.filter(c => c.isActive).map(customer => (
                  <option key={customer.id} value={customer.id}>
                    {customer.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                الحالة
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="input-field"
              >
                <option value="draft">مسودة</option>
                <option value="sent">مرسلة</option>
                <option value="paid">مدفوعة</option>
                <option value="overdue">متأخرة</option>
                <option value="cancelled">ملغية</option>
              </select>
            </div>
          </div>

          {/* العناصر */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-900">عناصر الفاتورة</h3>
              <button
                type="button"
                onClick={addItem}
                className="btn-secondary text-sm"
              >
                إضافة عنصر
              </button>
            </div>

            <div className="space-y-3">
              {formData.items.map((item, index) => (
                <div key={index} className="grid grid-cols-12 gap-2 items-center">
                  <div className="col-span-5">
                    <input
                      type="text"
                      placeholder="وصف العنصر"
                      value={item.description}
                      onChange={(e) => updateItem(index, 'description', e.target.value)}
                      className="input-field"
                    />
                  </div>
                  <div className="col-span-2">
                    <input
                      type="number"
                      placeholder="الكمية"
                      value={item.quantity}
                      onChange={(e) => updateItem(index, 'quantity', parseInt(e.target.value) || 0)}
                      className="input-field"
                    />
                  </div>
                  <div className="col-span-2">
                    <input
                      type="number"
                      step="0.01"
                      placeholder="السعر"
                      value={item.unitPrice}
                      onChange={(e) => updateItem(index, 'unitPrice', parseFloat(e.target.value) || 0)}
                      className="input-field"
                    />
                  </div>
                  <div className="col-span-2">
                    <input
                      type="number"
                      step="0.01"
                      placeholder="المجموع"
                      value={item.total}
                      readOnly
                      className="input-field bg-gray-50"
                    />
                  </div>
                  <div className="col-span-1">
                    <button
                      type="button"
                      onClick={() => removeItem(index)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              الملاحظات
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={3}
              className="input-field resize-none"
            />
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
              {invoice ? 'تحديث' : 'إنشاء'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}