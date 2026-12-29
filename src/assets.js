// In the one-file edition the packer supplies this small, private asset map.
export const artURL=name=>typeof TMS_IMAGES==='undefined'?'assets/art/'+name+'.webp':TMS_IMAGES[name]
