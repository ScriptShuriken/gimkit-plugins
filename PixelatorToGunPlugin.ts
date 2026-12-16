/**
 * @name CustomPixelatorTexture
 * @description Swaps hotbar icon, weapon spritesheet, and projectile Blob in Gimkit
 * @version 2.5
 * @author Evan Ghandi
 */

const RAW_HOTBAR_URL     = "https://raw.githubusercontent.com/ScriptShuriken/gimkit-plugins/main/PixelatorToGun/Gun.png";
const RAW_SHEET_URL      = "https://raw.githubusercontent.com/ScriptShuriken/gimkit-plugins/main/PixelatorToGun/PixelatorToGunSpritesheet2.png";
const RAW_PROJECTILE_URL = "https://raw.githubusercontent.com/ScriptShuriken/gimkit-plugins/main/PixelatorToGun/Bullet1.png";

let localHotbarBlobUrl = null;
let customSheetBlob = null;
let customProjectileBlob = null;

// 1. Fetch hotbar image
fetch(RAW_HOTBAR_URL)
    .then((res) => res.ok ? res.blob() : Promise.reject(`Hotbar HTTP ${res.status}`))
    .then((blob) => { localHotbarBlobUrl = URL.createObjectURL(blob); })
    .catch((err) => console.error("Hotbar load error:", err));

// 2. Fetch weapon spritesheet
fetch(RAW_SHEET_URL)
    .then((res) => res.ok ? res.blob() : Promise.reject(`Spritesheet HTTP ${res.status}`))
    .then((blob) => { customSheetBlob = blob; })
    .catch((err) => console.error("Spritesheet load error:", err));

// 3. Fetch custom projectile image
fetch(RAW_PROJECTILE_URL)
    .then((res) => res.ok ? res.blob() : Promise.reject(`Projectile HTTP ${res.status}`))
    .then((blob) => { customProjectileBlob = blob; })
    .catch((err) => console.error("Projectile load error:", err));

// 4. Replace hotbar icon
const origSrcDescriptor = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "src");
Object.defineProperty(HTMLImageElement.prototype, "src", {
    set(value) {
        if (localHotbarBlobUrl && typeof value === "string" && value.includes("pixel")) {
            value = localHotbarBlobUrl;
        }
        return origSrcDescriptor.set.call(this, value);
    },
    get() {
        return origSrcDescriptor.get.call(this);
    }
});

// 5. Intercept Gimkit's spritesheet and projectile Blobs
const origCreateObjectURL = URL.createObjectURL;
URL.createObjectURL = function(obj) {
    if (obj instanceof Blob && obj.type.startsWith("image/")) {
        const resultUrl = origCreateObjectURL.apply(this, arguments);
        
        // Logs the exact byte size alongside its generated blob URL so you can match them
        console.log(`Gimkit image Blob | Size: ${obj.size} bytes | URL: ${resultUrl}`);

        // Swap Pixelator weapon spritesheet
        if (customSheetBlob && obj.size >= 23800 && obj.size <= 23900) {
            console.log("Swapped Pixelator spritesheet!");
            return origCreateObjectURL.call(this, customSheetBlob);
        }

        // Swap Pixelator projectile Blob (update this range to match the exact byte size logged)
        if (customProjectileBlob && obj.size >= 2900 && obj.size <= 3000) {
            console.log("Swapped Pixelator projectile!");
            return origCreateObjectURL.call(this, customProjectileBlob);
        }

        return resultUrl;
    }
    return origCreateObjectURL.apply(this, arguments);
};
