import sharp from 'sharp';import{writeFileSync}from'fs';
const [,,dir,out]=process.argv;
for(const [n,size] of [['pizza',768],['coffee',256],['board',384]]){const im=sharp(`${dir}/${n}.png`).removeAlpha(),{data,info}=await im.clone().raw().toBuffer({resolveWithObject:true}),w=info.width,h=info.height,bg=[data[0],data[1],data[2]];
 let x0=w,x1=0,y0=h,y1=0;for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2){const i=(y*w+x)*3,d=Math.abs(data[i]-bg[0])+Math.abs(data[i+1]-bg[1])+Math.abs(data[i+2]-bg[2]);if(d>60){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}}
 console.log(n,w,h,bg,x0,x1,y0,y1);await sharp(`${dir}/${n}.png`).removeAlpha().extract({left:x0,top:y0,width:x1-x0+1,height:y1-y0+1}).resize(size,size,{fit:'fill'}).webp({quality:82}).toFile(`${out}/gift_${n}.webp`)}
