//here learn datypes

// name:string | any| null;
// //1.tuple
// let points:[number,number]=[10,20]//it is used for two or three numbers in this 
// console.log("1st element",points[0],"2nd element",points[1])


// //2.interfaces
// interface data{

// }
// // some doubt about the interface 

// //3.boolean
// let gender:boolean=true;
// console.log(`gender ture or false ${gender}`) //it is like the formated string

// //4.enum datatype
//     //2 types with declare values and without declare values

//     //1.with declare values
// enum details_without_values{
//     name,
//     age,
//     phonenumber
// }

// console.log(details_without_values[0]);
//     //2.without declare values

// enum details_with_values{
//     name="Narsimha",
//     age=99,
//     phonenumber=8500033205
// }
// console.log(details_with_values[0])

// //5.arrays
// let arr1:number[]=[10,20,30,40,50]
// console.log(`number array: ${arr1}`)
// let arr2:String[]=["name","age"]
// console.log(`string array : ${arr2}`)

//interface example 
interface Address{
    village:string;
    mandal:string;
    distic:string;
}
interface details{
    name:string | any| null;
    age:number;
    address:Address
}

// here store the objects in the data 
let  obj:details[]=[{
    name:"Narasimha",
    age:20,
    address:{village:"sarayvapalli",mandal:"mydukur",distic:"kadapa"}},
    {name:"jampana",age:21,address:{village:"sar",mandal:"mydukur",distic:"kadapa"}},
    {name:"subba",age:22,address:{village:"sa",mandal:"my",distic:"kadapa"}}
]

console.log(obj)
console.log(typeof obj)

// array operations
//1.filter the data
let filterdata=obj.filter(x=>{
    return x.address.mandal.includes("mydukur");
})
console.log(filterdata);

//2.find it is used to find the first index to satisfied
let finddata=obj.find(x=>{
    return x.address.mandal.includes("mydukur")
}
)
console.log(finddata)
