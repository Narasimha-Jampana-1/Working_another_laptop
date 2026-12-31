import {createContext,useContext,useEffect,useState} from 'react';
import {initialData,normalizeEmail,registerStudent,changeEnrollment,deleteCourse} from '../data/demo.js';
const PortalContext=createContext(null);
function read(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}}
// Demo storage only. Replace these operations with Python API requests later.
export function PortalProvider({children}){
 const [data,setData]=useState(()=>read('studenthub-data-v1',initialData));
 const [session,setSession]=useState(()=>read('studenthub-session-v1',null));
 useEffect(()=>{try{localStorage.setItem('studenthub-data-v1',JSON.stringify(data));}catch{/* Storage unavailable */}},[data]);
 useEffect(()=>{try{localStorage.setItem('studenthub-session-v1',JSON.stringify(session));}catch{/* Storage unavailable */}},[session]);
 function login(email,password,role){
  email=normalizeEmail(email);
  // Every demo account uses this public password. Never store real passwords here.
  if(password!=='demo1234') throw new Error('Use the demo password: demo1234.');
  if(role==='admin'){
   if(email!=='admin@example.com') throw new Error('Use admin@example.com for admin access.');
   setSession({role:'admin',name:'Administrator'});
  }else{
   const student=data.students.find(s=>s.email===email);
   if(!student) throw new Error('Account not found. Create a demo account first.');
   setSession({role:'student',id:student.id,name:student.name});
  }
 }
 function register(name,email){setData(registerStudent(data,{id:crypto.randomUUID(),name,email}));}
 function logout(){setSession(null);}
 function enroll(id){if(session?.role==='student')setData(prev=>changeEnrollment(prev,session.id,id,true));}
 function removeEnrollment(id){if(session?.role==='student')setData(prev=>changeEnrollment(prev,session.id,id,false));}
 function addCourse(course){if(session?.role==='admin')setData(prev=>({...prev,courses:[...prev.courses,{...course,id:crypto.randomUUID(),symbol:'✦'}]}));}
 function removeCourse(id){if(session?.role==='admin')setData(prev=>deleteCourse(prev,id));}
 const student=data.students.find(s=>s.id===session?.id);
 return <PortalContext.Provider value={{...data,session,student,login,register,logout,enroll,removeEnrollment,addCourse,removeCourse}}>{children}</PortalContext.Provider>;
}
export const usePortal=()=>useContext(PortalContext);
