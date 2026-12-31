//it is a dashbord fo the narasimha smart supermarket

// here we import the products data 
// import 

function Dashboard({products}){
    const totalproducts=products.length;
    const avaliableitems=products.reduce((total,item)=>
    total+item.stock,0)
    return(
        <div className="Dashboard">
            <h2>Dashboard</h2>
            <div id="DashboardItems">
                <h3 id="TotalItems">Total Items :{totalproducts}</h3>
                <h3 id="AvaliableItems">Avaliable Items:{avaliableitems}</h3>
                </div>
            

        </div>
    );

}
export default Dashboard;