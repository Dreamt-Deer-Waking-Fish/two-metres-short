// Whole hundredths keep the learner's intermediate lengths and areas exact.
export function pull(n,tick){
 const a=100*n-2*tick,b=100*n+3*tick
 return {a:a/100,b:b/100,p:(a+b)/50,area:a*b/10000,change:(a*b-10000*n*n)/10000}
}

export function family(t){
 const n=t*(t+1)-1
 const a=n-t,b=n+t+1
 return {n,a,b,before:n*n,after:a*b,oldP:4*n,newP:2*(a+b)}
}

export function measure(kind,x,ratio){
 const k=ratio/4,a=3,b=4
 const w=kind==='similar'?b*k:b+x,h=kind==='similar'?a*k:a
 return {h,w,k,p:2*(w+h),area:w*h}
}
