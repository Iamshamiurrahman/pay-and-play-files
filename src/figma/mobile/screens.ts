// @ts-nocheck
export const screens = [
  {
    "id": "3:666",
    "name": "01 / Homepage",
    "path": "/"
  },
  {
    "id": "19:1660",
    "name": "02 / Shop all",
    "path": "/shop"
  },
  {
    "id": "19:1798",
    "name": "03 / Product detail",
    "path": "/product/canva-pro"
  },
  {
    "id": "19:1891",
    "name": "04 / Cart",
    "path": "/cart"
  },
  {
    "id": "19:2049",
    "name": "05 / Cart / Empty",
    "path": "/cart/empty"
  },
  {
    "id": "19:2165",
    "name": "06 / Checkout / Your details",
    "path": "/checkout"
  },
  {
    "id": "64:887",
    "name": "07 / Payment / bKash",
    "path": "/checkout/payment/bkash"
  },
  {
    "id": "64:971",
    "name": "08 / Payment / Nagad",
    "path": "/checkout/payment/nagad"
  },
  {
    "id": "64:1055",
    "name": "09 / Payment / Cards",
    "path": "/checkout/payment/cards"
  },
  {
    "id": "19:2256",
    "name": "10 / Order received",
    "path": "/order/received"
  },
  {
    "id": "19:2440",
    "name": "11 / Order details / Canva Pro",
    "path": "/orders/TL-1048"
  },
  {
    "id": "28:880",
    "name": "12 / Order details / ChatGPT Plus",
    "path": "/orders/TL-1049"
  },
  {
    "id": "28:935",
    "name": "13 / Order details / Spotify Premium",
    "path": "/orders/TL-1050"
  },
  {
    "id": "19:2513",
    "name": "14 / Payment / Not completed",
    "path": "/payment/not-completed"
  },
  {
    "id": "22:1027",
    "name": "15 / Activation guide",
    "path": "/activation-guide"
  },
  {
    "id": "22:726",
    "name": "16 / Search results",
    "path": "/search?q=AI"
  },
  {
    "id": "22:815",
    "name": "17 / Search / No results",
    "path": "/search/empty?q=Something+new"
  },
  {
    "id": "31:991",
    "name": "18 / Navigation menu",
    "path": "/menu"
  }
] as const;
export const frameToPath:Record<string,string>=Object.fromEntries(screens.map(s=>[s.id,s.path]));
