 import type { CapacitorConfig } from '@capacitor/cli';
 
 const config: CapacitorConfig = {
   appId: 'app.lovable.f393a04f14b145bfac2d5d3c837a1978',
   appName: 'rota-gigante',
   webDir: 'dist',
   server: {
     url: 'https://f393a04f-14b1-45bf-ac2d-5d3c837a1978.lovableproject.com?forceHideBadge=true',
     cleartext: true
   },
   plugins: {
     SplashScreen: {
       launchShowDuration: 2000,
       launchAutoHide: true,
       backgroundColor: '#1e3a5f',
       showSpinner: false,
       androidScaleType: 'CENTER_CROP',
       splashFullScreen: true,
       splashImmersive: true
     },
     StatusBar: {
       style: 'LIGHT',
       backgroundColor: '#1e3a5f'
     }
   }
 };
 
 export default config;