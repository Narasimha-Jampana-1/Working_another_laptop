//here handling Api like empty data ,valid or not api,loading
//this write in one place and use different places like (reuse same code)

import {useState,useEffect} from 'react'

function useFetch(url){
    //useSate for update the values

    const [data,setdata]=useState(null);
    const [loading,setloading]=useState(true);
    const [error,seterror]=useState("");

    useEffect(()=>{

        //start
        async function getdata(){
            //set first loading and no error

            setloading(true);
            seterror("");

            //try
            try{
                const response=await fetch(url);

                //check featch or not before arrange
                if(!response.ok){
                    throw new Error("Unable to fetch Api")
                }
                setdata(await response.json())

            }
            catch(error){
                seterror(error.message);
            }
            finally{
                setloading(false);
            }
             
        }
        // method call here 
        getdata();

    },[url])
return{data,loading,error};
}
export default useFetch;