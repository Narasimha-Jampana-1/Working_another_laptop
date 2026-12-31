// import { useState } from "react";
// import "./App.css"
// function App(){
//   const [name,setname]=useState("")
//   const [age,setage]=useState("")
//   const [email,setemail]=useState("")
//   const [customers,setcustomers]=useState([])

// const { createContext, useContext } = require("react")

// import { useState } from "react";

// const { useEffect } = require("react");

//   function entered(e){
//     setname(e.target.value);
//   }
//   function entered2(e){
//     setage(e.target.value);
//   }
//   function entered3(e){
//     setemail(e.target.value);
//   }

//   function resetdata(){
//     setname("");
//     setage("");
//     setemail("");
//     alert("data reseted")
//   }
//   function formsubmit(e){
//     e.preventDefault(); //no defalut submit

//     //check the valid
//     if(name===""){
//       alert("Enter the name")
//     }
//     if(age===""){
//       alert("Enter the age")
//     }
//     if(email===""){
//       alert("Enter the email")
//     }
//     if(name !=="" && age!=="" && email!==""){
// const customer={
//   name:name,
//   age:age,
//   email:email
// }
//     setcustomers(prev
//       =>([...prev,customer]))
//     alert("submit the data");
//     }


//   }

//   return(
// <div>
//   <h1>welcome to Form</h1>
//   <h3>Fill the name:</h3>
//   <form onSubmit={formsubmit}>
//   <input type="text"  value={name} onChange={entered} placeholder="Enter the fullname"/>

//   {/* <h2>Human:{name}</h2> */}
//    <input type="number" value={age} onChange={entered2} placeholder="Enter the age"/>
//   {/* <h2>Age:{age}</h2> */}

//   <input type="email" value={email} onChange={entered3} placeholder="enter the emailaddress" />
//   {/* <h2>Email:{email}</h2> */}

//   <button type="button"  onClick={resetdata}>resert all data</button>

//   <button type="submit" >Submit</button>
//   </form>

//   <h2>Customer Details</h2>

// {customers.map((item,index)=>(
//   <div key={index}>
//     <h3>Customer: {index+1}</h3>
//     <p>Name: {item.name}</p>
//     <p>Age: {item.age}</p>
//     <p>Email: {item.email}</p>
//   </div>
// ))}

// <h3>Total Customers: {customers.length}</h3>
// </div>
//   );
// }
// export default App;






// useEffect learning

// import { useEffect, useState } from "react";

// function App(){
// const [count,setcount]=useState(0);
//     // useEffect(()=>{
//     //     document.title = "Narasimha Supermarket";
//     // }, []);

//     useEffect(()=>{
//         console.log("Executed")
//     },[])

//     useEffect(()=>{
//         console.log("Executed")
//     })

//     useEffect(()=>{
//         console.log("Executed")
//     },[count])


//     function increasecount(){
//         setcount(prev=>prev+1);
//     }

//     return(
//         <div>
//             <h1>Welcome to Supermarket</h1>
//             <h2>count:{count}</h2>
//             <button onClick={increasecount}>increase count</button>
//         </div>
//     );
// }

// export default App;

//1
// import { useEffect, useState } from "react";

// function Customer(){
//     //use the here useEffect()
//     useEffect(()=>{
//         console.log("Customer entered");

//         return ()=>{
//             console.log("Customer not enteried");
//         }
//     },[])
//     return <h2>Welcome Customer</h2>
// }

// function App(){

//     const [show,setshow] = useState(false);

//     function change(){
//         setshow(prev=>!prev);
//     }

//     return(
//         <div>
//             <h1>Supermarket</h1>

//             <button onClick={change}>
//                 Show / Hide Customer
//             </button>

//             {show && <Customer />}

//         </div>
//     );
// }

// export default App;

////1
// // import
// import { useState, useEffect } from "react";

// function App() {
//     const [count, setcount] = useState(0)
//     const [running, setrunning] = useState(false)

//     //useEffect
//     useEffect(() => {
//         if (running) {
//             const time = setInterval(() => {
//                 setcount(prev => prev + 1);
//             }, 1000)

//             return () => {
//                 clearInterval(time);
//             }
//         }
//     },[running])
//     function start() {
//         setrunning(true);
//     }
//     function stop() {
//         setrunning(false);
//     }
//     function reset() {
//         setrunning(false);
//         setcount(0);
//     }

//     return (
//         <div>
//             <h1>Automatic count Increase</h1>
//             <h2>count:{count}</h2>

//             <button onClick={start}>Start</button>
//             <button onClick={stop}>Stop</button>
//             <button onClick={reset}>Reset</button>
//         </div>
//     )
// }
// export default App;


//2.

// import { useState, useEffect } from "react";

// function App() {
//     const [count, setcount] = useState(0)
//     //useEffect
//     useEffect(() => {
//                 setcount(prev => prev + 1);
//             },[])

//     return (
//         <div>
//             <h1>Automatic count Increase</h1>
//             <h2>count:{count}</h2>

//         </div>
//     )
// }
// export default App;


// import {useEffect,useState} from 'react'
// function App(){
//     const [customer,setcustomer]=useState(0);
//     const [product,setproduct]=useState(0);

// //useEffect seen in the browser
//  useEffect(()=>{
//     console.log("shop open")
//  },[])
//  //no box->infinite repeart
//  //[]-> means one time entire run website
//  //[count]-> means one time reparty when click

//  useEffect(()=>{
//     console.log("product added");
//  },[product])

//  useEffect(()=>{
//     console.log("customer added");
//  },[customer])


//     function addproduct(){
//         setproduct(prev=>prev+1);
//     }
//     function addcustomer(){
//         setcustomer(prev=>prev+1);
//     }
    
//     return(
//         <div>
//         <h1>Welcome Supermarket</h1>

// <h2>products count:{product}</h2>
//         <button onClick={addproduct}>add product</button>

//         <h2>customer count:{customer}</h2>
//         <button onClick={addcustomer}>add customer</button>

// </div>
//     )

// }
// export default App;

// //stright mode use main.jsx












// // now here learn the api 
// import {useState} from 'react'
// import "./App.css"
// function App(){
//     const[products,setproducts]=useState([]);

//     // function getdetails(){
//     //     fetch("https://dummyjson.com/products")
//     //     .then(Response=>Response.json())
//     //     .then(data=>setproducts(data.products));
//     // }

// //     async function getdetails(){

// //     const response = await fetch("https://dummyjson.com/products");

// //     const data = await response.json();

// //     setproducts(data.products);
// // }
// //     function closedetails(){
// //         setproducts([]);
// //     }

//     return(
//         <div>
//             <h1>This is the shop items list</h1>
//             <button onClick={getdetails}> Get Customers Details </button>
//             <button onClick={closedetails}>Close Customer Details</button>
// <h2>            here customer details
// </h2>
// {products.map(item=>(
//                 <div key={item.id}>
//                     <h2>{item.title}</h2>
//                     <p>Price: ${item.price}</p>
//                     <p>Stock: {item.stock}</p>
//                 </div>
//             ))}
//         </div>
//     )
// }export default App;







// import {useState} from 'react'
// import "./App.css"
// function App(){
//     const[products,setproducts]=useState([]);

//    async function addproduct(){

//     const response = await fetch(
//         "https://dummyjson.com/products/add",
//         {
//             method: "POST",

//             headers: {
//                 "Content-Type": "application/json"
//             },

//             body: JSON.stringify({
//                 title: "Rice",
//                 price: 100,
//                 stock: 50
//             })
//         }
//     );

//     const data = await response.json();

//     console.log(data);
// }
// //     function closedetails(){
// //         setproducts([]);
// //     }

//     return(
//         <div>
//             <h1>This is the shop items list</h1>
//             <button onClick={getdetails}> Get Customers Details </button>
//             <button onClick={closedetails}>Close Customer Details</button>
// <h2>            here customer details
// </h2>
// {products.map(item=>(
//                 <div key={item.id}>
//                     <h2>{item.title}</h2>
//                     <p>Price: ${item.price}</p>
//                     <p>Stock: {item.stock}</p>
//                 </div>
//             ))}
//         </div>
//     )
// }export default App;



// //Topic: Loading state 
// // import axios from 'axios'// curd operation faster and simple syntax javascript libeary
// import {useState} from 'react'
// import './App.css'

// function App(){
//     //const
//     const [loading,setloading]=useState(false)//for loading
//     const [products,setproducts]=useState([])//products objects in array

//     //functions
//     async function getdata(){
//         // first load
//         setloading(true);

//         //fetch
//         const response= await fetch("https://dummyjson.com/products");
//         const data=await response.json();
//         setproducts(data.products)

//         setloading(false);
//     }

//     function closedata(){
//         setproducts([]);
//     }
//     return(
//         <div>
//             <h1>Loading Topic</h1>

//             <button onClick={getdata}>Get data</button>
//             <button onClick={closedata}>close data</button>

//   {loading && <h2>loading products...</h2>
//             }
//            {

          
//             products.map(item=>(
//                 <div key={item.id}>
//                     <p>item:{item.title}</p>
//                     <p>price:{item.price}</p>
//                     <p>Stock:{item.stock}</p>
//                     </div>
//             ))
//            }
//         </div>
//     )

// }
// export default App;



//Topic: Loading state  in try and catch and finally
// // import axios from 'axios'// curd operation faster and simple syntax javascript libeary
// import {useState} from 'react'
// import './App.css'

// function App(){


//     //const
//     const [loading,setloading]=useState(false)//for loading
//     const [products,setproducts]=useState([])//products objects in array
//     //this my inovation
//     const [error,seterror]=useState("");

//     //functions

//     async function getdata(){
//                 try{
//         // first load
//         setloading(true);
//         seterror("");
//         //no error if the data is correct try lo execute mean no error

//         //fetch
//         const response= await fetch("https://dummyjson.com/product");
        

// //first find the error
//         if(!response.ok){
//             throw new Error ("fetch data  error")
//         }
//         // then convert and send data
//         const data=await response.json();
//         setproducts(data.products);

        



        
//     }

// catch(error){
//     console.log(error.message)
//     //catch means error
//     seterror(" data error will fix within soon thanks for your pecencies")
// }

// //finally
// finally{
//     setloading(false);
// }
//     }
//     function closedata(){
//         setproducts([]);
//         seterror("");
//     }
//     return(
//         <div>
//             <h1>Loading Topic</h1>

//             <button onClick={getdata}>Get data</button>
//             <button onClick={closedata}>close data</button>

//   {loading && <h2>loading products...</h2>
//             }
//            {error && <p>Error: {error}</p>}
//            {

          
//             products.map(item=>(
//                 <div key={item.id}>
//                     <p>item:{item.title}</p>
//                     <p>price:{item.price}</p>
//                     <p>Stock:{item.stock}</p>
//                     </div>
//             ))
//            }
//         </div>
//     )

// }
// export default App;



// //Empty size error
// // import axios from 'axios'// curd operation faster and simple syntax javascript libeary
// import {useState} from 'react'
// import './App.css'

// function App(){


//     //const
//     const [loading,setloading]=useState(false)//for loading
//     const [products,setproducts]=useState([])//products objects in array
//     //this my inovation
//     const [error,seterror]=useState("");
//     const [fetched,setfetched]=useState(false)

//     //functions

//     async function getdata(){
//                 try{
//         // first load
//         setloading(true);
//         seterror("");
//         setfetched(false)
//         //no error if the data is correct try lo execute mean no error

//         //fetch
//         const response= await fetch("https://dummyjson.com/product");
        

// //first find the error
//         if(!response.ok){
//             throw new Error ("fetch data  error")
//         }
//         // then convert and send data
//         const data=await response.json();
//         setproducts(data.products);

        



//         setfetched(true);
//     }

// catch(error){
//     console.log(error.message)
//     //catch means error
//     seterror(" data error will fix within soon thanks for your pecencies")
// }

// //finally
// finally{
//     setloading(false);
// }
//     }
//     function closedata(){
//         setproducts([]);
//         seterror("");
//         setfetched(false);
//     }
//     return(
//         <div>
//             <h1>Loading Topic</h1>

//             <button onClick={getdata} disabled={loading}>Get data</button>// disabled={loading} is important to prevent the repeating clicks
//             <button onClick={closedata} disabled={loading}>close data</button>

//   {loading && <h2>loading products...</h2>
//             }
//            {error && <p>Error: {error}</p>}
//             {fetched && !loading && !error && products.length==0 && <p>it successfully fetch but the data is empty</p>}
//            {
           

          
//             products.map(item=>(
//                 <div key={item.id}>
//                     <p>item:{item.title}</p>
//                     <p>price:{item.price}</p>
//                     <p>Stock:{item.stock}</p>
//                     </div>
//             ))
//            }
//         </div>
//     )

// }
// export default App;


// //Empty size error
// // import axios from 'axios'// curd operation faster and simple syntax javascript libeary
// import {useState} from 'react'
// import './App.css'

// function App(){


//     //const
//     const [loading,setloading]=useState(false)//for loading
//     const [products,setproducts]=useState([])//products objects in array
//     //this my inovation
//     const [error,seterror]=useState("");
//     const [fetched,setfetched]=useState(false)

//     //functions

//     async function getdata(){
//                 try{
//         // first load
//         setloading(true);
//         seterror("");
//         setfetched(false)
//         //no error if the data is correct try lo execute mean no error

//         //fetch
//         const response= await fetch("https://dummyjson.com/product");
        

// //first find the error
//         if(!response.ok){
//             throw new Error ("fetch data  error")
//         }
//         // then convert and send data
//         const data=await response.json();
//         setproducts(data.products);

        



//         setfetched(true);
//     }

// catch(error){
//     console.log(error.message)
//     //catch means error
//     seterror(" data error will fix within soon thanks for your pecencies")
// }

// //finally
// finally{
//     setloading(false);
// }
//     }
//     function closedata(){
//         setproducts([]);
//         seterror("");
//         setfetched(false);
//     }
//     return(
//         <div>
//             <h1>Loading Topic</h1>

//             <button onClick={getdata} disabled={loading}>Get data</button>// disabled={loading} is important to prevent the repeating clicks
//             <button onClick={closedata} disabled={loading}>close data</button>

//   {loading && <h2>loading products...</h2>
//             }
//            {error && <p>Error: {error}</p>}
//             {fetched && !loading && !error && products.length==0 && <p>it successfully fetch but the data is empty</p>}
//            {
           

          
//             products.map(item=>(
//                 <div key={item.id}>
//                     <p>item:{item.title}</p>
//                     <p>price:{item.price}</p>
//                     <p>Stock:{item.stock}</p>
//                     </div>
//             ))
//            }
//         </div>
//     )

// }
// export default App;



// import {useState} from 'react'

// function App(){

//     //here it is araw data
//     // const products=["rice","paddy","milk","tea","coffee","rice flour","Rice Biscet"]



//     //useState
// const [searched,setsearched]=useState("");
// //send to the setsearched
// function inputdata(e){
//     setsearched(e.target.value)
// }

// const filltereddata=products.filter(item=>item.toLowerCase().includes(searched.toLowerCase()));



//     return(
//         <div>
//             <h1>Supermarket Search</h1>
//             {/* <input type="text" value={searched} onChange={inputdata}placeholder='search product' /> */}

//            

//             {/* //hear listout the items */}
//            { filltereddata.map(item=>(
//           <div key={item}>
//             <p>{item}</p>
//           </div> ))}

//         </div>

//     )
// }
// export default App;





// import {useState} from 'react'

// function App(){

//     //here it is araw data
//     // const products=["rice","paddy","milk","tea","coffee","rice flour","Rice Biscet"]

//     const products = [
//         {id:1, name:"Rice", category:"Grains",price:50},
//         {id:2, name:"Milk", category:"Dairy",price:100},
//         {id:3, name:"Tea", category:"Beverages",price:30},
//         {id:4, name:"Wheat", category:"Grains",price:60},
//         {id:5, name:"Curd", category:"Dairy",price:30},
//         {id:6, name:"Coffee", category:"Beverages",price:30}
//     ];


//     //useState
// const [searched,setsearched]=useState("All");
// const [priced,setpriced]=useState("All");



// //send to the setsearched
// function inputdata(e){
//     setsearched(e.target.value)
// }

// const filltereddata=products.filter(
//     item=>(searched=="All" || item.category==searched) &&
//     (priced=="All"||item.price ==Number(priced))
// );

// function priceinput(e){
// setpriced(e.target.value)
// }
// // const fillterprice=products.filter(item=>(priced=="All"||item.price ==Number(priced)))

//     return(
//         <div>
//             <h1>Supermarket Search</h1>
//             {/* <input type="text" value={searched} onChange={inputdata}placeholder='search product' /> */}
//             {/* select the operation  to find the category */}

//             {/* //category search */}
//             <select value={searched} onChange={inputdata}>
//                 <option value="All">All</option>
//                 <option value="Dairy">Dairy</option>
//                 <option value="Beverages">Beverages</option>
//                 <option value="Grains">Grains</option>
//             </select>

//             {/* price search */}
//             <select value={priced} onChange={priceinput}>
//                 <option value="All">All</option>
//                 <option value={50}>50</option>
//                 <option value={100}>100</option>
//                 <option value={60}>60</option>
//                 <option value={30}>30</option>
//             </select>


//             {/* //hear listout the items */}
//            { filltereddata.map(item=>(
//           <div key={item.id}>
//             <p>name:{item.name}</p>
//             <p>category:{item.category}</p>
//             <p>ptice:{item.price}</p>
//           </div> ))}

//         </div>

//     )
// }
// export default App;





// import {useState} from 'react'

// function App(){

//     //here it is araw data
//     // const products=["rice","paddy","milk","tea","coffee","rice flour","Rice Biscet"]

//     const products = [
//         {id:1, name:"Rice", category:"Grains",price:50},
//         {id:2, name:"Milk", category:"Dairy",price:100},
//         {id:3, name:"Tea", category:"Beverages",price:30},
//         {id:4, name:"Wheat", category:"Grains",price:60},
//         {id:5, name:"Curd", category:"Dairy",price:30},
//         {id:6, name:"Coffee", category:"Beverages",price:30}
//     ];


//     //useState
// const [searched,setsearched]=useState("All");
// const  [inputsearch,setinputsearch]=useState("")
// const [priced,setpriced]=useState("All");



// //send to the setsearched
// function inputdata(e){
//     setsearched(e.target.value)
// }

// const filltereddata=products.filter(
//     item=>item.name.toLowerCase().includes(inputsearch.toLowerCase())&&(searched=="All" || item.category==searched) &&
//     (priced=="All"||item.price ==Number(priced))
   
// );

// function priceinput(e){
// setpriced(e.target.value)
// }
// function inputsearchdata(e){
//     setinputsearch(e.target.value)
// }
// // const fillterprice=products.filter(item=>(priced=="All"||item.price ==Number(priced)))

//     return(
//         <div>
//             <h1>Supermarket Search</h1>
//             <input type="text" value={inputsearch} onChange={inputsearchdata}placeholder='search product' />
//             {/* select the operation  to find the category */}

//             {/* //category search */}
//             <select value={searched} onChange={inputdata}>
//                 <option value="All">All</option>
//                 <option value="Dairy">Dairy</option>
//                 <option value="Beverages">Beverages</option>
//                 <option value="Grains">Grains</option>
//             </select>

//             {/* price search */}
//             <select value={priced} onChange={priceinput}>
//                 <option value="All">All</option>
//                 <option value={50}>50</option>
//                 <option value={100}>100</option>
//                 <option value={60}>60</option>
//                 <option value={30}>30</option>
//             </select>


//             {/* //hear listout the items */}
//            { filltereddata.map(item=>(
//           <div key={item.id}>
//             <p>name:{item.name}</p>
//             <p>category:{item.category}</p>
//             <p>ptice:{item.price}</p>
//           </div> ))}

//           {filltereddata.length === 0 && <h2>No products found</h2>}

//         </div>

//     )
// }
// export default App;




// topic :react router ->it route/navigate to different pages in a application

// // import
// import {BrowserRouter,Routes,Route} from 'react-router-dom'//javascript libeary for routing 
// function Home(){
//     return(
//         <h1>Wellcome to the Home page</h1>
//     )
// }
// function Products(){
//     return(
//         <h1>Wellcome to the Productes page</h1>
//     )
// }
// function Contact(){
//     return(
//         <h1>Wellcome to the Contact page</h1>
//     )
// }

// function App(){
//     return(
//     <BrowserRouter>
//     <Routes>
//         <Route path='/' element={<Home />}/>
//         <Route path='/Products' element={<Products />}/>
//         <Route path='/Contact' element={<Contact />}/>
//     </Routes>
//     </BrowserRouter>
//     )
// }
// export default App;



// // Topic:Link 
// // import
// import {BrowserRouter,Routes,Route} from 'react-router-dom'//javascript libeary for routing 
// import {Link} from 'react-router-dom'
// function Home(){
//     return(
//         <h1>Wellcome to the Home page</h1>
//     )
// }
// function Products(){
//     return(
//         <h1>Wellcome to the Productes page</h1>
//     )
// }
// function Contact(){
//     return(
//         <h1>Wellcome to the Contact page</h1>
//     )
// }

// function App(){
//     return(
//         <BrowserRouter>

//             <div>
//                 <Link to="/">Home</Link>
//                 <Link to="/products">Products</Link>
//                 <Link to="/contact">Contact</Link>
//             </div>

//             <Routes>
//                 <Route path="/" element={<Home/>}/>
//                 <Route path="/products" element={<Products/>}/>
//                 <Route path="/contact" element={<Contact/>}/>
//             </Routes>

//         </BrowserRouter>
//     )
// }
// export default App;



// // Topic:Link 
// // import
// import {BrowserRouter,Routes,Route,Link,NavLink,useNavigate} from 'react-router-dom'//javascript libeary for routing 
// // import {Link} from 'react-router-dom'

// //Before
// // function Home(){
// //     return(
// //         <h1>Wellcome to the Home page</h1>
// //     )
// // }

// function Home(){

//     const navigate=useNavigate();

//     function gotoproducts(){
//         navigate("/products");
//     }

//     return(
//         <div>
//             <h1>Welcome to Home page</h1>

//             <button onClick={gotoproducts}>
//                 Go to Products
//             </button>
//         </div>
//     )
// }
// function Products(){
//     return(
//         <h1>Wellcome to the Productes page</h1>
//     )
// }
// function Contact(){
//     return(
//         <h1>Wellcome to the Contact page</h1>
//     )
// }
//  function activestyle({isActive}){
//         return {
//             color: isActive ? "green" : "black",
//             margin: "10px"
//         }
//     }

// function App(){
//     return(
//         <BrowserRouter>

//              <nav>
//                 <NavLink to="/" end style={activestyle}>
//                     Home
//                 </NavLink>

//                 <NavLink to="/products" style={activestyle}>
//                     Products
//                 </NavLink>

//                 <NavLink to="/contact" style={activestyle}>
//                     Contact
//                 </NavLink>
//             </nav>

//             <Routes>
//                 <Route path="/" element={<Home/>}/>
//                 <Route path="/products" element={<Products/>}/>
//                 <Route path="/contact" element={<Contact/>}/>
//             </Routes>

            

//         </BrowserRouter>
//     )
// }
// export default App;

// 8.5 Dynamic Routes and useParams()

// import {BrowserRouter,Routes,Route,useParams,Link} from 'react-router-dom'

// function Home(){
//     return(
//         <h1>Welcome the Home page</h1>
//     )

// }
// function Products(){
// return(
//     <h1>Welcome to products</h1>
// )
// }

// function App(){
//     return(
//        <BrowserRouter>
//        <Routes>
//         <Route path='/' element={<Home />}/>
//         <Route path='/products' element={<Products />}/>
//        </Routes>
       
//        </BrowserRouter>
//     )
// }
// export default App;



// import {BrowserRouter,Routes,Route,useParams,Link} from 'react-router-dom'

// function Home(){
//     return(
//         <h1>Welcome the Home page</h1>
//     )

// }
// function Products(){

//     const {id}=useParams();

//     return(
//         <div>
//             <h1>Welcome to products</h1>
//             <p>Product ID: {id}</p>
//         </div>
//     )
// }

// function App(){
//     return(
//        <BrowserRouter>
//        <Routes>
//         <Route path='/' element={<Home />}/>
//         <Route path='/products/:id' element={<Products />}/>
//        </Routes>
       
//        </BrowserRouter>
//     )
// }
// export default App;


// // 8.6 Nested Routes and Outlet
// // import { Outlet } //extra
// import {BrowserRouter,Routes,Route,Link, Outlet} from 'react-router-dom'

// // Home component
// function Home(){
//     return(
//         <div>
//             <h1>Welcome to Home</h1>
//             <Link to="/products">View Products</Link>
//         </div>
//     )
// }
// //products components
// function Products(){
//     return(
//         <div>
//             <h1>Welcome to the products</h1>

//             {/* //childs for parent and there links */}
//             <Link to={"rice"}>Rice</Link>
//             <Link to={"milk"}>Milk</Link>
//             <Link to={"coffee"}>Coffee</Link>
//             <Outlet />
//         </div>
//     )
// }

// // child-1 
// function Rice(){
//     return(
// <h1>Rice Price:50</h1>
//     )
// }
// // child-2
// function Milk(){
//     return(
// <h1>Milk Price:60</h1>
//     )
// }
// // child-3
// function Coffee(){
//     return(
// <h1>Coffee Price:30</h1>
//     )
// }


// function App(){
//     return(
//         <BrowserRouter>
//             <Routes>

//                 <Route path="/" element={<Home/>}/>

//                 <Route path="/products" element={<Products/>}>

//                     <Route path="rice" element={<Rice/>}/>
//                     <Route path="milk" element={<Milk/>}/>
//                     <Route path="coffee" element={<Coffee/>}/>

//                 </Route>

//             </Routes>
//         </BrowserRouter>
//     )
// }
// export default App;

// import {BrowserRouter,Routes,Route,useParams,Link} from 'react-router-dom'

// function Home(){
//     return(
//         <h1>Welcome the Home page</h1>
//     )

// }
// function Products(){

//     const {id}=useParams();

//     return(
//         <div>
//             <h1>Welcome to products</h1>
//             <p>Product ID: {id}</p>
//         </div>
//     )
// }

// function App(){
//     return(
//        <BrowserRouter>
//        <Routes>
//         <Route path='/' element={<Home />}/>
//         <Route path='/products/:id' element={<Products />}/>
//        </Routes>
       
//        </BrowserRouter>
//     )
// }
// export default App;





// // 8.6 404 found error
// // import { Outlet } //extra
// import {BrowserRouter,Routes,Route,Link, Outlet} from 'react-router-dom'

// // Home component
// function Home(){
//     return(
//         <div>
//             <h1>Welcome to Home</h1>
//             <Link to="/products">View Products</Link>
//         </div>
//     )
// }
// //products components
// function Products(){
//     return(
//         <div>
//             <h1>Welcome to the products</h1>

//             {/* //childs for parent and there links */}
//             <Link to={"rice"}>Rice</Link>
//             <Link to={"milk"}>Milk</Link>
//             <Link to={"coffee"}>Coffee</Link>
//             <Outlet />
//         </div>
//     )
// }

// // child-1 
// function Rice(){
//     return(
// <h1>Rice Price:50</h1>
//     )
// }
// // child-2
// function Milk(){
//     return(
// <h1>Milk Price:60</h1>
//     )
// }
// // child-3
// function Coffee(){
//     return(
// <h1>Coffee Price:30</h1>
//     )
// }

// function Notfound(){
//     return(
//         <div>
//         <h1>This is a invalid page</h1>
//         {/* // redirect to the home page  */}
//         <Link to={'/'}>if you want to redirect to the home page</Link>
//         </div>
//     )
// }

// function App(){
//     return(
//         // <BrowserRouter>
//         //     <Routes>

//         //         <Route path="/" element={<Home/>}/>

//         //         <Route path="/products" element={<Products/>}>

//         //             <Route path="rice" element={<Rice/>}/>
//         //             <Route path="milk" element={<Milk/>}/>
//         //             <Route path="coffee" element={<Coffee/>}/>

//         //             {/* invaild error  */}
//         //             <Route path='*' element={<Notfound />}/>

//         //         </Route>

//         //     </Routes>
//         // </BrowserRouter>

//         <BrowserRouter>
//         <Routes>

//     <Route path="/" element={<Home/>}/>

//     <Route path="/products" element={<Products/>}>

//         <Route path="rice" element={<Rice/>}/>
//         <Route path="milk" element={<Milk/>}/>
//         <Route path="coffee" element={<Coffee/>}/>

//         {/* Local 404 */}
//         <Route path="*" element={<Notfound/>}/>

//     </Route>

//     {/* Global 404 */}
//     <Route path="*" element={<Notfound/>}/>

// </Routes></BrowserRouter>
//     )
// }
// export default App;




// //restic access to all pages before login
// import {useState} from 'react'
// import {BrowserRouter,Routes,Route,Link,Navigate,useNavigate} from 'react-router-dom'

// function Dashboard(){
//     return <h1>Welcome to Dashboard</h1>
// }

// function App(){

//     const [login,setlogin]=useState(false);

//     const navigate=useNavigate();

//     function logindata(){
//         setlogin(true);
//         navigate("/dashboard");
//     }

//     function logoutdata(){
//         setlogin(false);
//         navigate("/login");
//     }

//     return(
//         <div>

//             <button onClick={logindata}>Login</button>

//             <button onClick={logoutdata}>Logout</button>

//             <br/>

//             <Link to="/dashboard">Dashboard</Link>

//             <Routes>

//                 <Route path="/" element={<h1>Welcome to Home</h1>}/>

//                 <Route path="/login"
//                     element={<h1>Please Login</h1>}
//                 />

//                 <Route path="/dashboard"
//                     element={login ? <Dashboard/> : <Navigate to="/login" replace/>}
//                 />

//             </Routes>

//         </div>
//     )
// }

// export default function Root(){
//     return(
//         <BrowserRouter>
//             <App/>
//         </BrowserRouter>
//     )
// }
























// // 10.3 Child-to-Parent Communication
// import {useState} from 'react'

// // Child component
// function Customer({sendname, sendage}){

//     function inputname(e){
//         sendname(e.target.value);
//     }

//     function inputage(e){
//         sendage(e.target.value);
//     }

//     return(
//         <div>
//             <input
//                 type="text"
//                 onChange={inputname}
//                 placeholder="Enter your name"
//             />

//             <input
//                 type="number"
//                 onChange={inputage}
//                 placeholder="Enter your age"
//             />
//         </div>
//     )
// }

// // Parent component
// function App(){

//     const [name,setname] = useState("");
//     const [age,setage] = useState("");

//     function receivename(value){
//         setname(value);
//     }

//     function receiveage(value){
//         setage(value);
//     }

//     return(
//         <div>
//             <h1>Customer Details</h1>

//             <Customer
//                 sendname={receivename}
//                 sendage={receiveage}
//             />

//             <h2>Customer Name: {name}</h2>
//             <h2>Customer Age: {age}</h2>
//         </div>
//     )
// }

// export default App;



// // 10.4 — Synchronizing Multiple Components.
// import {useState} from 'react'

// // 1. Customer component
// function Customer({name,sendname}){

//     function inputdata(e){
//         sendname(e.target.value);
//     }

//     return(
//         <input
//             type="text"
//             value={name}
//             onChange={inputdata}
//             placeholder="Enter customer name"
//         />
//     )
// }

// // 2. Profile component
// function Profile({name}){
//     return <h2>Profile Name: {name}</h2>
// }

// // 3. Dashboard component
// function Dashboard({name}){
//     return <h2>Welcome: {name}</h2>
// }

// // 4. Parent component
// function App(){

//     const [name,setname] = useState("");

//     function receivename(value){
//         setname(value);
//     }

//     return(
//         <div>
//             <h1>Customer Management</h1>

//             <Customer
//                 name={name}
//                 sendname={receivename}
//             />

//             <Profile name={name}/>

//             <Dashboard name={name}/>

//             <button onClick={()=>setname("")}>
//                 Reset
//             </button>
//         </div>
//     )
// }

// export default App;


// No.	Subtopic	Importance   =>Context API	
// 11.1	Understanding Context API	
// 11.2	createContext()	
// 11.3	Context Provider	
// 11.4	useContext()	
// 11.5	Sharing and Updating Global State




// import {createContext, useContext, useState} from 'react'

// // 1. Create Context
// const CartContext = createContext();

// // 2. Dashboard component
// function Dashboard(){

//     const {count} = useContext(CartContext);

//     return <h2>Cart Items: {count}</h2>
// }

// // 3. ProductCard component
// function ProductCard(){

//     const {addtocart} = useContext(CartContext);

//     return(
//         <div>
//             <h2>Rice</h2>
//             <p>Price: 50</p>

//             <button onClick={addtocart}>
//                 Add to Cart
//             </button>
//         </div>
//     )
// }

// // 4. Intermediate component
// function Supermarket(){
//     return(
//         <div>
//             <Dashboard/>
//             <ProductCard/>
//         </div>
//     )
// }

// // 5. Parent component
// function App(){

//     const [count,setcount] = useState(0);

//     function addtocart(){
//         setcount(prev => prev + 1);
//     }

//     return(
//         <CartContext.Provider value={{count,addtocart}}>

//             <Supermarket/>

//         </CartContext.Provider>
//     )
// }

// export default App;


// 11.6 — Multiple Contexts
// Definition: Creating and using multiple independent contexts in a React application.
// Purpose: Different types of data ni separate contexts lo maintain cheyadaniki. Code organized ga, easy to maintain ga untundi


// import {createContext, useContext, useState} from 'react'

// // 1. Create two contexts
// const CartContext = createContext();
// const UserContext = createContext();

// // 2. Access UserContext
// function Header(){

//     const name = useContext(UserContext);

//     return <h1>Welcome {name}</h1>
// }

// // 3. Access CartContext
// function ProductCard(){

//     const {count,addtocart} = useContext(CartContext);

//     return(
//         <div>
//             <h2>Cart Items: {count}</h2>

//             <button onClick={addtocart}>
//                 Add to Cart
//             </button>
//         </div>
//     )
// }

// // 4. Parent component
// function App(){

//     const name = "Narasimha";

//     const [count,setcount] = useState(0);

//     function addtocart(){
//         setcount(prev => prev + 1);
//     }

//     return(
//         <UserContext.Provider value={name}>

//             <CartContext.Provider value={{count,addtocart}}>

//                 <Header/>
//                 <ProductCard/>

//             </CartContext.Provider>

//         </UserContext.Provider>
//     )
// }

// export default App;


// errors i made 
{/* <created.Provider value={name}> ->wrong 
<created.Provider value=name> -> for single
use also const name= useContext(created} */}



// import "./App.css"
// // my pratice about createContext and useContext
// import { createContext,useContext,useState } from "react"
// //createt the context
// const created=createContext();// i access only one data here
// const created2=createContext();

// function Dashboard(){
// //use to context
// const name=useContext(created);
// const {count}=useContext(created2);

// return(
//     <div>
//         <br />
//         <h1>Welcome to the Dashboard</h1>
// <h1>Welcome to {name}</h1>
// <h1>{name} your ProductCard count: {count}</h1>
//     </div>
    

// )
// }
// function ProductCard(){
//     const {count,addtocart,name}=useContext(created2);

//     return(
//         <div>
//             <br />
//             <h1>Welocme to ProductsCard</h1>
//             <h1>Welcome to {name}</h1>
//             <h1>Count:{count}</h1>
//             <button onClick={addtocart}>Add To Cart</button>
//         </div>
//     )
// }
// function App(){
// const [count,setcount]=useState(0);
// const name="Narasimha";
// //count increase
// function addtocart(){
//     setcount(prev=>prev+1);
// }
// return(
//     <div>
//         <h1>Welcome Home Page</h1>
// <created.Provider value={name}>
//     <created2.Provider value={{count,addtocart,name}}>

//             <Dashboard />
//             <ProductCard />
//     </created2.Provider>

// </created.Provider>

//     </div>
// )
// }
// export default App;

// Topic 12 — useRef() Hook
// No.	Subtopic
// 12.1	Understanding useRef()
// 12.2	Accessing DOM elements
// 12.3	Focusing input fields
// 12.4	Storing values without re-rendering
// 12.5	Tracking previous state values

// import { useRef } from "react";

// function App(){
//     //create  a variable
//     const count=useRef(0);


// function Increase(){
//     count.current=count.current+1;
//     console.log("count: "+count.current)
// }



// return(
//     <div>
//         <h1>Wecome the Home Page</h1>
//         <h2>Count:{count.current}</h2>

//         <button onClick={Increase}>AddToCard</button>
//     </div>
// )
// }
// export default App;/



// import { useRef } from "react";

// function App(){

//     const heading = useRef(null);

//     function accessHeading(){

//         console.log(heading.current);

//         console.log(heading.current.textContent);
//     }

//     return(
//         <div>
//             <h1 ref={heading}>
//                 Welcome to Supermarket
//             </h1>

//             <button onClick={accessHeading}>
//                 Access Heading
//             </button>
//         </div>
//     )
// }

// // export default App;

// import {useRef} from 'react'


// function App(){

//     const inputref=useRef(null);

// function inputdata(){
//     inputref.current.focus();

// }

//     return(
//         <div>
// <h1>welcome Supermarket</h1>
// <input type="text"  ref={inputref} placeholder='Enter the data'/>
// <button onClick={inputdata}>Focus the box</button>
//         </div>
//     )
// }
// export default App;


// in useRef must declare the varables and methods inside the main App() method ok 
// function App(){
// /like this 
//     const inputref=useRef(null);

// function inputdata(){
//     inputref.current.focus();

// }







// // 12.5 — Tracking Previous State Values
// import {useState, useRef} from 'react'

// function App(){

//     const [count, setcount] = useState(0);
//     const previous = useRef(null);

//     function increase(){

//         previous.current = count;

//         setcount(count + 1);

//         console.log("Previous:", previous.current);
//         console.log("Next:", count + 1);
//     }

//     return(
//         <div>
//             <h1>Tracking Previous Value</h1>

//             <h2>Current Count: {count}</h2>

//             <button onClick={increase}>
//                 Increase
//             </button>
//         </div>
//     )
// }

// export default App;



// 13 Hooks 

// import {useState} from 'react'

// //create hook
// // write onces run different components same state 

// function useCounter(){
//     //create a state
//     const [count,setcount]=useState(0)

//     //increase method
//     function increase(){
//         setcount(prev=>prev+1);
//     }
//     return({count,increase})
// }
// function App(){
//     //access here that hook
//     const {count,increase}=useCounter();
//     return(
//         <div>
//             <h1>Welcome the supermarket</h1>

//             <h3>Count: {count}</h3>

//             <button onClick={increase}>Increase the count</button>
//         </div>
//     )
// }
// export default App;


// // import from sperate file useHook data here it is very easy

// import useHook from "./Custom_Hooks/useHook"

// function App(){
//     //data access from hook
//     const {count,increase,decrease,reset}=useHook();

//     return(
//         <div>
//             <h1>Welcome to Supermarket</h1>
//             <h3>count:{count}</h3>
//             <button onClick={increase}>Increase count</button>
//             <button onClick={decrease}>Decrease count</button>
//             <button onClick={reset}>Reset count</button>
//         </div>
//     )
// }
// export default App;





// // import "./App.css"
// //custome make ApiHandling used here write ones used different places
// import useFetch  from "./Custom_Hooks/ApiHandling";

// function App(){

//     const {data,loading,error}=useFetch("https://dummyjson.com/products");
//     // const {data,loading,error}=useFetch("https://dummyjson.com/users");



// if(loading){
//     return <h1>Loading...</h1>
// }

// if(error){
//     return <h1>error: {error}</h1>
// }

//     return(
// <div>
// <h1>Here the check and get the data from api use and using ApiHandling</h1>


// {/* 
// One optional improvement
// Your code:
// data.products.map(item=>(


// Safer version:
// data?.products?.map(item=>(


// data or products null or undefined ga unte crash avvakunda optional chaining protect chestundi. */}

// {/* Api 1 */}
//   {/* // const {data,loading,error}=useFetch("https://dummyjson.com/products"); */}
// {data?.products.map(item=>(
//     <div key={item.id}>
//         <p>item:{item.title}</p>
//         <p>price:{item.price}</p>
//         </div>
// ))}



//     {/* const {data,loading,error}=useFetch("https://dummyjson.com/users");
//     {data?.users?.map(item=>(
//     <div key={item.id}>
//         <p>Name: {item.firstName}</p>
//         <p>Age: {item.age}</p>
//         <p>Email: {item.email}</p>
//     </div>
// ))} */}


// </div>)
    

// }
// export default App;





// 13.5 useLocalStorage like inplace of useState 

// import useLocalStorage from "./Custom_Hooks/useLocalStorage";

// function App(){

//     const [count,setcount] = useLocalStorage("cart",0);

//     function increase(){
//         setcount(prev=>prev+1);
//     }

//     function decrease(){
//         setcount(prev=>Math.max(0,prev-1));
//     }

//     function reset(){
//         setcount(0);
//     }

//     return(
//         <div>
//             <h1>Smart Supermarket</h1>

//             <h2>Cart Items: {count}</h2>

//             <button onClick={increase}>Add to Cart</button>

//             <button onClick={decrease}>Remove from Cart</button>

//             <button onClick={reset}>Reset</button>
//         </div>
//     )
// }

// export default App;



// Topic 14 — useReducer()
// 14.1 Understanding useReducer()

// 14.2 Reducer, Action and Dispatch

// 14.3 Multiple State Operations

// 14.4 Managing Object State

// 14.5 useState vs useReducer


// 14.1
// import {useReducer} from 'react'

// function reducer(state,action){
//     if(action=="increase"){
//         return state+1;
//     }
//     return state;
// }

// function App(){

//     const [count,dispatch] = useReducer(reducer,0);

//     return(
//         <div>
//             <h1>Smart Supermarket</h1>

//             <h2>Cart Items: {count}</h2>

//            <button onClick={()=>dispatch("increase")}>Add to cart</button>
            
//         </div>
//     )
// }

// export default App;

import {useReducer} from 'react'


function reducer(state,action){
    if(action==="increase"){
        return state+1;
    }
    if(action==="decrease"){
        return Math.max(0,state-1);
    }
    if(action==="reset"){
        return 0;
    }

}
function App(){
    const [state,disparity]=useReducer(reducer,0);

    return(
        <div>
            <h1>UseReducer learn</h1>
            <h2>Count:{state}</h2>

            <button onClick={()=>disparity("increase")}>Add a count</button>
            <button onClick={()=>disparity("decrease")}> remove a count</button>
            <button onClick={()=>disparity("reset")}>reset a count</button>
        </div>
    )

}

export default App;