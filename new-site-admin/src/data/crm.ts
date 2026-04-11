export interface CrmStage {
  id: string;
  name: string;
  color: string;
  count: number;
  total: string;
  deals: Array<{
    id: string;
    title: string;
    budget: string;
    contact: string;
    status?: string;
    statusTone?: 'success' | 'warning' | 'danger';
    updatedAt: string;
    source?: string;
  }>;
}

export const crmFunnelOptions = [
  { id: 'fast', name: 'Быстрая сделка' },
  { id: 'primary', name: 'Основная воронка' }
];

export const crmStages: CrmStage[] = [
  {
    id: 'inbox',
    name: 'На разбор',
    color: '#5EB5FF',
    count: 126,
    total: '0 ₽',
    deals: [
      {
        id: 'deal-101',
        title: 'Входящий звонок — повторное обращение',
        budget: '0 ₽',
        contact: 'Без имени',
        updatedAt: '20 октября',
        source: 'Звонок'
      },
      {
        id: 'deal-102',
        title: 'Заявка с сайта',
        budget: '0 ₽',
        contact: 'Сергей Петров',
        updatedAt: 'вчера, 20:24',
        source: 'Сайт'
      },
      {
        id: 'deal-103',
        title: 'Входящий звонок — новое обращение',
        budget: '0 ₽',
        contact: 'Без имени',
        updatedAt: '33 минуты назад',
        source: 'Звонок'
      }
    ]
  },
  {
    id: 'interested',
    name: 'Заинтересован',
    color: '#7ACF60',
    count: 214,
    total: '0 ₽',
    deals: [
      {
        id: 'deal-201',
        title: 'Заявка с сайта',
        budget: '0 ₽',
        contact: 'Виктория Погодина',
        updatedAt: '25 октября',
        source: 'Форма на сайте'
      },
      {
        id: 'deal-202',
        title: 'Бесплатная консультация',
        budget: '0 ₽',
        contact: 'Елена',
        updatedAt: 'вчера, 13:23',
        source: 'Заявка'
      },
      {
        id: 'deal-203',
        title: 'Входящий звонок',
        budget: '0 ₽',
        contact: 'Без имени',
        updatedAt: 'вчера, 11:46',
        status: 'Пропущен',
        statusTone: 'danger'
      }
    ]
  },
  {
    id: 'trial',
    name: 'Пробная тренировка',
    color: '#F5A8C9',
    count: 12,
    total: '0 ₽',
    deals: [
      {
        id: 'deal-301',
        title: 'Пробная тренировка 30 мин',
        budget: '0 ₽',
        contact: 'Александр Михайлов',
        updatedAt: '19 октября',
        status: 'Назначена',
        statusTone: 'success'
      }
    ]
  },
  {
    id: 'negotiation',
    name: 'Переговоры',
    color: '#9E6BFF',
    count: 5,
    total: '0 ₽',
    deals: [
      {
        id: 'deal-401',
        title: 'Переговоры по корпоративному абонементу',
        budget: '₽ 35 000',
        contact: 'Анна Смирнова',
        updatedAt: '18 октября',
        status: 'Поле заполнены',
        statusTone: 'success'
      },
      {
        id: 'deal-402',
        title: 'Переговоры (телефон)',
        budget: '₽ 15 000',
        contact: 'Иван Иванов',
        updatedAt: '12 октября',
        source: 'Звонок'
      }
    ]
  },
  {
    id: 'not-answered',
    name: 'Недозвон',
    color: '#3D82FF',
    count: 5,
    total: '0 ₽',
    deals: [
      {
        id: 'deal-501',
        title: 'Входящий звонок — недозвон',
        budget: '0 ₽',
        contact: 'Без имени',
        updatedAt: '3 октября',
        status: 'Задача завешена',
        statusTone: 'success'
      },
      {
        id: 'deal-502',
        title: 'Входящий звонок',
        budget: '0 ₽',
        contact: 'Чарушина Татьяна',
        updatedAt: '8 октября',
        status: 'Пропущен',
        statusTone: 'danger'
      }
    ]
  }
];

export default crmStages;
