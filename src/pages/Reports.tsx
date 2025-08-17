import { useState } from 'react';
import { useAccountingStore } from '../store';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  DollarSign,
  Download,
  Calendar
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  BarChart, 
  Bar,
  PieChart,
  Pie,
  Cell
} from 'recharts';

export default function Reports() {
  const { transactions, categories, getTransactionsByDateRange } = useAccountingStore();
  const [dateRange, setDateRange] = useState('month');
  const [startDate, setStartDate] = useState(format(new Date().setDate(1), 'yyyy-MM-dd'));
  const [endDate, setEndDate] = useState(format(new Date(), 'yyyy-MM-dd'));

  const filteredTransactions = getTransactionsByDateRange(startDate, endDate);

  const totalRevenue = filteredTransactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = filteredTransactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const netProfit = totalRevenue - totalExpenses;
  const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;

  // تحضير بيانات الرسم البياني الشهري
  const monthlyData = Array.from({ length: 12 }, (_, i) => {
    const month = format(new Date(2024, i, 1), 'MMM', { locale: ar });
    const monthStart = format(new Date(2024, i, 1), 'yyyy-MM-dd');
    const monthEnd = format(new Date(2024, i + 1, 0), 'yyyy-MM-dd');
    const monthTransactions = getTransactionsByDateRange(monthStart, monthEnd);
    
    const revenue = monthTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const expenses = monthTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    return {
      month,
      revenue,
      expenses,
      profit: revenue - expenses
    };
  });

  // تحضير بيانات الفئات
  const categoryData = categories
    .filter(cat => cat.isActive)
    .map(cat => {
      const categoryTransactions = filteredTransactions.filter(t => t.category === cat.id);
      const total = categoryTransactions.reduce((sum, t) => sum + t.amount, 0);
      return {
        name: cat.name,
        value: total,
        color: cat.color,
        type: cat.type
      };
    })
    .filter(item => item.value > 0);

  const incomeCategories = categoryData.filter(item => item.type === 'income');
  const expenseCategories = categoryData.filter(item => item.type === 'expense');

  const handleDateRangeChange = (range: string) => {
    setDateRange(range);
    const today = new Date();
    
    switch (range) {
      case 'week':
        const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
        setStartDate(format(weekAgo, 'yyyy-MM-dd'));
        setEndDate(format(today, 'yyyy-MM-dd'));
        break;
      case 'month':
        setStartDate(format(new Date(today.getFullYear(), today.getMonth(), 1), 'yyyy-MM-dd'));
        setEndDate(format(today, 'yyyy-MM-dd'));
        break;
      case 'quarter':
        const quarterStart = new Date(today.getFullYear(), Math.floor(today.getMonth() / 3) * 3, 1);
        setStartDate(format(quarterStart, 'yyyy-MM-dd'));
        setEndDate(format(today, 'yyyy-MM-dd'));
        break;
      case 'year':
        setStartDate(format(new Date(today.getFullYear(), 0, 1), 'yyyy-MM-dd'));
        setEndDate(format(today, 'yyyy-MM-dd'));
        break;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">التقارير المالية</h1>
          <p className="text-gray-600 mt-2">
            تحليل شامل للأداء المالي
          </p>
        </div>
        <button className="btn-secondary flex items-center space-x-2 space-x-reverse">
          <Download className="h-5 w-5" />
          <span>تصدير التقرير</span>
        </button>
      </div>

      {/* فلاتر التاريخ */}
      <div className="card">
        <div className="flex items-center space-x-4 space-x-reverse">
          <div className="flex items-center space-x-2 space-x-reverse">
            <Calendar className="h-5 w-5 text-gray-500" />
            <span className="text-sm font-medium text-gray-700">الفترة الزمنية:</span>
          </div>
          
          <div className="flex space-x-2 space-x-reverse">
            {[
              { value: 'week', label: 'أسبوع' },
              { value: 'month', label: 'شهر' },
              { value: 'quarter', label: 'ربع سنة' },
              { value: 'year', label: 'سنة' },
              { value: 'custom', label: 'مخصص' }
            ].map(({ value, label }) => (
              <button
                key={value}
                onClick={() => handleDateRangeChange(value)}
                className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                  dateRange === value
                    ? 'bg-primary-100 text-primary-700'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {dateRange === 'custom' && (
            <div className="flex items-center space-x-2 space-x-reverse">
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="input-field text-sm"
              />
              <span className="text-gray-500">إلى</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="input-field text-sm"
              />
            </div>
          )}
        </div>
      </div>

      {/* ملخص الأداء */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">إجمالي الإيرادات</p>
              <p className="text-2xl font-bold text-success-600">
                {totalRevenue.toLocaleString()} ريال
              </p>
            </div>
            <div className="p-3 rounded-full bg-success-500">
              <TrendingUp className="h-6 w-6 text-white" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">إجمالي المصروفات</p>
              <p className="text-2xl font-bold text-danger-600">
                {totalExpenses.toLocaleString()} ريال
              </p>
            </div>
            <div className="p-3 rounded-full bg-danger-500">
              <TrendingDown className="h-6 w-6 text-white" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">صافي الربح</p>
              <p className={`text-2xl font-bold ${
                netProfit >= 0 ? 'text-success-600' : 'text-danger-600'
              }`}>
                {netProfit.toLocaleString()} ريال
              </p>
            </div>
            <div className="p-3 rounded-full bg-primary-500">
              <DollarSign className="h-6 w-6 text-white" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">هامش الربح</p>
              <p className={`text-2xl font-bold ${
                profitMargin >= 0 ? 'text-success-600' : 'text-danger-600'
              }`}>
                {profitMargin.toFixed(1)}%
              </p>
            </div>
            <div className="p-3 rounded-full bg-blue-500">
              <BarChart3 className="h-6 w-6 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* الرسوم البيانية */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* رسم بياني خطي للأداء الشهري */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">الأداء الشهري</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip 
                formatter={(value: number) => [`${value.toLocaleString()} ريال`, '']}
                labelFormatter={(label) => `شهر ${label}`}
              />
              <Line 
                type="monotone" 
                dataKey="revenue" 
                stroke="#10B981" 
                strokeWidth={2}
                name="الإيرادات"
              />
              <Line 
                type="monotone" 
                dataKey="expenses" 
                stroke="#EF4444" 
                strokeWidth={2}
                name="المصروفات"
              />
              <Line 
                type="monotone" 
                dataKey="profit" 
                stroke="#3B82F6" 
                strokeWidth={2}
                name="الربح"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* رسم بياني شريطي للمقارنة */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">مقارنة الإيرادات والمصروفات</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip 
                formatter={(value: number) => [`${value.toLocaleString()} ريال`, '']}
                labelFormatter={(label) => `شهر ${label}`}
              />
              <Bar dataKey="revenue" fill="#10B981" name="الإيرادات" />
              <Bar dataKey="expenses" fill="#EF4444" name="المصروفات" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* رسوم بيانية دائرية للفئات */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* فئات الإيرادات */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">توزيع الإيرادات حسب الفئة</h3>
          {incomeCategories.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={incomeCategories}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {incomeCategories.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value: number) => [`${value.toLocaleString()} ريال`, '']}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-64 text-gray-500">
              لا توجد إيرادات في هذه الفترة
            </div>
          )}
        </div>

        {/* فئات المصروفات */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">توزيع المصروفات حسب الفئة</h3>
          {expenseCategories.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={expenseCategories}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {expenseCategories.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value: number) => [`${value.toLocaleString()} ريال`, '']}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-64 text-gray-500">
              لا توجد مصروفات في هذه الفترة
            </div>
          )}
        </div>
      </div>

      {/* جدول تفصيلي */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">التفاصيل حسب الفئة</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-header">الفئة</th>
                <th className="table-header">النوع</th>
                <th className="table-header">المبلغ</th>
                <th className="table-header">النسبة المئوية</th>
              </tr>
            </thead>
            <tbody>
              {categoryData.map((category) => (
                <tr key={category.name} className="hover:bg-gray-50">
                  <td className="table-cell">
                    <div className="flex items-center space-x-2 space-x-reverse">
                      <div 
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: category.color }}
                      />
                      <span>{category.name}</span>
                    </div>
                  </td>
                  <td className="table-cell">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      category.type === 'income' 
                        ? 'bg-success-100 text-success-800' 
                        : 'bg-danger-100 text-danger-800'
                    }`}>
                      {category.type === 'income' ? 'إيراد' : 'مصروف'}
                    </span>
                  </td>
                  <td className="table-cell font-bold">
                    {category.value.toLocaleString()} ريال
                  </td>
                  <td className="table-cell">
                    {((category.value / (category.type === 'income' ? totalRevenue : totalExpenses)) * 100).toFixed(1)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}