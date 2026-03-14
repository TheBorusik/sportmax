export function HeroSliderRight() {
  return (
           
           <div className="absolute bottom-[5%] left-1/2 w-[calc(100%-3rem)] max-w-[430px] -translate-x-1/2 flex flex-col gap-6 pb-0 px-4 lg:left-auto lg:right-12 lg:w-[430px] lg:translate-x-0 lg:pl-6 lg:px-0 xl:right-[60px]">
           <div className="flex gap-4">
             <div className="flex flex-1 flex-col items-center justify-center rounded-[20px] bg-[rgba(60,60,60,0.33)] px-4 py-6">
               <span className="text-4xl font-extrabold tracking-wider text-white lg:text-5xl">
                 47
               </span>
               <span className="mt-1 text-sm text-white">
                 
               </span>
               <p className="mt-2 text-center text-sm leading-tight text-white">
                 Групповых
                 <br />
                 программ
               </p>
             </div>
             <div
               className="flex flex-1 flex-col items-center justify-center rounded-[20px] px-4 py-6"
               style={{
                 background:
                   "linear-gradient(135deg, rgba(5,94,213,0.5) 0%, rgba(1,48,173,0.5) 100%)",
               }}
             >
               <span className="text-3xl font-extrabold tracking-wider text-white lg:text-[40px]">
               
                 +1200
                 
               </span>
               <p className="mt-2 text-center text-base text-white">Площадь м<sup>2</sup></p>
             </div>
           </div>
 
           {/* Специальное предложение */}
           <div className="rounded-[20px] bg-[rgba(60,60,60,0.13)] p-4 lg:p-5">
             <p className="text-lg leading-snug text-white">
               Специальное предложение
             </p>
             <p className="mt-2 text-lg leading-snug text-white">
               <span className="font-bold text-[#055ed5]">скидка - 20% </span>
               только для новых клиентов
             </p>
             <a
               href="#more"
               className="mt-3 block text-sm text-white hover:underline"
             >
               Подробнее...
             </a>
           </div>
 
           {/* Кнопка Пробная тренировка */}
           <a
             href="#trial"
             className="flex h-[79px] items-center justify-center gap-2 rounded-[39px] px-8 text-xl font-bold text-white transition-opacity hover:opacity-95"
             style={{
               background:
                 "linear-gradient(90deg, #0451de 0%, #022da9 100%)",
             }}
           >
             Пробная тренировка
           </a>
         </div>
  );
}