//librarys
import React from "react";
import {BrowserRouter,Routes,Route,Link} from "react-router-dom";

//components
function Home(){
  return(<h2>Home Page</h2>);
}
function About(){
  return(<h2>About Page</h2>)
}

// main code
function App(){
  return(
  <BrowserRouter>
  {/* //navigation */}
  
    {/*// Links */}
    <Link to="/home">Home</Link>
    <Link to="/about">About</Link>


<Routes>
  <Route path="/home" element={<Home/>}/>
  <Route path="/about" element={<About/>}/>
  </Routes>
  
  
  </BrowserRouter>

);
}
export default App;