export default function checkBeforProceedMap(mapContainerRef, mapRef) {
    if (!mapContainerRef.current) {
        console.error("❌ mapContainerRef is null");
        return false;
    }

    if(mapRef.current) {
        console.error("❌ Map already initialized.");
        return false;
    }

    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    if (!gl) {
        console.warn("❌ WebGL is NOT supported in this WebView!");
        return false
    }
    else
    {
        console.log("✅ WebGL is supported");
    }

    return true
}
