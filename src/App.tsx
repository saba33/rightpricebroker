import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  List, 
  Plus, 
  LogOut, 
  Search, 
  Filter, 
  ExternalLink, 
  Trash2, 
  Edit2,
  TrendingUp,
  CheckCircle2,
  Clock,
  User as UserIcon,
  ChevronRight,
  Menu,
  X,
  AlertTriangle
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import { User, Listing, Role, ListingSource, ListingStatus } from './types';
import { supabase, isSupabaseConfigured } from './lib/supabase';

// --- Components ---

const Button = ({ children, onClick, variant = 'primary', className = '', type = 'button', disabled = false }: any) => {
  const base = "px-4 py-2 rounded-lg font-medium transition-all flex items-center justify-center gap-2 disabled:opacity-50";
  const variants: any = {
    primary: "bg-indigo-600 text-white hover:bg-indigo-700",
    secondary: "bg-white border border-gray-200 text-gray-700 hover:bg-gray-50",
    danger: "bg-red-50 text-red-600 hover:bg-red-100",
    ghost: "text-gray-500 hover:bg-gray-100"
  };
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={`${base} ${variants[variant]} ${className}`}>
      {children}
    </button>
  );
};

const Input = ({ label, value, ...props }: any) => (
  <div className="space-y-1">
    {label && <label className="text-sm font-medium text-gray-700">{label}</label>}
    <input 
      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
      {...props}
      value={value ?? ''}
    />
  </div>
);

const Select = ({ label, options, value, ...props }: any) => (
  <div className="space-y-1">
    {label && <label className="text-sm font-medium text-gray-700">{label}</label>}
    <select 
      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
      {...props}
      value={value ?? ''}
    >
      {options.map((opt: any) => (
        <option key={opt.value} value={opt.value}>{opt.label}</option>
      ))}
    </select>
  </div>
);

const Modal = ({ isOpen, onClose, title, children }: any) => (
  <AnimatePresence>
    {isOpen && (
      <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        />
        <motion.div 
          initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
          className="bg-white rounded-2xl shadow-2xl w-full max-w-md relative z-10 overflow-hidden"
        >
          <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
            <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
            <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-full"><X size={20}/></button>
          </div>
          <div className="p-6">{children}</div>
        </motion.div>
      </div>
    )}
  </AnimatePresence>
);

const ConfirmModal = ({ isOpen, onClose, onConfirm, title, message, variant = 'danger' }: any) => (
  <Modal isOpen={isOpen} onClose={onClose} title={title}>
    <div className="space-y-6">
      <div className="flex items-start gap-4">
        <div className={`p-3 rounded-full flex-shrink-0 ${variant === 'danger' ? 'bg-red-50 text-red-600' : 'bg-indigo-50 text-indigo-600'}`}>
          <AlertTriangle size={24} />
        </div>
        <p className="text-gray-600 leading-relaxed">{message}</p>
      </div>
      <div className="flex gap-3 justify-end">
        <Button variant="secondary" onClick={onClose} className="flex-1 sm:flex-none">გაუქმება</Button>
        <Button variant={variant} onClick={onConfirm} className="flex-1 sm:flex-none">დადასტურება</Button>
      </div>
    </div>
  </Modal>
);

// --- Pages ---

const LoginPage = ({ onLogin }: { onLogin: (user: User) => void }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSupabaseConfigured || !supabase) return;
    setLoading(true);
    setError('');
    try {
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (authError) throw authError;

      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', authData.user.id)
        .single();

      if (profileError) throw profileError;
      
      // Sync metadata if admin (to fix RLS issues with JWT)
      if (profile.role === 'admin' && authData.user.user_metadata?.role !== 'admin') {
        console.log('Syncing admin metadata on login...');
        await supabase.auth.updateUser({
          data: { role: 'admin' }
        });
      }

      onLogin({
        id: profile.id,
        username: profile.username,
        email: authData.user.email,
        role: profile.role,
        firstName: profile.first_name,
        lastName: profile.last_name,
        age: profile.age,
        phoneNumber: profile.phone_number
      });
    } catch (err: any) {
      setError(err.message === 'Invalid login credentials' ? 'არასწორი მონაცემები' : err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
        className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border border-gray-100"
      >
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-indigo-200">
            <LayoutDashboard className="text-white" size={32} />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">EstateFlow ადმინი</h1>
          <p className="text-gray-500">შედით სისტემაში სამართავად</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input 
            label="ელ-ფოსტა" 
            type="email"
            value={email} 
            onChange={(e: any) => setEmail(e.target.value)} 
            placeholder="შეიყვანეთ ელ-ფოსტა"
            required
          />
          <Input 
            label="პაროლი" 
            type="password" 
            value={password} 
            onChange={(e: any) => setPassword(e.target.value)} 
            placeholder="••••••••"
            required
          />
          <div className="flex justify-end">
            <button 
              type="button" 
              onClick={() => alert('პაროლის აღსადგენად გთხოვთ დაუკავშირდეთ სისტემის ადმინისტრატორს ან გამოიყენოთ Supabase Dashboard-ი (Authentication -> Users -> Reset Password).')}
              className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
            >
              დაგავიწყდათ პაროლი?
            </button>
          </div>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <Button type="submit" className="w-full py-3" disabled={loading}>
            {loading ? 'მიმდინარეობს შესვლა...' : 'შესვლა'}
          </Button>
        </form>
      </motion.div>
    </div>
  );
};

const Dashboard = ({ user }: { user: User }) => {
  const [stats, setStats] = useState<any>(null);
  const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    if (!isSupabaseConfigured || !supabase) return;
    try {
      const { data: listings, error: listingsError } = await supabase.from('listings').select('status, owner_id');
      const { data: profiles, error: profilesError } = await supabase.from('profiles').select('id, first_name, last_name, role');

      if (listingsError) console.error('Error fetching stats listings:', listingsError);
      if (profilesError) console.error('Error fetching stats profiles:', profilesError);

      if (!listings || !profiles) return;

      const brokers = profiles.filter(p => {
        const role = (p.role || '').toLowerCase().trim();
        return role === 'broker' || role === 'ბროკერი';
      });
      const total = listings.length;
      const successCount = listings.filter(l => ['Sold', 'Rented'].includes(l.status)).length;
      
      const statusCounts = listings.reduce((acc: any, l) => {
        acc[l.status] = (acc[l.status] || 0) + 1;
        return acc;
      }, {});

      const statusBreakdown = Object.entries(statusCounts).map(([status, count]) => ({ status, count: count as number }));

      const brokerStats = brokers.map(b => {
        const bListings = listings.filter(l => l.owner_id === b.id);
        return {
          firstName: b.first_name || 'ბროკერი',
          total: bListings.length,
          success: bListings.filter(l => ['Sold', 'Rented'].includes(l.status)).length
        };
      });

      setStats({ 
        total, 
        successRate: total > 0 ? Math.round((successCount / total) * 100) : 0, 
        activeBrokers: brokers.length, 
        brokerStats, 
        statusBreakdown 
      });
    } catch (err) {
      console.error('Dashboard stats exception:', err);
    }
  };

  if (!stats) return null;

  const translateStatus = (status: string) => {
    const translations: any = {
      'Newly Added': 'ახალი',
      'In Negotiations': 'მოლაპარაკება',
      'Sold': 'გაყიდული',
      'Rented': 'გაქირავებული',
      'Mortgaged': 'იპოთეკა'
    };
    return translations[status] || status;
  };

  const chartData = stats.statusBreakdown.map((item: any) => ({
    ...item,
    status: translateStatus(item.status)
  }));

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
            <List size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">სულ განცხადებები</p>
            <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <TrendingUp size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">წარმატების მაჩვენებელი</p>
            <p className="text-2xl font-bold text-gray-900">{stats.successRate}%</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-violet-50 text-violet-600 rounded-xl">
            <Users size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">აქტიური ბროკერები</p>
            <p className="text-2xl font-bold text-gray-900">{stats.activeBrokers}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <h3 className="text-lg font-semibold mb-6">ბროკერების პროდუქტიულობა</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.brokerStats}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="firstName" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="total" name="სულ" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={32} />
                <Bar dataKey="success" name="წარმატებული" fill="#10b981" radius={[4, 4, 0, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <h3 className="text-lg font-semibold mb-6">სტატუსების განაწილება</h3>
          <div className="h-80 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="count"
                  nameKey="status"
                >
                  {chartData.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2">
              {chartData.map((item: any, index: number) => (
                <div key={item.status} className="flex items-center gap-2 text-sm">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                  <span className="text-gray-600">{item.status}</span>
                  <span className="font-semibold">{item.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const ListingsTable = ({ listings, onDelete, onEdit, user }: { listings: Listing[], onDelete: (id: string) => void, onEdit: (l: Listing) => void, user: User }) => {
  const getStatusColor = (status: ListingStatus) => {
    const colors: any = {
      'Newly Added': 'bg-blue-50 text-blue-600',
      'In Negotiations': 'bg-amber-50 text-amber-600',
      'Sold': 'bg-emerald-50 text-emerald-600',
      'Rented': 'bg-indigo-50 text-indigo-600',
      'Mortgaged': 'bg-red-50 text-red-600'
    };
    return colors[status] || 'bg-gray-50 text-gray-600';
  };

  const translateStatus = (status: string) => {
    const translations: any = {
      'Newly Added': 'ახალი',
      'In Negotiations': 'მოლაპარაკება',
      'Sold': 'გაყიდული',
      'Rented': 'გაქირავებული',
      'Mortgaged': 'იპოთეკა'
    };
    return translations[status] || status;
  };

  return (
    <div className="overflow-x-auto bg-white rounded-2xl border border-gray-100 shadow-sm">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-gray-50/50 border-b border-gray-100">
            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">ID</th>
            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">წყარო</th>
            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">სტატუსი</th>
            {user.role === 'admin' && <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">ბროკერი</th>}
            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">თარიღი</th>
            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">მოქმედება</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {listings.map((l) => (
            <tr key={l.id} className="hover:bg-gray-50/50 transition-colors group">
              <td className="px-6 py-4">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-gray-900">{l.externalId}</span>
                  <a href={l.link} target="_blank" rel="noreferrer" className="text-gray-400 hover:text-indigo-600">
                    <ExternalLink size={14} />
                  </a>
                </div>
              </td>
              <td className="px-6 py-4 text-sm text-gray-600">{l.source}</td>
              <td className="px-6 py-4">
                <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(l.status)}`}>
                  {translateStatus(l.status)}
                </span>
              </td>
              {user.role === 'admin' && (
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-[10px] font-bold">
                      {l.brokerName?.[0]}
                    </div>
                    <span className="text-sm text-gray-600">{l.brokerName}</span>
                  </div>
                </td>
              )}
              <td className="px-6 py-4 text-sm text-gray-500">
                {new Date(l.createdAt).toLocaleDateString()}
              </td>
              <td className="px-6 py-4 text-right">
                <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => onEdit(l)} className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all">
                    <Edit2 size={16} />
                  </button>
                  <button onClick={() => onDelete(l.id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all">
                    <Trash2 size={16} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
          {listings.length === 0 && (
            <tr>
              <td colSpan={user.role === 'admin' ? 6 : 5} className="px-6 py-12 text-center text-gray-500">
                განცხადებები არ მოიძებნა.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

const BrokerManagement = ({ brokers, onRefresh, onDelete }: { brokers: User[], onRefresh: () => void, onDelete: (id: string) => void }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBroker, setEditingBroker] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    age: '',
    phoneNumber: ''
  });

  const resetForm = () => {
    setFormData({
      username: '',
      email: '',
      password: '',
      firstName: '',
      lastName: '',
      age: '',
      phoneNumber: ''
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    
    setLoading(true);
    try {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!editingBroker && !emailRegex.test(formData.email.trim())) {
        throw new Error('გთხოვთ შეიყვანოთ ვალიდური ელ-ფოსტის მისამართი');
      }

      if (editingBroker) {
        const { error } = await supabase
          .from('profiles')
          .update({
            first_name: formData.firstName,
            last_name: formData.lastName,
            age: parseInt(formData.age) || 0,
            phone_number: formData.phoneNumber
          })
          .eq('id', editingBroker.id);
        
        if (error) throw error;
        setIsModalOpen(false);
        onRefresh();
      } else {
        // Create new broker
        const trimmedEmail = formData.email.trim();
        const trimmedUsername = formData.username.trim();
        
        console.log('Attempting to sign up new broker:', trimmedEmail);
        const { data: authData, error: authError } = await supabase.auth.signUp({
          email: trimmedEmail,
          password: formData.password,
          options: {
            data: {
              username: trimmedUsername,
              first_name: formData.firstName,
              last_name: formData.lastName,
              role: 'broker',
              age: parseInt(formData.age) || 0,
              phone_number: formData.phoneNumber
            }
          }
        });

        if (authError) {
          if (authError.message.includes('rate limit')) {
            throw new Error('ბოდიშს გიხდით, Supabase-ის ლიმიტი ამოიწურა. გთხოვთ სცადოთ 1 საათში ან დაამატოთ მომხმარებელი პირდაპირ Supabase Dashboard-იდან.');
          }
          throw authError;
        }

        if (authData.user) {
          console.log('Auth user created, attempting optional profile update:', authData.user.id);
          // We try to upsert, but if it fails (e.g. 403), we don't block the success message
          // because the user IS created in auth.users and the trigger might have already handled the profile.
          const { error: profileError } = await supabase
            .from('profiles')
            .upsert({
              id: authData.user.id,
              username: trimmedUsername,
              role: 'broker',
              first_name: formData.firstName,
              last_name: formData.lastName,
              age: parseInt(formData.age) || 0,
              phone_number: formData.phoneNumber
            });

          if (profileError) {
            console.warn('Profile update error (non-blocking):', profileError);
            // If it's a 403, it means the admin can't update another user's profile.
            // But the user is already created in Auth, so we can proceed.
          }
          
          alert('ბროკერი წარმატებით შეიქმნა! მას მოუვა დადასტურების მეილი (თუ ჩართულია Supabase-ში).');
          setIsModalOpen(false);
          onRefresh();
        } else {
          throw new Error('მომხმარებლის შექმნა ვერ მოხერხდა.');
        }
      }
    } catch (err: any) {
      console.error('Broker creation error:', err);
      alert('შეცდომა: ' + (err.message || 'დაფიქსირდა გაურკვეველი შეცდომა'));
    } finally {
      setLoading(false);
    }
  };

  const deleteBroker = async (id: string) => {
    onDelete(id);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-gray-900">ბროკერები</h2>
        <Button onClick={() => { setEditingBroker(null); resetForm(); setIsModalOpen(true); }}>
          <Plus size={18} /> ბროკერის დამატება
        </Button>
      </div>

      {brokers.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-dashed border-gray-300 text-center">
          <Users className="mx-auto text-gray-300 mb-4" size={48} />
          <p className="text-gray-500 font-medium">ბროკერები არ მოიძებნა.</p>
          <div className="mt-4 p-4 bg-red-50 rounded-lg text-red-700 text-sm max-w-md mx-auto">
            <p className="font-bold mb-2 text-base">🚨 ყურადღება: RLS ბლოკირება</p>
            <p className="mb-3">ბაზამ დააბრუნა 0 ბროკერი ან ვერ შლით განცხადებას. ეს ნიშნავს, რომ Supabase-ის RLS პოლიტიკა ზღუდავს წვდომას.</p>
            <p className="font-bold mb-1">გამოსავალი:</p>
            <p className="mb-2">გაუშვით ეს SQL კოდი Supabase-ში (SQL Editor):</p>
            <pre className="p-3 bg-gray-900 text-blue-400 rounded text-[11px] text-left overflow-x-auto border border-gray-700 shadow-inner mb-4">
{`-- Profiles Policy (View, Update, Delete for Admins)
DROP POLICY IF EXISTS "admin_view_all_v6" ON profiles;
CREATE POLICY "admin_view_all_v6" ON profiles FOR SELECT 
USING (auth.uid() = id OR (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');

DROP POLICY IF EXISTS "admin_update_profiles" ON profiles;
CREATE POLICY "admin_update_profiles" ON profiles FOR UPDATE
USING ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');

DROP POLICY IF EXISTS "admin_delete_profiles" ON profiles;
CREATE POLICY "admin_delete_profiles" ON profiles FOR DELETE
USING ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');

-- Listings Delete Policy (Admin can delete any)
DROP POLICY IF EXISTS "listings_delete_policy" ON listings;
CREATE POLICY "listings_delete_policy" ON listings
FOR DELETE USING (
  auth.uid() = owner_id 
  OR 
  (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
);`}
            </pre>
            <p className="mb-2">განცხადებების (Listings) განახლების პოლიტიკა:</p>
            <pre className="p-3 bg-gray-900 text-emerald-400 rounded text-[11px] text-left overflow-x-auto border border-gray-700 shadow-inner">
{`-- Listings Update Policy
DROP POLICY IF EXISTS "listings_update_policy" ON listings;
CREATE POLICY "listings_update_policy" ON listings
FOR UPDATE USING (
  auth.uid() = owner_id 
  OR 
  (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
);

-- Listings Select Policy
DROP POLICY IF EXISTS "listings_select_policy" ON listings;
CREATE POLICY "listings_select_policy" ON listings
FOR SELECT USING (
  auth.uid() = owner_id 
  OR 
  (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
);`}
            </pre>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {brokers.map((b) => (
            <div key={b.id} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all group">
              <div className="flex justify-between items-start mb-4">
                <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center font-bold text-xl">
                  {b.firstName?.[0] || '?'}{b.lastName?.[0] || '?'}
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => { 
                    setEditingBroker(b); 
                    setFormData({ 
                      username: b.username || '',
                      email: b.email || '',
                      password: '', 
                      firstName: b.firstName || '',
                      lastName: b.lastName || '',
                      age: b.age?.toString() || '',
                      phoneNumber: b.phoneNumber || ''
                    }); 
                    setIsModalOpen(true); 
                  }} className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg">
                    <Edit2 size={16} />
                  </button>
                  <button onClick={() => deleteBroker(b.id)} className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              <h3 className="text-lg font-semibold text-gray-900">{b.firstName} {b.lastName}</h3>
              <p className="text-sm text-gray-500 mb-4">@{b.username}</p>
              <div className="space-y-2 pt-4 border-t border-gray-50">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Clock size={14} /> {b.age || 'N/A'} წლის
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <UserIcon size={14} /> {b.phoneNumber || 'N/A'}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingBroker ? 'ბროკერის რედაქტირება' : 'ახალი ბროკერის დამატება'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          {!editingBroker && (
            <>
              <Input label="ელ-ფოსტა" type="email" value={formData.email} onChange={(e: any) => setFormData({ ...formData, email: e.target.value })} required />
              <Input label="მომხმარებლის სახელი" value={formData.username} onChange={(e: any) => setFormData({ ...formData, username: e.target.value })} required />
            </>
          )}
          <Input label="პაროლი" type="password" value={formData.password} onChange={(e: any) => setFormData({ ...formData, password: e.target.value })} required={!editingBroker} placeholder={editingBroker ? 'დატოვეთ ცარიელი უცვლელად' : ''} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="სახელი" value={formData.firstName} onChange={(e: any) => setFormData({ ...formData, firstName: e.target.value })} required />
            <Input label="გვარი" value={formData.lastName} onChange={(e: any) => setFormData({ ...formData, lastName: e.target.value })} required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="ასაკი" type="number" value={formData.age} onChange={(e: any) => setFormData({ ...formData, age: e.target.value })} required />
            <Input label="ტელეფონი" value={formData.phoneNumber} onChange={(e: any) => setFormData({ ...formData, phoneNumber: e.target.value })} required />
          </div>
          <Button type="submit" className="w-full mt-4" disabled={loading}>
            {loading ? 'მიმდინარეობს...' : (editingBroker ? 'განახლება' : 'შექმნა')}
          </Button>
        </form>
      </Modal>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'listings' | 'brokers'>('dashboard');
  const [listings, setListings] = useState<Listing[]>([]);
  const [brokers, setBrokers] = useState<User[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: string; type: 'listing' | 'broker' } | null>(null);
  
  // Listing Modal State
  const [isListingModalOpen, setIsListingModalOpen] = useState(false);
  const [editingListing, setEditingListing] = useState<Listing | null>(null);
  const [listingForm, setListingForm] = useState({
    externalId: '',
    link: '',
    source: 'myhome.ge' as ListingSource,
    status: 'Newly Added' as ListingStatus
  });

  // Filters
  const [filters, setFilters] = useState({
    status: '',
    source: '',
    externalId: '',
    brokerId: '',
    startDate: '',
    endDate: ''
  });

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    if (user) {
      if (activeTab === 'listings') fetchListings();
      if (activeTab === 'brokers' && user.role === 'admin') fetchBrokers();
    }
  }, [user, activeTab, filters]);

  const checkAuth = async () => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return;
    }
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        console.log('Current Session User Metadata:', session.user.user_metadata);
        
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();
        
        if (profileError) {
          console.error('Profile fetch error:', profileError);
          if (profileError.message.includes('recursion')) {
            alert('აღმოჩენილია RLS რეკურსია Supabase-ში. გთხოვთ გაასწოროთ პოლიტიკა SQL Editor-იდან.');
          }
        }

        if (profile) {
          // Sync metadata if needed (to fix RLS issues with JWT)
          if (profile.role === 'admin' && session.user.user_metadata?.role !== 'admin') {
            console.log('Syncing admin metadata...');
            await supabase.auth.updateUser({
              data: { role: 'admin' }
            });
          }

          setUser({
            id: profile.id,
            username: profile.username,
            email: session.user.email,
            role: profile.role,
            firstName: profile.first_name,
            lastName: profile.last_name,
            age: profile.age,
            phoneNumber: profile.phone_number
          });
          if (profile.role === 'broker') setActiveTab('listings');
        } else {
          // Fallback if profile can't be read but session exists
          console.warn('Session exists but profile could not be loaded. Check RLS.');
        }
      }
    } catch (err) {
      console.error('CheckAuth exception:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchListings = async () => {
    if (!isSupabaseConfigured || !supabase) return;
    try {
      let query = supabase.from('listings').select('*');

      if (user?.role === 'broker') {
        query = query.eq('owner_id', user.id);
      }

      if (filters.status) query = query.eq('status', filters.status);
      if (filters.source) query = query.eq('source', filters.source);
      if (filters.brokerId && user?.role === 'admin') query = query.eq('owner_id', filters.brokerId);
      if (filters.externalId) query = query.ilike('external_id', `%${filters.externalId}%`);
      if (filters.startDate) query = query.gte('created_at', filters.startDate);
      if (filters.endDate) query = query.lte('created_at', filters.endDate);

      const { data: listingsData, error: listingsError } = await query.order('created_at', { ascending: false });
      
      if (listingsError) {
        console.error('Error fetching listings:', listingsError);
        return;
      }

      if (listingsData) {
        // Fetch profiles separately and join manually to avoid relationship issues
        const ownerIds = [...new Set(listingsData.map((l: any) => l.owner_id))];
        const { data: profilesData } = await supabase
          .from('profiles')
          .select('id, first_name, last_name')
          .in('id', ownerIds);

        const profileMap = (profilesData || []).reduce((acc: any, p: any) => {
          acc[p.id] = p;
          return acc;
        }, {});

        setListings(listingsData.map((l: any) => {
          const profile = profileMap[l.owner_id];
          return {
            id: l.id,
            externalId: l.external_id,
            link: l.link,
            source: l.source,
            status: l.status,
            createdAt: l.created_at,
            ownerId: l.owner_id,
            brokerName: profile ? `${profile.first_name} ${profile.last_name}` : 'Unknown'
          };
        }));
      }
    } catch (err) {
      console.error('Fetch listings exception:', err);
    }
  };

  const fetchBrokers = async () => {
    if (!isSupabaseConfigured || !supabase) return;
    try {
      console.log('Fetching all profiles...');
      const { data, error } = await supabase
        .from('profiles')
        .select('*');
      
      if (error) {
        console.error('Error fetching brokers:', error);
        return;
      }

      if (data) {
        console.log('Total profiles fetched:', data.length);
        console.log('Sample profile:', data[0]);
        const uniqueRoles = [...new Set(data.map((p: any) => p.role))];
        console.log('Unique roles in DB:', uniqueRoles);

        // Filter manually with robust checks
        const brokersOnly = data.filter((p: any) => {
          const role = (p.role || '').toLowerCase().trim();
          return role === 'broker' || role === 'ბროკერი';
        });

        console.log('Brokers found after filtering:', brokersOnly.length);
        
        setBrokers(brokersOnly.map((b: any) => ({
          id: b.id,
          username: b.username,
          role: b.role,
          firstName: b.first_name,
          lastName: b.last_name,
          age: b.age,
          phoneNumber: b.phone_number
        })));
      }
    } catch (err) {
      console.error('Fetch brokers exception:', err);
    }
  };

  const handleLogout = async () => {
    if (supabase) await supabase.auth.signOut();
    setUser(null);
  };

  const handleListingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSupabaseConfigured || !supabase) return;
    
    const payload: any = {
      external_id: listingForm.externalId,
      link: listingForm.link,
      source: listingForm.source,
      status: listingForm.status
    };

    console.log('Submitting listing update/insert:', { editing: !!editingListing, payload });

    if (editingListing) {
      const { data, error } = await supabase
        .from('listings')
        .update(payload)
        .eq('id', editingListing.id)
        .select();
      
      if (error) {
        console.error('Update listing error:', error);
        alert('შეცდომა განახლებისას: ' + error.message);
      } else {
        console.log('Update successful, returned data:', data);
        if (data && data.length === 0) {
          console.warn('No rows updated. This might be an RLS issue.');
          alert('ცვლილებები არ შეინახა. შესაძლოა არ გაქვთ ამ განცხადების რედაქტირების უფლება (RLS).');
        } else {
          setIsListingModalOpen(false);
          setEditingListing(null);
          fetchListings();
        }
      }
    } else {
      payload.owner_id = user?.id;
      const { error } = await supabase
        .from('listings')
        .insert([payload]);
      if (error) {
        console.error('Insert listing error:', error);
        alert('შეცდომა დამატებისას: ' + error.message);
      } else {
        setIsListingModalOpen(false);
        fetchListings();
      }
    }
  };

  const deleteListing = (id: string) => {
    setDeleteConfirm({ id, type: 'listing' });
  };

  const executeDelete = async () => {
    console.log('executeDelete called', deleteConfirm);
    if (!deleteConfirm || !supabase) {
      console.warn('executeDelete aborted: deleteConfirm or supabase missing', { deleteConfirm, supabase: !!supabase });
      return;
    }

    try {
      if (deleteConfirm.type === 'listing') {
        console.log('Attempting to delete listing:', deleteConfirm.id);
        const { data, error } = await supabase.from('listings').delete().eq('id', deleteConfirm.id).select();
        if (error) {
          console.error('Delete listing error:', error);
          alert('შეცდომა წაშლისას: ' + error.message);
        } else {
          console.log('Listing delete result:', data);
          if (data && data.length === 0) {
            console.warn('No rows deleted. This might be an RLS issue.');
            alert('განცხადება არ წაიშალა. გთხოვთ, გაუშვათ SQL კოდი Supabase-ში (ინსტრუქცია ბროკერების გვერდზეა).');
          } else {
            fetchListings();
          }
        }
      } else {
        console.log('Attempting to delete broker:', deleteConfirm.id);
        const { data, error } = await supabase.from('profiles').delete().eq('id', deleteConfirm.id).select();
        if (error) {
          console.error('Delete broker error:', error);
          alert('შეცდომა ბროკერის წაშლისას: ' + error.message);
        } else {
          console.log('Broker delete result:', data);
          if (data && data.length === 0) {
            console.warn('No rows deleted. This might be an RLS issue.');
            alert('ბროკერი არ წაიშალა. გთხოვთ, გაუშვათ SQL კოდი Supabase-ში (ინსტრუქცია ბროკერების გვერდზეა).');
          } else {
            fetchBrokers();
          }
        }
      }
    } catch (err: any) {
      console.error('Execution error during delete:', err);
      alert('მოხდა გაუთვალისწინებელი შეცდომა: ' + err.message);
    } finally {
      console.log('executeDelete finished, closing modal');
      setDeleteConfirm(null);
    }
  };

  if (!isSupabaseConfigured) return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border border-gray-100 text-center">
        <div className="w-16 h-16 bg-amber-100 text-amber-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Filter size={32} />
        </div>
        <h1 className="text-xl font-bold text-gray-900 mb-2">საჭიროა კონფიგურაცია</h1>
        <p className="text-gray-500 mb-6">გთხოვთ დაამატოთ Supabase-ის მონაცემები (URL და Anon Key) გარემოს ცვლადებში.</p>
        <div className="text-left bg-gray-50 p-4 rounded-lg text-xs font-mono break-all space-y-2">
          <p>VITE_SUPABASE_URL</p>
          <p>VITE_SUPABASE_ANON_KEY</p>
        </div>
      </div>
    </div>
  );

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!user) return <LoginPage onLogin={setUser} />;

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? 280 : 80 }}
        className="bg-white border-r border-gray-100 flex flex-col fixed h-full z-40"
      >
        <div className="p-6 flex items-center justify-between">
          <div className={`flex items-center gap-3 overflow-hidden ${!isSidebarOpen && 'hidden'}`}>
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center shrink-0">
              <LayoutDashboard className="text-white" size={18} />
            </div>
            <span className="font-bold text-gray-900 whitespace-nowrap">EstateFlow</span>
          </div>
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 hover:bg-gray-50 rounded-lg text-gray-400">
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4">
          {user.role === 'admin' && (
            <button 
              onClick={() => setActiveTab('dashboard')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'dashboard' ? 'bg-indigo-50 text-indigo-600' : 'text-gray-500 hover:bg-gray-50'}`}
            >
              <LayoutDashboard size={20} />
              {isSidebarOpen && <span className="font-medium">მთავარი</span>}
            </button>
          )}
          <button 
            onClick={() => setActiveTab('listings')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'listings' ? 'bg-indigo-50 text-indigo-600' : 'text-gray-500 hover:bg-gray-50'}`}
          >
            <List size={20} />
            {isSidebarOpen && <span className="font-medium">{user.role === 'admin' ? 'განცხადებები' : 'ჩემი განცხადებები'}</span>}
          </button>
          {user.role === 'admin' && (
            <button 
              onClick={() => setActiveTab('brokers')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'brokers' ? 'bg-indigo-50 text-indigo-600' : 'text-gray-500 hover:bg-gray-50'}`}
            >
              <Users size={20} />
              {isSidebarOpen && <span className="font-medium">ბროკერები</span>}
            </button>
          )}
        </nav>

        <div className="p-4 border-t border-gray-100">
          <div className={`flex items-center gap-3 p-3 rounded-xl bg-gray-50 mb-4 overflow-hidden ${!isSidebarOpen && 'justify-center'}`}>
            <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center text-indigo-600 font-bold shadow-sm shrink-0">
              {user.firstName?.[0] || user.username?.[0] || '?'}
            </div>
            {isSidebarOpen && (
              <div className="overflow-hidden">
                <p className="text-sm font-semibold text-gray-900 truncate">
                  {user.firstName || ''} {user.lastName || ''}
                  {(!user.firstName && !user.lastName) && user.username}
                </p>
                <p className="text-xs text-gray-500 capitalize">{user.role === 'admin' ? 'ადმინი' : 'ბროკერი'}</p>
              </div>
            )}
          </div>
          <button 
            onClick={handleLogout}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-500 hover:bg-red-50 transition-all ${!isSidebarOpen && 'justify-center'}`}
          >
            <LogOut size={20} />
            {isSidebarOpen && <span className="font-medium">გასვლა</span>}
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className={`flex-1 transition-all duration-300 ${isSidebarOpen ? 'ml-[280px]' : 'ml-[80px]'} p-8`}>
        <header className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 capitalize">
              {activeTab === 'dashboard' ? 'მთავარი' : activeTab === 'listings' ? 'განცხადებები' : 'ბროკერები'}
            </h1>
            <p className="text-gray-500">მოგესალმებით, {user.firstName}</p>
          </div>
          {activeTab === 'listings' && (
            <Button onClick={() => { setEditingListing(null); setListingForm({ externalId: '', link: '', source: 'myhome.ge', status: 'Newly Added' }); setIsListingModalOpen(true); }}>
              <Plus size={18} /> ახალი განცხადება
            </Button>
          )}
        </header>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'dashboard' && <Dashboard user={user} />}
            
            {activeTab === 'listings' && (
              <div className="space-y-6">
                {/* Filters */}
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
                  <Input 
                    placeholder="ძებნა ID-ით..." 
                    value={filters.externalId} 
                    onChange={(e: any) => setFilters({ ...filters, externalId: e.target.value })} 
                  />
                  <Select 
                    options={[
                      { label: 'ყველა სტატუსი', value: '' },
                      { label: 'ახალი', value: 'Newly Added' },
                      { label: 'მოლაპარაკება', value: 'In Negotiations' },
                      { label: 'გაყიდული', value: 'Sold' },
                      { label: 'გაქირავებული', value: 'Rented' },
                      { label: 'იპოთეკა', value: 'Mortgaged' }
                    ]}
                    value={filters.status}
                    onChange={(e: any) => setFilters({ ...filters, status: e.target.value })}
                  />
                  <Select 
                    options={[
                      { label: 'ყველა წყარო', value: '' },
                      { label: 'myhome.ge', value: 'myhome.ge' },
                      { label: 'ss.ge', value: 'ss.ge' },
                      { label: 'სხვა', value: 'Other' }
                    ]}
                    value={filters.source}
                    onChange={(e: any) => setFilters({ ...filters, source: e.target.value })}
                  />
                  {user.role === 'admin' && (
                    <Select 
                      options={[
                        { label: 'ყველა ბროკერი', value: '' },
                        ...brokers.map(b => ({ label: `${b.firstName} ${b.lastName}`, value: b.id }))
                      ]}
                      value={filters.brokerId}
                      onChange={(e: any) => setFilters({ ...filters, brokerId: e.target.value })}
                    />
                  )}
                  <Input 
                    type="date" 
                    value={filters.startDate} 
                    onChange={(e: any) => setFilters({ ...filters, startDate: e.target.value })} 
                  />
                  <Input 
                    type="date" 
                    value={filters.endDate} 
                    onChange={(e: any) => setFilters({ ...filters, endDate: e.target.value })} 
                  />
                </div>

                <ListingsTable 
                  listings={listings} 
                  onDelete={deleteListing} 
                  onEdit={(l) => { setEditingListing(l); setListingForm({ ...l }); setIsListingModalOpen(true); }}
                  user={user}
                />
              </div>
            )}

            {activeTab === 'brokers' && user.role === 'admin' && (
              <BrokerManagement 
                brokers={brokers} 
                onRefresh={fetchBrokers} 
                onDelete={(id) => setDeleteConfirm({ id, type: 'broker' })}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Listing Modal */}
      <Modal 
        isOpen={isListingModalOpen} 
        onClose={() => {
          setIsListingModalOpen(false);
          setEditingListing(null);
        }} 
        title={editingListing ? 'განცხადების რედაქტირება' : 'ახალი განცხადების დამატება'}
      >
        <form onSubmit={handleListingSubmit} className="space-y-4">
          <Input label="განცხადების ID" value={listingForm.externalId} onChange={(e: any) => setListingForm({ ...listingForm, externalId: e.target.value })} required placeholder="მაგ: 123456" />
          <Input label="ბმული" value={listingForm.link} onChange={(e: any) => setListingForm({ ...listingForm, link: e.target.value })} required placeholder="https://..." />
          <Select 
            label="წყარო"
            options={[
              { label: 'myhome.ge', value: 'myhome.ge' },
              { label: 'ss.ge', value: 'ss.ge' },
              { label: 'სხვა', value: 'Other' }
            ]}
            value={listingForm.source}
            onChange={(e: any) => setListingForm({ ...listingForm, source: e.target.value as ListingSource })}
          />
          <Select 
            label="სტატუსი"
            options={[
              { label: 'ახალი', value: 'Newly Added' },
              { label: 'მოლაპარაკება', value: 'In Negotiations' },
              { label: 'გაყიდული', value: 'Sold' },
              { label: 'გაქირავებული', value: 'Rented' },
              { label: 'იპოთეკა', value: 'Mortgaged' }
            ]}
            value={listingForm.status}
            onChange={(e: any) => setListingForm({ ...listingForm, status: e.target.value as ListingStatus })}
          />
          <Button type="submit" className="w-full mt-4">
            {editingListing ? 'განახლება' : 'დამატება'}
          </Button>
        </form>
      </Modal>
      {/* Confirm Modal */}
      <ConfirmModal 
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={executeDelete}
        title={deleteConfirm?.type === 'listing' ? 'განცხადების წაშლა' : 'ბროკერის წაშლა'}
        message={deleteConfirm?.type === 'listing' 
          ? 'დარწმუნებული ხართ, რომ გსურთ ამ განცხადების წაშლა? ეს მოქმედება შეუქცევადია.' 
          : 'დარწმუნებული ხართ, რომ გსურთ ამ ბროკერის წაშლა? ეს მოქმედება წაშლის მის პროფილს.'}
      />
    </div>
  );
}
