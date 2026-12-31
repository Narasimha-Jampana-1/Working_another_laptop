//here we learn the oops concept here
//1. it is a normal class 
//here i
// class person{
//     name :String;
//     age :number;
//     greet(){
//         console.log("complete");
//     }
// }
// //here create the object
// var obj=new person();
// obj.greet();

//2.constructer same as java programing language
// with arguments and without arguments
// class student{
//     name:string;
//     age:number;

//     constructor(name:string,age:number){
//         this.name=name;
//         this.age=age;

//         console.log(`Hello ${name} and this is your age ${age}`);
//     }
//     greet(){
//         console.log(`this is a method and this is your name:  ${this.name}`)
//     }
// }
// var obj=new student("Narasimha",20);
// obj.greet();

//3.super keyword is used to send the data or parameters to the parent class
//4.scope specifiers or access specifiers
    // 1.public 
    // 2.private 
    // 3.protected

// order is 1.private,2.private,3.protected used in the code

// class parent1{
//     public name:string;
//     age:number;
//     places:string[];
//     constructor(name:string,age:number,places:string[]){
//         this.name=name;
//         this.age=age;
//         this.places=places;
        
//     }
    
//     coding(){
//         console.log("parent class");
//     }
//     getplaces(){
//         console.log(this.places);
//     }
//     setdata(places:string[]){
//         this.places=places;
//     }
//      getplacess(){
//         console.log(this.places);
//     }

// }
// class child extends parent1{
//     constructor(name:string,age:number){
//         super(name,age,["j","s","n","r"]);//it calls the (super class or parent class) constructor and send the parameter through the super keyword
//         console.log("child class");
//     }
//     method(){
//         console.log(this.name);
//     }
// }

// var obj=new child("Narasimha",20);
// obj.method();
// obj.getplaces();
// obj.setdata(["jampana","subba","Narasimha","reddy"]);
// obj.getplacess();

// here setdata and getdata are used above program
    // 1. set=>setdata() you create you own set the data like constructer and used this keyword/
    // 2. get=>getdatata() you create you own and get the data form class if public you direct access or private used this. variable same as protect ok
    // this 2 method are create used to create by you own andy method name very simple 


// 6.abstract class to hide the data used before the class and method of "abstract"
// a abstract class must used atleast 1 abstract method.
// a abstract can't create a object 
// a abstract class can access the another class by using the extends class 

// abstract class parentt{
// //     abstract coding(){ it is wrong way beacuse the abstrac method ther is no body
// // console.log("coding abstract method");
// //     }
// abstract coding():void;
// printdata(){
//     console.log("non abstact class");
// }
// }
// class childs extends parentt{
//     data(){
//         console.log("child");
//     }
// }
// var obj=new childs();
// obj.printdata();

//7.encaplation =>protect or encaplate the data which is(public,private,protect)

//8.inheritance extends the class
// in inheritance not support the multilevel inheritence which is (1 child extends 2 parents class) that time use the interface 

// 9.interface it used for multilevel inheritence
// in inheritence class not created the vairables only created the methods
// class implement interface
// interface extends interface
// interface parent1{
//     coding1():void;
// } 
// interface parent2{
//     coding2():void;
// }
// class child implements parent1,parent2{
//     coding3(){
//         console.log("child")
//     }
//     coding1():void{
// console.log("parent1");
//     }
//     coding2():void{
// console.log("parent2");
//     }
// }
// var obj=new child();
// obj.coding3();
// obj.coding1();
// obj.coding2();

//9.polymorphism mean same data access in different forms
class p{
method(){
    console.log("parent class");
}
}
class c extends p{
    method(){
        console.log("child class");
    }
}
//access the data through the objects

//way-1
var obj=new c();
obj.method();

//way-2
var obj1=new p();
obj1.method();