
 
  <script setup>
  import axios from 'axios'
  import { ref, onMounted } from 'vue'
  import { defineProps } from 'vue';
  
  
  const url = 'https://3ee57b331a91dd1a.mokky.dev/nav';
  const data = ref([]);
  
  

  const props = defineProps(['openMenu'])
  const closeMenu = () => {
    props.openMenu.value = false
  }
  console.log(props.openMenu)

  const fetchData = async () => {
    try {
      const response = await axios.get(url);
      // Ответ успешно получен
      data.value = response.data.map((item) => ({
        id: item.id,
        name: item.name,
        link: item.link,
      }));
    } catch (error) {
      // Обработка ошибки
      console.error('Ошибка при загрузке данных:', error);
    }
  };
  onMounted(() => {
    fetchData(); // Вызываем fetchData() при монтировании компонента
  });
  </script>
  <template>
      <div :class="openMenu ? 'open' : ''" class="popup-menu h-96 fixed z-[100] w-full">
          <div class="menu bg-[#003F93] w-full ">
              <div class="absolute top-5 right-5"><img  @click="closeMenu" src="/close.svg" alt=""></div>
             <div class="menu___top px-20 pt-10 flex">
              <div class="menu___top__logo">
                  <img src="/Nav.svg" alt="">
              </div>
              <div class="menu___top__nav p-10 w-full text-wihte">
                  <ul class="flex w-full justify-center flex-wrap items-center">
                      <li class="" v-for="item in data" :key="item.id">
                          <a class="text-white p-5 uppercase" :href="item.link">{{ item.name }}</a>
                      </li>
                  </ul>
              </div>
             </div>
             <div class="menu___bottom">b</div>
          </div>
      </div>
  </template>
  <style scoped>
  .popup-menu {
    height: 0;
    overflow: hidden;
    transition: height 0.8s ease-in-out; /* Добавьте анимацию к свойству height */
  }
  
  .open {
    height: 200px; /* Высота, к которой должно измениться всплывающее окно */
  }
  </style>