// Prices intentionally stay null until the game owner sets them.
// modelAvailable is true only for a model file included in the project assets.
export const CARS = Object.freeze([
  Object.freeze({
    id: 'pride',
    name: 'پراید',
    subtitle: 'خودروی آغازین',
    model: 'assets/models/cars/pride.glb',
    modelAvailable: true,
    price: null,
    initiallyOwned: true
  }),
  Object.freeze({
    id: 'samand',
    name: 'سمند',
    subtitle: 'خودروی ایرانی',
    model: 'assets/models/cars/samand.glb',
    modelAvailable: true,
    price: null,
    initiallyOwned: false
  }),
  Object.freeze({
    id: 'peugeot',
    name: 'پژو ۲۰۶',
    subtitle: 'هاچ‌بک شهری',
    model: 'assets/models/cars/peugeot-206.glb',
    modelAvailable: true,
    price: null,
    initiallyOwned: false
  }),
  Object.freeze({
    id: 'peugeot-405',
    name: 'پژو ۴۰۵',
    subtitle: 'سدان خانوادگی',
    model: 'assets/models/cars/peugeot-405.glb',
    modelAvailable: true,
    price: null,
    initiallyOwned: false
  }),
  Object.freeze({
    id: 'mercedes-amg-gt',
    name: 'مرسدس‌بنز AMG GT',
    subtitle: 'کوپهٔ اسپرت',
    model: 'assets/models/cars/mercedes-amg-gt.glb',
    modelAvailable: true,
    price: null,
    initiallyOwned: false
  })
]);
