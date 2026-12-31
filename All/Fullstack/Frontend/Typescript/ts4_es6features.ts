// //here we learn the ES6 features here in the Typescript

// //1.let=>reassing is possible and constant=>no reassing
// //2.Arrow Function

// // normal function 
// function add(a:number,b:number):number{
//     return a+b;
// }
// console.log(add(10,20));

// //Arrow function
// //single line
// let add1=(a:number,b:number):number =>a+b;

// //multi line function use the '=>' symbol
// let add2=(a:number,b:number):number =>{
//     return a+b;
// }
// console.log(add1(10,20));
// console.log(add2(10,20));



// Arrow function is act as literal like sting until used after used it treast as a function it is a more memory save then the normal function 

/**
 * Arrow functions in arrays
 * filter,find,map,reduce
 */
// let list=[10,20,30,40,50,53]
// let even_values_filter=list.filter(x=>x%2==0);
// let odd_values_filter=list.filter(x=>{
//     return x%2!==0;
// })
// let even_values_find=list.find(x=>x%2==0);
// let odd_values_map=list.map(x=>{
//     return x%2==0;
// })
// let even_values_reduce=list.reduce(x=>x);

// console.log(`before ${list}`);
// console.log(`after filter the list: ${even_values_filter}`)
// console.log(`after filter the list: ${odd_values_filter}`)
// console.log(`after find the list: ${even_values_find}`)
// console.log(`after map the list: ${odd_values_map}`)
// console.log(`after reduce the list: ${even_values_reduce}`)
// console.log(`After ${list}`);

/**
 * Speard operator -> ...
 * Rest operator -> ...
 */

// let person={
//     name:"Narasimha",
//     age:20,
//     address:{
//         mandal:"Mydukur",
//         distic:"kadapa"
//     }
// }
// let person2={
//     ...person,//Speard operator -> ... shallow copy
//     address2:{

//     }
// }

// //before
// console.log(person);
// console.log(person2);

// //changes
// person2.name="Jampana";

// //after
// console.log(person);
// console.log(person2);




//deconstructing

// let person={
//     name:'Narasimha',
//     age:20,
//     phonenumber:8500033205
// }

// //deconstructing
// let {age,phonenumber}=person;
// console.log(age);
// console.log(phonenumber);



// rest operations
// ...agr:number[]->dynamically give values to array 

// let result=0;
// function add(...agr:number[]):number{
//     agr.forEach(x=> {
//         result+=x;
        
//     });
//     return result;
// }
// console.log(add(1,2,3,4,5));
// console.log(add(1,2,3,4,5,6,7,8,9,10));
// console.log(add(1));


// // default parameters for the function 
// function details(name='Narasimha',age=20):string{
//     return `this is your name ${name} and this is your age ${age}`
// }
// console.log("default:",details())
// console.log("pass values: ",details("Jampana",21))