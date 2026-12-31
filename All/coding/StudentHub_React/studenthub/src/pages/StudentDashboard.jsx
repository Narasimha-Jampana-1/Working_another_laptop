import {useState} from 'react';
import {usePortal} from '../context/PortalContext.jsx';
import Navbar from '../components/Navbar.jsx';
import CourseCard from '../components/CourseCard.jsx';
import Stats from '../components/Stats.jsx';
export default function StudentDashboard(){
 const {student,courses,enroll,removeEnrollment}=usePortal();const [search,setSearch]=useState('');
 if(!student)return <main className="workspace"><Navbar/><p>Student account unavailable. Log out and sign in again.</p></main>;
 const myCourses=courses.filter(c=>student.courseIds.includes(c.id));
 const filtered=courses.filter(c=>(c.name+' '+c.category).toLowerCase().includes(search.toLowerCase()));
 return <main className="workspace"><Navbar/><section className="hero"><p className="eyebrow">STUDENT DASHBOARD</p><h1>Welcome, {student.name}.</h1><p className="muted">Your next chapter starts with a new skill.</p><span className="hero-star" aria-hidden="true">✧</span></section><Stats items={[{label:'Available courses',value:courses.length},{label:'My courses',value:myCourses.length}]}/><section><div className="section-head"><div><p className="eyebrow">DISCOVER</p><h2>Available courses</h2></div><input className="search" aria-label="Search courses" placeholder="Search courses..." value={search} onChange={e=>setSearch(e.target.value)}/></div><div className="course-grid">{filtered.map(c=><CourseCard key={c.id} course={c} enrolled={student.courseIds.includes(c.id)} onEnroll={enroll}/>)}</div>{!filtered.length&&<p className="empty">No matching courses.</p>}</section><section><div className="section-head"><div><p className="eyebrow">YOUR LIBRARY</p><h2>My courses</h2></div></div>{!myCourses.length&&<p className="empty">No enrollments yet. Explore the courses above.</p>}{myCourses.map(c=><div className="list-row" key={c.id}><div><strong>{c.name}</strong><p className="muted">{c.duration} · {c.category}</p></div><button className="secondary" onClick={()=>removeEnrollment(c.id)}>Remove</button></div>)}</section><section className="panel"><h2>My profile</h2><p>{student.name}</p><p className="muted">{student.email}</p></section><footer>STUDENTHUB · Learning management demo</footer></main>;
}
