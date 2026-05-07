import React, { useState, useEffect } from "react";
import { 
  collection, 
  addDoc, 
  query, 
  where, 
  getDocs, 
  doc, 
  setDoc, 
  getDoc,
  serverTimestamp,
  orderBy
} from "firebase/firestore";
import { db, auth, googleProvider } from "./lib/firebase";
import { 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged, 
  User,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword
} from "firebase/auth";
import { motion, AnimatePresence } from "motion/react";
import { 
  Shield, 
  ShieldCheck, 
  Cpu, 
  Zap, 
  Palette, 
  LayoutDashboard, 
  LogOut, 
  LogIn, 
  ChevronRight, 
  Plus, 
  CheckCircle2,
  Calendar,
  CreditCard,
  CreditCard as KakaoIcon,
  Building2,
  ArrowRight,
  ShieldAlert,
  Smartphone,
  Hash,
  Building,
  UserCheck,
  UserX
} from "lucide-react";
import { PRODUCTS, FilmProduct } from "./constants";
import { cn, formatCurrency } from "./lib/utils";
import { handleFirestoreError, OperationType } from "./lib/firestore-errors";

// --- Components ---

const Navbar = ({ user, isAdmin, onLogin, onLogout, onDashboardToggle, showAdmin }: { 
  user: User | null; 
  isAdmin: boolean;
  onLogin: () => void; 
  onLogout: () => void; 
  onDashboardToggle: () => void;
  showAdmin: boolean;
}) => (
  <nav className="fixed top-0 w-full z-50 bg-[#0A0B0D]/90 backdrop-blur-md border-b border-white/10 h-20">
    <div className="max-w-[1440px] mx-auto px-10 h-full flex items-center justify-between">
      <div 
        className="flex items-center space-x-3 cursor-pointer group"
        onClick={() => { if (showAdmin) onDashboardToggle(); }}
      >
        <div className="w-8 h-8 border-2 border-white rotate-45 flex items-center justify-center transition-transform group-hover:rotate-[225deg] duration-700">
          <div className="w-4 h-4 bg-white"></div>
        </div>
        <span className="text-xl font-bold tracking-[0.3em] uppercase hidden sm:block">Fairy Film</span>
      </div>
      
      <div className="flex items-center space-x-10 text-[10px] font-bold uppercase tracking-[0.2em] text-white/50">
        <a href="#products" className="hover:text-white transition-colors">Products</a>
        {user && isAdmin && (
          <button 
            onClick={onDashboardToggle}
            className={cn("transition-colors", showAdmin ? "text-white" : "hover:text-white")}
          >
            {showAdmin ? "Main" : "Admin Dashboard"}
          </button>
        )}
        
        {user ? (
          <div className="flex items-center space-x-6 border-l border-white/10 pl-10">
            <div className="flex items-center space-x-3">
              <img src={user.photoURL || ""} alt="" className="w-6 h-6 border border-white/20" referrerPolicy="no-referrer" />
              <span className="text-white normal-case tracking-normal">{user.displayName}</span>
            </div>
            <button onClick={onLogout} className="text-white/30 hover:text-white transition-colors">
              <LogOut size={14} />
            </button>
          </div>
        ) : (
          <button 
            onClick={onLogin}
            className="px-6 py-2 border border-white/20 hover:bg-white hover:text-black transition-all"
          >
            Google Login
          </button>
        )}
      </div>
    </div>
  </nav>
);

const Hero = () => (
  <section className="relative min-h-screen flex items-center pt-20">
    <div className="max-w-[1440px] mx-auto px-10 w-full grid grid-cols-1 lg:grid-cols-[1fr_1.2fr] gap-20">
      <div className="flex flex-col justify-center relative">
        <div className="absolute -left-40 top-1/2 -translate-y-1/2 w-[30rem] h-[30rem] bg-white/5 rounded-full blur-[150px] -z-10"></div>
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          className="relative z-10"
        >
          <span className="text-white/40 text-[10px] font-bold uppercase tracking-[0.4em] mb-6 block">Premium PPF Solution</span>
          <h1 className="text-6xl md:text-8xl font-light leading-none tracking-tighter mb-8">
            가장 완벽한 <span className="font-bold block">투명함</span>
          </h1>
          <p className="text-white/60 text-lg leading-relaxed mb-12 max-w-sm font-light">
            당신의 차에 마법을 입히다. 자가 복원 기술과 독보적인 방오력으로 완성되는 프리미엄 보호 시스템.
          </p>
          <div className="flex space-x-4">
            <div className="px-8 py-6 border border-white/10 bg-white/5 backdrop-blur-sm">
              <p className="text-[10px] text-white/30 uppercase tracking-widest mb-1 font-bold">Durability</p>
              <p className="text-lg font-black italic">10 YEARS</p>
            </div>
            <div className="px-8 py-6 border border-white/10 bg-white/5 backdrop-blur-sm">
              <p className="text-[10px] text-white/30 uppercase tracking-widest mb-1 font-bold">Self Healing</p>
              <p className="text-lg font-black italic">DYNAMIC</p>
            </div>
          </div>
        </motion.div>
      </div>

      <div className="hidden lg:grid grid-cols-2 grid-rows-2 gap-4">
        {[
          "https://images.unsplash.com/photo-1544636331-e26879cd4d9b?auto=format&fit=crop&q=80&w=1000",
          "https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&q=80&w=1000",
          "https://images.unsplash.com/photo-1111821064430-0d40291d0f0b?auto=format&fit=crop&q=80&w=1000",
          "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&q=80&w=1000"
        ].map((url, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 + i * 0.1 }}
            className="overflow-hidden border border-white/10"
          >
            <img src={url} alt="" className="w-full h-full object-cover grayscale brightness-75 hover:grayscale-0 hover:brightness-100 transition-all duration-700" />
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

const ProductCard = ({ product, onSelect, showPrice }: { product: FilmProduct; onSelect: (p: FilmProduct) => void; showPrice: boolean; key?: string }) => (
  <motion.div 
    whileHover={{ y: -5 }}
    onClick={() => onSelect(product)}
    className={cn(
      "p-8 cursor-pointer transition-all duration-500",
      product.id === 'signature' 
        ? "bg-white text-black" 
        : "bg-[#1A1D23] border border-white/5 hover:border-white/20"
    )}
  >
    <div className="flex justify-between items-start mb-10">
      <div className="flex flex-col">
        <span className={cn("text-[10px] font-bold tracking-[0.2em] mb-1 uppercase opacity-40")}>Series</span>
        <span className="text-xl font-black uppercase tracking-tight">{product.name}</span>
      </div>
      {product.id === 'signature' && (
        <span className="text-[10px] bg-black text-white px-3 py-1 font-bold tracking-widest italic">BEST</span>
      )}
    </div>
    
    <div className="aspect-video overflow-hidden mb-10 bg-white/5 relative">
      <img 
        src={product.image} 
        alt={product.name}
        className="w-full h-full object-cover mix-blend-luminosity hover:mix-blend-normal transition-all duration-700"
        referrerPolicy="no-referrer"
        onError={(e) => {
          (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&q=80&w=800";
        }}
      />
    </div>

    <div className="flex items-end justify-between">
      <div>
        <p className={cn("text-xs mb-1 font-bold tracking-widest", product.id === 'signature' ? "text-black/50" : "text-white/40")}>{product.category}</p>
        <div className="text-2xl font-black italic">
          {showPrice ? (
            <>{formatCurrency(product.price).replace('₩', '')} <span className="text-[10px] not-italic font-bold opacity-60">KRW</span></>
          ) : (
            <span className="text-sm font-medium tracking-normal opacity-40 italic">사업자용</span>
          )}
        </div>
      </div>
      <div className={cn("w-12 h-12 flex items-center justify-center border", product.id === 'signature' ? "border-black/10" : "border-white/10")}>
        <ArrowRight size={20} />
      </div>
    </div>
  </motion.div>
);

// --- Auth Modal Component ---
const AuthModal = ({ 
  isOpen, 
  onClose, 
  onSuccess 
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  onSuccess: () => void;
}) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [businessNumber, setBusinessNumber] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
        onSuccess();
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const u = userCredential.user;
        
        // Save profile
        const userRef = doc(db, "users", u.uid);
        await setDoc(userRef, {
          uid: u.uid,
          email: u.email,
          displayName: companyName || u.email?.split('@')[0],
          phone,
          businessNumber,
          companyName,
          points: 0,
          isAdmin: u.email === 'soopyo0111@gmail.com', // Bootstrap admin
          isApproved: u.email === 'soopyo0111@gmail.com', // Admin auto-approved
          createdAt: serverTimestamp(),
        });
        
        alert("회원가입 요청이 완료되었습니다. 관리자 승인 후 이용 가능합니다.");
        onSuccess();
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-6">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-[#0A0B0D]/95 backdrop-blur-xl"
      />
      <motion.div 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="relative bg-[#121418] border border-white/10 w-full max-w-md p-10 shadow-2xl"
      >
        <div className="flex justify-between items-center mb-10">
          <h3 className="text-2xl font-black uppercase tracking-tighter italic">
            {isLogin ? "SIGN IN" : "REGISTRATION"}
          </h3>
          <button onClick={onClose} className="text-white/20 hover:text-white transition-colors">
            <Plus className="rotate-45" size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div className="relative group">
              <LogIn className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-white transition-colors" size={16} />
              <input 
                type="email" 
                placeholder="EMAIL ADDRESS (ID)" 
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full bg-white/5 border border-white/10 px-12 py-4 text-xs font-bold uppercase tracking-widest focus:border-white/40 focus:outline-none transition-all"
              />
            </div>
            
            <div className="relative group">
              <Shield className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-white transition-colors" size={16} />
              <input 
                type="password" 
                placeholder="PASSWORD" 
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full bg-white/5 border border-white/10 px-12 py-4 text-xs font-bold uppercase tracking-widest focus:border-white/40 focus:outline-none transition-all"
              />
            </div>

            {!isLogin && (
              <>
                <div className="relative group">
                  <Smartphone className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-white transition-colors" size={16} />
                  <input 
                    type="text" 
                    placeholder="PHONE NUMBER" 
                    required
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 px-12 py-4 text-xs font-bold uppercase tracking-widest focus:border-white/40 focus:outline-none transition-all"
                  />
                </div>
                <div className="relative group">
                  <Hash className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-white transition-colors" size={16} />
                  <input 
                    type="text" 
                    placeholder="BUSINESS NUMBER" 
                    required
                    value={businessNumber}
                    onChange={e => setBusinessNumber(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 px-12 py-4 text-xs font-bold uppercase tracking-widest focus:border-white/40 focus:outline-none transition-all"
                  />
                </div>
                <div className="relative group">
                  <Building className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-white transition-colors" size={16} />
                  <input 
                    type="text" 
                    placeholder="COMPANY NAME" 
                    required
                    value={companyName}
                    onChange={e => setCompanyName(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 px-12 py-4 text-xs font-bold uppercase tracking-widest focus:border-white/40 focus:outline-none transition-all"
                  />
                </div>
              </>
            )}
          </div>

          {error && <p className="text-red-500 text-[10px] font-bold uppercase tracking-widest italic">{error}</p>}

          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-6 bg-white text-black font-black uppercase tracking-[0.3em] text-xs hover:bg-[#E5E7EB] disabled:opacity-50 transition-all flex items-center justify-center gap-3"
          >
            {loading ? <div className="w-4 h-4 border-2 border-black/20 border-t-black animate-spin" /> : (isLogin ? "AUTHORIZE" : "REGISTER")}
          </button>
        </form>

        <div className="mt-8 text-center border-t border-white/5 pt-8">
          <button 
            onClick={() => setIsLogin(!isLogin)}
            className="text-[10px] items-center text-white/30 hover:text-white transition-colors font-bold uppercase tracking-widest italic"
          >
            {isLogin ? "Need access? Request registration" : "Switch to authorization"}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

const AdminDashboard = ({ onBack }: { onBack: () => void }) => {
  const [activeTab, setActiveTab] = useState<"bookings" | "users">("bookings");
  const [bookings, setBookings] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === "bookings") {
        const q = query(collection(db, "bookings"), orderBy("createdAt", "desc"));
        const snapshot = await getDocs(q);
        setBookings(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } else {
        const q = query(collection(db, "users"), orderBy("createdAt", "desc"));
        const snapshot = await getDocs(q);
        setUsers(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, activeTab === "bookings" ? "bookings" : "users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const updatePoints = async (userId: string, points: number) => {
    try {
      const userRef = doc(db, "users", userId);
      const userDoc = await getDoc(userRef);
      if (userDoc.exists()) {
        const currentPoints = userDoc.data().points || 0;
        await setDoc(userRef, { points: currentPoints + points }, { merge: true });
        alert("적립금이 지급되었습니다.");
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, "users");
    }
  };

  const toggleApproval = async (userId: string, currentStatus: boolean) => {
    try {
      const userRef = doc(db, "users", userId);
      await setDoc(userRef, { isApproved: !currentStatus }, { merge: true });
      alert(currentStatus ? "승인이 취소되었습니다." : "사용자가 승인되었습니다.");
      fetchData();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, "users");
    }
  };

  return (
    <div className="pt-40 pb-24 px-10 max-w-[1440px] mx-auto min-h-screen">
      <div className="flex items-end justify-between mb-16 gap-10">
        <div className="max-w-xl">
          <span className="text-[10px] uppercase font-bold tracking-[0.4em] text-white/30 mb-4 block">System Control</span>
          <h2 className="text-5xl md:text-7xl font-bold tracking-tighter uppercase leading-none">Administration</h2>
          
          <div className="flex gap-4 mt-8">
            <button 
              onClick={() => setActiveTab("bookings")}
              className={cn("px-8 py-4 text-[10px] font-black uppercase tracking-widest border transition-all", activeTab === "bookings" ? "border-white bg-white text-black" : "border-white/10 text-white/40 hover:text-white")}
            >
              Reservations
            </button>
            <button 
              onClick={() => setActiveTab("users")}
              className={cn("px-8 py-4 text-[10px] font-black uppercase tracking-widest border transition-all", activeTab === "users" ? "border-white bg-white text-black" : "border-white/10 text-white/40 hover:text-white")}
            >
              User Registry
            </button>
          </div>
        </div>
        <button 
          onClick={onBack}
          className="px-10 py-4 border border-white/20 text-white text-[10px] uppercase tracking-widest font-bold hover:bg-white hover:text-black transition-all"
        >
          Return to Hub
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-40 border border-white/5 bg-[#0F1012]">
          <div className="w-10 h-10 border border-white/10 flex items-center justify-center">
             <div className="w-5 h-5 bg-white/20 animate-pulse"></div>
          </div>
        </div>
      ) : (
        <div className="grid gap-px bg-white/5 border border-white/5">
          <div className="bg-white/5 p-4 text-[10px] font-black uppercase tracking-widest text-white/40 italic">
            {activeTab === "bookings" ? "Reservations Data Stream" : "Users Data Registry"}
          </div>
          
          {activeTab === "bookings" ? (
            bookings.map((booking) => (
              <div key={booking.id} className="bg-[#0A0B0D] p-10 flex flex-col md:flex-row md:items-center justify-between gap-10 hover:bg-white/[0.02] transition-colors">
                <div className="grid gap-3">
                  <span className="text-[8px] uppercase font-black text-white/20 tracking-widest bg-white/5 px-2 py-1 w-fit mb-2">{booking.id}</span>
                  <div>
                    <h4 className="text-2xl font-black italic uppercase tracking-tight text-white mb-1 group flex items-center gap-4">
                      {booking.productName}
                      <span className="text-[10px] not-italic text-white/40 border border-white/10 px-3 py-1 font-bold tracking-widest tracking-normal">
                        {booking.paymentMethod.replace('_', ' ').toUpperCase()}
                      </span>
                    </h4>
                    <div className="flex flex-wrap items-center gap-4 text-[11px] font-bold text-white/40 uppercase tracking-[0.1em]">
                      <span className="text-white normal-case">{booking.userEmail}</span>
                      <div className="w-[2px] h-[2px] bg-white/20"></div>
                      <span className="text-white/60">{booking.carModel}</span>
                      <div className="w-[2px] h-[2px] bg-white/20"></div>
                      <span className="text-white bg-white/10 px-2 py-0.5">{formatCurrency(booking.price)}</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  <button 
                    onClick={() => updatePoints(booking.userId, booking.price * 0.02)}
                    className="px-8 py-4 bg-white text-black text-[10px] font-black uppercase tracking-widest hover:bg-[#E5E7EB] transition-all flex items-center gap-3"
                  >
                    Confirm Payout <div className="w-1.5 h-1.5 bg-black"></div>
                  </button>
                  <div className="px-6 py-4 border border-white/10 flex items-center">
                     <span className="text-[10px] text-white/60 font-black tracking-widest uppercase">{booking.status}</span>
                  </div>
                </div>
              </div>
            ))
          ) : (
            users.map((u) => (
              <div key={u.uid} className="bg-[#0A0B0D] p-10 flex flex-col md:flex-row md:items-center justify-between gap-10 hover:bg-white/[0.02] transition-colors">
                <div className="grid gap-3">
                  <span className="text-[8px] uppercase font-black text-white/20 tracking-widest bg-white/5 px-2 py-1 w-fit mb-2">{u.uid}</span>
                  <div>
                    <h4 className="text-2xl font-black italic uppercase tracking-tight text-white mb-2 group flex items-center gap-4">
                      {u.companyName || u.displayName || u.email}
                      {u.isAdmin && <span className="text-[8px] not-italic bg-white/10 px-2 py-1 uppercase text-white/40">Admin</span>}
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2 text-[10px] font-bold uppercase tracking-[0.2em] text-white/30">
                       <div className="flex items-center gap-3">
                         <span className="text-white/10 w-16 italic">Email</span>
                         <span className="text-white normal-case tracking-normal">{u.email}</span>
                       </div>
                       <div className="flex items-center gap-3">
                         <span className="text-white/10 w-16 italic">Phone</span>
                         <span className="text-white">{u.phone || "N/A"}</span>
                       </div>
                       <div className="flex items-center gap-3">
                         <span className="text-white/10 w-16 italic">Biz No</span>
                         <span className="text-white">{u.businessNumber || "N/A"}</span>
                       </div>
                       <div className="flex items-center gap-3">
                         <span className="text-white/10 w-16 italic">Points</span>
                         <span className="text-white">{formatCurrency(u.points || 0)}</span>
                       </div>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  <button 
                    onClick={() => toggleApproval(u.uid, u.isApproved)}
                    className={cn(
                      "px-8 py-4 text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-3",
                      u.isApproved 
                        ? "bg-red-500/10 text-red-500 border border-red-500/20 hover:bg-red-500 text-white" 
                        : "bg-white text-black hover:bg-[#E5E7EB]"
                    )}
                  >
                    {u.isApproved ? (
                      <>Revoke Access <UserX size={14} /></>
                    ) : (
                      <>Approve Member <UserCheck size={14} /></>
                    )}
                  </button>
                </div>
              </div>
            ))
          )}

          {((activeTab === "bookings" && bookings.length === 0) || (activeTab === "users" && users.length === 0)) && (
            <div className="text-center py-40 bg-[#0A0B0D]">
              <p className="text-white/20 text-[10px] uppercase font-bold tracking-[0.5em] italic">No active data streams found in vault</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<any>(null);
  const [showAdmin, setShowAdmin] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<FilmProduct | null>(null);
  const [carModel, setCarModel] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"bank_transfer" | "kakao_pay" | "card">("bank_transfer");
  const [bookingLoading, setBookingLoading] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        // Sync or Create user profile
        try {
          const userRef = doc(db, "users", u.uid);
          const snap = await getDoc(userRef);
          if (snap.exists()) {
            setProfile(snap.data());
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.GET, "users");
        }
      } else {
        setProfile(null);
      }
    });
    return () => unsubscribe();
  }, []);

  const logout = () => signOut(auth).then(() => setShowAdmin(false));

  const handleBooking = async () => {
    if (!user || !selectedProduct) return;
    if (!profile?.isApproved) {
      alert("관리자 승인 대기 중입니다.");
      return;
    }
    if (!carModel.trim()) {
      alert("차량 모델을 입력해주세요.");
      return;
    }
    
    setBookingLoading(true);
    try {
      const payload = {
        userId: user.uid,
        userEmail: user.email,
        productName: selectedProduct.name,
        price: selectedProduct.price,
        status: "pending",
        paymentMethod,
        carModel,
        createdAt: serverTimestamp(),
      };
      await addDoc(collection(db, "bookings"), payload);
      alert("예약이 완료되었습니다! 관리자가 확인 후 적립금을 지급해 드립니다.");
      setSelectedProduct(null);
      setCarModel("");
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, "bookings");
    } finally {
      setBookingLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-white selection:text-black">
      <Navbar 
        user={user} 
        isAdmin={profile?.isAdmin}
        onLogin={() => setIsAuthModalOpen(true)} 
        onLogout={logout} 
        onDashboardToggle={() => setShowAdmin(!showAdmin)}
        showAdmin={showAdmin}
      />

      <AuthModal 
        isOpen={isAuthModalOpen} 
        onClose={() => setIsAuthModalOpen(false)} 
        onSuccess={() => setIsAuthModalOpen(false)} 
      />

      {user && profile && !profile.isApproved && !profile.isAdmin && !showAdmin && (
        <section className="fixed inset-0 z-[150] bg-black/90 backdrop-blur-3xl flex items-center justify-center p-10">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-2xl w-full border border-white/10 p-12 bg-white/5 space-y-8"
          >
            <div className="w-16 h-16 border border-white/20 flex items-center justify-center mb-10">
              <ShieldAlert className="text-white/40" size={32} />
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-[0.4em] font-bold text-white/30 block mb-4">Account Status</span>
              <h2 className="text-4xl md:text-5xl font-black italic uppercase tracking-tighter leading-none mb-6">Approval <br/>Pending Control</h2>
              <p className="text-white/40 font-light leading-relaxed uppercase tracking-wider text-[11px]">
                귀하의 계정은 현재 관리자의 승인을 대기 중입니다. <br/>
                사업자 확인 및 승인 절차 후 모든 기능을 이용하실 수 있습니다. <br/>
                가입 시 입력하신 업체명: <span className="text-white italic">{profile.companyName || profile.displayName || "N/A"}</span>
              </p>
            </div>
            <div className="pt-10 border-t border-white/10">
               <button onClick={logout} className="text-white/20 hover:text-white transition-colors text-[10px] font-black uppercase tracking-[0.3em] flex items-center gap-3">
                 Exit System <LogOut size={12} />
               </button>
            </div>
          </motion.div>
        </section>
      )}

      <AnimatePresence mode="wait">
        {showAdmin ? (
          <motion.div
            key="admin"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <AdminDashboard onBack={() => setShowAdmin(false)} />
          </motion.div>
        ) : (
          <motion.main
            key="main"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <Hero />
            
            <section id="products" className="py-24 px-6 max-w-7xl mx-auto">
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.5em] text-white/50 mb-3 block">Our Collection</span>
                  <h2 className="text-5xl md:text-6xl font-bold tracking-tighter">Line-up</h2>
                </div>
                <div className="max-w-md">
                  <p className="text-white/60 font-light leading-relaxed">
                    FAIRY FILM은 단순한 필름이 아닙니다. 차량의 가치를 보존하고, 시각적 깊이를 더하는 최상급 전문가용 보호 솔루션입니다.
                  </p>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {PRODUCTS.map((product) => (
                  <ProductCard 
                    key={product.id} 
                    product={product} 
                    showPrice={!!user}
                    onSelect={(p) => {
                    if (!user) {
                      setIsAuthModalOpen(true);
                    } else {
                      setSelectedProduct(p);
                    }
                  }} />
                ))}
              </div>
            </section>

            {/* Values Section */}
            <section className="py-40 px-10 border-t border-white/10 bg-[#07080A]">
              <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-32 items-center">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.5em] text-white/30 mb-6 block font-bold">Standard of Excellence</span>
                  <h2 className="text-6xl md:text-8xl font-light tracking-tighter mb-16 leading-none">독보적인 <span className="font-bold block">기술력</span></h2>
                  <div className="grid gap-12">
                    {[
                      { icon: Shield, title: "세라믹 코팅 자가 복원", desc: "미세 스크래치는 태양열이나 온수만으로도 스스로 사라집니다." },
                      { icon: Zap, title: "강력한 발수/방오력", desc: "각종 오염물질로부터 도장면을 완벽히 격리하여 청결을 유지합니다." },
                      { icon: Palette, title: "심미적 완성도", desc: "오렌지 필 현상 없이 매끄러운 표면과 깊이 있는 광택을 선사합니다." }
                    ].map((feature, i) => (
                      <div key={feature.title} className="flex gap-8 group">
                        <div className="w-16 h-16 border border-white/10 flex items-center justify-center shrink-0 group-hover:bg-white group-hover:text-black transition-all">
                          <feature.icon size={28} />
                        </div>
                        <div className="flex flex-col justify-center">
                          <h4 className="font-black text-xs uppercase tracking-widest mb-2">{feature.title}</h4>
                          <p className="text-white/40 text-sm font-light leading-relaxed">{feature.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="relative group">
                  <div className="absolute -inset-4 border border-white/5 -z-10 group-hover:border-white/20 transition-all"></div>
                  <img 
                    src="https://images.unsplash.com/photo-1603584173870-7f48a992a28b?auto=format&fit=crop&q=80&w=1200" 
                    className="w-full h-full object-cover mix-blend-luminosity brightness-50"
                    alt="Car Care"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 border border-white/10"></div>
                  <div className="absolute bottom-10 right-10 flex flex-col items-end">
                    <p className="text-5xl font-black italic tracking-tighter text-white/20">FF01</p>
                    <p className="text-[10px] font-bold tracking-[0.3em] uppercase text-white/40">Geometric Spec</p>
                  </div>
                </div>
              </div>
            </section>
          </motion.main>
        )}
      </AnimatePresence>

      {/* Booking Modal */}
      <AnimatePresence>
        {selectedProduct && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedProduct(null)}
              className="absolute inset-0 bg-[#0A0B0D]/95 backdrop-blur-md"
            />
            <motion.div 
              initial={{ x: 100, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 100, opacity: 0 }}
              className="relative bg-[#121418] border border-white/10 w-full max-w-xl shadow-2xl"
            >
              <div className="p-12">
                <div className="flex justify-between items-start mb-12">
                  <div>
                    <span className="text-[10px] uppercase tracking-[0.4em] text-white/30 mb-3 block font-bold italic">RESERVATION REQUEST</span>
                    <h3 className="text-4xl font-black tracking-tighter uppercase">{selectedProduct.name} 예약</h3>
                    <div className="text-xl font-light text-white/60 mt-2">{formatCurrency(selectedProduct.price)}</div>
                  </div>
                  <button 
                    onClick={() => setSelectedProduct(null)}
                    className="w-10 h-10 border border-white/10 flex items-center justify-center hover:bg-white hover:text-black transition-all"
                  >
                    <Plus className="rotate-45" size={20} />
                  </button>
                </div>

                <div className="space-y-10">
                  <div className="border-b border-white/10 pb-2">
                    <label className="text-[10px] uppercase tracking-widest font-bold text-white/40 mb-3 block">차량 정보</label>
                    <input 
                      type="text" 
                      placeholder="차량 모델명을 입력해주세요 (예: 포르쉐 911)"
                      value={carModel}
                      onChange={(e) => setCarModel(e.target.value)}
                      className="w-full bg-transparent border-none px-0 py-2 focus:outline-none focus:ring-0 text-xl font-bold placeholder:text-white/10"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] uppercase tracking-widest font-bold text-white/40 mb-5 block">결제 수단 선택</label>
                    <div className="grid grid-cols-1 gap-2">
                      {[
                        { id: 'bank_transfer', label: '무통장 입금', sub: '2% 적립 혜택' }
                      ].map((method) => (
                        <button
                          key={method.id}
                          onClick={() => setPaymentMethod(method.id as any)}
                          className={cn(
                            "flex items-center justify-between p-6 border transition-all text-left",
                            paymentMethod === method.id 
                              ? "bg-white text-black border-white" 
                              : "bg-transparent border-white/10 text-white/60 hover:border-white/30 hover:text-white"
                          )}
                        >
                          <div>
                            <p className="font-black text-xs uppercase tracking-widest">{method.label}</p>
                            <p className={cn("text-[10px] uppercase italic opacity-60")}>{method.sub}</p>
                          </div>
                          {paymentMethod === method.id && <div className="w-2 h-2 bg-black"></div>}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Bank Transfer Instructions */}
                  <AnimatePresence>
                    {paymentMethod === 'bank_transfer' && (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="p-6 bg-white/5 border border-white/5 space-y-4">
                          <div className="flex justify-between items-center text-xs">
                            <span className="text-white/40">입금 계좌</span>
                            <span className="text-white font-bold tracking-widest">하나은행 435-910927-2850</span>
                          </div>
                          <div className="flex justify-between items-center text-xs">
                            <span className="text-white/40">예금주</span>
                            <span className="text-white font-bold">주식회사 페어리필름</span>
                          </div>
                          <div className="pt-2 border-t border-white/5">
                            <p className="text-[10px] text-blue-400 font-bold italic">
                              * 무통장 입금 시 확인 후 결제 금액의 2%가 적립금으로 자동 지급됩니다.
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <button 
                    onClick={handleBooking}
                    disabled={bookingLoading}
                    className="w-full py-6 bg-white text-black font-black uppercase tracking-[0.2em] text-xs hover:bg-white/90 disabled:opacity-50 transition-all flex items-center justify-center gap-4"
                  >
                    {bookingLoading ? (
                      <div className="w-5 h-5 border-2 border-black/20 border-t-black animate-spin" />
                    ) : (
                      <>
                        <ArrowRight size={16} />
                        예약 확정하기
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <footer className="py-24 px-10 border-t border-white/10 bg-[#0A0B0D]">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-20">
          <div className="lg:col-span-2">
            <div className="flex items-center space-x-3 mb-8">
              <div className="w-6 h-6 border border-white rotate-45 flex items-center justify-center">
                <div className="w-3 h-3 bg-white"></div>
              </div>
              <span className="text-xl font-bold tracking-[0.3em] uppercase">Fairy Film</span>
            </div>
            <p className="text-white/30 text-xs max-w-xs font-light leading-relaxed uppercase tracking-wider">
              Premium automotive PPF solution. Elevating vehicle protection through geometric precision and advanced chemistry.
            </p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.3em] font-bold text-white/20 mb-8">Navigation</p>
            <ul className="space-y-4 text-[10px] uppercase font-bold tracking-widest text-white/40">
              <li><a href="#" className="hover:text-white transition-colors">Line-up</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Gallery</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Lab Status</a></li>
            </ul>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.3em] font-bold text-white/20 mb-8">Legal</p>
            <ul className="space-y-4 text-[10px] uppercase font-bold tracking-widest text-white/40">
              <li><a href="#" className="hover:text-white transition-colors">Privacy</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Warranty</a></li>
            </ul>
          </div>
        </div>
        <div className="max-w-[1440px] mx-auto mt-24 pt-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center text-[10px] text-white/10 uppercase tracking-[0.3em] font-black">
          <p>© 2026 FAIRY FILM CORP. ALL RIGHTS RESERVED.</p>
          <div className="flex space-x-8 mt-6 md:mt-0">
            <span>Secure Auth</span>
            <span>Firestore DB</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
