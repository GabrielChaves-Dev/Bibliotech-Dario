import React from 'react';
import { User, Book, Loan } from '../types';
import { 
  Users, 
  BookOpen, 
  BookmarkCheck, 
  AlertTriangle, 
  Clock, 
  TrendingUp, 
  Award, 
  Search,
  BookMarked
} from 'lucide-react';
import { motion } from 'motion/react';

interface DashboardProps {
  users: User[];
  books: Book[];
  loans: Loan[];
  onChangePage: (page: 'dash' | 'users' | 'books' | 'loans') => void;
  onQuickLoan: () => void;
}

export default function Dashboard({ users, books, loans, onChangePage, onQuickLoan }: DashboardProps) {
  // Current time greetings
  const currentHour = new Date().getHours();
  let greeting = "Bem-vindo";
  if (currentHour >= 5 && currentHour < 12) greeting = "Bom dia";
  else if (currentHour >= 12 && currentHour < 18) greeting = "Boa tarde";
  else greeting = "Boa noite";

  // Calculations
  const totalUsers = users.length;
  const totalBooksVol = books.reduce((acc, b) => acc + Number(b.total), 0);
  const activeLoans = loans.filter(l => l.status === 'Ativo').length;
  const overdueLoans = loans.filter(l => l.status === 'Atrasado').length;
  const availableBooks = totalBooksVol - activeLoans;

  // Most popular category
  const categoryCounts: Record<string, number> = {};
  books.forEach(b => {
    categoryCounts[b.cat] = (categoryCounts[b.cat] || 0) + Number(b.total);
  });
  const categories = Object.entries(categoryCounts).map(([name, count]) => ({ name, count }));
  const topCategory = categories.sort((a, b) => b.count - a.count)[0]?.name || "Nenhuma";

  // Recent 5 loans with rich info
  const recentLoans = [...loans]
    .sort((a, b) => b.id - a.id)
    .slice(0, 5)
    .map(loan => {
      const user = users.find(u => u.id === loan.userId);
      const book = books.find(b => b.id === loan.bookId);
      return {
        ...loan,
        userName: user ? user.nome : "Usuário removido",
        userFuncao: user ? user.funcao : "",
        bookTitle: book ? book.titulo : "Livro removido",
        bookCat: book ? book.cat : ""
      };
    });

  // Calculate percentage of categories for custom premium local SVG graph representation
  const maxCount = Math.max(...categories.map(c => c.count), 1);

  return (
    <div className="space-y-8" id="dashboard-view">
      {/* Banner de Boas-Vindas */}
      <div 
        id="dashboard-header-banner"
        className="relative overflow-hidden bg-linear-to-r from-brand-primary to-[#00522a] text-white rounded-2xl p-6 sm:p-8 shadow-md"
      >
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-brand-secondary/30 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-brand-secondary font-medium text-xs mb-3 backdrop-blur-xs">
            <Award size={14} /> Escola Estadual Ceará • Bibliotech
          </span>
          <h1 className="text-3xl sm:text-4xl font-display font-bold tracking-tight mb-2">
            {greeting}, Administrador!
          </h1>
          <p className="text-emerald-100 font-sans text-sm sm:text-base leading-relaxed">
            Painel Geral do Ceará de Apoio à Leitura e Educação. Gerencie o acervo, registre novos empréstimos de livros e mantenha o controle de leitores em dia de forma integrada.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button 
              id="dash-btn-quick-loan"
              onClick={onQuickLoan}
              className="px-4 py-2 bg-brand-secondary hover:bg-brand-secondary-hover text-brand-dark rounded-lg flex items-center gap-2 font-semibold text-sm transition-all shadow-md cursor-pointer"
            >
              <BookmarkCheck size={16} /> Novo Empréstimo
            </button>
            <button 
              id="dash-btn-books"
              onClick={() => onChangePage('books')}
              className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg flex items-center gap-2 font-medium text-sm transition-all backdrop-blur-xs cursor-pointer"
            >
              <BookOpen size={16} /> Ver Acervo completo
            </button>
          </div>
        </div>
      </div>

      {/* Grid de Estatísticas */}
      <div id="stats-summary-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          {
            id: "stat-card-users",
            title: "Leitores Registrados",
            value: totalUsers,
            subtitle: "Estudantes e professores",
            icon: Users,
            color: "border-emerald-500 text-emerald-600 bg-emerald-50/50",
            onClick: () => onChangePage('users')
          },
          {
            id: "stat-card-books",
            title: "Volumes no Acervo",
            value: totalBooksVol,
            subtitle: `${books.length} títulos diferentes`,
            icon: BookOpen,
            color: "border-brand-primary text-brand-primary bg-brand-primary-light/50",
            onClick: () => onChangePage('books')
          },
          {
            id: "stat-card-loans",
            title: "Livros Emprestados",
            value: activeLoans,
            subtitle: `${availableBooks} disponíveis (livres)`,
            icon: BookmarkCheck,
            color: "border-brand-secondary text-brand-secondary bg-brand-secondary-light/55",
            onClick: () => onChangePage('loans')
          },
          {
            id: "stat-card-overdue",
            title: "Empréstimos em Atraso",
            value: overdueLoans,
            subtitle: overdueLoans > 0 ? "Requer atenção imediata" : "Nenhum atraso pendente",
            icon: AlertTriangle,
            color: overdueLoans > 0 
              ? "border-red-500 text-red-600 bg-red-50" 
              : "border-slate-300 text-slate-500 bg-slate-50",
            onClick: () => onChangePage('loans')
          }
        ].map((item, index) => (
          <motion.div
            id={item.id}
            key={index}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
            onClick={item.onClick}
            className={`p-5 bg-white border-l-4 ${item.color} rounded-xl shadow-xs hover:shadow-md transition-all duration-200 cursor-pointer flex justify-between items-start group`}
          >
            <div>
              <span className="text-xs font-semibold text-slate-500 tracking-wider uppercase block mb-1">
                {item.title}
              </span>
              <span className="text-3xl font-display font-bold text-slate-800 tracking-tight block">
                {item.value}
              </span>
              <span className="text-xs text-slate-500 mt-1 block">
                {item.subtitle}
              </span>
            </div>
            <div className="p-2 ml-2 rounded-lg bg-white shadow-xs group-hover:scale-110 transition-transform duration-200">
              <item.icon size={22} />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Conteúdo Secundário: Dashboard Analytics & Recentes */}
      <div id="dashboard-details-section" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Gráfico / Distribuição por Categorias */}
        <div id="category-distribution" className="lg:col-span-5 bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-display font-bold text-slate-800 text-base">Categorias no Acervo</h3>
                <p className="text-xs text-slate-500">Distribuição física por gênero literário</p>
              </div>
              <BookMarked className="text-brand-primary" size={20} />
            </div>
            
            <div className="space-y-3 mt-4">
              {categories.map((cat, idx) => {
                const percentage = Math.round((cat.count / totalBooksVol) * 100) || 0;
                return (
                  <div key={idx} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-700">{cat.name}</span>
                      <span className="text-slate-500">{cat.count} vol. ({percentage}%)</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2">
                      <div 
                        className="bg-brand-primary h-2 rounded-full transition-all duration-500" 
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
              {categories.length === 0 && (
                <p className="text-slate-400 text-xs text-center py-6">Nenhum livro cadastrado.</p>
              )}
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between bg-brand-primary-light/40 p-3 rounded-xl">
            <div className="flex items-center gap-2">
              <TrendingUp className="text-brand-primary" size={16} />
              <div className="text-xs">
                <span className="text-slate-500 block">Destaque do Mês</span>
                <span className="font-bold text-slate-800">{topCategory}</span>
              </div>
            </div>
            <span className="text-xs font-semibold px-2 py-1 bg-brand-primary text-white rounded-md">
              Mais focado
            </span>
          </div>
        </div>

        {/* Empréstimos Recentes */}
        <div id="recent-loans-panel" className="lg:col-span-7 bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex flex-col">
          <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
            <div>
              <h3 className="font-display font-bold text-slate-800 text-base">Últimas Atividades</h3>
              <p className="text-xs text-slate-500">Fluxo recente de retiradas e devoluções</p>
            </div>
            <button 
              id="dash-view-all-loans"
              onClick={() => onChangePage('loans')}
              className="text-xs text-brand-primary font-bold hover:underline"
            >
              Ver Todos
            </button>
          </div>

          <div className="divide-y divide-slate-10/70 overflow-hidden flex-1 flex flex-col justify-center">
            {recentLoans.map((loan, idx) => {
              const overdue = loan.status === 'Atrasado';
              const completed = loan.status === 'Finalizado';
              
              let statusText = "Ativo";
              let statusClass = "bg-amber-100 text-amber-800";
              
              if (completed) {
                statusText = "Devolvido";
                statusClass = "bg-emerald-100 text-emerald-800";
              } else if (overdue) {
                statusText = "Atrasado";
                statusClass = "bg-red-100 text-red-800";
              }

              return (
                <div key={idx} className="py-2.5 flex items-center justify-between gap-3 text-xs hover:bg-slate-50/50 rounded-lg px-2 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${completed ? 'bg-emerald-50 text-emerald-600' : overdue ? 'bg-red-50 text-red-500' : 'bg-amber-50 text-amber-600'}`}>
                      <Clock size={16} />
                    </div>
                    <div>
                      <span className="font-bold text-slate-800 block hover:underline cursor-pointer" onClick={() => onChangePage('books')}>
                        {loan.bookTitle}
                      </span>
                      <p className="text-slate-500">
                        {loan.userName} <span className="text-[10px] bg-slate-100 px-1.5 py-0.5 rounded-sm font-medium text-slate-600 uppercase ml-1">{loan.userFuncao}</span>
                      </p>
                    </div>
                  </div>
                  <div className="text-right flex flex-col items-end gap-1">
                    <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${statusClass}`}>
                      {statusText}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      Devolução: {new Date(loan.date + 'T00:00:00').toLocaleDateString('pt-BR')}
                    </span>
                  </div>
                </div>
              );
            })}
            {recentLoans.length === 0 && (
              <p className="text-slate-400 text-xs text-center py-8">Nenhum empréstimo registrado nesta sessão.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
