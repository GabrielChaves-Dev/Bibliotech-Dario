export interface User {
  id: number;
  nome: string;
  cpf: string;
  matricula: string;
  email: string;
  funcao: 'Estudante' | 'Professor' | 'Funcionário';
  serie?: string;
  status: 'Regular' | 'Pendente';
}

export interface Book {
  id: number;
  titulo: string;
  autor: string;
  isbn: string;
  total: number;
  alugados: number;
  cat: string;
}

export interface Loan {
  id: number;
  userId: number;
  bookId: number;
  lendDate: string; // Data de empréstimo (YYYY-MM-DD)
  date: string;     // Data prevista de devolução (YYYY-MM-DD)
  returnDate?: string; // Data real de devolução
  status: 'Ativo' | 'Finalizado' | 'Atrasado';
}

export interface SystemState {
  users: User[];
  books: Book[];
  loans: Loan[];
  config: {
    nextUserId: number;
    nextBookId: number;
    nextLoanId: number;
  };
}
