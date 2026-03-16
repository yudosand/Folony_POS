# Foloni POS Demo - Mobile Web Bootstrap

Demo POS sederhana bergaya mobile web dengan tema visual mengikuti UI referensi.

## Fitur MVP
- Login & register
- Mode API nyata atau mock demo
- CRUD produk
- Keranjang & checkout
- Riwayat transaksi
- Invoice PDF
- Print ulang / share ulang invoice
- Setting toko
- Session per device via local storage

## Cara menjalankan
Karena project ini menggunakan ES Modules, buka dengan local server. Contoh paling cepat:

### VS Code
- Install extension **Live Server**
- Klik kanan `index.html`
- Pilih **Open with Live Server**

### Python
```bash
cd foloni_pos_demo_source
python3 -m http.server 8080
```

Lalu buka browser ke:
`http://localhost:8080`

## Login demo
Saat `USE_MOCK_AUTH = true` di `assets/js/config.js`, Anda bisa login dengan:
- Email: `demo@foloni.com`
- Password: `123456`

Atau register akun baru langsung dari form register.

## Koneksi API login/register nyata
Edit file `assets/js/config.js`:

```js
export const APP_CONFIG = {
  USE_MOCK_AUTH: false,
  API_BASE_URL: 'https://domain-api-anda.com',
  AUTH_ENDPOINTS: {
    LOGIN: '/login',
    REGISTER: '/register',
  },
  ...
}
```

### Format response yang diharapkan
Login/Register idealnya mengembalikan JSON seperti:
```json
{
  "success": true,
  "message": "Login berhasil",
  "data": {
    "token": "jwt_or_access_token",
    "user": {
      "id": "u-001",
      "name": "Yudo",
      "email": "demo@foloni.com"
    },
    "expires_in": 86400
  }
}
```

## Storage
Untuk kebutuhan demo:
- session user
- produk
- cart
- transaksi
- setting toko

semua disimpan di browser local storage.

## Struktur project
```text
assets/
  css/
  img/
  js/
    data/
    services/
    ui/
    utils/
index.html
README.md
```

## Catatan
- Barcode sengaja belum diaktifkan
- Data transaksi dan produk per browser/device
- Invoice dibuat dalam format PDF via jsPDF
