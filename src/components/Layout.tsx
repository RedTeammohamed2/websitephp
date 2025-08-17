import { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Home, 
  CreditCard, 
  Building2, 
  Users, 
  Package, 
  FileText, 
  BarChart3,
  Calculator,
  Tag,
  UserCheck,
  Truck
} from 'lucide-react';

interface LayoutProps {
  children: ReactNode;
}

const navigation = [
  { name: 'لوحة التحكم', href: '/', icon: Home },
  { name: 'المعاملات', href: '/transactions', icon: CreditCard },
  { name: 'الحسابات', href: '/accounts', icon: Building2 },
  { name: 'الفئات', href: '/categories', icon: Tag },
  { name: 'العملاء', href: '/customers', icon: Users },
  { name: 'الموردين', href: '/suppliers', icon: Truck },
  { name: 'الفواتير', href: '/invoices', icon: FileText },
  { name: 'التقارير', href: '/reports', icon: BarChart3 },
];

export default function Layout({ children }: LayoutProps) {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="fixed inset-y-0 right-0 z-50 w-64 bg-white shadow-lg">
        <div className="flex h-16 items-center justify-center border-b border-gray-200">
          <div className="flex items-center space-x-2 space-x-reverse">
            <Calculator className="h-8 w-8 text-primary-600" />
            <h1 className="text-xl font-bold text-gray-900">نظام المحاسبة</h1>
          </div>
        </div>
        
        <nav className="mt-8 px-4">
          <ul className="space-y-2">
            {navigation.map((item) => {
              const isActive = location.pathname === item.href;
              return (
                <li key={item.name}>
                  <Link
                    to={item.href}
                    className={`flex items-center space-x-3 space-x-reverse rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-200 ${
                      isActive
                        ? 'bg-primary-100 text-primary-700'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <item.icon className="h-5 w-5" />
                    <span>{item.name}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      {/* Main content */}
      <div className="mr-64">
        <main className="p-8">
          {children}
        </main>
      </div>
    </div>
  );
}