export interface FinanceTransaction {
  id: number;
  date: string;
  type: "income" | "expense";
  category: string;
  description: string;
  amount: number;
  clientId?: number;
  clientName?: string;
}

export const initialFinanceTransactions: FinanceTransaction[] = [
  {
    id: 1,
    date: "2024-11-04",
    type: "income",
    category: "Абонементы",
    description: "Оплата годового абонемента",
    amount: 50000,
    clientId: 1,
    clientName: "Иванов Иван Иванович",
  },
  {
    id: 2,
    date: "2024-11-03",
    type: "income",
    category: "Разовые занятия",
    description: "Оплата разового занятия",
    amount: 2000,
    clientId: 2,
    clientName: "Петрова Мария Сергеевна",
  },
  {
    id: 3,
    date: "2024-11-02",
    type: "expense",
    category: "Зарплата",
    description: "Зарплата тренерам",
    amount: 150000,
  },
  {
    id: 4,
    date: "2024-11-01",
    type: "expense",
    category: "Оборудование",
    description: "Закупка спортивного инвентаря",
    amount: 25000,
  },
  {
    id: 5,
    date: "2024-10-30",
    type: "income",
    category: "Абонементы",
    description: "Оплата месячного абонемента",
    amount: 12000,
    clientId: 3,
    clientName: "Сидоров Петр Алексеевич",
  },
];
