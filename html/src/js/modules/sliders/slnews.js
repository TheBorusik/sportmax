import Swiper from 'swiper';
import { Navigation, Pagination , Scrollbar } from 'swiper/modules';

export const slnews = () => {
    new Swiper(".NewsSwiper", {
        modules: [Navigation, Pagination, Scrollbar ],
        breakpoints: {
            // when window width is >= 320px
            320: {
              slidesPerView: 1.4,
              spaceBetween: 20
            },
            768: {
                slidesPerView: 2.2,
                spaceBetween: 20,
            },
            1024: {
                slidesPerView: 3.2,
                spaceBetween: 20,
            },
            1400: {
                slidesPerView: 4.2,
                spaceBetween: 30,
            }
        },
         // Scrollbar
         scrollbar: {
            el: '.swiper-scrollbar',
            // Makes the Scrollbar Draggable
        },
        // If we need pagination
        slidesPerView: 4.2,
        spaceBetween: 30,
        centeredSlides: false,
        
    });
}