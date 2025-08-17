import { useAccountingStore } from '../store';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Users, 
  FileText, 
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export default function Dashboard() {
  const stats = useAccountingStore(state => state.getDashboardStats());
  const transactions = useAccountingStore(state => state.transactions);
  const categories = useAccountingStore(state => state.categories);

  // تحضير بيانات الرسم البياني للخط
  const monthlyData = Array.from({ length: 12 }, (_, i) => {
    const month = format(new Date(2024, i, 1), 'MMM', { locale: ar });
    const monthTransactions = transactions.filter(t => 
      t.date.startsWith(`2024-${String(i + 1).padStart(2, '0')}`)
    );
    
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

  // تحضير بيانات الرسم البياني الدائري للفئات
  const categoryData = categories
    .filter(cat => cat.isActive)
    .map(cat => {
      const categoryTransactions = transactions.filter(t => t.category === cat.id);
      const total = categoryTransactions.reduce((sum, t) => sum + t.amount, 0);
      return {
        name: cat.name,
        value: total,
        color: cat.color
      };
    })
    .filter(item => item.value > 0);

  const StatCard = ({ title, value, icon: Icon, trend, trendValue, color }: {
    title: string;
    value: string;
    icon: any;
    trend?: 'up' | 'down';
    trendValue?: string;
    color: string;
  }) => (
    <div className="card">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          {trend && (
            <div className="flex items-center mt-2">
              {trend === 'up' ? (
                <ArrowUpRight className="h-4 w-4 text-success-500" />
              ) : (
                <ArrowDownRight className="h-4 w-4 text-danger-500" />
              )}
              <span className={`text-sm font-medium ${
                trend === 'up' ? 'text-success-500' : 'text-danger-500'
              }`}>
                {trendValue}
              </span>
            </div>
          )}
        </div>
        <div className={`p-3 rounded-full ${color}`}>
          <Icon className="h-6 w-6 text-white" />
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">لوحة التحكم</h1>
        <p className="text-gray-600 mt-2">
          نظرة عامة على الأداء المالي للشهر الحالي
        </p>
      </div>

      {/* الإحصائيات السريعة */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="إجمالي الإيرادات"
          value={`${stats.totalRevenue.toLocaleString()} ريال`}
          icon={TrendingUp}
          trend="up"
          trendValue="+12%"
          color="bg-success-500"
        />
        <StatCard
          title="إجمالي المصروفات"
          value={`${stats.totalExpenses.toLocaleString()} ريال`}
          icon={TrendingDown}
          trend="down"
          trendValue="-5%"
          color="bg-danger-500"
        />
        <StatCard
          title="صافي الربح"
          value={`${stats.netProfit.toLocaleString()} ريال`}
          icon={DollarSign}
          trend={stats.netProfit >= 0 ? "up" : "down"}
          trendValue={`${stats.profitMargin.toFixed(1)}%`}
          color="bg-primary-500"
        />
        <StatCard
          title="العملاء"
          value={stats.totalCustomers.toString()}
          icon={Users}
          color="bg-blue-500"
        />
      </div>

      {/* الرسوم البيانية */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* رسم بياني خطي */}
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

        {/* رسم بياني دائري */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">توزيع الفئات</h3>
          {categoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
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
              لا توجد بيانات متاحة
            </div>
          )}
        </div>
      </div>

      {/* التنبيهات */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">التنبيهات</h3>
        <div className="space-y-3">
          {stats.overdueInvoices > 0 && (
            <div className="flex items-center p-3 bg-danger-50 border border-danger-200 rounded-lg">
              <AlertTriangle className="h-5 w-5 text-danger-500 ml-3" />
              <div>
                <p className="font-medium text-danger-800">
                  {stats.overdueInvoices} فاتورة متأخرة
                </p>
                <p className="text-sm text-danger-600">
                  يجب متابعة الفواتير المتأخرة مع العملاء
                </p>
              </div>
            </div>
          )}
          
          {stats.pendingInvoices > 0 && (
            <div className="flex items-center p-3 bg-warning-50 border border-warning-200 rounded-lg">
              <FileText className="h-5 w-5 text-warning-500 ml-3" />
              <div>
                <p className="font-medium text-warning-800">
                  {stats.pendingInvoices} فاتورة معلقة
                </p>
                <p className="text-sm text-warning-600">
                  فواتير مرسلة في انتظار الدفع
                </p>
              </div>
            </div>
          )}

          {stats.overdueInvoices === 0 && stats.pendingInvoices === 0 && (
            <div className="flex items-center p-3 bg-success-50 border border-success-200 rounded-lg">
              <TrendingUp className="h-5 w-5 text-success-500 ml-3" />
              <div>
                <p className="font-medium text-success-800">
                  كل شيء على ما يرام
                </p>
                <p className="text-sm text-success-600">
                  لا توجد تنبيهات أو مشاكل مالية
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}