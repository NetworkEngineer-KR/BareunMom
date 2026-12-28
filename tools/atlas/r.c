#include <math.h>
/* 직교 투영 z-버퍼. 삼각형 번호와 무게중심 좌표를 남긴다 */
void raster(const float*v,const int*f,int nf,int W,int H,float*zb,int*tb,float*bb,int base){
 for(int i=0;i<nf;i++){const float*a=v+3*f[3*i],*b=v+3*f[3*i+1],*c=v+3*f[3*i+2];
  float d=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);if(fabsf(d)<1e-9f)continue;
  int x0=(int)fmaxf(0,ceilf(fminf(a[0],fminf(b[0],c[0]))-.5f)),x1=(int)fminf(W-1,floorf(fmaxf(a[0],fmaxf(b[0],c[0]))-.5f));
  int y0=(int)fmaxf(0,ceilf(fminf(a[1],fminf(b[1],c[1]))-.5f)),y1=(int)fminf(H-1,floorf(fmaxf(a[1],fmaxf(b[1],c[1]))-.5f));
  for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){float px=x+.5f,py=y+.5f;
   float w1=((px-a[0])*(c[1]-a[1])-(py-a[1])*(c[0]-a[0]))/d,w2=((b[0]-a[0])*(py-a[1])-(b[1]-a[1])*(px-a[0]))/d,w0=1-w1-w2;
   if(w0<-1e-4f||w1<-1e-4f||w2<-1e-4f)continue;float z=w0*a[2]+w1*b[2]+w2*c[2];int k=y*W+x;if(z>zb[k]){zb[k]=z;tb[k]=base+i;bb[2*k]=w1;bb[2*k+1]=w2;}}}}
