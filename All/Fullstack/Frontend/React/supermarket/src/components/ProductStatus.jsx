function ProductStatus({stock}){
   if(stock>0 && stock<5){
    return <h3>Limited Stock Avaliable</h3>
   }
   else if(stock>5){
    return <h3>Avaliable Stock</h3>
   }
   else{
    return <h3>Out Of Stock</h3>
   
}
}
export default ProductStatus;