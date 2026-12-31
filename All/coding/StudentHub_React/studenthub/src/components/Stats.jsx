export default function Stats({items}){return <div className="stats">{items.map(item=><article className="stat" key={item.label}><p>{item.label}</p><strong>{item.value}</strong></article>)}</div>;}
