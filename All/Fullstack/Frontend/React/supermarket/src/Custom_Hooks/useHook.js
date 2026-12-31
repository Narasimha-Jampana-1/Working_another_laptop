//here we make the own custom hook that used on required places

import { useState } from "react";

//create a custome Hook
function useHook(){

    //create state
    const [count,setcount]=useState(0);

    // increase count function 
    function increase(){
        setcount(prev=>prev+1);
    }

    //decrease count state at max zero 
    function decrease(){
        setcount(prev=>Math.max(0,prev-1));
    }

    //reset the count function
    function reset(){
        setcount(0);
    }

    return({count,increase,decrease,reset});
}
export default useHook;