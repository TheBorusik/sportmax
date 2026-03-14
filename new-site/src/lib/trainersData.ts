export type TrainerReview = {
  id: number;
  author: string;
  date: string;
  rating: number;
  text: string;
};

export type Trainer = {
  id: number;
  name: string;
  specialization: string;
  experience: string;
  price?: string;
  rating: number;
  reviews: number;
  description: string;
  photoSeed: string;
  gallerySeeds: string[];
  trainerReviews: TrainerReview[];
  isPersonal: boolean;
};

export const personalTrainers: Trainer[] = [
  {
    id: 1,
    name: "Анна Петрова",
    specialization: "Йога, Стретчинг",
    experience: "8 лет",
    price: "2 800",
    rating: 5,
    reviews: 4,
    isPersonal: true,
    description:
      "Сертифицированный инструктор по йоге и стретчингу. Работаю с людьми любого уровня подготовки — от новичков до практикующих. Помогаю развить гибкость, снять мышечное напряжение и найти баланс между телом и разумом. Индивидуальный подход к каждому клиенту.",
    photoSeed: "anna-trainer",
    gallerySeeds: ["yoga1", "yoga2", "stretch1"],
    trainerReviews: [
      { id: 1, author: "Мария К.", date: "10.03.2025", rating: 5, text: "Анна — потрясающий тренер! После занятий чувствую невероятную лёгкость. Рекомендую всем, кто хочет начать заниматься йогой." },
      { id: 2, author: "Александр В.", date: "05.03.2025", rating: 5, text: "Занимаюсь стретчингом с Анной уже полгода. Заметно улучшилась гибкость и уменьшились боли в спине." },
      { id: 3, author: "Елена С.", date: "28.02.2025", rating: 5, text: "Спасибо за терпение и профессионализм! Анна всегда подберёт нужную нагрузку." },
    ],
  },
  {
    id: 2,
    name: "Иван Сидоров",
    specialization: "Функциональный тренинг",
    experience: "10 лет",
    price: "3 000",
    rating: 5,
    reviews: 12,
    isPersonal: true,
    description:
      "Мастер спорта по лёгкой атлетике. Специализируюсь на функциональном тренинге и подготовке к соревнованиям. Помогаю клиентам стать сильнее, выносливее и увереннее. Разрабатываю персональные программы с учётом целей и ограничений.",
    photoSeed: "ivan-trainer",
    gallerySeeds: ["functional1", "functional2", "strength1"],
    trainerReviews: [
      { id: 1, author: "Дмитрий П.", date: "12.03.2025", rating: 5, text: "Иван за несколько месяцев помог подготовиться к марафону. Результат превзошёл ожидания!" },
      { id: 2, author: "Ольга М.", date: "08.03.2025", rating: 5, text: "Профессионал своего дела. Занятия разнообразные и всегда с полной отдачей." },
    ],
  },
  {
    id: 3,
    name: "Мария Козлова",
    specialization: "Пилатес, Бодифлекс",
    experience: "6 лет",
    price: "2 500",
    rating: 5,
    reviews: 8,
    isPersonal: true,
    description:
      "Инструктор по пилатесу и бодифлексу. Фокус на укреплении мышц корпуса, улучшении осанки и работе с дыханием. Занятия подходят тем, кто ищет мягкую, но эффективную нагрузку без перегрузки суставов.",
    photoSeed: "maria-trainer",
    gallerySeeds: ["pilates1", "pilates2", "bodyflex1"],
    trainerReviews: [
      { id: 1, author: "Анна Т.", date: "11.03.2025", rating: 5, text: "Мария — настоящий эксперт по пилатесу. После родов помогла восстановиться и вернуть форму." },
      { id: 2, author: "Ирина Л.", date: "03.03.2025", rating: 5, text: "Бодифлекс с Марией — это что-то особенное. Дышим правильно, тело меняется на глазах." },
    ],
  },
  {
    id: 4,
    name: "Дмитрий Волков",
    specialization: "HIIT, CrossFit",
    experience: "12 лет",
    price: "3 200",
    rating: 5,
    reviews: 18,
    isPersonal: true,
    description:
      "Тренер по функциональному фитнесу и CrossFit. Помогаю выйти из зоны комфорта и достичь новых результатов. Специализируюсь на высокоинтенсивных тренировках и силовых программах. Подходит тем, кто любит вызов.",
    photoSeed: "dmitry-trainer",
    gallerySeeds: ["hiit1", "crossfit1", "crossfit2"],
    trainerReviews: [
      { id: 1, author: "Андрей Г.", date: "13.03.2025", rating: 5, text: "Дмитрий заряжает энергией! HIIT с ним — это адреналин и прогресс каждый раз." },
      { id: 2, author: "Сергей Н.", date: "09.03.2025", rating: 5, text: "Занимаюсь CrossFit с Дмитрием год. Результаты превысили все ожидания." },
    ],
  },
];

export const groupTrainers: Trainer[] = [
  {
    id: 5,
    name: "Сергей Новиков",
    specialization: "Плавание",
    experience: "15 лет",
    rating: 5,
    reviews: 24,
    isPersonal: false,
    description:
      "Тренер по плаванию с многолетним опытом. Работаю со взрослыми и детьми. Помогаю освоить правильную технику, преодолеть страх воды и улучшить результаты. Тренировки в бассейне Sportmax.",
    photoSeed: "sergey-trainer",
    gallerySeeds: ["swimming1", "swimming2"],
    trainerReviews: [
      { id: 1, author: "Наталья В.", date: "11.03.2025", rating: 5, text: "Сергей научил плавать с нуля за 2 месяца. Теперь плаваю свободно!" },
      { id: 2, author: "Павел К.", date: "06.03.2025", rating: 5, text: "Сын ходит на плавание к Сергею. Тренер отличный, дети в восторге." },
    ],
  },
  {
    id: 6,
    name: "Алексей Иванов",
    specialization: "Бокс",
    experience: "9 лет",
    rating: 5,
    reviews: 16,
    isPersonal: false,
    description:
      "Кандидат в мастера спорта по боксу. Ведёт групповые занятия по боксу и кикбоксингу. Развиваю скорость, реакцию и выносливость. Занятия подходят для снятия стресса и поддержания формы.",
    photoSeed: "alexey-trainer",
    gallerySeeds: ["boxing1", "boxing2"],
    trainerReviews: [
      { id: 1, author: "Максим Р.", date: "10.03.2025", rating: 5, text: "Бокс с Алексеем — лучший способ выплеснуть энергию после работы!" },
    ],
  },
  {
    id: 7,
    name: "Елена Смирнова",
    specialization: "Детская гимнастика",
    experience: "7 лет",
    rating: 5,
    reviews: 31,
    isPersonal: false,
    description:
      "Педагог по физической культуре. Специализация — развивающая гимнастика для детей 4–12 лет. Занятия в игровой форме: укрепление мышц, гибкость, координация. Безопасность и позитивная атмосфера — в приоритете.",
    photoSeed: "elena-trainer",
    gallerySeeds: ["kids1", "kids2"],
    trainerReviews: [
      { id: 1, author: "Мама Олеси", date: "12.03.2025", rating: 5, text: "Дочь обожает Елену! Ходит на гимнастику с удовольствием, стала увереннее." },
      { id: 2, author: "Родители Миши", date: "05.03.2025", rating: 5, text: "Елена — профессионал. Дети занимаются с радостью, виден прогресс." },
    ],
  },
];

const allTrainers = [...personalTrainers, ...groupTrainers];

export function getTrainerById(id: number): Trainer | undefined {
  return allTrainers.find((t) => t.id === id);
}
