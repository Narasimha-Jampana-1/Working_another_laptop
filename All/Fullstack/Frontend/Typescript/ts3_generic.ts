// here we learn the generic way to declare variables
// it means to give the different way of the datatype

//here learn generic
    // 1.generic class
    // 2.generic interface 
    // 3.generic function 


// // without generic way 
// class student{
//     name:string;
//     age:number;
//     phonenumber:number;
// constructor(name:string,age:number,phonenumber:number){
//     this.name=name;
//     this.age=age;
//     this.phonenumber=phonenumber;
// }
// }
// var obj=new student("Narasimha",20,8500033205);//it means you always send same type of as you mentction in the dataype
// console.log(obj.name);
// console.log(obj.age);
// console.log(obj.phonenumber);


//1.generic class
//with the generice class datatype 

// avoid the the onscreen declearation error used ! after the variable eg: name!:datatype;
// class student<A,B>{//here you make all A->string datatype and B->number for ever used in the class
//     name!:A;
//     age!:B;
//     phonenumber!:B;
    
//     constructor(name:A,age:B,phonenumber:B){
//         this.name=name;
//         this.age=age;
//         this.phonenumber=phonenumber;

//     }
// }
// var obj=new student<string,number>("Narasimha",20,8500033025);//<string,number> //here you make all A->string datatype and B->number for ever used in the class
// console.log(obj.name);
// console.log(obj.age);
// console.log(obj.phonenumber);

//2.generic interfaces

// interface address{
//     village:string;
//     mandal:string;
//     distic:string;
// }
// interface student<A,B,o>{
//     name:A;
//     age:B;
//     address:o
// }
// // var obj=new student<number,string>();//in inteface cant create a obj direct
// var obj:student<string,number,{}>={
//     name:"Narasimha",
//     age:20,
//     address:{
//         village:"sarapalli",
//         mandal:"mydukur",
//         distic:"kadapa"
//     }
    
// }
// console.log(`hello ${obj.name} and this is your age: ${obj.age} and this is your address: ${obj.address}`)

//3.generic function

// function and method both same functionality 
// function is a method that use the keyword "function "before the method name ok and it is not place inside the class 
//method is a method that directly used no nedd "function" keyboard ,it is placed on the inside the class

//function
// function function_method(){
//     console.log("function")
// }
// console.log(function_method());

// //method
// //object must needed to access the method inside the class 
// class inside_class_method{
//     method(){
//         console.log("method");
//     }
// }
// var obj=new inside_class_method();
// obj.method();

//here generic function
// 2ways
    // 1.A extends number predefine
    // 2.A after when yoou call that time you can

// function add<A extends number>(a:A,b:A):number{
//     return a+b;
// }
// console.log(add(10,20));
