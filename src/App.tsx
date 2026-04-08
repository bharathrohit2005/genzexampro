import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useLocation, Navigate } from "react-router-dom";
import { 
  BookOpen, 
  Home as HomeIcon, 
  Search, 
  User as UserIcon, 
  Settings, 
  LogOut, 
  Menu, 
  X, 
  Download, 
  Eye, 
  Bookmark, 
  Mic, 
  Send, 
  ChevronRight, 
  Plus, 
  Trash2, 
  CheckCircle, 
  AlertCircle,
  BrainCircuit,
  FileText,
  Phone,
  ArrowRight,
  ShieldCheck,
  MessageSquare,
  Layers
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { api } from "./lib/api";
import { generateMockTest } from "./lib/gemini";
import { User, Paper } from "./types";
import { Flashcards } from "./Flashcards";

// --- Auth Guard ---
const ProtectedRoute = ({ children, user }: { children: React.ReactNode; user: User | null }) => {
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

const AdminRoute = ({ children, user }: { children: React.ReactNode; user: User | null }) => {
  if (!user || user.role !== "admin") {
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
};

// --- Components ---

const Navbar = ({ user, onLogout }: { user: User | null; onLogout: () => void }) => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  if (!user) return null; // Don't show navbar if not logged in

  const navLinks = [
    { name: "Home", path: "/", icon: HomeIcon },
    { name: "Papers", path: "/papers", icon: FileText },
    { name: "Mock Test", path: "/mock-test", icon: BrainCircuit },
    { name: "Flashcards", path: "/flashcards", icon: Layers },
    { name: "Contact", path: "/contact", icon: Phone },
  ];

  if (user?.role === "admin") {
    navLinks.push({ name: "Admin", path: "/admin", icon: Settings });
  }

  return (
    <nav className="bg-white/80 backdrop-blur-md border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2 group">
              <div className="bg-indigo-600 p-2 rounded-xl group-hover:rotate-6 transition-transform">
                <BookOpen className="h-6 w-6 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900 tracking-tight font-display">Gen-z Exam Pro</span>
            </Link>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`flex items-center space-x-1.5 text-sm font-semibold transition-all ${
                  location.pathname === link.path ? "text-indigo-600" : "text-gray-500 hover:text-indigo-600"
                }`}
              >
                <link.icon className={`h-4 w-4 ${location.pathname === link.path ? "animate-pulse" : ""}`} />
                <span>{link.name}</span>
              </Link>
            ))}
            <div className="flex items-center space-x-4 pl-4 border-l border-gray-100">
              <Link to="/profile" className="flex items-center space-x-2 text-gray-700 hover:text-indigo-600 group">
                <div className="h-9 w-9 rounded-full bg-indigo-50 flex items-center justify-center border border-indigo-100 group-hover:bg-indigo-100 transition-colors">
                  <UserIcon className="h-5 w-5 text-indigo-600" />
                </div>
                <span className="text-sm font-bold">{user.name}</span>
              </Link>
              <button
                onClick={onLogout}
                className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                title="Logout"
              >
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-gray-500 hover:text-indigo-600"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-t border-gray-100 overflow-hidden"
          >
            <div className="px-4 pt-2 pb-6 space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setIsOpen(false)}
                  className="flex items-center space-x-3 px-3 py-3 rounded-lg text-base font-medium text-gray-700 hover:bg-indigo-50 hover:text-indigo-600"
                >
                  <link.icon className="h-5 w-5" />
                  <span>{link.name}</span>
                </Link>
              ))}
              <Link
                to="/profile"
                onClick={() => setIsOpen(false)}
                className="flex items-center space-x-3 px-3 py-3 rounded-lg text-base font-medium text-gray-700 hover:bg-indigo-50 hover:text-indigo-600"
              >
                <UserIcon className="h-5 w-5" />
                <span>Profile</span>
              </Link>
              <button
                onClick={() => { onLogout(); setIsOpen(false); }}
                className="flex w-full items-center space-x-3 px-3 py-3 rounded-lg text-base font-medium text-red-600 hover:bg-red-50"
              >
                <LogOut className="h-5 w-5" />
                <span>Logout</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

// --- Pages ---

const Footer = () => (
  <footer className="bg-white border-t border-gray-100 pt-16 pb-8 mt-20">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
        <div className="col-span-1 md:col-span-2">
          <Link to="/" className="flex items-center space-x-2 mb-6">
            <div className="bg-indigo-600 p-2 rounded-xl">
              <BookOpen className="h-6 w-6 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900 tracking-tight font-display">Gen-z Exam Pro</span>
          </Link>
          <p className="text-gray-500 max-w-sm leading-relaxed">
            Empowering students with the best academic resources and AI-driven mock tests. 
            Prepare smarter, score higher with our comprehensive platform.
          </p>
        </div>
        <div>
          <h4 className="font-bold text-gray-900 mb-6 uppercase text-xs tracking-widest">Quick Links</h4>
          <ul className="space-y-4 text-sm font-medium text-gray-500">
            <li><Link to="/" className="hover:text-indigo-600 transition-colors">Home</Link></li>
            <li><Link to="/papers" className="hover:text-indigo-600 transition-colors">Previous Papers</Link></li>
            <li><Link to="/mock-test" className="hover:text-indigo-600 transition-colors">Mock Tests</Link></li>
            <li><Link to="/contact" className="hover:text-indigo-600 transition-colors">Contact Us</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-bold text-gray-900 mb-6 uppercase text-xs tracking-widest">Support</h4>
          <ul className="space-y-4 text-sm font-medium text-gray-500">
            <li><a href="#" className="hover:text-indigo-600 transition-colors">Help Center</a></li>
            <li><a href="#" className="hover:text-indigo-600 transition-colors">Privacy Policy</a></li>
            <li><a href="#" className="hover:text-indigo-600 transition-colors">Terms of Service</a></li>
            <li><a href="#" className="hover:text-indigo-600 transition-colors">Cookie Policy</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-gray-50 pt-8 flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
        <p className="text-sm text-gray-400">© 2026 Gen-z Exam Pro. All rights reserved.</p>
        <div className="flex space-x-6">
          {/* Social icons could go here */}
        </div>
      </div>
    </div>
  </footer>
);

const Home = ({ user }: { user: User | null }) => {
  const [search, setSearch] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [recommended, setRecommended] = useState<Paper[]>([]);
  const [savedPapers, setSavedPapers] = useState<Paper[]>([]);
  const [mockTestScores, setMockTestScores] = useState<any[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    api.papers.list().then(papers => {
      // Robust filtering: compare lowercase and trim whitespace
      const filtered = papers.filter(p => 
        p.class?.toLowerCase().trim() === user?.standard?.toLowerCase().trim()
      ).slice(0, 4);
      setRecommended(filtered);
    }).catch(err => {
      console.error("Failed to load recommended papers:", err);
    });
    setSavedPapers(JSON.parse(localStorage.getItem('savedPapers') || '[]').slice(0, 4));
    setMockTestScores(JSON.parse(localStorage.getItem('mockTestScores') || '[]').slice(-4).reverse());
  }, [user]);

  const startVoiceSearch = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.warn("Voice recognition not supported in this browser.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setSearch(transcript);
      navigate(`/papers?q=${transcript}`);
    };
    recognition.start();
  };

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="relative pt-20 pb-32 overflow-hidden">
        {/* Background Image Overlay */}
        <div className="absolute inset-0">
          <img src="/hero-bg.png" alt="Background" className="w-full h-full object-cover opacity-30" />
        </div>
        
        <div className="absolute inset-0 bg-white/60 backdrop-blur-sm">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-indigo-100/50 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-100/50 rounded-full blur-3xl animate-pulse delay-700"></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-flex items-center px-4 py-1.5 rounded-full text-sm font-bold bg-indigo-50 text-indigo-600 mb-8 border border-indigo-100">
              <ShieldCheck className="h-4 w-4 mr-2" />
              Trusted by 10,000+ Students
            </span>
            <h1 className="text-5xl md:text-7xl font-bold text-gray-900 mb-8 leading-[1.1] tracking-tight font-display">
              Master Your Exams with <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-blue-600">
                AI-Powered Preparation
              </span>
            </h1>
            <p className="text-xl text-gray-500 mb-12 max-w-2xl mx-auto leading-relaxed">
              Access curated previous year papers, generate custom mock tests, 
              and track your progress with our advanced learning platform.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4">
              <div className="relative w-full max-w-lg group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-gray-400 group-focus-within:text-indigo-600 transition-colors" />
                </div>
                <input
                  type="text"
                  placeholder="Search for subjects, chapters, or years..."
                  className="w-full pl-12 pr-12 py-4 bg-white border border-gray-200 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-600 transition-all shadow-sm text-lg"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && navigate(`/papers?q=${search}`)}
                />
                <button 
                  onClick={startVoiceSearch}
                  className={`absolute inset-y-0 right-0 pr-4 flex items-center ${isListening ? "text-indigo-600" : "text-gray-400 hover:text-indigo-600"}`}
                >
                  <Mic className={`h-5 w-5 ${isListening ? "animate-bounce" : ""}`} />
                </button>
              </div>
              <button 
                onClick={() => navigate(`/papers?q=${search}`)}
                className="w-full sm:w-auto px-8 py-4 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 hover:shadow-lg hover:shadow-indigo-500/25 transition-all flex items-center justify-center group"
              >
                Find Papers
                <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              title: "Previous Papers",
              desc: "Access 10+ years of solved previous year question papers for all subjects.",
              icon: FileText,
              color: "bg-blue-50 text-blue-600",
              link: "/papers"
            },
            {
              title: "AI Mock Tests",
              desc: "Generate custom tests based on your syllabus and track your performance.",
              icon: BrainCircuit,
              color: "bg-indigo-50 text-indigo-600",
              link: "/mock-test"
            },
            {
              title: "Performance Tracking",
              desc: "Detailed analytics to help you identify your strengths and weaknesses.",
              icon: CheckCircle,
              color: "bg-emerald-50 text-emerald-600",
              link: "/profile"
            }
          ].map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              onClick={() => navigate(feature.link)}
              className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl transition-all cursor-pointer group"
            >
              <div className={`${feature.color} w-14 h-14 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                <feature.icon className="h-7 w-7" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
              <p className="text-gray-500 leading-relaxed">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Recommended Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-end mb-10">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Recommended for You</h2>
            <p className="text-gray-500">Curated papers based on your {user?.standard} standard</p>
          </div>
          <Link to="/papers" className="text-indigo-600 font-bold hover:underline flex items-center">
            View All <ChevronRight className="h-4 w-4 ml-1" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {recommended.map((paper) => (
            <div key={paper.id} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-all group">
              <div className="bg-gray-50 aspect-video rounded-2xl mb-4 flex items-center justify-center group-hover:bg-indigo-50 transition-colors">
                <FileText className="h-10 w-10 text-gray-300 group-hover:text-indigo-300 transition-colors" />
              </div>
              <div className="space-y-2">
                <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest">{paper.subject}</span>
                <h4 className="font-bold text-gray-900 line-clamp-1">{paper.title}</h4>
                <div className="flex items-center justify-between pt-2">
                  <span className="text-sm text-gray-400 font-medium">{paper.year}</span>
                  <div className="flex space-x-2">
                    <button className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all">
                      <Download className="h-4 w-4" />
                    </button>
                    <button className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all">
                      <Eye className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Saved Files Library Section */}
      {savedPapers.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-10">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Saved Files Library</h2>
              <p className="text-gray-500">Quickly access your bookmarked resources</p>
            </div>
            <Link to="/papers" className="text-indigo-600 font-bold hover:underline flex items-center">
              Library <ChevronRight className="h-4 w-4 ml-1" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {savedPapers.map((paper) => (
              <div key={paper.id} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-all group">
                <div className="bg-indigo-50 aspect-video rounded-2xl mb-4 flex items-center justify-center">
                  <Bookmark className="h-10 w-10 text-indigo-400 fill-indigo-200" />
                </div>
                <div className="space-y-2">
                  <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest">{paper.subject}</span>
                  <h4 className="font-bold text-gray-900 line-clamp-1">{paper.title}</h4>
                  <div className="flex items-center justify-between pt-2">
                    <span className="text-sm text-gray-400 font-medium">{paper.year}</span>
                    <div className="flex space-x-2">
                      <button className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all" onClick={() => window.open(paper.url, '_blank')}>
                        <Eye className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Performance Tracking History Section */}
      {mockTestScores.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-10">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Performance Tracking</h2>
              <p className="text-gray-500">Your recent mock test scores and progress</p>
            </div>
            <Link to="/profile" className="text-emerald-600 font-bold hover:underline flex items-center">
              Full History <ChevronRight className="h-4 w-4 ml-1" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {mockTestScores.map((score: any) => (
              <div key={score.id} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-all flex flex-col justify-between h-full">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-bold text-emerald-600 uppercase tracking-widest bg-emerald-50 px-2 py-1 rounded-full">
                      {score.difficulty}
                    </span>
                    <span className="text-xs text-gray-400 font-medium">
                      {new Date(score.date).toLocaleDateString()}
                    </span>
                  </div>
                  <h4 className="font-bold text-gray-900 line-clamp-1 mb-1">{score.subject}</h4>
                  <p className="text-sm text-gray-500 line-clamp-1">{score.chapter}</p>
                </div>
                
                <div className="mt-6">
                  <div className="flex justify-between items-end mb-2">
                    <span className="text-3xl font-bold text-gray-900">{score.score}</span>
                    <span className="text-gray-400 font-medium pb-1">/ {score.total}</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2.5">
                    <div 
                      className={`h-2.5 rounded-full ${
                        (score.score / score.total) >= 0.8 ? 'bg-emerald-500' :
                        (score.score / score.total) >= 0.5 ? 'bg-indigo-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${(score.score / score.total) * 100}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

const Papers = ({ user }: { user: User | null }) => {
  const [papers, setPapers] = useState<Paper[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({ 
    class: user?.role === 'admin' ? "" : (user?.standard || ""), 
    stream: user?.role === 'admin' ? "" : (user?.stream || ""), 
    combination: user?.role === 'admin' ? "" : (user?.combination || ""), 
    subject: "", 
    year: "" 
  });
  const location = useLocation();
  const [search, setSearch] = useState(() => new URLSearchParams(location.search).get("q") || "");
  const [savedPapers, setSavedPapers] = useState<Paper[]>(() => JSON.parse(localStorage.getItem('savedPapers') || '[]'));

  const toggleSave = (paper: Paper) => {
    setSavedPapers(prev => {
      const isSaved = prev.some(p => p.id === paper.id);
      const updated = isSaved ? prev.filter(p => p.id !== paper.id) : [...prev, paper];
      localStorage.setItem('savedPapers', JSON.stringify(updated));
      return updated;
    });
  };

  useEffect(() => {
    const q = new URLSearchParams(location.search).get("q");
    if (q !== null) setSearch(q);
  }, [location.search]);

  useEffect(() => {
    api.papers.list().then(setPapers).catch(err => {
      console.error("Failed to load papers library:", err);
    }).finally(() => setLoading(false));
  }, []);

  const filteredPapers = papers.filter(p => {
    const searchTerms = search.toLowerCase().split(/\s+/).filter(w => !['paper', 'papers', 'question', 'questions', 'show', 'me', 'the'].includes(w) && w.trim() !== '');
    const matchesSearch = !search || searchTerms.every(term => 
      (p.title && p.title.toLowerCase().includes(term)) ||
      (p.subject && p.subject.toLowerCase().includes(term)) ||
      (p.year && p.year.toString().includes(term)) ||
      (p.class && p.class.toLowerCase().includes(term)) ||
      (p.stream && p.stream.toLowerCase().includes(term))
    );

    return (
      (!filter.class || p.class?.toLowerCase() === filter.class.toLowerCase()) &&
      (!filter.stream || p.stream?.toLowerCase() === filter.stream.toLowerCase()) &&
      (!filter.combination || (p as any).combination?.toLowerCase() === filter.combination.toLowerCase()) &&
      (!filter.subject || p.subject.toLowerCase().includes(filter.subject.toLowerCase())) &&
      (!filter.year || p.year?.toString() === filter.year.toString()) &&
      matchesSearch
    );
  });

  const currentHierarchy = ACADEMIC_HIERARCHY[filter.class];
  const availableStreams = currentHierarchy?.streams ? Object.keys(currentHierarchy.streams) : null;
  const availableCombinations = filter.stream && currentHierarchy?.streams?.[filter.stream] ? currentHierarchy.streams[filter.stream] : null;

  const handleDownload = async (paper: Paper) => {
    try {
      const res = await api.papers.download(paper.id);
      if (res.allowed) {
        if (res.token && res.user) {
          localStorage.setItem("user", JSON.stringify(res.user));
          localStorage.setItem("token", res.token);
        }
        // Resolve relative URLs (starting with /) to the full backend server URL
        const API_SERVER = (import.meta.env.VITE_API_URL || "http://localhost:3000/api").replace("/api", "");
        let fileUrl = res.url || paper.url;
        if (fileUrl && fileUrl.startsWith("/") && !fileUrl.startsWith("http")) {
          fileUrl = `${API_SERVER}${fileUrl}`;
        }
        window.open(fileUrl, '_blank');
      }
    } catch (err: any) {
      alert(err.message || "Something went wrong.");
    }
  };


  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-16 gap-8">
        <div className="max-w-xl">
          <h1 className="text-4xl font-bold text-gray-900 mb-4 font-display">Academic Library</h1>
          <p className="text-lg text-gray-500 leading-relaxed">
            Explore our curated collection of previous year question papers. 
            Filter by class, stream, or subject to find exactly what you need.
          </p>
        </div>
        <div className="relative w-full md:w-96 group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-indigo-600 transition-colors" />
          <input
            type="text"
            placeholder="Search papers..."
            className="w-full pl-12 pr-4 py-4 bg-white border border-gray-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-600 outline-none transition-all shadow-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
        {/* Sidebar Filters */}
        <div className="lg:col-span-1 space-y-8">
          <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm sticky top-24">
            <h3 className="font-bold text-gray-900 mb-6 flex items-center uppercase text-xs tracking-widest">
              <Menu className="h-4 w-4 mr-2 text-indigo-600" /> Refine Search
            </h3>
            <div className="space-y-6">
              {!user ? (
                <>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Class</label>
                    <select 
                      className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-600 transition-all"
                      value={filter.class}
                      onChange={(e) => setFilter({...filter, class: e.target.value, stream: "", combination: ""})}
                    >
                      <option value="">All Classes</option>
                      <option value="10th">10th Grade</option>
                      <option value="1st PU">1st PU</option>
                      <option value="2nd PU">2nd PU</option>
                    </select>
                  </div>
                  
                  {availableStreams && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      className="space-y-2"
                    >
                      <label className="block text-sm font-bold text-gray-700 mb-2">Stream</label>
                      <select 
                        className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-600 transition-all"
                        value={filter.stream}
                        onChange={(e) => setFilter({...filter, stream: e.target.value, combination: ""})}
                      >
                        <option value="">All Streams</option>
                        {availableStreams.map(s => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </motion.div>
                  )}

                  {availableCombinations && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      className="space-y-2"
                    >
                      <label className="block text-sm font-bold text-gray-700 mb-2">Combination</label>
                      <select 
                        className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-600 transition-all"
                        value={filter.combination}
                        onChange={(e) => setFilter({...filter, combination: e.target.value})}
                      >
                        <option value="">All Combinations</option>
                        {availableCombinations.map(c => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </motion.div>
                  )}
                </>
              ) : (
                <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-xl">
                  <p className="text-xs font-bold text-indigo-400 uppercase tracking-widest mb-1">Your Profile</p>
                  <p className="font-bold text-indigo-700">
                    {user.standard} {user.stream ? `• ${user.stream}` : ""} {user.combination ? `• ${user.combination}` : ""}
                  </p>
                </div>
              )}

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Year</label>
                <select 
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-600 transition-all"
                  value={filter.year}
                  onChange={(e) => setFilter({...filter, year: e.target.value})}
                >
                  <option value="">All Years</option>
                  {Array.from({ length: 15 }, (_, i) => 2026 - i).map(year => (
                    <option key={year} value={year.toString()}>{year}</option>
                  ))}
                </select>
              </div>
            </div>
            <button 
              onClick={() => setFilter({ class: user?.standard || "", stream: user?.stream || "", combination: user?.combination || "", subject: "", year: "" })}
              className="w-full mt-8 py-3 text-sm text-gray-500 font-bold hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all border border-transparent hover:border-indigo-100"
            >
              Reset Filters
            </button>
          </div>
        </div>

        {/* Paper List */}
        <div className="lg:col-span-3">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-32 space-y-4">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-100 border-t-indigo-600"></div>
              <p className="text-gray-400 font-medium">Loading resources...</p>
            </div>
          ) : filteredPapers.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {filteredPapers.map((paper) => (
                <motion.div
                  layout
                  key={paper.id}
                  className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-xl transition-all group flex flex-col"
                >
                  <div className="flex justify-between items-start mb-6">
                    <div className="space-y-2">
                      <span className="inline-flex px-3 py-1 rounded-full bg-indigo-50 text-indigo-600 text-[10px] font-bold uppercase tracking-widest border border-indigo-100">
                        {paper.class} • {paper.stream}
                      </span>
                      <h3 className="text-xl font-bold text-gray-900 group-hover:text-indigo-600 transition-colors leading-tight">
                        {paper.title}
                      </h3>
                    </div>
                    <button 
                      onClick={() => toggleSave(paper)}
                      className={`p-2 rounded-xl transition-all ${savedPapers.some(p => p.id === paper.id) ? 'text-indigo-600 bg-indigo-50' : 'text-gray-300 hover:text-indigo-600 hover:bg-indigo-50'}`}
                    >
                      <Bookmark className={`h-5 w-5 ${savedPapers.some(p => p.id === paper.id) ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                  <div className="flex items-center text-sm font-medium text-gray-400 mb-8">
                    <span className="flex items-center"><FileText className="h-4 w-4 mr-2" /> {paper.subject}</span>
                    <span className="mx-3">•</span>
                    <span>{paper.year}</span>
                  </div>
                  <div className="flex space-x-4 mt-auto">
                    <button
                      onClick={() => handleDownload(paper)}
                      className="flex-1 flex items-center justify-center space-x-2 bg-gray-50 text-gray-700 py-3 rounded-2xl font-bold hover:bg-gray-100 transition-all border border-gray-100"
                    >
                      <Eye className="h-4 w-4" />
                      <span>Preview</span>
                    </button>
                    <button
                      onClick={() => handleDownload(paper)}
                      className="flex-1 flex items-center justify-center space-x-2 bg-indigo-600 text-white py-3 rounded-2xl font-bold hover:bg-indigo-700 hover:shadow-lg hover:shadow-indigo-500/25 transition-all"
                    >
                      <Download className="h-4 w-4" />
                      <span>Download</span>
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-32 bg-white rounded-[3rem] border-2 border-dashed border-gray-100">
              <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                <FileText className="h-10 w-10 text-gray-200" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">No results found</h3>
              <p className="text-gray-400 max-w-xs mx-auto">Try adjusting your filters or search terms to find what you're looking for.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const MockTest = () => {
  const [step, setStep] = useState(1);
  const [config, setConfig] = useState({ subject: "", chapter: "", difficulty: "Medium", time: "" });
  const [scheduling, setScheduling] = useState(false);
  const [questions, setQuestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [result, setResult] = useState<{ score: number; total: number } | null>(null);

  const startTest = async () => {
    setLoading(true);
    try {
      const data = await generateMockTest(config.subject, config.chapter, config.difficulty);
      setQuestions(data);
      setStep(2);
    } catch (err) {
      console.error("Failed to generate test:", err);
    } finally {
      setLoading(false);
    }
  };

  const scheduleTest = async () => {
    if (!config.time) {
      return alert("Please select a time to schedule.");
    }
    setScheduling(true);
    try {
      await api.mockTest.schedule({
        subject: config.subject,
        chapter: config.chapter,
        time: config.time
      });
      alert(`Successfully scheduled email notification for ${config.time}!`);
    } catch (err: any) {
      alert(err.message || "Failed to schedule mock test");
    } finally {
      setScheduling(false);
    }
  };

  const submitTest = () => {
    let score = 0;
    questions.forEach((q, i) => {
      if (answers[i] === q.correctAnswer) score++;
    });
    setResult({ score, total: questions.length });
    
    // Save to localStorage
    const newScore = {
      id: Date.now().toString(),
      subject: config.subject,
      chapter: config.chapter || "General",
      difficulty: config.difficulty,
      score,
      total: questions.length,
      date: new Date().toISOString()
    };
    const history = JSON.parse(localStorage.getItem('mockTestScores') || '[]');
    history.push(newScore);
    localStorage.setItem('mockTestScores', JSON.stringify(history));
    
    setStep(3);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
        <div className="bg-indigo-600 p-8 text-white">
          <h1 className="text-2xl font-bold flex items-center">
            <BrainCircuit className="h-7 w-7 mr-3" /> Mock Test Generator
          </h1>
          <p className="text-indigo-100 mt-2">Personalized practice tests for your success.</p>
        </div>

        <div className="p-8">
          {step === 1 && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Subject</label>
                  <input
                    type="text"
                    placeholder="e.g. Physics, Biology"
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-600"
                    value={config.subject}
                    onChange={(e) => setConfig({...config, subject: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Chapter (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. Thermodynamics"
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-600"
                    value={config.chapter}
                    onChange={(e) => setConfig({...config, chapter: e.target.value})}
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Difficulty</label>
                  <div className="flex space-x-4">
                    {["Easy", "Medium", "Hard"].map((d) => (
                      <button
                        key={d}
                        onClick={() => setConfig({...config, difficulty: d})}
                        className={`flex-1 py-3 rounded-xl font-bold transition-all ${
                          config.difficulty === d ? "bg-indigo-600 text-white shadow-lg" : "bg-gray-50 text-gray-500 hover:bg-gray-100"
                        }`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Schedule Time (Optional)</label>
                  <input
                    type="time"
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-600"
                    value={config.time}
                    onChange={(e) => setConfig({...config, time: e.target.value})}
                  />
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-4 mt-8">
                <button
                  onClick={startTest}
                  disabled={!config.subject || loading || scheduling}
                  className="flex-1 bg-indigo-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-500/20 disabled:opacity-50 flex items-center justify-center"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                      Generating...
                    </>
                  ) : "Start Now"}
                </button>
                <button
                  onClick={scheduleTest}
                  disabled={!config.subject || !config.time || loading || scheduling}
                  className="flex-1 bg-white text-indigo-600 border-2 border-indigo-100 py-4 rounded-2xl font-bold text-lg hover:bg-indigo-50 hover:border-indigo-200 transition-all disabled:opacity-50 flex items-center justify-center"
                >
                  {scheduling ? "Scheduling..." : "Schedule & Email Me"}
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-8">
              {questions.map((q, i) => (
                <div key={i} className="p-6 bg-gray-50 rounded-2xl">
                  <h3 className="font-bold text-gray-900 mb-4">
                    <span className="text-indigo-600 mr-2">Q{i+1}.</span> {q.question}
                  </h3>
                  <div className="space-y-3">
                    {q.options.map((opt: string) => (
                      <button
                        key={opt}
                        onClick={() => setAnswers({...answers, [i]: opt})}
                        className={`w-full text-left p-4 rounded-xl border transition-all ${
                          answers[i] === opt ? "bg-indigo-600 text-white border-indigo-600" : "bg-white border-gray-200 hover:border-indigo-600"
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              <button
                onClick={submitTest}
                className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-indigo-700 transition-all"
              >
                Submit Test
              </button>
            </div>
          )}

          {step === 3 && result && (
            <div className="text-center py-12">
              <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-green-100 text-green-600 mb-6">
                <CheckCircle className="h-12 w-12" />
              </div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Test Completed!</h2>
              <p className="text-gray-600 mb-8">You scored {result.score} out of {result.total}</p>
              <div className="w-full bg-gray-100 rounded-full h-4 mb-12">
                <div 
                  className="bg-green-500 h-4 rounded-full transition-all duration-1000" 
                  style={{ width: `${(result.score / result.total) * 100}%` }}
                ></div>
              </div>
              <button
                onClick={() => { setStep(1); setAnswers({}); setResult(null); }}
                className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-indigo-700 transition-all"
              >
                Try Another Test
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const Login = ({ onLogin }: { onLogin: (user: User, token: string) => void }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Password validation logic
    const hasCapital = /[A-Z]/.test(password);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    
    if (!hasCapital || !hasSpecial || !hasNumber) {
      setError("Password must contain at least one uppercase letter, one special character, and one number.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await api.auth.login({ email, password });
      onLogin(res.user, res.token);
      navigate("/");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-12 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full -z-10 opacity-30">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-200 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-200 rounded-full blur-[120px]"></div>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-white p-10 rounded-[2.5rem] shadow-2xl border border-gray-100"
      >
        <div className="text-center mb-10">
          <div className="bg-indigo-600 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 text-white shadow-lg shadow-indigo-200">
            <BookOpen className="h-8 w-8" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 font-display">Welcome Back</h2>
          <p className="text-gray-500 mt-2">Sign in to access your dashboard</p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-6 flex items-center border border-red-100">
            <AlertCircle className="h-5 w-5 mr-2" />
            <span className="text-sm font-bold">{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Email Address</label>
            <input
              type="email"
              required
              className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-600 transition-all"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Password</label>
            <input
              type="password"
              required
              className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-600 transition-all"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-500/20 active:scale-[0.98]"
          >
            {loading ? "Logging in..." : "Sign In"}
          </button>
        </form>

        <div className="mt-10 pt-8 border-t border-gray-100 text-center">
          <p className="text-gray-500">
            Don't have an account? <Link to="/register" className="text-indigo-600 font-bold hover:underline">Sign up for free</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

const ACADEMIC_HIERARCHY: any = {
  "10th": {
    streams: null,
  },
  "1st PU": {
    streams: {
      "Science": ["PCMB", "PCMC"],
      "Commerce": ["CEBA", "SEBA"],
      "Arts": ["HEBA", "HESP"],
    },
  },
  "2nd PU": {
    streams: {
      "Science": ["PCMB", "PCMC"],
      "Commerce": ["CEBA", "SEBA"],
      "Arts": ["HEBA", "HESP"],
    },
  },
};

const Register = ({ onLogin }: { onLogin: (user: User, token: string) => void }) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [standard, setStandard] = useState("10th");
  const [stream, setStream] = useState("");
  const [combination, setCombination] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // Reset stream and combination when standard changes
  useEffect(() => {
    setStream("");
    setCombination("");
  }, [standard]);

  // Reset combination when stream changes
  useEffect(() => {
    setCombination("");
  }, [stream]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Password validation logic
    const hasCapital = /[A-Z]/.test(password);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    
    if (!hasCapital || !hasSpecial || !hasNumber) {
      setError("Password must contain at least one uppercase letter, one special character (@, #, etc.), and one number.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await api.auth.register({ 
        name, 
        email, 
        password, 
        standard,
        stream: stream || undefined,
        combination: combination || undefined
      });
      onLogin(res.user, res.token);
      navigate("/");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const currentHierarchy = ACADEMIC_HIERARCHY[standard];
  const availableStreams = currentHierarchy?.streams ? Object.keys(currentHierarchy.streams) : null;
  const availableCombinations = stream && currentHierarchy?.streams?.[stream] ? currentHierarchy.streams[stream] : null;

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-12 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full -z-10 opacity-30">
        <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-200 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-200 rounded-full blur-[120px]"></div>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-white p-10 rounded-[2.5rem] shadow-2xl border border-gray-100"
      >
        <div className="text-center mb-10">
          <div className="bg-indigo-600 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 text-white shadow-lg shadow-indigo-200">
            <Plus className="h-8 w-8" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 font-display">Create Account</h2>
          <p className="text-gray-500 mt-2">Join thousands of students today</p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-6 flex items-center border border-red-100">
            <AlertCircle className="h-5 w-5 mr-2" />
            <span className="text-sm font-bold">{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 gap-6">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Full Name</label>
              <input
                type="text"
                required
                className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-600 transition-all"
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Email Address</label>
              <input
                type="email"
                required
                className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-600 transition-all"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>
          
          <div className="space-y-4 p-6 bg-indigo-50/50 rounded-3xl border border-indigo-100">
            <h3 className="text-xs font-bold text-indigo-600 uppercase tracking-widest mb-4">Academic Profile</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1 ml-1">Standard / Grade</label>
                <select
                  className="w-full p-3 bg-white border border-indigo-100 rounded-xl outline-none focus:ring-2 focus:ring-indigo-600 transition-all text-sm font-medium"
                  value={standard}
                  onChange={(e) => setStandard(e.target.value)}
                >
                  <option value="10th">10th Grade</option>
                  <option value="1st PU">1st PU</option>
                  <option value="2nd PU">2nd PU</option>
                </select>
              </div>

              {availableStreams && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                >
                  <label className="block text-xs font-bold text-gray-500 mb-1 ml-1">Stream</label>
                  <select
                    required
                    className="w-full p-3 bg-white border border-indigo-100 rounded-xl outline-none focus:ring-2 focus:ring-indigo-600 transition-all text-sm font-medium"
                    value={stream}
                    onChange={(e) => setStream(e.target.value)}
                  >
                    <option value="">Select Stream</option>
                    {availableStreams.map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </motion.div>
              )}

              {availableCombinations && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                >
                  <label className="block text-xs font-bold text-gray-500 mb-1 ml-1">Combination</label>
                  <select
                    required
                    className="w-full p-3 bg-white border border-indigo-100 rounded-xl outline-none focus:ring-2 focus:ring-indigo-600 transition-all text-sm font-medium"
                    value={combination}
                    onChange={(e) => setCombination(e.target.value)}
                  >
                    <option value="">Select Combination</option>
                    {availableCombinations.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </motion.div>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Password</label>
            <input
              type="password"
              required
              className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-600 transition-all font-mono"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <div className="mt-2 flex flex-wrap gap-2 px-1">
              {[
                { label: "Capital Letter", met: /[A-Z]/.test(password) },
                { label: "Special Character", met: /[!@#$%^&*(),.?":{}|<>]/.test(password) },
                { label: "Number", met: /[0-9]/.test(password) }
              ].map((req, i) => (
                <span key={i} className={`text-[10px] px-2 py-0.5 rounded-full font-bold transition-all border ${req.met ? "bg-emerald-50 text-emerald-600 border-emerald-100" : "bg-gray-50 text-gray-400 border-gray-100"}`}>
                  {req.met ? "✓ " : "○ "}{req.label}
                </span>
              ))}
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-500/20 active:scale-[0.98]"
          >
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <div className="mt-10 pt-8 border-t border-gray-100 text-center">
          <p className="text-gray-500">
            Already have an account? <Link to="/login" className="text-indigo-600 font-bold hover:underline">Sign in</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

const Profile = ({ user, onUpdate }: { user: User | null, onUpdate: (user: User, token: string) => void }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState({ bio: user?.bio || "", photo: user?.photo || "", institution: user?.institution || "", file: null as File | null });
  const [paymentModal, setPaymentModal] = useState({ isOpen: false, tier: '' });
  const [utr, setUtr] = useState('');
  const [saving, setSaving] = useState(false);
  const [scores, setScores] = useState<any[]>(() => JSON.parse(localStorage.getItem('mockTestScores') || '[]'));
  const [savedPapers, setSavedPapers] = useState<Paper[]>(() => JSON.parse(localStorage.getItem('savedPapers') || '[]'));

  if (!user) return null;

  const submitUPI = async () => {
    if (utr.trim().length < 12) return alert("Please enter a valid 12-digit UTR/Transaction ID.");
    setSaving(true);
    try {
      const res = await api.payment.verifyUpi({ tier: paymentModal.tier, utr: utr.trim() });
      onUpdate(res.user, res.token);
      alert(`Payment Verified! You are now subscribed to the ${paymentModal.tier.toUpperCase()} plan!`);
      setPaymentModal({ isOpen: false, tier: '' });
      setUtr('');
    } catch (e) {
      alert("Verification failed. Please double-check your UTR.");
    } finally {
      setSaving(false);
    }
  };

  const getPrice = (tier: string) => {
    if (tier === 'yearly') return '500';
    if (tier === 'half-yearly') return '250';
    return '50';
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || !e.target.files[0]) return;
    const file = e.target.files[0];
    
    setSaving(true);
    try {
      const payload = new FormData();
      payload.append('bio', user.bio || '');
      payload.append('institution', user.institution || '');
      payload.append('file', file);
      
      const res = await api.auth.updateProfile(payload);
      onUpdate(res.user, res.token);
    } catch (err) {
      alert("Failed to upload photo.");
    } finally {
      setSaving(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      let payload: any = { bio: form.bio, institution: form.institution, photo: form.photo };
      if (form.file) {
        payload = new FormData();
        payload.append('bio', form.bio);
        payload.append('institution', form.institution);
        payload.append('file', form.file);
      }
      const res = await api.auth.updateProfile(payload);
      onUpdate(res.user, res.token);
      setIsEditing(false);
    } catch (err) {
      alert("Failed to save profile changes.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="bg-white rounded-[2.5rem] shadow-xl border border-gray-100 overflow-hidden">
        <div className="bg-indigo-600 h-32 relative">
          <div className="absolute -bottom-12 left-8">
            <div className="h-24 w-24 rounded-3xl bg-white p-2 shadow-lg group">
              <label 
                className="h-full w-full rounded-2xl bg-indigo-100 flex items-center justify-center overflow-hidden cursor-pointer relative group-hover:bg-indigo-200 transition-colors"
                title="Click to update profile photo"
              >
                {user.photo ? (
                  <img src={user.photo} alt={user.name} className="h-full w-full object-cover group-hover:opacity-60 transition-opacity" />
                ) : (
                  <UserIcon className="h-12 w-12 text-indigo-600" />
                )}
                {saving && (
                  <div className="absolute inset-0 bg-white/50 flex items-center justify-center">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-indigo-600"></div>
                  </div>
                )}
                <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} disabled={saving} />
              </label>
            </div>
          </div>
        </div>
        
        <div className="pt-16 pb-12 px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-12 gap-6">
            <div className="mt-4 md:mt-0 flex-1 ml-0 md:ml-6">
              <h1 className="text-3xl font-bold text-gray-900">{user.name}</h1>
              <p className="text-gray-500 mb-4">{user.email}{user.institution ? ` • ${user.institution}` : ''}</p>
              {user.bio && !isEditing && (
                <div className="bg-gray-50 border border-gray-100 p-4 rounded-xl text-gray-700 italic max-w-lg mb-4">
                  "{user.bio}"
                </div>
              )}
            </div>
            
            <div className="flex space-x-3">
              {!isEditing ? (
                <button onClick={() => setIsEditing(true)} className="px-6 py-2 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all">
                  Edit Profile
                </button>
              ) : (
                <>
                  <button onClick={() => setIsEditing(false)} className="px-6 py-2 bg-gray-50 text-gray-700 rounded-xl font-bold hover:bg-gray-100 transition-all">
                    Cancel
                  </button>
                  <button onClick={handleSave} disabled={saving} className="px-6 py-2 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-500/20">
                    {saving ? "Saving..." : "Save"}
                  </button>
                </>
              )}
            </div>
          </div>
          
          <AnimatePresence>
            {isEditing && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mb-12">
                <div className="bg-indigo-50/50 p-6 rounded-2xl border border-indigo-100 space-y-4 max-w-2xl">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">School / College</label>
                    <input 
                      type="text" 
                      className="w-full p-3 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-600 transition-all placeholder:text-gray-400" 
                      placeholder="Enter your institution name..."
                      value={form.institution} 
                      onChange={(e) => setForm({...form, institution: e.target.value})} 
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Bio</label>
                    <textarea 
                      className="w-full p-3 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-600 transition-all placeholder:text-gray-400" 
                      placeholder="Tell us about your academic goals..."
                      rows={3} 
                      value={form.bio} 
                      onChange={(e) => setForm({...form, bio: e.target.value})} 
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {user.role === 'user' && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Standard</p>
                  <p className="text-xl font-bold text-gray-900">{user.standard}</p>
                </div>
                {user.stream && (
                  <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100">
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Stream</p>
                    <p className="text-xl font-bold text-gray-900">{user.stream}</p>
                  </div>
                )}
                {user.combination && (
                  <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100">
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Combination</p>
                    <p className="text-xl font-bold text-gray-900">{user.combination}</p>
                  </div>
                )}
                <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100 flex flex-col justify-center">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Status</p>
                  {user.subscription_tier && user.subscription_tier !== 'free' ? (
                    <div>
                      <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
                        <span className="inline-flex items-center px-3 py-1 bg-green-100 text-green-700 font-bold text-sm rounded-full">
                          PRO - {user.subscription_tier.toUpperCase()}
                        </span>
                        {(user.subscription_tier === 'monthly' || user.subscription_tier === 'half-yearly') && (
                          <div className="flex gap-2">
                            {user.subscription_tier === 'monthly' && (
                              <button 
                                onClick={() => setPaymentModal({ isOpen: true, tier: 'half-yearly' })}
                                className="text-xs font-bold text-teal-700 bg-teal-100 px-4 py-1.5 rounded-full hover:bg-teal-200 transition-colors shadow-sm"
                              >
                                ✨ Upgrade to 6 Months
                              </button>
                            )}
                            <button 
                              onClick={() => setPaymentModal({ isOpen: true, tier: 'yearly' })}
                              className="text-xs font-bold text-indigo-700 bg-indigo-100 px-4 py-1.5 rounded-full hover:bg-indigo-200 transition-colors shadow-sm"
                            >
                              🚀 Upgrade to Yearly 
                            </button>
                          </div>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 mt-2">
                        Renews on: {new Date(user.subscription_expiry!).toLocaleDateString()}
                      </p>
                    </div>
                  ) : (
                    <span className="text-xl font-bold text-gray-900">Free Plan</span>
                  )}
                </div>
              </div>

              {(!user.subscription_tier || user.subscription_tier === 'free') && (
                <div className="mt-12">
                  <h3 className="text-2xl font-bold text-gray-900 mb-6 font-display">Upgrade to Premium</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {/* Monthly Plan */}
                    <div className="bg-white border-2 border-indigo-100 rounded-[2rem] p-8 hover:border-indigo-600 transition-colors shadow-lg relative overflow-hidden group">
                      <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
                        <ShieldCheck className="h-24 w-24 text-indigo-600" />
                      </div>
                      <h4 className="text-xl font-bold text-gray-900 mb-2">Monthly Pro</h4>
                      <p className="text-gray-500 mb-6 font-medium">Billed exactly every 30 days. Access only last 5 years papers.</p>
                      <div className="flex items-baseline mb-8">
                        <span className="text-5xl font-bold text-gray-900">₹29</span>
                        <span className="text-gray-500 ml-2 font-medium">/month</span>
                      </div>
                      <button 
                        onClick={() => setPaymentModal({ isOpen: true, tier: 'monthly' })}
                        className="w-full py-4 bg-indigo-50 text-indigo-700 font-bold rounded-2xl hover:bg-indigo-600 hover:text-white transition-colors"
                      >
                        Subscribe Monthly
                      </button>
                    </div>

                    {/* Half-Yearly Plan */}
                    <div className="bg-white border-2 border-indigo-100 rounded-[2rem] p-8 hover:border-indigo-600 transition-colors shadow-lg relative overflow-hidden group">
                      <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
                        <ShieldCheck className="h-24 w-24 text-indigo-600" />
                      </div>
                      <h4 className="text-xl font-bold text-gray-900 mb-2">6 Months Pro</h4>
                      <p className="text-gray-500 mb-6 font-medium">Perfect for short-term goals. Access full years papers.</p>
                      <div className="flex items-baseline mb-8">
                        <span className="text-5xl font-bold text-gray-900">₹199</span>
                        <span className="text-gray-500 ml-2 font-medium">/6 mo</span>
                      </div>
                      <button 
                        onClick={() => setPaymentModal({ isOpen: true, tier: 'half-yearly' })}
                        className="w-full py-4 bg-indigo-50 text-indigo-700 font-bold rounded-2xl hover:bg-indigo-600 hover:text-white transition-colors"
                      >
                        Subscribe 6 Months
                      </button>
                    </div>

                    {/* Yearly Plan */}
                    <div className="bg-indigo-600 border-2 border-indigo-600 rounded-[2rem] p-8 text-white shadow-xl shadow-indigo-200 relative overflow-hidden group">
                      <div className="absolute top-4 right-4 bg-yellow-400 text-yellow-900 text-xs font-bold px-3 py-1 rounded-full">RECOMMENDED</div>
                      <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
                        <ShieldCheck className="h-24 w-24 text-white" />
                      </div>
                      <h4 className="text-xl font-bold mb-2">Yearly Elite</h4>
                      <p className="text-indigo-200 mb-6 font-medium">Save heavily instantly! Access full years papers.</p>
                      <div className="flex items-baseline mb-8">
                        <span className="text-5xl font-bold">₹399</span>
                        <span className="text-indigo-200 ml-2 font-medium">/year</span>
                      </div>
                      <button 
                        onClick={() => setPaymentModal({ isOpen: true, tier: 'yearly' })}
                        className="w-full py-4 bg-white text-indigo-600 font-bold rounded-2xl hover:bg-gray-50 transition-colors shadow-lg"
                      >
                        Subscribe Annually
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <div className="mt-16">
                <div className="flex justify-between items-end mb-6">
                  <h3 className="text-xl font-bold text-gray-900">Performance Tracking History</h3>
                  <span className="text-sm font-bold text-gray-400 uppercase tracking-widest">{scores.length} Tests Taken</span>
                </div>
                {scores.length === 0 ? (
                  <div className="text-center py-12 bg-gray-50 rounded-[2rem] border-2 border-dashed border-gray-200">
                    <BrainCircuit className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500 font-medium">No mock tests taken yet.</p>
                  </div>
                ) : (
                  <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-gray-200">
                    {[...scores].reverse().map((test: any) => (
                      <div key={test.id} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between group hover:border-indigo-200 transition-colors">
                        <div>
                          <div className="flex items-center space-x-3 mb-1">
                            <span className="font-bold text-gray-900 text-lg">{test.subject}</span>
                            <span className="px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded-full text-xs font-bold uppercase tracking-widest">
                              {test.difficulty}
                            </span>
                          </div>
                          <div className="text-sm text-gray-500 font-medium">
                            {test.chapter} • {new Date(test.date).toLocaleDateString()}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-indigo-600 font-display">
                            {test.score}<span className="text-gray-400 text-lg">/{test.total}</span>
                          </div>
                          <div className="text-xs text-gray-400 font-medium tracking-wide">SCORE</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-16">
                <div className="flex justify-between items-end mb-6">
                  <h3 className="text-xl font-bold text-gray-900">Saved Papers Library</h3>
                  <span className="text-sm font-bold text-gray-400 uppercase tracking-widest">{savedPapers.length} Saved</span>
                </div>
                {savedPapers.length === 0 ? (
                  <div className="text-center py-12 bg-gray-50 rounded-[2rem] border-2 border-dashed border-gray-200">
                    <Bookmark className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500 font-medium">No saved papers yet.</p>
                  </div>
                ) : (
                  <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-gray-200">
                    {savedPapers.map((paper: Paper) => (
                      <div key={paper.id} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between group hover:border-indigo-200 transition-colors">
                        <div>
                          <div className="flex items-center space-x-3 mb-1">
                            <span className="font-bold text-gray-900 text-lg">{paper.title}</span>
                          </div>
                          <div className="text-sm text-gray-500 font-medium flex items-center space-x-2">
                            <span className="px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded-full text-xs font-bold uppercase tracking-widest">
                              {paper.class} • {paper.stream}
                            </span>
                            <span>• {paper.subject} ({paper.year})</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <button onClick={() => window.open(paper.url, '_blank')} className="px-4 py-2 bg-indigo-50 text-indigo-700 font-bold rounded-xl hover:bg-indigo-600 hover:text-white transition-all flex items-center shadow-sm">
                            <Download className="h-4 w-4 mr-2" /> Download
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* UPI Checkout Modal */}
              <AnimatePresence>
                {paymentModal.isOpen && (
                  <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setPaymentModal({ isOpen: false, tier: '' })}></div>
                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white rounded-[2.5rem] p-8 max-w-md w-full relative z-10 shadow-2xl border border-gray-100">
                      <h3 className="text-2xl font-bold text-gray-900 mb-2 text-center font-display">Complete Payment</h3>
                      <p className="text-gray-500 text-center mb-8">Scan the QR code below using any UPI app (GPay, PhonePe, Paytm) to pay <span className="font-bold text-gray-900">₹{getPrice(paymentModal.tier)}</span></p>
                      
                      <div className="bg-indigo-50/50 p-6 rounded-3xl flex justify-center mb-6 border border-indigo-50">
                        <img 
                          src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=upi://pay?pa=bharath45.@ybl%26pn=Gen-Z%20Exam%20Pro%26am=${getPrice(paymentModal.tier)}%26cu=INR`} 
                          alt="UPI QR Code" 
                          className="rounded-2xl shadow-sm mix-blend-multiply"
                        />
                      </div>

                      <div className="text-center mb-8">
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Or Use Direct UPI ID</p>
                        <div className="font-bold text-indigo-700 bg-indigo-50 py-3 px-6 rounded-2xl inline-block tracking-wide">bharath45.@ybl</div>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-bold text-gray-700 mb-2 ml-1">Transaction ID (UTR)</label>
                          <input 
                            type="text" 
                            placeholder="Enter 12-digit reference number" 
                            className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-600 transition-all font-medium"
                            value={utr}
                            onChange={(e) => setUtr(e.target.value)}
                          />
                        </div>
                        <button 
                          onClick={submitUPI}
                          disabled={saving}
                          className="w-full bg-indigo-600 text-white font-bold py-4 rounded-2xl hover:bg-indigo-700 transition shadow-lg shadow-indigo-500/20 active:scale-[0.98]"
                        >
                          {saving ? "Verifying Transaction..." : "Verify Payment"}
                        </button>
                        <button 
                          onClick={() => setPaymentModal({ isOpen: false, tier: '' })}
                          className="w-full text-gray-500 font-bold py-4 hover:text-gray-900 transition active:scale-[0.98] bg-gray-50 rounded-2xl mt-2"
                        >
                          Cancel
                        </button>
                      </div>
                    </motion.div>
                  </div>
                )}
              </AnimatePresence>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

const Contact = () => {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.contact.send(form);
    setSent(true);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
        <div className="bg-indigo-600 p-8 text-white text-center">
          <h1 className="text-3xl font-bold">Contact Us</h1>
          <p className="text-indigo-100 mt-2">Have questions or need help? We're here for you.</p>
        </div>
        <div className="p-8">
          {sent ? (
            <div className="text-center py-12">
              <div className="bg-green-100 text-green-600 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                <Send className="h-8 w-8" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Message Sent!</h2>
              <p className="text-gray-600">We'll get back to you as soon as possible.</p>
              <button onClick={() => setSent(false)} className="mt-8 text-indigo-600 font-bold hover:underline">Send another message</button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Your Name</label>
                  <input
                    type="text"
                    required
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-600"
                    value={form.name}
                    onChange={(e) => setForm({...form, name: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Email Address</label>
                  <input
                    type="email"
                    required
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-600"
                    value={form.email}
                    onChange={(e) => setForm({...form, email: e.target.value})}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Message</label>
                <textarea
                  required
                  rows={5}
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-600"
                  value={form.message}
                  onChange={(e) => setForm({...form, message: e.target.value})}
                ></textarea>
              </div>
              <button
                type="submit"
                className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-indigo-700 transition-all flex items-center justify-center"
              >
                <Send className="h-5 w-5 mr-2" />
                Send Message
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

const Admin = () => {
  const [papers, setPapers] = useState<Paper[]>([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ title: "", class: "10th", stream: "", subject: "", chapter: "", year: "2023", file: null as File | null });

  useEffect(() => {
    api.papers.list().then(setPapers);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.file) {
      alert("Please select a PDF file by dragging it or clicking the upload area.");
      return;
    }
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("title", form.title);
      formData.append("class", form.class);
      formData.append("stream", form.stream);
      formData.append("subject", form.subject);
      formData.append("chapter", form.chapter);
      formData.append("year", form.year);
      formData.append("file", form.file);

      await api.papers.create(formData as any);
      const updated = await api.papers.list();
      setPapers(updated);
      setForm({ title: "", class: "10th", stream: "", subject: "", chapter: "", year: "2023", file: null });
    } catch (err: any) {
      alert(err.message || "Failed to publish paper");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this paper?")) return;
    await api.papers.delete(id);
    const updated = await api.papers.list();
    setPapers(updated);
  };

  const currentHierarchy = ACADEMIC_HIERARCHY[form.class];
  const availableStreams = currentHierarchy?.streams ? Object.keys(currentHierarchy.streams) : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="flex items-center space-x-4 mb-12">
        <div className="bg-indigo-600 p-3 rounded-2xl shadow-lg shadow-indigo-200">
          <Settings className="h-8 w-8 text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900 font-display">Admin Control Center</h1>
          <p className="text-gray-500">Manage your academic resources and uploads</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="bg-white p-10 rounded-[2.5rem] shadow-xl border border-gray-100 flex flex-col h-full">
          <h2 className="text-xl font-bold mb-8 flex items-center text-gray-900">
            <Plus className="h-6 w-6 mr-3 text-indigo-600" /> Upload New Resource
          </h2>
          <form onSubmit={handleSubmit} className="space-y-6 flex-1">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Paper Title</label>
              <input type="text" required className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-600 transition-all" value={form.title} onChange={(e) => setForm({...form, title: e.target.value})} placeholder="e.g. Mathematics Annual 2023" />
            </div>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Class</label>
                <select className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-600 transition-all" value={form.class} onChange={(e) => setForm({...form, class: e.target.value, stream: ""})}>
                  <option value="10th">10th Grade</option>
                  <option value="1st PU">1st PU</option>
                  <option value="2nd PU">2nd PU</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Year</label>
                <input type="text" required className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-600 transition-all" value={form.year} onChange={(e) => setForm({...form, year: e.target.value})} />
              </div>
            </div>
            {availableStreams && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}>
                <label className="block text-sm font-bold text-gray-700 mb-2">Stream</label>
                <select required className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-600 transition-all" value={form.stream} onChange={(e) => setForm({...form, stream: e.target.value})}>
                  <option value="">Select Stream</option>
                  {availableStreams.map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </motion.div>
            )}
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Subject</label>
              <input type="text" required className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-600 transition-all" value={form.subject} onChange={(e) => setForm({...form, subject: e.target.value})} placeholder="e.g. Physics" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Chapter (Optional)</label>
              <input type="text" className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-600 transition-all" value={form.chapter} onChange={(e) => setForm({...form, chapter: e.target.value})} placeholder="e.g. Thermodynamics" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">PDF Document</label>
              <div 
                className="w-full p-8 border-2 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center hover:border-indigo-600 transition-colors cursor-pointer bg-gray-50 hover:bg-indigo-50/50"
                onClick={() => document.getElementById('admin-file-upload')?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                    setForm({...form, file: e.dataTransfer.files[0]});
                  }
                }}
              >
                <input 
                  type="file" 
                  id="admin-file-upload" 
                  accept="application/pdf"
                  className="hidden" 
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      setForm({...form, file: e.target.files[0]});
                    }
                  }} 
                />
                <FileText className="h-8 w-8 text-gray-400 mb-2" />
                {form.file ? (
                  <span className="font-bold text-indigo-600 truncate max-w-xs">{form.file.name}</span>
                ) : (
                  <span className="text-gray-500 font-medium text-sm text-center">Click or Drag & Drop PDF here</span>
                )}
              </div>
            </div>
            <button type="submit" disabled={loading} className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-500/20 disabled:opacity-50 mt-auto">
              {loading ? "Processing..." : "Publish Paper"}
            </button>
          </form>
        </div>

        <div className="bg-white p-10 rounded-[2.5rem] shadow-xl border border-gray-100 flex flex-col h-full">
          <h2 className="text-xl font-bold mb-8 flex items-center text-gray-900">
            <Trash2 className="h-6 w-6 mr-3 text-red-500" /> Resource Management
          </h2>
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-gray-50">
                  <th className="pb-4 font-bold text-gray-400 text-[10px] uppercase tracking-widest">Resource</th>
                  <th className="pb-4 font-bold text-gray-400 text-[10px] uppercase tracking-widest">Class</th>
                  <th className="pb-4 font-bold text-gray-400 text-[10px] uppercase tracking-widest">Year</th>
                  <th className="pb-4 font-bold text-gray-400 text-[10px] uppercase tracking-widest text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {papers.map((p) => (
                  <tr key={p.id} className="group hover:bg-gray-50/50 transition-colors">
                    <td className="py-5">
                      <div className="font-bold text-gray-900 text-sm">{p.title}</div>
                      <div className="text-xs text-gray-400 font-medium">{p.subject}</div>
                    </td>
                    <td className="py-5 text-sm font-medium text-gray-500">{p.class}</td>
                    <td className="py-5 text-sm font-medium text-gray-500">{p.year}</td>
                    <td className="py-5 text-right">
                      <button 
                        onClick={() => handleDelete(p.id)}
                        className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (savedUser) setUser(JSON.parse(savedUser));
    setLoading(false);
  }, []);

  const handleLogin = (user: User, token: string) => {
    setUser(user);
    localStorage.setItem("user", JSON.stringify(user));
    localStorage.setItem("token", token);
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem("user");
    localStorage.removeItem("token");
  };

  if (loading) return null;

  return (
    <Router>
      <div className="min-h-screen bg-gray-50 font-sans text-gray-900">
        <Navbar user={user} onLogout={handleLogout} />
        
        <main className={user ? "pb-20" : ""}>
          <Routes>
            {/* Auth Routes */}
            <Route path="/login" element={!user ? <Login onLogin={handleLogin} /> : <Navigate to="/" />} />
            <Route path="/register" element={!user ? <Register onLogin={handleLogin} /> : <Navigate to="/" />} />

            {/* Protected Routes */}
            <Route path="/" element={<ProtectedRoute user={user}><Home user={user} /></ProtectedRoute>} />
            <Route path="/papers" element={<ProtectedRoute user={user}><Papers user={user} /></ProtectedRoute>} />
            <Route path="/mock-test" element={<ProtectedRoute user={user}><MockTest /></ProtectedRoute>} />
            <Route path="/contact" element={<ProtectedRoute user={user}><Contact /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute user={user}><Profile user={user} onUpdate={handleLogin} /></ProtectedRoute>} />
            <Route path="/flashcards" element={<ProtectedRoute user={user}><Flashcards /></ProtectedRoute>} />
            
            {/* Admin Route */}
            <Route path="/admin" element={<AdminRoute user={user}><Admin /></AdminRoute>} />
          </Routes>
        </main>

        {/* Footer */}
        {user && (
          <footer className="bg-white border-t border-gray-100 py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col md:flex-row justify-between items-center">
                <div className="flex items-center space-x-2 mb-4 md:mb-0">
                  <div className="bg-indigo-600 p-1.5 rounded-lg">
                    <BookOpen className="h-5 w-5 text-white" />
                  </div>
                  <span className="text-lg font-bold text-gray-900">Gen-z Exam Pro</span>
                </div>
                <div className="flex space-x-8 text-sm text-gray-500">
                  <Link to="/" className="hover:text-indigo-600">Privacy Policy</Link>
                  <Link to="/" className="hover:text-indigo-600">Terms of Service</Link>
                  <Link to="/contact" className="hover:text-indigo-600">Help Center</Link>
                </div>
                <div className="mt-4 md:mt-0 text-sm text-gray-400">
                  © 2026 Gen-z Exam Pro. All rights reserved.
                </div>
              </div>
            </div>
          </footer>
        )}
      </div>
    </Router>
  );
}
