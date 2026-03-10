// Import Swiper React components
// import Swiper core and required modules
import { Navigation, Pagination, Scrollbar, A11y } from 'swiper/modules';

import { Swiper, SwiperSlide } from 'swiper/react';

// Import Swiper styles
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/scrollbar';

function Slider() {

    return (
      <>
      <section className="pt-24 w-full py-5 px-5">
      <Swiper className='my-10 rounded-[12px]'
      // install Swiper modules
      modules={[Navigation, Pagination, Scrollbar, A11y]}
      spaceBetween={50}
      slidesPerView={1}
      navigation
      pagination={{ clickable: true }}
      scrollbar={{ draggable: true }}
      onSwiper={(swiper) => console.log(swiper)}
      onSlideChange={() => console.log('slide change')}
    >
      <SwiperSlide className="bg-[#003F93] min-h-[600px]">Slide 1</SwiperSlide>
      <SwiperSlide className="bg-[#003F93] min-h-[600px]">Slide 1</SwiperSlide>
    </Swiper>
      </section>
      </>
    )
}
export default  Slider