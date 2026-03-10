import axios from 'axios';


export const test = () => {


    const menuBtn = document.querySelector(".menu_btn");
    const headerPopupMenu = document.querySelector(".headerPopupMenu");
    const closeBtn = document.querySelector(".headerPopupMenu___close");

    menuBtn.addEventListener("click", function() {
        headerPopupMenu.classList.add("open");
      });
    closeBtn.addEventListener("click", function() {
        headerPopupMenu.classList.remove("open");
    });



}
