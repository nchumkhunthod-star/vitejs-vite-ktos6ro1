import React, { useState, useEffect } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, doc, setDoc, collection, addDoc, onSnapshot, updateDoc, deleteDoc } from 'firebase/firestore';
import { Edit3, Save, Mail, MessageSquare, Lock, Unlock, Eye, X, Send, Globe, Cpu, Zap, CheckCircle, XCircle, Key, FileText, Users, ArrowRight } from 'lucide-react';

// --- 1. การตั้งค่า Firebase (กุญแจของน้องนฤเบศ ของแท้ 100%) ---
const firebaseConfig = {
  apiKey: "AIzaSyAEQwaOF2i8GYpx0zqUWi1_T7RZ6Yvwizc",
  authDomain: "os-2026-nexus.firebaseapp.com",
  projectId: "os-2026-nexus",
  storageBucket: "os-2026-nexus.firebasestorage.app",
  messagingSenderId: "1092947737339",
  appId: "1:1092947737339:web:97b9dcdc7f7b8189a18e5e",
  measurementId: "G-CZ5LB7Z0PQ"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const myAppId = 'ntech-nexus-main';

// ค่าเริ่มต้น
const defaultSettings = {
  adminPassword: "282542@Best",
  siteTitle: "N-TECH GLOBAL",
  siteSubtitle: "อนาคตเริ่มต้นที่นี่ ศูนย์รวมนวัตกรรมที่ล้ำสมัยที่สุด",
  aboutText: "รวบรวมความรู้ ข่าวสาร และเทคโนโลยีจากทั่วทุกมุมโลก ไร้รอยต่อ เสถียรที่สุด"
};

export default function App() {
  // --- โหลด Tailwind CSS อัตโนมัติ (ไม่ต้องตั้งค่าเอง) ---
  useEffect(() => {
    const script = document.createElement('script');
    script.src = "https://cdn.tailwindcss.com";
    document.head.appendChild(script);
  }, []);

  // --- States: ระบบพื้นฐาน ---
  const [user, setUser] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [introStage, setIntroStage] = useState(0); // 0: Hello, 1: App
  const [toast, setToast] = useState({ show: false, msg: "", type: "info" });

  // --- States: ข้อมูลเว็บไซต์ ---
  const [settings, setSettings] = useState(defaultSettings);
  const [articles, setArticles] = useState<any[]>([]);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [feedbacks, setFeedbacks] = useState<any[]>([]);
  const [subscribers, setSubscribers] = useState<any[]>([]);

  // --- States: UI ---
  const [editMode, setEditMode] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [showDashboard, setShowDashboard] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [activeTab, setActiveTab] = useState("articles");

  // --- States: ฟอร์มหน้าเว็บ ---
  const [emailInput, setEmailInput] = useState("");
  const [feedbackInput, setFeedbackInput] = useState("");
  const [submitWork, setSubmitWork] = useState({ title: "", author: "", content: "" });

  // --- 2. เข้าระบบและดึงข้อมูลแบบ Real-time ---
  useEffect(() => {
    const initAuth = async () => {
      try {
        await signInAnonymously(auth);
      } catch (error) { console.error("Auth error:", error); }
    };
    initAuth();

    const unsubscribeAuth = onAuthStateChanged(auth, setUser);
    return () => unsubscribeAuth();
  }, []);

  useEffect(() => {
    if (!user) return;

    // 1. ฟังการตั้งค่าหลัก
    const settingsRef = doc(db, 'config', 'main');
    const unsubSettings = onSnapshot(settingsRef, (docSnap) => {
      if (docSnap.exists()) setSettings(docSnap.data() as any);
      else setDoc(settingsRef, defaultSettings);
    });

    // 2. ฟังข่าวสาร/บทความ
    const articlesRef = collection(db, 'articles');
    const unsubArticles = onSnapshot(articlesRef, (snap) => {
      setArticles(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    });

    // 3. ฟังผลงาน
    const subsRef = collection(db, 'submissions');
    const unsubSubs = onSnapshot(subsRef, snap => setSubmissions(snap.docs.map(doc => ({ id: doc.id, ...doc.data() }))));

    // 4. ฟังอีเมล
    const emailRef = collection(db, 'subscribers');
    const unsubEmails = onSnapshot(emailRef, snap => setSubscribers(snap.docs.map(doc => ({ id: doc.id, ...doc.data() }))));

    // 5. ฟัง Feedbacks
    const fbRef = collection(db, 'feedbacks');
    const unsubFb = onSnapshot(fbRef, snap => setFeedbacks(snap.docs.map(doc => ({ id: doc.id, ...doc.data() }))));

    // ใส่ข้อมูลจำลองถ้าเว็บยังว่างเปล่า
    setTimeout(() => {
        if(articles.length === 0 && !loading) {
            addDoc(articlesRef, {
                title: "Apple Vision Pro สร้างมาตรฐานใหม่",
                excerpt: "การประมวลผลเชิงพื้นที่ (Spatial Computing) กำลังเปลี่ยนวิธีที่เราโต้ตอบกับโลกดิจิทัลไปตลอดกาล",
                image: "https://images.unsplash.com/photo-1593508512255-86ab42a8e620?auto=format&fit=crop&q=80&w=800",
                timestamp: Date.now()
            });
            addDoc(articlesRef, {
                title: "Neuralink ปลูกถ่ายชิปในมนุษย์สำเร็จ",
                excerpt: "นวัตกรรมเชื่อมต่อสมองเข้ากับคอมพิวเตอร์ ทำงานได้จริงเสถียรที่สุดในโลก ก้าวแรกสู่ยุคไซบอร์ก",
                image: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=800",
                timestamp: Date.now()
            });
        }
    }, 3000);

    return () => { unsubSettings(); unsubArticles(); unsubSubs(); unsubEmails(); unsubFb(); };
  }, [user]);

  // --- Intro Animation Sequence ---
  useEffect(() => {
    const timer = setTimeout(() => {
      setIntroStage(1);
    }, 4500); 
    return () => clearTimeout(timer);
  }, []);

  const showMessage = (msg: string, type = "success") => {
    setToast({ show: true, msg, type });
    setTimeout(() => setToast({ show: false, msg: "", type: "info" }), 3000);
  };

  // --- 1. ผู้ใช้ทั่วไป: ส่งข้อมูล ---
  const handleSubscribe = async (e: any) => {
    e.preventDefault();
    if (!emailInput) return;
    await addDoc(collection(db, 'subscribers'), { email: emailInput, date: Date.now() });
    showMessage("🎉 สมัครรับข่าวสารสำเร็จ!");
    setEmailInput("");
  };

  const handleSubmitWork = async (e: any) => {
    e.preventDefault();
    await addDoc(collection(db, 'submissions'), { ...submitWork, date: Date.now() });
    showMessage("📩 ส่งผลงานเรียบร้อย รอแอดมินอนุมัติครับ");
    setSubmitWork({ title: "", author: "", content: "" });
  };

  const handleFeedbackSubmit = async (e: any) => {
    e.preventDefault(); 
    await addDoc(collection(db, 'feedbacks'), { message: feedbackInput, date: Date.now() }); 
    setFeedbackInput(""); 
    showMessage("ส่งข้อความถึงผู้พัฒนาแล้ว"); 
  }

  // --- 2. Admin: การจัดการ ---
  const handleLogin = (e: any) => {
    e.preventDefault();
    if (passwordInput === settings.adminPassword) {
      setIsAdmin(true); setShowAdminLogin(false); setPasswordInput("");
      showMessage("🔓 เข้าสู่ระบบผู้ดูแลโลกสำเร็จ");
    } else {
      showMessage("❌ รหัสผ่านไม่ถูกต้อง", "error");
    }
  };

  const updateSetting = async (field: string, value: string) => {
    const ref = doc(db, 'config', 'main');
    await updateDoc(ref, { [field]: value });
  };

  const handleApproveWork = async (work: any) => {
    await addDoc(collection(db, 'articles'), {
      title: work.title, excerpt: work.content, image: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80&w=800", timestamp: Date.now()
    });
    await deleteDoc(doc(db, 'submissions', work.id));
    showMessage("✅ อนุมัติผลงานขึ้นเว็บเรียบร้อย", "success");
  };

  const handleDeleteWork = async (id: string, collectionName: string) => {
    await deleteDoc(doc(db, collectionName, id));
    showMessage("🗑 ลบข้อมูลเรียบร้อย");
  };

  // --- CSS Animation ---
  const injectStyles = `
    @keyframes typing { from { width: 0 } to { width: 100% } }
    @keyframes blink { 50% { border-color: transparent } }
    @keyframes gradientShift { 
        0% { background-position: 0% 50%; } 
        50% { background-position: 100% 50%; } 
        100% { background-position: 0% 50%; } 
    }
    .liquid-bg {
        background: linear-gradient(-45deg, #0f172a, #1e1b4b, #020617, #172554);
        background-size: 400% 400%;
        animation: gradientShift 15s ease infinite;
    }
    .glass-card {
        background: rgba(255, 255, 255, 0.03);
        backdrop-filter: blur(16px);
        -webkit-backdrop-filter: blur(16px);
        border: 1px solid rgba(255, 255, 255, 0.05);
    }
    .typing-text {
        overflow: hidden; white-space: nowrap; border-right: 3px solid white;
        animation: typing 1.5s steps(30, end), blink .75s step-end infinite;
    }
  `;

  if (introStage === 0) {
    return (
      <div className="fixed inset-0 bg-black flex items-center justify-center z-50">
        <style>{injectStyles}</style>
        <div className="text-white text-5xl md:text-8xl font-thin tracking-widest typing-text">
           สวัสดี
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen liquid-bg text-slate-200 font-sans selection:bg-blue-600 selection:text-white transition-opacity duration-1000 ease-in-out">
      <style>{injectStyles}</style>

      {toast.show && (
        <div className={`fixed top-6 right-6 z-50 px-6 py-4 rounded-xl shadow-2xl font-bold flex items-center gap-3 animate-bounce ${toast.type === 'error' ? 'bg-red-600' : 'bg-gradient-to-r from-blue-600 to-indigo-600'}`}>
          {toast.type === 'error' ? <XCircle /> : <CheckCircle />} {toast.msg}
        </div>
      )}

      <nav className="fixed top-0 w-full z-40 glass-card border-b-0 border-white/10">
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Globe className="text-blue-400 w-8 h-8 animate-pulse" />
            <span className="text-2xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400">
              {settings.siteTitle}
            </span>
          </div>
          <div>
            {isAdmin ? (
              <div className="flex gap-3">
                <button onClick={() => setShowDashboard(true)} className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-full font-semibold flex items-center gap-2 shadow-[0_0_15px_rgba(79,70,229,0.5)] transition-all">
                  <Eye size={18} /> ระบบหลังบ้าน
                </button>
                <button onClick={() => { setIsAdmin(false); setEditMode(false); }} className="p-2 bg-red-500/20 text-red-400 hover:bg-red-500 hover:text-white rounded-full transition-all">
                  <Unlock size={18} />
                </button>
              </div>
            ) : (
              <button onClick={() => setShowAdminLogin(true)} className="text-slate-500 hover:text-white transition-colors">
                <Lock size={24} />
              </button>
            )}
          </div>
        </div>
      </nav>

      {isAdmin && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 glass-card px-6 py-3 rounded-full flex items-center gap-4 shadow-2xl shadow-blue-900/50 border border-blue-500/30">
          <span className="text-blue-400 font-bold flex items-center gap-2">
            <Cpu size={20} /> โหมดพระเจ้า
          </span>
          <button onClick={() => setEditMode(!editMode)} className={`px-4 py-2 rounded-full font-bold transition-all ${editMode ? 'bg-yellow-500 text-black' : 'bg-white/10 hover:bg-white/20'}`}>
            {editMode ? "หยุดแก้ไข" : "เปิดการแก้ไข"}
          </button>
        </div>
      )}

      <header className="relative pt-40 pb-32 px-6 flex flex-col items-center justify-center text-center overflow-hidden min-h-[80vh]">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-blue-600/20 rounded-full blur-[120px] -z-10"></div>
        
        {editMode ? (
          <input className="text-4xl md:text-8xl font-black mb-6 bg-transparent border-b-2 border-blue-500 focus:outline-none text-center w-full max-w-4xl" 
                 value={settings.siteTitle} onChange={(e) => updateSetting('siteTitle', e.target.value)} />
        ) : (
          <h1 className="text-4xl md:text-8xl font-black mb-6 tracking-tight drop-shadow-2xl">{settings.siteTitle}</h1>
        )}

        {editMode ? (
          <textarea className="text-lg md:text-3xl text-blue-200 mb-8 bg-transparent border-b border-blue-400 focus:outline-none text-center w-full max-w-3xl resize-none" 
                    value={settings.siteSubtitle} onChange={(e) => updateSetting('siteSubtitle', e.target.value)} rows={2} />
        ) : (
          <p className="text-lg md:text-3xl text-blue-200 mb-8 max-w-3xl font-light">{settings.siteSubtitle}</p>
        )}
      </header>

      <section className="py-24 px-6 z-10 relative bg-black/40 backdrop-blur-sm border-y border-white/5">
        <div className="container mx-auto">
          <div className="flex flex-col mb-12">
            <h2 className="text-3xl md:text-4xl font-black mb-4 flex items-center gap-3">
              <Zap className="text-yellow-400" /> ข้อมูลและข่าวสารล้ำยุค
            </h2>
            {editMode ? (
              <textarea className="w-full bg-white/5 border border-white/10 rounded p-2 text-slate-300" 
                        value={settings.aboutText} onChange={(e) => updateSetting('aboutText', e.target.value)} rows={2}/>
            ) : (
              <p className="text-slate-400 max-w-2xl text-lg">{settings.aboutText}</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {articles.map((article) => (
              <div key={article.id} className="glass-card rounded-3xl overflow-hidden hover:-translate-y-2 transition-transform duration-500 group">
                <div className="h-48 overflow-hidden relative">
                  <img src={article.image} alt={article.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
                </div>
                <div className="p-6 relative">
                  <h3 className="text-xl font-bold mb-3 leading-tight">{article.title}</h3>
                  <p className="text-slate-400 text-sm mb-6 line-clamp-3">{article.excerpt}</p>
                  <button className="flex items-center gap-2 text-blue-400 font-bold hover:text-blue-300 transition-colors">
                    อ่านต่อ <ArrowRight size={16} />
                  </button>
                  {isAdmin && (
                    <button onClick={() => handleDeleteWork(article.id, 'articles')} className="absolute top-4 right-4 p-2 bg-red-500/20 text-red-400 rounded-full hover:bg-red-500 hover:text-white">
                      <X size={16} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 px-6">
        <div className="container mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10">
          
          <div className="glass-card p-8 rounded-3xl relative overflow-hidden">
            <h3 className="text-2xl font-black mb-2 flex items-center gap-3">
              <FileText className="text-indigo-400" /> เสนอผลงาน
            </h3>
            <p className="text-slate-400 mb-6 text-sm">ส่งมาให้แอดมินพิจารณานำขึ้นเว็บไซต์หลัก</p>
            <form onSubmit={handleSubmitWork} className="space-y-4">
              <input type="text" placeholder="หัวข้อเรื่อง..." required className="w-full bg-black/50 border border-white/10 rounded-xl p-4 focus:border-indigo-500 focus:outline-none" value={submitWork.title} onChange={e => setSubmitWork({...submitWork, title: e.target.value})} />
              <input type="text" placeholder="ชื่อผู้เขียน / นามปากกา..." required className="w-full bg-black/50 border border-white/10 rounded-xl p-4 focus:border-indigo-500 focus:outline-none" value={submitWork.author} onChange={e => setSubmitWork({...submitWork, author: e.target.value})} />
              <textarea placeholder="เนื้อหาที่คุณอยากนำเสนอ..." required rows={3} className="w-full bg-black/50 border border-white/10 rounded-xl p-4 focus:border-indigo-500 focus:outline-none resize-none" value={submitWork.content} onChange={e => setSubmitWork({...submitWork, content: e.target.value})}></textarea>
              <button type="submit" className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 font-bold rounded-xl flex justify-center items-center gap-2 transition-all">
                <Send size={18} /> ส่งให้แอดมินตรวจ
              </button>
            </form>
          </div>

          <div className="space-y-8">
            <div className="glass-card p-8 rounded-3xl">
              <h3 className="text-xl font-bold mb-4 flex items-center gap-3">
                <Mail className="text-blue-400" /> สมัครรับข้อมูล
              </h3>
              <form onSubmit={handleSubscribe} className="flex flex-col gap-3">
                <input type="email" placeholder="กรอกอีเมลของคุณ..." required className="bg-black/50 border border-white/10 rounded-xl p-4 focus:border-blue-500 focus:outline-none" value={emailInput} onChange={e => setEmailInput(e.target.value)} />
                <button type="submit" className="py-4 bg-blue-600 hover:bg-blue-500 font-bold rounded-xl transition-all">รับข่าวสาร</button>
              </form>
            </div>

            <div className="glass-card p-8 rounded-3xl">
              <h3 className="text-xl font-bold mb-4 flex items-center gap-3">
                <MessageSquare className="text-purple-400" /> Feedback
              </h3>
              <form onSubmit={handleFeedbackSubmit} className="flex flex-col gap-3">
                <input type="text" placeholder="ข้อเสนอแนะ..." required className="bg-black/50 border border-white/10 rounded-xl p-4 focus:border-purple-500 focus:outline-none" value={feedbackInput} onChange={e => setFeedbackInput(e.target.value)} />
                <button type="submit" className="py-4 bg-purple-600 hover:bg-purple-500 font-bold rounded-xl transition-all">ส่งข้อความ</button>
              </form>
            </div>
          </div>

        </div>
      </section>

      <footer className="border-t border-white/10 bg-black/80 backdrop-blur-xl py-16 text-center">
        <div className="container mx-auto px-6">
          <Globe className="text-slate-600 w-12 h-12 mx-auto mb-6" />
          <h2 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500 mb-2">
            นฤเบศ ชุ่มขุนทด
          </h2>
          <p className="text-slate-400 font-medium tracking-widest uppercase mb-8">Lead Developer & Founder | Age 13</p>
          <div className="w-24 h-1 bg-gradient-to-r from-blue-600 to-purple-600 mx-auto rounded-full mb-8"></div>
          <p className="text-slate-500 text-sm">© {new Date().getFullYear()} N-Tech Global. ระบบประมวลผลไร้รอยต่อ เสถียรที่สุดในโลก</p>
        </div>
      </footer>

      {showAdminLogin && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-xl z-50 flex items-center justify-center p-4">
          <div className="glass-card p-8 rounded-3xl w-full max-w-md relative border border-blue-500/30">
            <button onClick={() => setShowAdminLogin(false)} className="absolute top-4 right-4 text-slate-500">
              <X size={24} />
            </button>
            <Lock className="w-12 h-12 text-blue-500 mb-4 mx-auto animate-pulse" />
            <h2 className="text-2xl font-black text-center mb-2">ระบบควบคุม</h2>
            <form onSubmit={handleLogin} className="mt-6">
              <input type="password" placeholder="รหัสผ่าน..." className="w-full bg-black/50 border border-blue-500/50 rounded-xl px-4 py-4 mb-4 focus:outline-none text-center text-xl tracking-[0.5em]" value={passwordInput} onChange={e => setPasswordInput(e.target.value)} />
              <button type="submit" className="w-full bg-blue-600 hover:bg-blue-500 text-white py-4 rounded-xl font-bold">ยืนยันรหัสผ่าน</button>
            </form>
          </div>
        </div>
      )}

      {showDashboard && isAdmin && (
        <div className="fixed inset-0 bg-slate-950 z-50 flex flex-col overflow-y-auto">
          <header className="bg-black/50 border-b border-white/10 px-6 py-4 flex justify-between items-center sticky top-0 z-10">
            <div className="flex items-center gap-3">
              <Cpu className="text-blue-400" />
              <h1 className="text-lg font-bold text-white">หลังบ้าน N-TECH</h1>
            </div>
            <button onClick={() => setShowDashboard(false)} className="px-4 py-2 bg-slate-800 text-white rounded-full flex items-center gap-2 text-sm">
              <X size={16} /> ปิด
            </button>
          </header>

          <div className="flex flex-col md:flex-row p-4 gap-4">
            <div className="flex overflow-x-auto bg-black/30 p-2 rounded-xl gap-2 md:w-64 md:flex-col md:overflow-visible">
              {[
                { id: "articles", label: "ข่าวสาร" },
                { id: "submissions", label: `ผลงาน (${submissions.length})` },
                { id: "users", label: `อีเมล (${subscribers.length})` },
                { id: "feedback", label: "Feedback" },
                { id: "settings", label: "ตั้งค่ารหัส" },
              ].map(tab => (
                <button key={tab.id} onClick={() => setActiveTab(tab.id)} 
                        className={`whitespace-nowrap px-4 py-3 rounded-lg font-medium text-sm transition-all ${activeTab === tab.id ? 'bg-blue-600 text-white' : 'text-slate-400 bg-white/5'}`}>
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex-1 bg-white/5 rounded-xl p-4">
              
              {activeTab === "articles" && (
                <div className="grid gap-4">
                  {articles.map(art => (
                    <div key={art.id} className="bg-black/50 border border-white/10 p-4 rounded-xl">
                      <h4 className="font-bold">{art.title}</h4>
                      <button onClick={() => handleDeleteWork(art.id, 'articles')} className="mt-2 text-sm text-red-400">ลบทิ้ง</button>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === "submissions" && (
                <div className="grid gap-4">
                  {submissions.map(sub => (
                    <div key={sub.id} className="bg-indigo-900/20 border border-indigo-500/30 p-4 rounded-xl">
                      <h4 className="font-bold text-indigo-300">{sub.title}</h4>
                      <p className="text-sm text-slate-400 mb-2">ผู้เสนอ: {sub.author}</p>
                      <p className="text-sm text-slate-300 mb-4">{sub.content}</p>
                      <div className="flex gap-2">
                        <button onClick={() => handleApproveWork(sub)} className="px-4 py-2 bg-green-600 text-sm rounded-lg">อนุมัติ</button>
                        <button onClick={() => handleDeleteWork(sub.id, 'submissions')} className="px-4 py-2 bg-red-600/50 text-sm rounded-lg">ลบ</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === "users" && (
                <div className="grid gap-2">
                  {subscribers.map((u, i) => (
                    <div key={i} className="p-3 bg-black/50 rounded-lg flex justify-between text-sm">
                      <span className="text-blue-300">{u.email}</span>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === "feedback" && (
                <div className="grid gap-2">
                  {feedbacks.map((fb, i) => (
                    <div key={i} className="p-3 bg-black/50 rounded-lg text-sm">
                      <p>"{fb.message}"</p>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === "settings" && (
                <div className="bg-red-900/20 border border-red-500/30 p-4 rounded-xl">
                  <h3 className="text-lg font-bold text-red-400 mb-2">เปลี่ยนรหัสผ่าน Admin</h3>
                  <input type="text" className="w-full bg-black/50 border border-white/20 rounded-lg p-3 font-mono mb-4 text-white" value={settings.adminPassword} onChange={(e) => updateSetting('adminPassword', e.target.value)} />
                  <button onClick={() => showMessage("บันทึกเรียบร้อย")} className="w-full py-3 bg-red-600 font-bold rounded-lg text-white">
                    บันทึกรหัสผ่านใหม่
                  </button>
                </div>
              )}

            </div>
          </div>
        </div>
      )}

    </div>
  );
}

