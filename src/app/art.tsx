function variants(name:string,widths:number[]){
  return widths.map(w=>"/art-v1/"+name+"-"+w+".webp "+w+"w").join(", ");
}

export function Valley(){
  return <picture className="valley">
    <source media="(max-width:700px)" srcSet={variants("hills",[480,800,1120])} sizes="100vw"/>
    <img src="/art-v1/valley-1440.webp" srcSet={variants("valley",[1440,1920])} sizes="(max-width:1440px) 1440px, 100vw" fetchPriority="high" alt=""/>
  </picture>
}

export function Portrait({index,name}:{index:number;name?:string}){
  const art="portrait"+index;
  return <div className="im-art">
    <img src={"/art-v1/"+art+"-600.webp"} srcSet={variants(art,[360,600,768])}
      sizes={name?"(max-width:700px) 86vw, 280px":"(max-width:930px) 42vw, (max-width:1460px) 21vw, 300px"}
      width="768" height="512" decoding="async" loading={name?"eager":"lazy"} alt={name?"Imagined portrait of "+name:""}/>
  </div>
}
