import { SystemState } from '../types';

export const INITIAL_STATE: SystemState = {
  users: [
    {
      id: 1,
      nome: "Ana Kely de Sousa",
      cpf: "123.456.789-01",
      matricula: "202410293",
      email: "anakely@aluno.ce.gov.br",
      funcao: "Estudante",
      serie: "3º Ano - Técnico em Informática",
      status: "Regular"
    },
    {
      id: 2,
      nome: "Francisco de Assis Ferreira",
      cpf: "987.654.321-02",
      matricula: "202310156",
      email: "assis.ferreira@aluno.ce.gov.br",
      funcao: "Estudante",
      serie: "2º Ano - Manutenção e Redes",
      status: "Regular"
    },
    {
      id: 3,
      nome: "Profª Maria do Socorro Lima",
      cpf: "456.789.123-03",
      matricula: "19985012",
      email: "socorro.lima@prof.ce.gov.br",
      funcao: "Professor",
      serie: "Área de Linguagens",
      status: "Regular"
    },
    {
      id: 4,
      nome: "Antônio Marcos Sales",
      cpf: "111.222.333-44",
      matricula: "20150428",
      email: "marcos.sales@escola.ce.gov.br",
      funcao: "Funcionário",
      serie: "Suporte e Apoio",
      status: "Regular"
    },
    {
      id: 5,
      nome: "Beatriz Cavalcante Rocha",
      cpf: "222.333.444-55",
      matricula: "202511204",
      email: "beatriz.rocha@aluno.ce.gov.br",
      funcao: "Estudante",
      serie: "1º Ano - Administração",
      status: "Regular"
    }
  ],
  books: [
    {
      id: 101,
      titulo: "O Quinze",
      autor: "Rachel de Queiroz",
      isbn: "9788574067332",
      total: 5,
      alugados: 2,
      cat: "Literatura Cearense"
    },
    {
      id: 102,
      titulo: "Iracema",
      autor: "José de Alencar",
      isbn: "9788508128365",
      total: 8,
      alugados: 1,
      cat: "Clássicos Brasileiros"
    },
    {
      id: 103,
      titulo: "A Normalista",
      autor: "Adolfo Caminha",
      isbn: "9788525412492",
      total: 4,
      alugados: 1,
      cat: "Literatura Cearense"
    },
    {
      id: 104,
      titulo: "Vidas Secas",
      autor: "Graciliano Ramos",
      isbn: "9788532525789",
      total: 6,
      alugados: 0,
      cat: "Literatura Brasileira"
    },
    {
      id: 105,
      titulo: "Dom Casmurro",
      autor: "Machado de Assis",
      isbn: "9788535914849",
      total: 5,
      alugados: 0,
      cat: "Literatura Clássica"
    },
    {
      id: 106,
      titulo: "História do Ceará",
      autor: "Airton de Farias",
      isbn: "9788574853031",
      total: 4,
      alugados: 1,
      cat: "História e Geografia"
    }
  ],
  loans: [
    {
      id: 501,
      userId: 1,
      bookId: 101,
      lendDate: "2026-06-03",
      date: "2026-06-17",
      status: "Ativo"
    },
    {
      id: 502,
      userId: 2,
      bookId: 102,
      lendDate: "2026-05-15",
      date: "2026-05-29",
      returnDate: "2026-05-28",
      status: "Finalizado"
    },
    {
      id: 503,
      userId: 3,
      bookId: 103,
      lendDate: "2026-05-20",
      date: "2026-06-03",
      status: "Atrasado"
    },
    {
      id: 504,
      userId: 5,
      bookId: 101,
      lendDate: "2026-06-08",
      date: "2026-06-22",
      status: "Ativo"
    }
  ],
  config: {
    nextUserId: 6,
    nextBookId: 107,
    nextLoanId: 505
  }
};
