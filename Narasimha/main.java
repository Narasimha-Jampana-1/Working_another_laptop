//k    
abstract class parent{
    abstract void display();
}
class child extends parent{
    public void display(){
        System.out.println("inheritance,abstract");
    }
}





class head{
    private String name;
    public void lol(String n){
        name=n;
        System.out.println("new data");
    }
    public void data(){
        System.out.println(name);
    }
}
class tail extends head{
    public void lol(){
        System.out.println("polymorphism");
    }
}
class main{
    public static void main(String[]args){
        child c1=new child();
        c1.display();

        head obj=new tail();
        obj.lol("Narasimha");

        head l=new head();
        l.data();
       

    }
}