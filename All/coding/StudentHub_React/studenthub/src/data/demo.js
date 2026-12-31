import courses from './courses.js';
export const initialData = {courses,students:[
 {id:'S001',name:'Demo Student',email:'student@example.com',courseIds:[1]},
 {id:'S002',name:'Rahul Kumar',email:'rahul@example.com',courseIds:[2,3]},
 {id:'S003',name:'Priya Sharma',email:'priya@example.com',courseIds:[4]},
]};
export const normalizeEmail = email => email.trim().toLowerCase();
export function registerStudent(data,{id,name,email}) {
 name=name.trim(); email=normalizeEmail(email);
 if(!name || !email) throw new Error('Enter your name and email.');
 if(email==='admin@example.com'||data.students.some(s=>s.email===email)) throw new Error('This email is already registered.');
 return {...data,students:[...data.students,{id,name,email,courseIds:[]}]};
}
export function changeEnrollment(data,studentId,courseId,add){
 if(!data.courses.some(c=>c.id===courseId)) return data;
 return {...data,students:data.students.map(s=>s.id!==studentId?s:{...s,courseIds:add?[...new Set([...s.courseIds,courseId])]:s.courseIds.filter(id=>id!==courseId)})};
}
export function deleteCourse(data,id){
 return {...data,courses:data.courses.filter(c=>c.id!==id),students:data.students.map(s=>({...s,courseIds:s.courseIds.filter(cid=>cid!==id)}))};
}
