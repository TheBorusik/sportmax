<script setup>
import { ref } from 'vue';
import Nav from './Nav.vue'
import clubTime from './clubTime.vue'
import PopUpNav from './PopUpNav.vue'

// Создаем реактивную переменную openMenu
const openMenu = ref(false);

// Создаем метод toggleMenu
const toggleMenu = () => {
  openMenu.value = !openMenu.value;
};

</script>
<template>

    <div>
        <PopUpNav :openMenu="openMenu" :key="openMenu"/>
        <section class="head grid  grid-cols-2 lg:grid-cols-6 gap-4 z-50">
            <div class="logo flex justify-center items-center"><a href="/"><img src="/logo.svg" alt="" /></a></div>
            <div class="online_club lg:flex hidden text-white"><clubTime/></div>
            <div class="sale lg:flex hidden" >
                <div class="sale__row flex justify-end items-center">
                    <div class="sale__row_img"><img src="/karusel.png" alt="" /></div>
                    <div class="sale__row_text text-white ml-2">
                        <div class="sale_podzag text-[12px] text-[#003F93] leading-none">Испытай удачу. Получи приз</div>
                        <div class="sale_zag text-[20px] font-bold leading-none">Крутить колесо</div>
                    </div>
                </div>
            </div>
            <div class="phone lg:flex hidden justify-center items-center text-white text-[22px] font-bold"><a href="">+7 <span class='text-[#003F93]'>999</span> 801-02-77</a></div>
            <div class="lk lg:flex hidden justify-center items-center text-white"><button  class='flex justify-center items-center bg-[#003F93]  px-6 py-3 hover:bg-[#055ED5] text-[14px] rounded-full' >Личный кабинет</button></div>
            <div class="nav" @click="toggleMenu"><Nav/></div>
       </section>
       <section class="mobileHeader absolute lg:hidden flex justify-center items-center w-full">
        <div class="social w-full">
            <li><a href="" alt="whatsapp"><img src="/whatsapp.svg" alt="" /></a></li>
            <li><a href="" alt="telegram"><img src="/telegram.svg" alt="" /></a></li>
            <li><a href="" alt="vk"><img src="/vk.svg" alt="" /></a></li>
        </div>
        <div class="online_mob_clube w-full text-black"><clubTime/></div>
       </section>
    </div>
      

</template>
