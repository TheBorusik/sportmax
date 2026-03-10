import Swiper from "swiper";
import {Navigation, Pagination, Scrollbar} from "swiper/modules";

export const Raspis = () => {
    new Swiper(".RaspisSwiper", {
        modules: [Navigation, Pagination, Scrollbar],
        slidesPerView: 1,
        spaceBetween: 10,
        pagination: {
            el: '.swiper-pagination',
            clickable: true,
        },
        initialSlide: initialSlide
        // If we need pagination
    });
}
