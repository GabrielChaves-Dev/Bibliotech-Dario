import React, { useState, useEffect } from 'react';
import { 
  Users, 
  BookOpen, 
  BookmarkCheck, 
  LogOut, 
  Search, 
  Plus, 
  Trash2, 
  UserPlus, 
  BookMarked,
  CheckCircle, 
  AlertTriangle, 
  ArrowLeftRight, 
  Calendar,
  Lock,
  Mail,
  Eye,
  EyeOff,
  UserCheck,
  X,
  Sparkles,
  ChevronRight,
  RefreshCw,
  Award
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { User, Book, Loan, SystemState } from './types';
import { INITIAL_STATE } from './data/mockData';
import Dashboard from './components/Dashboard';

export default function App() {
  // Authentication State
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    const savedAuth = localStorage.getItem('bibliotech_logged_in');
    return savedAuth === 'true';
  });
  
  const [loginEmail, setLoginEmail] = useState('admin@escola.ce.gov.br');
  const [loginPassword, setLoginPassword] = useState('123456');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // System State (Users, Books, Loans)
  const [state, setState] = useState<SystemState>(() => {
    const saved = localStorage.getItem('bibliotech_data');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse saved bibliotech_data", e);
      }
    }
    return INITIAL_STATE;
  });

  // Active view: 'dash' | 'users' | 'books' | 'loans'
  const [activeTab, setActiveTab] = useState<'dash' | 'users' | 'books' | 'loans'>('dash');

  // Search & Filter States
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState<string>('all');
  
  const [bookSearch, setBookSearch] = useState('');
  const [bookCatFilter, setBookCatFilter] = useState<string>('all');
  
  const [loanSearch, setLoanSearch] = useState('');
  const [loanStatusFilter, setLoanStatusFilter] = useState<string>('all');

  // Modals management
  const [activeModal, setActiveModal] = useState<'none' | 'user' | 'book' | 'loan'>('none');

  // Custom confirmation dialog state
  const [confirmDialog, setConfirmDialog] = useState<{
    title: string;
    message: string;
    onConfirm: () => void;
    confirmText?: string;
    cancelText?: string;
    isDanger?: boolean;
  } | null>(null);
  
  // New entry form states
  const [newUser, setNewUser] = useState({
    nome: '',
    cpf: '',
    matricula: '',
    email: '',
    funcao: 'Estudante' as 'Estudante' | 'Professor' | 'Funcionário',
    serie: ''
  });

  const [newBook, setNewBook] = useState({
    titulo: '',
    autor: '',
    isbn: '',
    total: 1,
    cat: 'Literatura Cearense'
  });

  const [newLoan, setNewLoan] = useState({
    userId: '',
    bookId: '',
    date: ''
  });

  // Temporary UI notifications container
  const [notifications, setNotifications] = useState<{id: string; message: string; type: 'success' | 'error'}[]>([]);

  // Push standard toast message
  const triggerNotification = (message: string, type: 'success' | 'error' = 'success') => {
    const id = Date.now().toString();
    setNotifications(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 4000);
  };

  // Sync state & auth states with LocalStorage
  useEffect(() => {
    localStorage.setItem('bibliotech_data', JSON.stringify(state));
  }, [state]);

  useEffect(() => {
    localStorage.setItem('bibliotech_logged_in', isLoggedIn ? 'true' : 'false');
  }, [isLoggedIn]);

  // Sync / check for overdue books automatically on mount & occasionally
  useEffect(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    setState(prev => {
      let changed = false;
      const updatedLoans = prev.loans.map(loan => {
        if (loan.status === 'Ativo' && loan.date < todayStr) {
          changed = true;
          return { ...loan, status: 'Atrasado' as const };
        }
        return loan;
      });
      if (changed) {
        return { ...prev, loans: updatedLoans };
      }
      return prev;
    });
  }, [activeTab]);

  // Login handler
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setIsSubmitting(true);

    // Simulate official checks
    setTimeout(() => {
      if (loginEmail.trim() === 'admin@escola.ce.gov.br' && loginPassword === '123456') {
        setIsLoggedIn(true);
        triggerNotification('Conectado com sucesso ao Bibliotech Ceará!', 'success');
      } else if (loginEmail.trim() === '' || loginPassword === '') {
        setLoginError('Por favor, preencha todos os campos.');
      } else {
        setLoginError('Credenciais incorretas. Use admin@escola.ce.gov.br e senha 123456.');
      }
      setIsSubmitting(false);
    }, 600);
  };

  // Logout handler
  const handleLogout = () => {
    setIsLoggedIn(false);
    setActiveTab('dash');
    triggerNotification('Você saiu do sistema de biblioteca.', 'success');
  };

  // Restores initial state
  const handleResetSystemData = () => {
    setConfirmDialog({
      title: "Restaurar Demonstração?",
      message: "Isto irá restaurar os dados de demonstração originais da escola. Deseja prosseguir com a restauração de fábrica do acervo?",
      confirmText: "Sim, restaurar",
      cancelText: "Voltar",
      isDanger: true,
      onConfirm: () => {
        setState(INITIAL_STATE);
        triggerNotification('Dados originais restaurados com sucesso!', 'success');
        setConfirmDialog(null);
      }
    });
  };

  // User Actions
  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUser.nome || !newUser.cpf || !newUser.matricula || !newUser.email) {
      triggerNotification('Preencha os campos obrigatórios!', 'error');
      return;
    }

    // CPF already registered verification
    if (state.users.some(u => u.cpf === newUser.cpf)) {
      triggerNotification('Este CPF já está cadastrado no sistema!', 'error');
      return;
    }

    // Matricula already registered verification
    if (state.users.some(u => u.matricula === newUser.matricula)) {
      triggerNotification('Esta Matrícula já está registrada!', 'error');
      return;
    }

    const created: User = {
      id: state.config.nextUserId,
      nome: newUser.nome.trim(),
      cpf: newUser.cpf.trim(),
      matricula: newUser.matricula.trim(),
      email: newUser.email.trim(),
      funcao: newUser.funcao,
      serie: newUser.serie.trim() || undefined,
      status: 'Regular'
    };

    setState(prev => ({
      ...prev,
      users: [...prev.users, created],
      config: {
        ...prev.config,
        nextUserId: prev.config.nextUserId + 1
      }
    }));

    setNewUser({
      nome: '',
      cpf: '',
      matricula: '',
      email: '',
      funcao: 'Estudante',
      serie: ''
    });
    setActiveModal('none');
    triggerNotification(`Leitor ${created.nome} cadastrado com sucesso!`);
  };

  const handleDeleteUser = (userId: number) => {
    // Check if user has active loans
    const hasActive = state.loans.some(l => l.userId === userId && l.status === 'Ativo');
    const hasOverdue = state.loans.some(l => l.userId === userId && l.status === 'Atrasado');
    
    if (hasActive || hasOverdue) {
      triggerNotification("Não é possível remover este leitor. Existem empréstimos pendentes de devolução em aberto!", "error");
      return;
    }

    const userToRemove = state.users.find(u => u.id === userId);
    setConfirmDialog({
      title: "Remover Leitor?",
      message: `Tem certeza que deseja remover o cadastro de "${userToRemove?.nome || ''}"? Esta ação não pode ser desfeita.`,
      confirmText: "Confirmar exclusão",
      cancelText: "Cancelar",
      isDanger: true,
      onConfirm: () => {
        setState(prev => ({
          ...prev,
          users: prev.users.filter(u => u.id !== userId)
        }));
        triggerNotification(`Leitor ${userToRemove?.nome || ''} removido com sucesso.`);
        setConfirmDialog(null);
      }
    });
  };

  // Book Actions
  const handleAddBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBook.titulo || !newBook.autor || !newBook.isbn) {
      triggerNotification('Preencha todos os campos do livro!', 'error');
      return;
    }

    const created: Book = {
      id: state.config.nextBookId,
      titulo: newBook.titulo.trim(),
      autor: newBook.autor.trim(),
      isbn: newBook.isbn.trim(),
      total: Number(newBook.total) || 1,
      alugados: 0,
      cat: newBook.cat
    };

    setState(prev => ({
      ...prev,
      books: [...prev.books, created],
      config: {
        ...prev.config,
        nextBookId: prev.config.nextBookId + 1
      }
    }));

    setNewBook({
      titulo: '',
      autor: '',
      isbn: '',
      total: 1,
      cat: 'Literatura Cearense'
    });
    setActiveModal('none');
    triggerNotification(`Livro "${created.titulo}" adicionado ao acervo!`);
  };

  const handleDeleteBook = (bookId: number) => {
    const book = state.books.find(b => b.id === bookId);
    if (book && book.alugados > 0) {
      triggerNotification(`Impossível remover. Existem ${book.alugados} exemplar(es) deste livro atualmente alugados com leitores.`, "error");
      return;
    }

    setConfirmDialog({
      title: "Remover Livro?",
      message: `Tem certeza que deseja apagar o livro "${book?.titulo}" permanentemente do acervo escolar?`,
      confirmText: "Sim, excluir",
      cancelText: "Cancelar",
      isDanger: true,
      onConfirm: () => {
        setState(prev => ({
          ...prev,
          books: prev.books.filter(b => b.id !== bookId)
        }));
        triggerNotification('Livro deletado do acervo escolar.');
        setConfirmDialog(null);
      }
    });
  };

  // Loan Actions
  const handleAddLoan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLoan.userId || !newLoan.bookId || !newLoan.date) {
      triggerNotification('Selecione o leitor, o livro e a data prevista de devolução!', 'error');
      return;
    }

    const uId = Number(newLoan.userId);
    const bId = Number(newLoan.bookId);

    // Get the book to verify stock
    const targetBook = state.books.find(b => b.id === bId);
    if (!targetBook) {
      triggerNotification('Livro não encontrado.', 'error');
      return;
    }

    if (targetBook.total - targetBook.alugados <= 0) {
      triggerNotification('Ops! Este exemplar está esgotado (sem estoque disponível agora).', 'error');
      return;
    }

    // User already has an active or overdue loan of this same book? (prevent duplicates)
    const alreadyHasIt = state.loans.some(l => l.userId === uId && l.bookId === bId && l.status !== 'Finalizado');
    if (alreadyHasIt) {
      triggerNotification('Este leitor já tem uma cópia ativa pendente deste mesmo livro.', 'error');
      return;
    }

    const todayStr = new Date().toISOString().split('T')[0];

    const created: Loan = {
      id: state.config.nextLoanId,
      userId: uId,
      bookId: bId,
      lendDate: todayStr,
      date: newLoan.date,
      status: newLoan.date < todayStr ? 'Atrasado' : 'Ativo'
    };

    setState(prev => {
      // update alugados count in book
      const updatedBooks = prev.books.map(b => {
        if (b.id === bId) {
          return { ...b, alugados: b.alugados + 1 };
        }
        return b;
      });

      return {
        ...prev,
        books: updatedBooks,
        loans: [...prev.loans, created],
        config: {
          ...prev.config,
          nextLoanId: prev.config.nextLoanId + 1
        }
      };
    });

    setNewLoan({
      userId: '',
      bookId: '',
      date: ''
    });
    setActiveModal('none');
    triggerNotification('Empréstimo registrado com sucesso!');
  };

  const handleReturnBook = (loanId: number) => {
    const loan = state.loans.find(l => l.id === loanId);
    if (!loan || loan.status === 'Finalizado') return;

    const book = state.books.find(b => b.id === loan.bookId);

    setConfirmDialog({
      title: "Confirmar Devolução?",
      message: `Deseja dar baixa e confirmar que o exemplar do livro "${book?.titulo || 'Livro'}" foi devolvido fisicamente com sucesso?`,
      confirmText: "Sim, confirmar",
      cancelText: "Cancelar",
      isDanger: false,
      onConfirm: () => {
        const todayStr = new Date().toISOString().split('T')[0];
        
        setState(prev => {
          // Decrement alugados count for the book
          const updatedBooks = prev.books.map(b => {
            if (b.id === loan.bookId) {
              return { ...b, alugados: Math.max(0, b.alugados - 1) };
            }
            return b;
          });

          // Set status to Finalizado
          const updatedLoans = prev.loans.map(l => {
            if (l.id === loanId) {
              return { 
                ...l, 
                status: 'Finalizado' as const,
                returnDate: todayStr 
              };
            }
            return l;
          });

          return {
            ...prev,
            books: updatedBooks,
            loans: updatedLoans
          };
        });

        triggerNotification('Devolução efetuada e estoque liberado.');
        setConfirmDialog(null);
      }
    });
  };

  // Helper lists of categories
  const allCategories = Array.from(new Set(state.books.map(b => b.cat)));

  // Filtered queries rendering
  const filteredUsers = state.users.filter(u => {
    const matchesSearch = u.nome.toLowerCase().includes(userSearch.toLowerCase()) || 
                          u.matricula.includes(userSearch) || 
                          u.email.toLowerCase().includes(userSearch.toLowerCase());
    const matchesFilter = userRoleFilter === 'all' || u.funcao === userRoleFilter;
    return matchesSearch && matchesFilter;
  });

  const filteredBooks = state.books.filter(b => {
    const matchesSearch = b.titulo.toLowerCase().includes(bookSearch.toLowerCase()) || 
                          b.autor.toLowerCase().includes(bookSearch.toLowerCase()) || 
                          b.isbn.includes(bookSearch);
    const matchesFilter = bookCatFilter === 'all' || b.cat === bookCatFilter;
    return matchesSearch && matchesFilter;
  });

  const filteredLoans = state.loans.map(loan => {
    const user = state.users.find(u => u.id === loan.userId);
    const book = state.books.find(b => b.id === loan.bookId);
    return {
      ...loan,
      userName: user ? user.nome : 'Usuário removido',
      userMatricula: user ? user.matricula : 'S/M',
      bookTitle: book ? book.titulo : 'Livro removido',
      bookIsbn: book ? book.isbn : ''
    };
  }).filter(l => {
    const matchesSearch = l.userName.toLowerCase().includes(loanSearch.toLowerCase()) || 
                          l.bookTitle.toLowerCase().includes(loanSearch.toLowerCase()) || 
                          l.userMatricula.includes(loanSearch);
    const matchesFilter = loanStatusFilter === 'all' || l.status === loanStatusFilter;
    return matchesSearch && matchesFilter;
  });

  // Count indicators for header states
  const overdueCount = state.loans.filter(l => l.status === 'Atrasado').length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col selection:bg-brand-primary/20" id="bibliotech-container">
      
      {/* Toast notifications handler overlay */}
      <div className="fixed top-5 right-5 z-2001 space-y-2 pointer-events-none max-w-sm w-full">
        <AnimatePresence>
          {notifications.map(n => (
            <motion.div
              key={n.id}
              initial={{ opacity: 0, x: 50, y: -10 }}
              animate={{ opacity: 1, x: 0, y: 0 }}
              exit={{ opacity: 0, x: 50, scale: 0.9 }}
              className={`p-4 rounded-xl shadow-lg border text-sm font-semibold flex items-center gap-3 bg-white pointer-events-auto ${
                n.type === 'error' ? 'border-red-200 text-red-800' : 'border-emerald-200 text-emerald-800'
              }`}
            >
              {n.type === 'error' ? (
                <div className="p-1 rounded-full bg-red-100 text-red-600"><AlertTriangle size={16} /></div>
              ) : (
                <div className="p-1 rounded-full bg-emerald-100 text-emerald-600"><CheckCircle size={16} /></div>
              )}
              <span className="flex-1">{n.message}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* -------------------- 1. SCREEN: LOGIN PAGE -------------------- */}
      {!isLoggedIn ? (
        <div id="login-screen-view" className="flex-1 flex flex-col md:flex-row min-h-screen relative bg-slate-100">
          
          {/* Decorative Brand Wing with Official Gold & Emerald Geometric Shapes */}
          <div className="flex-1 bg-linear-to-br from-[#005a2f] via-brand-primary to-brand-dark text-white p-8 md:p-16 flex flex-col justify-between relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_to_right,rgba(255,255,255,0.06)_1px,transparent_1px)] bg-[size:24px_24px] opacity-45 pointer-events-none" />
            <div className="absolute top-1/4 -left-16 w-80 h-80 bg-brand-secondary/20 rounded-full blur-3xl pointer-events-none" />
            
            <div className="relative z-10 flex items-center gap-3">
              <div className="w-11 h-11 bg-brand-secondary rounded-xl flex items-center justify-center shadow-lg">
                <BookOpen className="text-brand-dark" size={24} />
              </div>
              <div>
                <span className="font-extrabold text-2xl tracking-tight leading-none text-white block">BIBLIOTECH</span>
                <span className="text-xs font-bold text-brand-secondary tracking-widest block font-display">CEARÁ</span>
              </div>
            </div>

            <div className="relative z-10 max-w-lg my-12 md:my-auto space-y-6">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-brand-secondary font-semibold text-xs uppercase tracking-wider backdrop-blur-xs">
                <Sparkles size={12} /> Governo do Estado do Ceará
              </span>
              <h1 className="text-4xl md:text-5xl font-display font-extrabold tracking-tight leading-tight">
                Leitura que Inspira, <br/>
                <span className="text-brand-secondary">Conhecimento que Liberta.</span>
              </h1>
              <p className="text-emerald-100 text-sm md:text-base leading-relaxed">
                Bem-vindo ao canal oficial de gerenciamento de bibliotecas do Ensino Público e Profissionalizante. 
                Monitore leitores acadêmicos, registre novos empréstimos físicos de livros, avalie a retenção e garanta a segurança permanente dos livros escolares.
              </p>
              
              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-emerald-600/50">
                <div>
                  <span className="block text-2xl font-bold font-display text-white">100%</span>
                  <span className="text-xs text-emerald-200">Integrado</span>
                </div>
                <div>
                  <span className="block text-2xl font-bold font-display text-white">+5k</span>
                  <span className="text-xs text-emerald-200">Coleções</span>
                </div>
                <div>
                  <span className="block text-2xl font-bold font-display text-white">Sem Papel</span>
                  <span className="text-xs text-emerald-200">Devolvido digital</span>
                </div>
              </div>
            </div>

            <div className="relative z-10 text-xs text-emerald-200/60 pt-4">
              © {new Date().getFullYear()} Secretaria da Educação do Ceará • Sistema de Apoio ao Estudante.
            </div>
          </div>

          {/* Form Interactive Card Side */}
          <div className="w-full md:w-[480px] bg-white p-8 md:p-14 flex flex-col justify-center border-l border-slate-200">
            <div className="max-w-md mx-auto w-full space-y-8">
              <div>
                <h2 className="text-2xl font-black text-brand-dark tracking-tight font-display">Acessar Login de Admin</h2>
                <p className="text-sm text-slate-500 mt-1">Insira suas credenciais da Secretaria Escolar.</p>
              </div>

              {loginError && (
                <div className="p-4 bg-red-50 border border-red-100 text-red-700 rounded-xl text-xs flex items-center gap-2.5 animate-bounce">
                  <AlertTriangle className="text-red-500 shrink-0" size={16} />
                  <span>{loginError}</span>
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-5" id="login-form">
                <div className="space-y-1.5" id="login-email-group">
                  <label className="text-xs font-bold text-slate-700 tracking-wide uppercase block">E-mail de Trabalho</label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                      <Mail size={16} />
                    </span>
                    <input 
                      id="login-email-input"
                      type="email" 
                      required
                      placeholder="seu_email@escola.ce.gov.br"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-brand-primary focus:border-transparent transition-all outline-hidden text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-1.5" id="login-pass-group">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-bold text-slate-700 tracking-wide uppercase block">Sua Senha</label>
                    <span className="text-[10.5px] font-bold text-brand-primary hidden">Esqueceu?</span>
                  </div>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                      <Lock size={16} />
                    </span>
                    <input 
                      id="login-password-input"
                      type={showPassword ? 'text' : 'password'} 
                      required
                      placeholder="Digite a senha institucional"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="w-full pl-10 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-brand-primary focus:border-transparent transition-all outline-hidden text-sm"
                    />
                    <button
                      id="toggle-password-btn"
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 outline-hidden"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                {/* Simulated login fast helper tag pill for easy previewing */}
                <div className="bg-brand-primary-light/50 border border-brand-primary/10 rounded-xl p-3 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#006b38]">
                    <Sparkles size={13} className="animate-pulse" />
                    Acesso Rápido de Simulação:
                  </div>
                  <p className="text-[11.5px] text-slate-600">
                     O sistema já está pré-configurado. Clique em <b>"Entrar"</b> abaixo ou use o botão de preenchimento automático.
                  </p>
                  <button
                    id="btn-auto-fill-credentials"
                    type="button"
                    onClick={() => {
                      setLoginEmail('admin@escola.ce.gov.br');
                      setLoginPassword('123456');
                      triggerNotification('Campos preenchidos com os dados padrão!');
                    }}
                    className="mt-1 text-[11px] font-extrabold text-brand-primary hover:text-brand-primary-hover flex items-center gap-1 bg-white px-2 py-1 rounded-md border border-brand-primary/20 cursor-pointer"
                  >
                    🚀 Autofill (admin@escola.ce.gov.br / 123456)
                  </button>
                </div>

                <div className="flex items-center">
                  <input 
                    id="remember-me" 
                    type="checkbox" 
                    defaultChecked 
                    className="w-4 h-4 text-brand-primary border-slate-300 rounded focus:ring-brand-primary" 
                  />
                  <label htmlFor="remember-me" className="ml-2.5 text-xs font-semibold text-slate-600 cursor-pointer select-none">
                    Lembrar deste computador escolar
                  </label>
                </div>

                <button
                  id="login-submit-btn"
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 bg-brand-primary hover:bg-brand-primary-hover disabled:bg-slate-300 text-white font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      Autenticando...
                    </>
                  ) : (
                    <>
                      <UserCheck size={18} /> Entrar no Bibliotech
                    </>
                  )}
                </button>
              </form>

              <div className="pt-4 border-t border-slate-100 text-center">
                <span className="text-slate-400 text-xs">Suporte Escolar Integrado?</span>
                <span className="text-brand-primary font-bold text-xs ml-1 hover:underline cursor-pointer">Fale Conosco</span>
              </div>
            </div>
          </div>

        </div>
      ) : (

        /* -------------------- 2. MAIN SYSTEM LAYOUT -------------------- */
        <div id="main-system-layout" className="flex-1 flex flex-col md:flex-row min-h-screen">
          
          {/* SIDEBAR NAVEGAÇÃO LATERAL */}
          <aside id="sidebar-layout" className="w-full md:w-64 bg-linear-to-b from-[#005a2f] via-brand-primary to-brand-dark flex flex-col text-white shadow-xl max-sm:border-b border-white/10">
            {/* Header com os Símbolos Oficiais e Título do Ceará */}
            <div className="p-6 flex items-center gap-3 border-b border-emerald-600/40">
              <div className="w-9 h-9 bg-brand-secondary rounded-lg flex items-center justify-center shadow-md">
                <BookMarked className="text-brand-dark" size={18} />
              </div>
              <div className="flex flex-col">
                <span className="font-extrabold text-lg tracking-tight leading-none text-white uppercase">BIBLIOTECH</span>
                <span className="text-[10px] font-bold text-brand-secondary uppercase tracking-widest font-display">CEARÁ</span>
              </div>
            </div>

            {/* Links da Navegação */}
            <nav className="flex-1 p-3.5 space-y-1.5 text-sm font-medium">
              {[
                { id: 'dash', label: 'Painel Geral', icon: Award },
                { id: 'users', label: 'Usuários (Leitores)', icon: Users },
                { id: 'books', label: 'Acervo de Livros', icon: BookOpen },
                { id: 'loans', label: 'Empréstimos', icon: BookmarkCheck, badge: overdueCount > 0 ? overdueCount : undefined }
              ].map((tab) => {
                const SelectedIcon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    id={`nav-link-${tab.id}`}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`w-full p-3 font-semibold rounded-xl flex items-center justify-between transition-all group cursor-pointer ${
                      active 
                        ? 'bg-white/12 text-brand-secondary border-l-4 border-brand-secondary pl-2' 
                        : 'hover:bg-white/5 text-emerald-100/80 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <SelectedIcon size={18} className={active ? 'text-brand-secondary' : 'text-emerald-200/70 group-hover:text-white'} />
                      <span>{tab.label}</span>
                    </div>
                    {tab.badge !== undefined && (
                      <span className="px-2 py-0.5 bg-red-500 text-white rounded-full text-[10px] font-black animate-pulse">
                        {tab.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Administrador logado e Botão de Sair */}
            <div className="p-4 bg-emerald-900/60 border-t border-emerald-800/30">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-9 h-9 rounded-full bg-linear-to-tr from-brand-secondary to-[#f09a1e] text-slate-900 flex items-center justify-center font-bold text-sm shadow-inner uppercase">
                  AD
                </div>
                <div>
                  <p className="text-xs font-extrabold text-white">Admin Bibliotech</p>
                  <p className="text-[10px] text-emerald-200 uppercase font-bold tracking-tighter">CEARÁ GOV</p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  id="btn-revert-demo"
                  onClick={handleResetSystemData}
                  title="Restaurar dados iniciais padrão"
                  className="py-1.5 px-2 bg-white/10 hover:bg-white/20 rounded-lg text-[10.5px] font-bold text-emerald-100 flex items-center justify-center gap-1 transition-colors cursor-pointer"
                >
                  <RefreshCw size={11} /> Reset Demo
                </button>
                <button
                  id="btn-logout"
                  onClick={handleLogout}
                  className="py-1.5 px-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg text-[10.5px] flex items-center justify-center gap-1 transition-colors cursor-pointer"
                >
                  <LogOut size={11} /> Logout
                </button>
              </div>
            </div>
          </aside>

          {/* CONTEÚDO PRINCIPAL (DASHBOARD OU TABELAS) */}
          <main className="flex-1 flex flex-col overflow-hidden" id="main-app-screens">
            
            {/* Topbar Fixo */}
            <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0 z-10 shadow-xs">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-brand-primary bg-emerald-50 px-2 py-1 rounded-sm uppercase">Ceará • SEDUC</span>
                <span className="text-slate-300">/</span>
                <span className="text-xs font-semibold text-slate-500 capitalize">
                  {activeTab === 'dash' ? 'Painel Geral' : activeTab === 'users' ? 'Gestão de Usuários' : activeTab === 'books' ? 'Livros no Acervo' : 'Controle de Empréstimos'}
                </span>
              </div>
              
              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-500 font-medium">Hora Local: <b className="text-slate-700">16:56</b></span>
                <button 
                  id="topbar-btn-quick-loan"
                  onClick={() => {
                    // pre-load loan modal with today's date plus 14 days standard return period
                    const future = new Date();
                    future.setDate(future.getDate() + 14);
                    setNewLoan(prev => ({
                      ...prev,
                      date: future.toISOString().split('T')[0]
                    }));
                    setActiveModal('loan');
                  }}
                  className="px-3.5 py-1.5 bg-brand-primary hover:bg-brand-primary-hover text-white text-xs font-bold rounded-lg flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Plus size={14} /> Novo Empréstimo
                </button>
              </div>
            </header>

            {/* Conteúdo Dinâmico com Scroll */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">

              {/* 1. TELA: PAINEL DASHBOARD */}
              {activeTab === 'dash' && (
                <Dashboard 
                  users={state.users}
                  books={state.books}
                  loans={state.loans}
                  onChangePage={(page) => setActiveTab(page)}
                  onQuickLoan={() => {
                    const future = new Date();
                    future.setDate(future.getDate() + 14);
                    setNewLoan(prev => ({ ...prev, date: future.toISOString().split('T')[0] }));
                    setActiveModal('loan');
                  }}
                />
              )}

              {/* 2. TELA: GERENCIAR USUÁRIOS */}
              {activeTab === 'users' && (
                <div id="users-view-panel" className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h1 className="text-2xl font-black text-brand-dark font-display">Cadastros de Leitores</h1>
                      <p className="text-xs text-slate-500">Inscrição e histórico de status de alunos, professores e apoiadores.</p>
                    </div>
                    <button
                      id="users-add-btn"
                      onClick={() => setActiveModal('user')}
                      className="px-4 py-2 bg-brand-primary hover:bg-brand-primary-hover text-white font-bold rounded-xl text-xs flex items-center gap-2 cursor-pointer shadow-xs"
                    >
                      <UserPlus size={16} /> Cadastrar Novo Leitor
                    </button>
                  </div>

                  {/* Barra de Filtros e Pesquisa */}
                  <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1">
                      <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                      <input 
                        id="user-search-input"
                        type="text" 
                        placeholder="Pesquisar por nome completo, matrícula ou e-mail..."
                        value={userSearch}
                        onChange={(e) => setUserSearch(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200/80 rounded-lg text-xs focus:bg-white outline-hidden"
                      />
                    </div>
                    <div className="w-full sm:w-48">
                      <select 
                        id="user-role-select"
                        value={userRoleFilter} 
                        onChange={(e) => setUserRoleFilter(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200/80 rounded-lg text-xs outline-hidden"
                      >
                        <option value="all">Todas as Funções</option>
                        <option value="Estudante">Estudantes</option>
                        <option value="Professor">Professores</option>
                        <option value="Funcionário">Funcionários</option>
                      </select>
                    </div>
                  </div>

                  {/* Tabela de Leitores */}
                  <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse" id="users-data-table">
                        <thead>
                          <tr className="bg-slate-50/75 border-b border-slate-200 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                            <th className="py-3 px-4">Leitor / Matrícula</th>
                            <th className="py-3 px-4">CPF / E-mail</th>
                            <th className="py-3 px-4">Função</th>
                            <th className="py-3 px-4">Série / Departamento</th>
                            <th className="py-3 px-4">Status</th>
                            <th className="py-3 px-4 text-center">Ações</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-150 text-xs">
                          {filteredUsers.map(user => {
                            const activeLoans = state.loans.filter(l => l.userId === user.id && l.status === 'Ativo');
                            const hasActive = activeLoans.length > 0;
                            const hasOverdue = state.loans.some(l => l.userId === user.id && l.status === 'Atrasado');

                            return (
                              <tr key={user.id} className="hover:bg-slate-50/50 transition-colors">
                                <td className="py-3.5 px-4">
                                  <span className="font-extrabold text-slate-800 block text-sm">{user.nome}</span>
                                  <span className="text-[10px] font-mono text-slate-400 bg-slate-100 px-1 py-0.5 rounded-sm">Matrícula: {user.matricula}</span>
                                </td>
                                <td className="py-3.5 px-4 space-y-1">
                                  <span className="text-slate-700 block">{user.email}</span>
                                  <span className="text-slate-400 font-mono text-[10px]">CPF: {user.cpf}</span>
                                </td>
                                <td className="py-3.5 px-4">
                                  <span className={`px-2 py-0.5 font-bold text-[10px] rounded-md uppercase ${
                                    user.funcao === 'Professor' 
                                      ? 'bg-blue-100 text-blue-800' 
                                      : user.funcao === 'Funcionário'
                                        ? 'bg-purple-100 text-purple-800'
                                        : 'bg-emerald-100 text-emerald-800'
                                  }`}>
                                    {user.funcao}
                                  </span>
                                </td>
                                <td className="py-3.5 px-4 text-slate-600 font-medium">
                                  {user.serie || '--'}
                                </td>
                                <td className="py-3.5 px-4">
                                  {hasOverdue ? (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-red-100 text-red-800 font-bold rounded-sm text-[10px] uppercase">
                                      <AlertTriangle size={10} /> Em Débito
                                    </span>
                                  ) : hasActive ? (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-100 text-amber-800 font-bold rounded-sm text-[10px] uppercase">
                                      Possui Livro
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-100 text-emerald-800 font-bold rounded-sm text-[10px] uppercase">
                                      <CheckCircle size={10} /> Regular
                                    </span>
                                  )}
                                </td>
                                <td className="py-3.5 px-4 text-center">
                                  <button
                                    id={`delete-user-btn-${user.id}`}
                                    onClick={() => handleDeleteUser(user.id)}
                                    title="Excluir leitor"
                                    className="p-1.5 text-slate-400 hover:text-red-650 hover:bg-slate-100 rounded-lg transition-all cursor-pointer inline-block"
                                  >
                                    <Trash2 size={15} />
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                          {filteredUsers.length === 0 && (
                            <tr>
                              <td colSpan={6} className="py-8 text-center text-slate-400 text-xs">
                                Nenhum leitor encontrado para esta busca ou filtro.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* 3. TELA: ACERVO DE LIVROS */}
              {activeTab === 'books' && (
                <div id="books-view-panel" className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h1 className="text-2xl font-black text-brand-dark font-display">Acervo Bibliográfico</h1>
                      <p className="text-xs text-slate-500">Estoque de acervos físicos da escola, edições, autores e catalogação.</p>
                    </div>
                    <button
                      id="books-add-btn"
                      onClick={() => setActiveModal('book')}
                      className="px-4 py-2 bg-brand-primary hover:bg-brand-primary-hover text-white font-bold rounded-xl text-xs flex items-center gap-2 cursor-pointer shadow-xs"
                    >
                      <Plus size={16} /> Adicionar Novo Livro
                    </button>
                  </div>

                  {/* Filtro e Pesquisa */}
                  <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1">
                      <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                      <input 
                        id="book-search-input"
                        type="text" 
                        placeholder="Filtrar por título do livro, autor, gênero ou código ISBN..."
                        value={bookSearch}
                        onChange={(e) => setBookSearch(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200/80 rounded-lg text-xs focus:bg-white outline-hidden"
                      />
                    </div>
                    <div className="w-full sm:w-48">
                      <select 
                        id="book-cat-select"
                        value={bookCatFilter} 
                        onChange={(e) => setBookCatFilter(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200/80 rounded-lg text-xs outline-hidden"
                      >
                        <option value="all">Todas as Categorias</option>
                        {allCategories.map(cat => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Tabela de Livros */}
                  <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse" id="books-data-table">
                        <thead>
                          <tr className="bg-slate-50/75 border-b border-slate-200 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                            <th className="py-3 px-4">Código / Registro</th>
                            <th className="py-3 px-4">Livro & Autor</th>
                            <th className="py-3 px-4">Gênero Literário</th>
                            <th className="py-3 px-4">ISBN</th>
                            <th className="py-3 px-4 text-center">Status / Estoque (T / A / D)</th>
                            <th className="py-3 px-4 text-center">Ações</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-150 text-xs">
                          {filteredBooks.map(book => {
                            const estoqueDisponivel = book.total - book.alugados;
                            return (
                              <tr key={book.id} className="hover:bg-slate-50/50 transition-colors">
                                <td className="py-3.5 px-4 font-mono font-bold text-slate-500 text-sm">
                                  #{book.id}
                                </td>
                                <td className="py-3.5 px-4">
                                  <span className="font-extrabold text-slate-800 block text-sm">{book.titulo}</span>
                                  <span className="text-slate-450 text-[11px] block">por {book.autor}</span>
                                </td>
                                <td className="py-3.5 px-4">
                                  <span className="px-2 py-0.5 bg-slate-100 text-slate-700 font-semibold rounded-md text-[10px]">
                                    {book.cat}
                                  </span>
                                </td>
                                <td className="py-3.5 px-4 font-mono font-medium text-slate-500 text-[11px]">
                                  {book.isbn}
                                </td>
                                <td className="py-3.5 px-4 text-center">
                                  <div className="inline-flex items-center gap-1 text-[11px]">
                                    <span className="px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded-sm font-semibold" title="Total no acervo">{book.total}T</span>
                                    <span className="text-slate-350">/</span>
                                    <span className="px-1.5 py-0.5 bg-amber-50 text-amber-700 rounded-sm font-semibold" title="Emprestados">{book.alugados}A</span>
                                    <span className="text-slate-350">/</span>
                                    <span className={`px-1.5 py-0.5 rounded-sm font-extrabold ${
                                      estoqueDisponivel > 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                                    }`} title="Disponíveis para Empréstimo">
                                      {estoqueDisponivel}D
                                    </span>
                                  </div>
                                </td>
                                <td className="py-3.5 px-4 text-center">
                                  <button
                                    id={`delete-book-btn-${book.id}`}
                                    onClick={() => handleDeleteBook(book.id)}
                                    title="Remover título"
                                    className="p-1.5 text-slate-400 hover:text-red-650 hover:bg-slate-100 rounded-lg transition-all cursor-pointer inline-block"
                                  >
                                    <Trash2 size={15} />
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                          {filteredBooks.length === 0 && (
                            <tr>
                              <td colSpan={6} className="py-8 text-center text-slate-400 text-xs">
                                Nenhum exemplar ou gênero encontrado nesta consulta.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* 4. TELA: EMBRATÓRIO DE EMPRÉSTIMOS */}
              {activeTab === 'loans' && (
                <div id="loans-view-panel" className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h1 className="text-2xl font-black text-brand-dark font-display">Controle de Saídas & Retornos</h1>
                      <p className="text-xs text-slate-500">Histórico unificado de retirada de materiais, termos assinados e vencimentos.</p>
                    </div>
                    <button
                      id="loans-add-btn"
                      onClick={() => {
                        const future = new Date();
                        future.setDate(future.getDate() + 14);
                        setNewLoan(prev => ({ ...prev, date: future.toISOString().split('T')[0] }));
                        setActiveModal('loan');
                      }}
                      className="px-4 py-2 bg-brand-primary hover:bg-brand-primary-hover text-white font-bold rounded-xl text-xs flex items-center gap-2 cursor-pointer shadow-xs"
                    >
                      <ArrowLeftRight size={16} /> Emitir Novo Empréstimo
                    </button>
                  </div>

                  {/* Barras de Filtros */}
                  <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1">
                      <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                      <input 
                        id="loan-search-input"
                        type="text" 
                        placeholder="Pesquisar por leitor, matrícula ou título do livro..."
                        value={loanSearch}
                        onChange={(e) => setLoanSearch(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200/80 rounded-lg text-xs focus:bg-white outline-hidden"
                      />
                    </div>
                    <div className="w-full sm:w-48">
                      <select 
                        id="loan-status-select"
                        value={loanStatusFilter} 
                        onChange={(e) => setLoanStatusFilter(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200/80 rounded-lg text-xs outline-hidden"
                      >
                        <option value="all">Todos os Status</option>
                        <option value="Ativo">Ativos (Em Aberto)</option>
                        <option value="Finalizado">Devolvidos (Finalizados)</option>
                        <option value="Atrasado">Prazos em Atraso</option>
                      </select>
                    </div>
                  </div>

                  {/* Tabela de Empréstimos */}
                  <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse" id="loans-data-table">
                        <thead>
                          <tr className="bg-slate-50/75 border-b border-slate-200 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                            <th className="py-3 px-4">Código ID</th>
                            <th className="py-3 px-4">Leitor Mutuário</th>
                            <th className="py-3 px-4">Livro Selecionado</th>
                            <th className="py-3 px-4">Início do Vínculo</th>
                            <th className="py-3 px-4">Prazo de Entrega</th>
                            <th className="py-3 px-4 text-center">Status</th>
                            <th className="py-3 px-4 text-center">Ações</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-150 text-xs">
                          {filteredLoans.map(loan => {
                            const isOverdue = loan.status === 'Atrasado';
                            const isCompleted = loan.status === 'Finalizado';
                            
                            let statusBadge = "bg-amber-100 text-amber-800";
                            if (isCompleted) statusBadge = "bg-emerald-100 text-emerald-800";
                            else if (isOverdue) statusBadge = "bg-red-150 text-red-800 font-extrabold animate-pulse";

                            return (
                              <tr key={loan.id} className="hover:bg-slate-50/50 transition-colors">
                                <td className="py-3.5 px-4 font-mono font-bold text-slate-600 block text-sm">
                                  #{loan.id}
                                </td>
                                <td className="py-3.5 px-4">
                                  <span className="font-extrabold text-slate-800 block">{loan.userName}</span>
                                  <span className="text-[10px] font-mono text-slate-400 block">Inscr: {loan.userMatricula}</span>
                                </td>
                                <td className="py-3.5 px-4">
                                  <span className="font-semibold text-slate-800 block text-sm">{loan.bookTitle}</span>
                                  <span className="text-[10px] font-mono text-slate-400 block">ISBN: {loan.bookIsbn || '--'}</span>
                                </td>
                                <td className="py-3.5 px-4 text-slate-600 font-medium whitespace-nowrap">
                                  {loan.lendDate ? new Date(loan.lendDate + 'T00:00:00').toLocaleDateString('pt-BR') : '--'}
                                </td>
                                <td className="py-3.5 px-4 text-slate-600 font-semibold whitespace-nowrap">
                                  {loan.date ? new Date(loan.date + 'T00:00:00').toLocaleDateString('pt-BR') : '--'}
                                  {loan.returnDate && (
                                    <span className="text-[10px] text-emerald-600 block font-normal">
                                      Devolvido em: {new Date(loan.returnDate + 'T00:00:00').toLocaleDateString('pt-BR')}
                                    </span>
                                  )}
                                </td>
                                <td className="py-3.5 px-4 text-center">
                                  <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] uppercase whitespace-nowrap ${statusBadge}`}>
                                    {loan.status}
                                  </span>
                                </td>
                                <td className="py-3.5 px-4 text-center">
                                  {!isCompleted ? (
                                    <button
                                      id={`return-loan-btn-${loan.id}`}
                                      onClick={() => handleReturnBook(loan.id)}
                                      className="px-2.5 py-1 bg-brand-primary/10 hover:bg-brand-primary hover:text-white text-brand-primary text-[10.5px] font-bold rounded-md transition-colors cursor-pointer"
                                    >
                                      Dar Baixa
                                    </button>
                                  ) : (
                                    <span className="text-[10px] text-slate-400 font-medium flex items-center justify-center gap-1">
                                      <CheckCircle size={12} className="text-emerald-600" /> Finalizado
                                    </span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                          {filteredLoans.length === 0 && (
                            <tr>
                              <td colSpan={7} className="py-8 text-center text-slate-400 text-xs">
                                Nenhum empréstimo sob esta consulta no momento.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

            </div>
          </main>

        </div>
      )}

      {/* -------------------- 3. GLOBAL ACTIVE MODALS CARD -------------------- */}
      <AnimatePresence>
        {activeModal !== 'none' && (
          <div className="fixed inset-0 z-2000 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-100"
            >
              
              {/* Modal Header */}
              <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                <div>
                  <h3 className="font-display font-black text-brand-dark text-lg uppercase tracking-tight" id="modal-title-custom">
                    {activeModal === 'user' && 'Registrar Novo Leitor'}
                    {activeModal === 'book' && 'Inserir Livro no Acervo'}
                    {activeModal === 'loan' && 'Lançar Novo Empréstimo'}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">Preencha todos os campos do Ceará Escolar.</p>
                </div>
                <button 
                  onClick={() => setActiveModal('none')}
                  className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Modal Form */}
              <div className="p-6">
                
                {/* A. USER REGISTRATION FORM */}
                {activeModal === 'user' && (
                  <form onSubmit={handleAddUser} className="space-y-4" id="modal-form-user">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 tracking-wide uppercase block">Nome Completo do Leitor *</label>
                      <input 
                        type="text"
                        required
                        placeholder="Ex: Pedro Henrique de Alencar"
                        value={newUser.nome}
                        onChange={(e) => setNewUser({...newUser, nome: e.target.value})}
                        className="w-full px-3.5 py-2 bg-slate-50 border border-slate-250 rounded-xl focus:bg-white focus:ring-2 focus:ring-brand-primary focus:border-transparent outline-hidden text-xs"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-700 tracking-wide uppercase block">Matrícula (Seduc) *</label>
                        <input 
                          type="text"
                          required
                          placeholder="Ex: 202610091"
                          value={newUser.matricula}
                          onChange={(e) => setNewUser({...newUser, matricula: e.target.value})}
                          className="w-full px-3.5 py-2 bg-slate-50 border border-slate-250 rounded-xl focus:bg-white focus:ring-2 focus:ring-brand-primary focus:border-transparent outline-hidden text-xs"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-700 tracking-wide uppercase block">C.P.F. do Aluno/Servidor *</label>
                        <input 
                          type="text"
                          required
                          placeholder="Ex: 123.456.789-00"
                          value={newUser.cpf}
                          onChange={(e) => setNewUser({...newUser, cpf: e.target.value})}
                          className="w-full px-3.5 py-2 bg-slate-50 border border-slate-250 rounded-xl focus:bg-white focus:ring-2 focus:ring-brand-primary focus:border-transparent outline-hidden text-xs"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-700 tracking-wide uppercase block">Função / Cargo *</label>
                        <select 
                          value={newUser.funcao}
                          onChange={(e) => setNewUser({...newUser, funcao: e.target.value as any})}
                          className="w-full px-3.5 py-2 bg-slate-50 border border-slate-250 rounded-xl focus:bg-white focus:ring-2 focus:ring-brand-primary focus:border-transparent outline-hidden text-xs cursor-pointer"
                        >
                          <option value="Estudante">Estudante (Aluno)</option>
                          <option value="Professor">Professor (Docente)</option>
                          <option value="Funcionário">Funcionário (Apoio)</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-700 tracking-wide uppercase block">Série / Turno / Área</label>
                        <input 
                          type="text"
                          placeholder="Ex: 3º Ano B - Informática"
                          value={newUser.serie}
                          onChange={(e) => setNewUser({...newUser, serie: e.target.value})}
                          className="w-full px-3.5 py-2 bg-slate-50 border border-slate-250 rounded-xl focus:bg-white focus:ring-2 focus:ring-brand-primary focus:border-transparent outline-hidden text-xs"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 tracking-wide uppercase block">E-mail Escolar de Contato *</label>
                      <input 
                        type="email"
                        required
                        placeholder="Ex: nome@aluno.ce.gov.br"
                        value={newUser.email}
                        onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                        className="w-full px-3.5 py-2 bg-slate-50 border border-slate-250 rounded-xl focus:bg-white focus:ring-2 focus:ring-brand-primary focus:border-transparent outline-hidden text-xs"
                      />
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex justify-end gap-2.5">
                      <button 
                        type="button" 
                        onClick={() => setActiveModal('none')}
                        className="px-4 py-2 hover:bg-slate-100 rounded-xl text-slate-500 font-semibold text-xs transition-colors cursor-pointer"
                      >
                        Cancelar
                      </button>
                      <button 
                        type="submit" 
                        className="px-5 py-2 bg-brand-primary hover:bg-brand-primary-hover text-white font-extrabold rounded-xl text-xs transition-colors cursor-pointer shadow-xs"
                      >
                        Salvar Regulamento
                      </button>
                    </div>
                  </form>
                )}

                {/* B. BOOK ACERVO REGISTRATION FORM */}
                {activeModal === 'book' && (
                  <form onSubmit={handleAddBook} className="space-y-4" id="modal-form-book">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 tracking-wide uppercase block">Título da Obra / Livro *</label>
                      <input 
                        type="text"
                        required
                        placeholder="Ex: Torto Arado"
                        value={newBook.titulo}
                        onChange={(e) => setNewBook({...newBook, titulo: e.target.value})}
                        className="w-full px-3.5 py-2 bg-slate-50 border border-slate-250 rounded-xl focus:bg-white focus:ring-2 focus:ring-brand-primary focus:border-transparent outline-hidden text-xs"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 tracking-wide uppercase block">Autor / Criador da Obra *</label>
                      <input 
                        type="text"
                        required
                        placeholder="Ex: Itamar Vieira Junior"
                        value={newBook.autor}
                        onChange={(e) => setNewBook({...newBook, autor: e.target.value})}
                        className="w-full px-3.5 py-2 bg-slate-50 border border-slate-250 rounded-xl focus:bg-white focus:ring-2 focus:ring-brand-primary focus:border-transparent outline-hidden text-xs"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-700 tracking-wide uppercase block">Código ISBN universal *</label>
                        <input 
                          type="text"
                          required
                          placeholder="Ex: 9788535914849"
                          value={newBook.isbn}
                          onChange={(e) => setNewBook({...newBook, isbn: e.target.value})}
                          className="w-full px-3.5 py-2 bg-slate-50 border border-slate-250 rounded-xl focus:bg-white focus:ring-2 focus:ring-brand-primary focus:border-transparent outline-hidden text-xs"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-700 tracking-wide uppercase block">Estoque Inicial Escolar *</label>
                        <input 
                          type="number"
                          required
                          min="1"
                          placeholder="1"
                          value={newBook.total}
                          onChange={(e) => setNewBook({...newBook, total: parseInt(e.target.value) || 1})}
                          className="w-full px-3.5 py-2 bg-slate-50 border border-slate-250 rounded-xl focus:bg-white focus:ring-2 focus:ring-brand-primary focus:border-transparent outline-hidden text-xs"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 tracking-wide uppercase block">Gênero / Categoria Temática</label>
                      <select 
                        value={newBook.cat}
                        onChange={(e) => setNewBook({...newBook, cat: e.target.value})}
                        className="w-full px-3.5 py-2 bg-slate-50 border border-slate-250 rounded-xl focus:bg-white focus:ring-2 focus:ring-brand-primary focus:border-transparent outline-hidden text-xs cursor-pointer"
                      >
                        <option value="Literatura Cearense">Literatura Cearense</option>
                        <option value="Clássicos Brasileiros">Clássicos Brasileiros</option>
                        <option value="História e Geografia">História e Geografia do Ceará</option>
                        <option value="Literatura Brasileira">Literatura Brasileira</option>
                        <option value="Literatura Clássica">Literatura Clássica Internacional</option>
                        <option value="Ciências e Tecnologia">Ciências e Tecnologia</option>
                      </select>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex justify-end gap-2.5">
                      <button 
                        type="button" 
                        onClick={() => setActiveModal('none')}
                        className="px-4 py-2 hover:bg-slate-100 rounded-xl text-slate-500 font-semibold text-xs transition-colors cursor-pointer"
                      >
                        Cancelar
                      </button>
                      <button 
                        type="submit" 
                        className="px-5 py-2 bg-brand-primary hover:bg-brand-primary-hover text-white font-extrabold rounded-xl text-xs transition-colors cursor-pointer shadow-xs"
                      >
                        Inserir ao Estoque
                      </button>
                    </div>
                  </form>
                )}

                {/* C. DYNAMIC LOAN INK EMISSION FORM */}
                {activeModal === 'loan' && (
                  <form onSubmit={handleAddLoan} className="space-y-4" id="modal-form-loan">
                    
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 tracking-wide uppercase block">Leitor Associado *</label>
                      <select 
                        required
                        value={newLoan.userId}
                        onChange={(e) => setNewLoan({...newLoan, userId: e.target.value})}
                        className="w-full px-3.5 py-2 bg-slate-50 border border-slate-250 rounded-xl focus:bg-white focus:ring-2 focus:ring-brand-primary focus:border-transparent outline-hidden text-xs cursor-pointer"
                      >
                        <option value="">-- Selecione o Leitor Cadastrado --</option>
                        {state.users.map(u => (
                          <option key={u.id} value={u.id}>{u.nome} ({u.funcao} - Matrícula: {u.matricula})</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 tracking-wide uppercase block">Livro Desejado (Apenas disponíveis em estoque no momento) *</label>
                      <select 
                        required
                        value={newLoan.bookId}
                        onChange={(e) => setNewLoan({...newLoan, bookId: e.target.value})}
                        className="w-full px-3.5 py-2 bg-slate-50 border border-slate-250 rounded-xl focus:bg-white focus:ring-2 focus:ring-brand-primary focus:border-transparent outline-hidden text-xs cursor-pointer"
                      >
                        <option value="">-- Selecione o Livro em Estoque --</option>
                        {state.books.map(b => {
                          const estoqueRestante = b.total - b.alugados;
                          const esgotado = estoqueRestante <= 0;
                          return (
                            <option key={b.id} value={b.id} disabled={esgotado}>
                              {b.titulo} - de {b.autor} {esgotado ? '(ESGOTADO)' : `(${estoqueRestante} disponíveis no acervo)`}
                            </option>
                          );
                        })}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 tracking-wide uppercase block">Previsão Escolar de Devolução (Prazo Recomendado) *</label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                          <Calendar size={14} />
                        </span>
                        <input 
                          type="date"
                          required
                          value={newLoan.date}
                          onChange={(e) => setNewLoan({...newLoan, date: e.target.value})}
                          className="w-full pl-9 pr-3.5 py-2 bg-slate-50 border border-slate-250 rounded-xl focus:bg-white focus:ring-2 focus:ring-brand-primary focus:border-transparent outline-hidden text-xs cursor-pointer"
                        />
                      </div>
                      <div className="pt-1 flex items-center justify-between text-[10px] text-slate-400 font-medium">
                        <span>Lend date: Hoje (10/06/2026)</span>
                        <button
                          type="button"
                          onClick={() => {
                            // Automatically pre-load today's date plus 14 days
                            const d = new Date();
                            d.setDate(d.getDate() + 14);
                            setNewLoan(prev => ({ ...prev, date: d.toISOString().split('T')[0] }));
                          }}
                          className="text-brand-primary hover:underline font-bold"
                        >
                          Definir +14 dias padrão
                        </button>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex justify-end gap-2.5">
                      <button 
                        type="button" 
                        onClick={() => setActiveModal('none')}
                        className="px-4 py-2 hover:bg-slate-100 rounded-xl text-slate-500 font-semibold text-xs transition-colors cursor-pointer"
                      >
                        Cancelar
                      </button>
                      <button 
                        type="submit" 
                        className="px-5 py-2 bg-brand-primary hover:bg-brand-primary-hover text-white font-extrabold rounded-xl text-xs transition-colors cursor-pointer shadow-xs"
                      >
                        Efetuar Saída Física
                      </button>
                    </div>
                  </form>
                )}

              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* -------------------- 4. CUSTOM SAFE CONFIRMATION DIALOG MODAL -------------------- */}
      <AnimatePresence>
        {confirmDialog && (
          <div className="fixed inset-0 z-2100 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl shadow-2xl max-w-sm w-full overflow-hidden border border-slate-100"
            >
              <div className="p-6 space-y-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-full ${confirmDialog.isDanger ? 'bg-red-100 text-red-600' : 'bg-emerald-100 text-emerald-600'}`}>
                    <AlertTriangle size={24} />
                  </div>
                  <h3 className="font-display font-black text-brand-dark text-base uppercase tracking-tight">
                    {confirmDialog.title}
                  </h3>
                </div>
                
                <p className="text-xs text-slate-600 leading-relaxed font-semibold">
                  {confirmDialog.message}
                </p>

                <div className="pt-3 gap-2 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setConfirmDialog(null)}
                    className="px-4 py-2 hover:bg-slate-100 rounded-xl text-slate-500 font-bold text-xs transition-colors cursor-pointer"
                  >
                    {confirmDialog.cancelText || "Cancelar"}
                  </button>
                  <button
                    type="button"
                    onClick={confirmDialog.onConfirm}
                    className={`px-5 py-2 text-white font-extrabold rounded-xl text-xs transition-colors cursor-pointer shadow-xs ${
                      confirmDialog.isDanger ? 'bg-red-600 hover:bg-red-700' : 'bg-brand-primary hover:bg-brand-primary-hover'
                    }`}
                  >
                    {confirmDialog.confirmText || "Confirmar"}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
