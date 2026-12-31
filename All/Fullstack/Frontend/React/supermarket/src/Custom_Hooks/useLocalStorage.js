// 13.5 — Custom Hook for LocalStorage
// Idi Custom Hooks lo last subtopic bro.

// Definition: useLocalStorage() is a custom hook used to save and retrieve state data from browser LocalStorage.

// Purpose: Page refresh chesina data delete avvakunda save cheyadaniki. Same logic ni multiple components lo reuse cheyadaniki.

// import {useState,useEffect} from 'react'

// function useLocalStorage(key,initialValue){

//     const [data,setdata] = useState(()=>{

//         const saved = localStorage.getItem(key);

//         return saved !== null
//             ? JSON.parse(saved)
//             : initialValue;

//     });

//     useEffect(()=>{

//         localStorage.setItem(key,JSON.stringify(data));

//     },[key,data]);

//     return [data,setdata];
// }

// export default useLocalStorage;







// App.jsx data 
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