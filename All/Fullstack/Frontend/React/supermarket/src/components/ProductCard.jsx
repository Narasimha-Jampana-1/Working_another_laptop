//here import  ProductStatus-> to show the instock or out stock
import ProductStatus from "./ProductStatus";

function ProductCard({name,price,quantity,expiredate,discount,stock,image,AddToCard}){
    return(
        <div  className="ProductsCard">
            <img id="productimage" src={image} alt={name} />

            <h6 id="itemname">Item:{name}</h6>
            <p>price:{price}</p>
            <p>Quantity:{quantity}</p>
            <p>expairedate:{expiredate}</p>
            {discount && <p>Discount Available: {discount}</p>}
            <ProductStatus stock={stock} />
            <button onClick={AddToCard}>Add to card</button>
            
            

        </div>

    );
}
export default ProductCard;