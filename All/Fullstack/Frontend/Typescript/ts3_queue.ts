//here make queue

class queue{
    qu:number[];

    constructor(val:number[]){
    this.qu=val;
    }
    add(value:number){
        this.qu.push(value);
    }

    remove(){//shif->remove at first   unshif->reomve at last
        this.qu.shift();
    }
    print(){
        console.log(this.qu);
    }
}
var obj=new queue([1,2,3,4,5]);

//current queue
obj.print();

//add element in queue
obj.add(100);
obj.print();

// remove a element 
obj.remove();
obj.print();