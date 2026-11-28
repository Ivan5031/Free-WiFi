const $=id=>document.getElementById(id);
const configured=window.SUPABASE_URL&&window.SUPABASE_ANON_KEY&&!window.SUPABASE_URL.includes("ВСТАВЬТЕ")&&!window.SUPABASE_ANON_KEY.includes("ВСТАВЬТЕ");
const db=configured?window.supabase.createClient(window.SUPABASE_URL,window.SUPABASE_ANON_KEY):null;
function show(which){["home","resident","guest"].forEach(x=>$(x).classList.toggle("hidden",x!==which))}
$("apt").addEventListener("input",()=>{$("apt46").classList.toggle("hidden",$("apt").value!=="46");$("aptPassword").required=$("apt").value==="46"});
function message(id,text,ok=false){const el=$(id);el.textContent=text;el.className="status "+(ok?"ok":"err")}
function busy(id,on){$(id).disabled=on;$(id).textContent=on?"Отправка…":(id==="residentSubmit"?"Зарегистрироваться":"Продолжить")}
$("residentForm").addEventListener("submit",async e=>{e.preventDefault();if(!db){message("residentStatus","Сначала настройте Supabase в файле config.js.");return}
const first=$("first").value.trim(),last=$("last").value.trim(),apartment=Number($("apt").value),entrance=Number($("entrance").value);
if(!first||!last||!Number.isInteger(apartment)||apartment<1){message("residentStatus","Проверьте заполнение полей.");return}
busy("residentSubmit",true);
try{
 let result;
 if(apartment===46){
   const {data,error}=await db.functions.invoke("register-apartment-46",{body:{first_name:first,last_name:last,apartment_no:46,entrance_no:entrance,password:$("aptPassword").value}});
   if(error)throw error;result=data;
 }else{
   const {error}=await db.from("registrations").insert({kind:"resident",first_name:first,last_name:last,apartment_no:apartment,entrance_no:entrance});
   if(error)throw error;
 }
 message("residentStatus","Заявка отправлена! Ожидайте подтверждения администратора.",true);$("residentForm").reset();$("apt46").classList.add("hidden");
}catch(err){message("residentStatus",err.message||"Не удалось отправить регистрацию. Проверьте данные и попробуйте ещё раз.");}
finally{busy("residentSubmit",false)}
});
$("guestForm").addEventListener("submit",async e=>{e.preventDefault();if(!db){message("guestStatus","Сначала настройте Supabase в файле config.js.");return}
const phone=$("phone").value.trim();if(phone.length<7){message("guestStatus","Введите корректный номер телефона.");return}
busy("guestSubmit",true);
try{const {error}=await db.from("registrations").insert({kind:"guest",phone});if(error)throw error;
message("guestStatus","Готово! Ваш номер передан администратору.",true);$("guestForm").reset();
}catch(err){message("guestStatus",err.message||"Не удалось отправить номер. Попробуйте ещё раз.");}
finally{busy("guestSubmit",false)}
});
