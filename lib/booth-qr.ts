// Fixed QR Model 2, version 4-L (80 data + 20 ECC codewords).
// Byte mode, mask 0, four-module quiet zone supplied by the renderer.
// Checkout URLs are short ASCII strings; never truncate data.
export function checkoutQr(value: string): string[] {
  const bytes = new TextEncoder().encode(value);
  if (bytes.length > 78) throw new Error("Checkout URL too long");
  const bits: number[] = [];
  const push = (v: number, n: number) => { for (let i=n-1;i>=0;i--) bits.push((v>>>i)&1); };
  push(4,4); push(bytes.length,8);
  for (const b of bytes) push(b,8);
  push(0,Math.min(4,640-bits.length));
  while (bits.length%8) bits.push(0);
  const data: number[] = [];
  for (let i=0;i<bits.length;i+=8) data.push(bits.slice(i,i+8).reduce((a,b)=>a*2+b,0));
  for (let p=0;data.length<80;p++) data.push(p%2?17:236);
  const mul=(a: number,b: number)=>{let v=0;while(b){if(b&1)v^=a;b>>>=1;a<<=1;if(a&256)a^=285;}return v;};
  let poly=[1], root=1;
  for(let i=0;i<20;i++){const next=Array(poly.length+1).fill(0);for(let j=0;j<poly.length;j++){next[j]^=poly[j];next[j+1]^=mul(poly[j],root);}poly=next;root=mul(root,2);}
  const ecc=[...data,...Array(20).fill(0)];
  for(let i=0;i<80;i++){const factor=ecc[i];for(let j=0;j<poly.length;j++)ecc[i+j]^=mul(poly[j],factor);}
  const words=[...data,...ecc.slice(80)];
  const n=33, m=Array.from({length:n},()=>Array(n).fill(false)), reserved=Array.from({length:n},()=>Array(n).fill(false));
  const set=(x:number,y:number,v:boolean)=>{if(x>=0&&y>=0&&x<n&&y<n){m[y][x]=v;reserved[y][x]=true;}};
  for(let i=0;i<n;i++){set(6,i,i%2===0);set(i,6,i%2===0);}
  for(const [cx,cy] of [[3,3],[29,3],[3,29]])for(let y=-4;y<=4;y++)for(let x=-4;x<=4;x++){const d=Math.max(Math.abs(x),Math.abs(y));set(cx+x,cy+y,d!==2&&d!==4);}
  for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++)set(26+x,26+y,Math.max(Math.abs(x),Math.abs(y))!==1);
  // Error correction L, mask 0: BCH encoded and XORed with 0x5412.
  const f=0x77c4, bit=(i:number)=>Boolean((f>>>i)&1);
  for(let i=0;i<=5;i++)set(8,i,bit(i));
  set(8,7,bit(6));set(8,8,bit(7));set(7,8,bit(8));
  for(let i=9;i<15;i++)set(14-i,8,bit(i));
  for(let i=0;i<8;i++)set(n-1-i,8,bit(i));
  for(let i=8;i<15;i++)set(8,n-15+i,bit(i));
  set(8,n-8,true);
  let k=0;
  for(let right=n-1;right>=1;right-=2){if(right===6)right=5;for(let v=0;v<n;v++){const y=((right+1)&2)===0?n-1-v:v;for(let j=0;j<2;j++){const x=right-j;if(!reserved[y][x]){const b=k<words.length*8?((words[k>>>3]>>>(7-(k&7)))&1):0;m[y][x]=Boolean(b^((x+y)%2===0?1:0));k++;}}}}
  return m.map(row=>row.map(v=>v?"1":"0").join(""));
}
