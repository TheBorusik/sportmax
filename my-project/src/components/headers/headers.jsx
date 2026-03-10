import './headers.css';
import TimeClub from './time_club';
import { Nav } from './Nav';
function Headers() {

    return (
      <>
       <section className="head grid  grid-cols-2 lg:grid-cols-6 gap-4 z-50">
            <div className="logo flex justify-center items-center"><a href="/"><img src="/img/logo.svg" alt="" /></a></div>
            <div className="online_club lg:flex hidden text-white"><TimeClub/></div>
            <div className="sale lg:flex hidden" >
                <div className="sale__row flex justify-end items-center">
                    <div className="sale__row_img"><img src="./img/karusel.png" alt="" /></div>
                    <div className="sale__row_text text-white ml-2">
                        <div className="sale_podzag text-[12px] text-[#003F93] leading-none">Испытай удачу. Получи приз</div>
                        <div className="sale_zag text-[20px] font-bold leading-none">Крутить колесо</div>
                    </div>
                </div>
            </div>
            <div className="phone lg:flex hidden justify-center items-center text-white text-[22px] font-bold"><a href="">+7 <span className='text-[#003F93]'>999</span> 801-02-77</a></div>
            <div className="lk lg:flex hidden justify-center items-center text-white"><button  className='flex justify-center items-center bg-[#003F93]  px-6 py-3 hover:bg-[#055ED5] text-[14px] rounded-full' >Личный кабинет</button></div>
            <div className="nav"><Nav/></div>
       </section>
       <section className="mobileHeader absolute lg:hidden flex justify-center items-center w-full">
        <div className="social w-full">
            <li><a href="" alt="whatsapp"><img src="img/whatsapp.svg" alt="" /></a></li>
            <li><a href="" alt="telegram"><img src="img/telegram.svg" alt="" /></a></li>
            <li><a href="" alt="vk"><img src="img/vk.svg" alt="" /></a></li>
        </div>
        <div className="online_mob_clube w-full text-black"><TimeClub/></div>
       </section>
      </>
    )
  }
  
  export default  Headers