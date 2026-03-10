import Swiper from 'swiper';
import { Navigation, Pagination } from 'swiper/modules';
export const sltop = () => {
    new Swiper(".mySwiper", {
        modules: [Navigation, Pagination],
        // If we need pagination
        pagination: {
            el: '.swiper-pagination',
        },
        scrollbar: {
            el: '.swiper-scrollbar',
            hide: true,
            draggable: true
            // Makes the Scrollbar Draggable
        },
        // Navigation arrows
        navigation: {
            nextEl: '.swiper-button-next',
            prevEl: '.swiper-button-prev',
        },
    });
}