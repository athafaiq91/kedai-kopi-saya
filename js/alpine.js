// window.rupiah = (number) => {
//   return new Intl.NumberFormat("id-ID", {
//     style: "currency",
//     currency: "IDR",
//     minimumFractionDigits: 0,
//   }).format(number);
// };

// document.addEventListener('alpine:init', () => {
//   Alpine.store("cart", {
//     items: [],
//     total: 0,
//     quantity: 0,

//     add(newItem) {
//       const found = this.items.find(item => item.id === newItem.id);
//       if (found) {
//         found.quantity++;
//         found.total = found.price * found.quantity;
//         this.total += found.price;
//         this.quantity++;
//       } else {
//         this.items.push({ ...newItem, quantity: 1, total: newItem.price });
//         this.total += newItem.price;
//         this.quantity++;
//       }
//     },

//     remove(id) {
//       const item = this.items.find(i => i.id === id);
//       if (!item) return;
//       if (item.quantity > 1) {
//         item.quantity--;
//         item.total = item.price * item.quantity;
//         this.total -= item.price;
//         this.quantity--;
//       } else {
//         this.items = this.items.filter(i => i.id !== id);
//         this.total -= item.price;
//         this.quantity--;
//       }
//     }
//   });
// });