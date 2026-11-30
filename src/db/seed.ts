import "dotenv/config";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db, pool } from "./index";
import {
  destinations,
  journalArticles,
  savedDestinations,
  tripPlanItems,
  tripPlans,
  users,
} from "./schema";

const DESTINATION_SEED = [
  {
    slug: "pantai-balekambang",
    name: "Pantai Balekambang",
    category: "Pantai Selatan",
    region: "kab_malang",
    regionLabel: "Desa Srigonco, Kec. Bantur, Kab. Malang",
    shortDesc:
      "Pantai eksotis dengan jembatan menuju Pura Amerta Jati di Pulau Ismoyo.",
    fullDesc:
      "Sering dijuluki Tanah Lot-nya Jawa Timur, Pantai Balekambang memadukan hamparan pasir putih sepanjang 2 kilometer dengan tiga pulau karang eksotis—Pulau Ismoyo, Pulau Anoman, dan Pulau Wisanggeni. Jembatan ikonik sepanjang 70 meter menghubungkan bibir pantai menuju Pura Amerta Jati yang berdiri megah di atas Pulau Ismoyo.",
    ticketPriceMin: 20000,
    ticketPriceMax: 150000,
    parkingFee: 15000,
    rating: "4.8",
    reviewCount: 2410,
    openHours: "Buka 24 Jam",
    bestTimeNote: "06.00 – 09.00 WIB (air surut) atau 16.00 – 18.00 WIB (sunset)",
    travelTimeFromCenter: "± 2 jam (65 km) dari Pusat Kota Malang via Gondanglegi – Bantur",
    facilities: [
      "Area Parkir Luas (Mobil & Bus)",
      "Mushola & Toilet Bilas",
      "Gazebo Tepi Pantai",
      "Area Camping & Penyewaan Tenda",
      "Warung Kuliner Ikan Bakar",
    ],
    highlights: [
      {
        title: "Pura Amerta Jati & Jembatan",
        description:
          "Berjalan di atas ombak Samudra Hindia melalui jembatan sepanjang 70 meter menuju pura bersejarah di Pulau Ismoyo.",
      },
      {
        title: "Golden Hour & Sunset",
        description:
          "Siluet tiga pulau karang dengan panorama matahari terbenam paling ikonik di pesisir Malang Selatan.",
      },
      {
        title: "Area Camping & Kuliner Laut",
        description:
          "Lahan berkemah teduh di bawah pohon ketapang dengan deretan warung ikan bakar lokal yang terjangkau.",
      },
      {
        title: "Akses Jalur Lintas Selatan",
        description:
          "Terhubung mulus di koridor Jalur Lintas Selatan bersama Pantai Kondang Merak, Goa Cina, dan Tiga Warna.",
      },
    ],
    galleryUrls: [
      "/images/pantai-balekambang.jpg",
      "/images/pantai-tiga-warna.jpg",
      "/images/coastal-lifestyle.jpg",
    ],
    isFeatured: true,
  },
  {
    slug: "hawai-waterpark",
    name: "Hawai Waterpark",
    category: "Waterpark & Keluarga",
    region: "kota_malang",
    regionLabel: "Jl. Graha Kencana Utara, Karanglo, Kota Malang",
    shortDesc:
      "Taman rekreasi air terbesar di Malang dengan wahana Tsunami Pool & Waikiki Beach.",
    fullDesc:
      "Hawai Waterpark merupakan taman rekreasi air bertema tropis paling populer di Kota Malang yang cocok untuk segala usia. Pengunjung dapat merasakan sensasi ombak buatan setinggi hingga 3 meter di Waikiki Beach (Tsunami Pool), meluncur dari seluncuran ekstrem Jet Coaster Slide, atau bersantai bersama anak-anak di kolam arus Mavi Island.",
    ticketPriceMin: 85000,
    ticketPriceMax: 120000,
    parkingFee: 10000,
    rating: "4.7",
    reviewCount: 3890,
    openHours: "09.00 – 17.00 WIB",
    bestTimeNote: "09.00 – 12.00 WIB untuk antrean seluncuran lebih singkat & cuaca cerah",
    travelTimeFromCenter: "± 20 menit (9 km) dari Stasiun Malang Kota Baru / Exit Tol Singosari",
    facilities: [
      "Loker Elektronik & Kamar Bilas Hangat",
      "Penyewaan Ban & Gazebo Keluarga",
      "Food Court & Kafe Tropis",
      "Klinik P3K & Lifeguard Tersertifikasi",
      "Mushola & Ruang Menyusui",
    ],
    highlights: [
      {
        title: "Waikiki Beach Tsunami Pool",
        description:
          "Kolam ombak ikonik dengan jadwal ombak besar yang memacu adrenalin sekaligus aman dengan pelampung.",
      },
      {
        title: "Jet Coaster & Tornado Slide",
        description:
          "Berbagai seluncuran air modern bertingkat untuk remaja dan dewasa dengan sistem keamanan berstandar internasional.",
      },
      {
        title: "Zona Ramah Anak Mavi Island",
        description:
          "Kolam dangkal dengan ember tumpah, seluncuran mini, dan area teduh khusus keluarga dengan balita.",
      },
      {
        title: "Akses Dekat Tol Singosari",
        description:
          "Sangat mudah dijangkau wisatawan luar kota dari arah Surabaya karena hanya 5 menit dari Gerbang Tol Singosari.",
      },
    ],
    galleryUrls: [
      "/images/hawai-waterpark.jpg",
      "/images/kampung-jodipan.jpg",
      "/images/coastal-lifestyle.jpg",
    ],
    isFeatured: true,
  },
  {
    slug: "jatim-park-1",
    name: "Jatim Park 1",
    category: "Taman Edukasi",
    region: "kota_batu",
    regionLabel: "Jl. Kartika No. 2, Sisir, Kota Batu",
    shortDesc:
      "Taman edukasi sains, galeri budaya Nusantara, & wahana roller coaster seru di Kota Batu.",
    fullDesc:
      "Jatim Park 1 adalah destinasi pelopor wisata edukasi dan hiburan keluarga di Kota Batu yang berlokasi di Jalan Kartika No. 2, Sisir. Tempat ini memadukan Science Center interaktif, Galeri Etnik Nusantara, taman sejarah, serta puluhan wahana seru seperti Himalaya Coaster, Superman Coaster, dan Sky Ride dengan latar Gunung Panderman.",
    ticketPriceMin: 100000,
    ticketPriceMax: 115000,
    parkingFee: 15000,
    rating: "4.7",
    reviewCount: 4210,
    openHours: "08.30 – 16.30 WIB",
    bestTimeNote: "08.30 – 11.30 WIB untuk menikmati wahana luar ruang saat udara masih sejuk",
    travelTimeFromCenter: "± 35 menit (18 km) dari Pusat Kota Malang menuju Sisir, Kota Batu",
    facilities: [
      "Area Parkir Luas (Mobil & Bus)",
      "Food Court & Restoran Keluarga",
      "Mushola & Ruang Laktasi",
      "Klinik Kesehatan & Pusat Informasi",
      "Pasar Wisata & Oleh-Oleh Khas Batu",
    ],
    highlights: [
      {
        title: "Science Center Interaktif",
        description:
          "Puluhan alat peraga fisika, biologi, dan kimia yang dapat dicoba langsung oleh anak sekolah dan keluarga.",
      },
      {
        title: "Galeri Etnik & Taman Sejarah",
        description:
          "Replika rumah adat Nusantara dan diorama sejarah Indonesia yang edukatif sekaligus fotogenik.",
      },
      {
        title: "Himalaya & Superman Coaster",
        description:
          "Deretan wahana permainan pemacu adrenalin untuk remaja hingga dewasa.",
      },
      {
        title: "Berdekatan dengan Museum Tubuh",
        description:
          "Tersedia tiket terusan menuju The Bagong Adventure Museum Tubuh di area yang sama.",
      },
    ],
    galleryUrls: [
      "/images/jatim-park-1.jpg",
      "/images/jatim-park.jpg",
      "/images/batu-couple.jpg",
    ],
    isFeatured: false,
  },
  {
    slug: "jatim-park-2",
    name: "Jatim Park 2 (Batu Secret Zoo)",
    category: "Taman Edukasi",
    region: "kota_batu",
    regionLabel: "Jl. Oro-Oro Ombo No. 9, Temas, Kota Batu",
    shortDesc:
      "Kebun binatang modern Batu Secret Zoo & Museum Satwa berkelas internasional.",
    fullDesc:
      "Berlokasi di Jalan Oro-Oro Ombo No. 9, Temas, Kota Batu, Jatim Park 2 memadukan Batu Secret Zoo dan Museum Satwa dalam satu kawasan luas. Pengunjung dapat menyusuri jalur pejalan kaki yang rapi melihat ratusan satwa dari berbagai benua, zona akuarium, wahana River Adventure, serta kerangka fosil raksasa di dalam Museum Satwa.",
    ticketPriceMin: 125000,
    ticketPriceMax: 170000,
    parkingFee: 15000,
    rating: "4.9",
    reviewCount: 8640,
    openHours: "08.30 – 16.30 WIB",
    bestTimeNote: "Datang pukul 08.30 WIB karena area Batu Secret Zoo sangat luas (± 4–5 jam)",
    travelTimeFromCenter: "± 40 menit (19 km) dari Pusat Kota Malang menuju Oro-Oro Ombo, Batu",
    facilities: [
      "Penyewaan E-Bike & Stroller Bayi",
      "Food Court & Kafe Savana",
      "Mushola Nyaman & Nursery Room",
      "Area Parkir Bertingkat",
      "Toko Suvenir Resmi",
    ],
    highlights: [
      {
        title: "Batu Secret Zoo",
        description:
          "Kebun binatang tematik dengan konsep kandang terbuka yang bersih dan sangat ramah untuk anak-anak.",
      },
      {
        title: "Museum Satwa & Fosil",
        description:
          "Gedung bergaya klasik megah berisi ratusan diorama satwa awetan dan replika rangka dinosaurus.",
      },
      {
        title: "Fantasy Land & River Adventure",
        description:
          "Wahana permainan keluarga gratis di dalam area kebun binatang setelah puas melihat satwa.",
      },
      {
        title: "Dekat Eco Green Park & BNS",
        description:
          "Berada di koridor wisata utama Oro-Oro Ombo sehingga mudah digabung dalam satu hari di Batu.",
      },
    ],
    galleryUrls: [
      "/images/jatim-park.jpg",
      "/images/jatim-park-1.jpg",
      "/images/coban-rondo.jpg",
    ],
    isFeatured: true,
  },
  {
    slug: "jatim-park-3",
    name: "Jatim Park 3 (Dino Park & Glow Garden)",
    category: "Taman Edukasi",
    region: "kota_batu",
    regionLabel: "Jl. Ir. Soekarno No. 144, Beji, Junrejo, Kota Batu",
    shortDesc:
      "Wisata dinosaurus animatronik raksasa, The Legend Star, & taman lampu malam.",
    fullDesc:
      "Terletak di jalur utama masuk Kota Batu (Jl. Ir. Soekarno No. 144, Beji, Junrejo), Jatim Park 3 menghadirkan wahana populer Dino Park dengan kereta jelajah 5 zaman prasejarah, The Legend Star (patung lilin tokoh dunia & zona negara), Museum Musik Dunia, hingga Millennial Glow Garden yang memukau saat sore menuju malam.",
    ticketPriceMin: 110000,
    ticketPriceMax: 170000,
    parkingFee: 15000,
    rating: "4.8",
    reviewCount: 6150,
    openHours: "11.00 – 20.00 WIB",
    bestTimeNote: "14.00 – 20.00 WIB agar dapat menikmati wahana siang sekaligus lampu Glow Garden malam",
    travelTimeFromCenter: "± 25 menit (14 km) dari Kota Malang via Jl. Ir. Soekarno, Junrejo",
    facilities: [
      "Area Parkir Basement & Outdoor",
      "Dino Mall & Restoran Keluarga",
      "Mushola Luas & Toilet Bersih",
      "Penyewaan Kursi Roda & Stroller",
      "Shuttle & Eskalator Antar Lantai",
    ],
    highlights: [
      {
        title: "Dino Park & Jelajah 5 Zaman",
        description:
          "Kereta tematik raksasa yang membawa pengunjung melintasi era dinosaurus dengan animatronik bergerak.",
      },
      {
        title: "Millennial Glow Garden",
        description:
          "Taman instalasi cahaya interaktif indoor & outdoor yang paling estetik dikunjungi selepas pukul 17.00 WIB.",
      },
      {
        title: "The Legend Star & Museum Musik",
        description:
          "Spot foto arsitektur landmark dunia serta koleksi alat musik tradisional hingga modern mancanegara.",
      },
      {
        title: "Lokasi Paling Dekat dari Kota Malang",
        description:
          "Berada di gerbang timur Kota Batu (Beji) sehingga cocok sebagai pemberhentian sore sebelum turun ke Malang.",
      },
    ],
    galleryUrls: [
      "/images/jatim-park.jpg",
      "/images/museum-angkut.jpg",
      "/images/batu-couple.jpg",
    ],
    isFeatured: false,
  },
  {
    slug: "museum-angkut",
    name: "Museum Angkut",
    category: "Taman Edukasi",
    region: "kota_batu",
    regionLabel: "Jl. Terusan Sultan Agung No. 2, Ngaglik, Kota Batu",
    shortDesc:
      "Museum transportasi terbesar di Asia Tenggara dengan zona Eropa, Hollywood & Pasar Apung.",
    fullDesc:
      "Museum Angkut di Kota Batu memamerkan lebih dari 300 koleksi alat transportasi antik dari seluruh dunia—mulai dari kereta kuda klasik, mobil retro tahun 1950-an, hingga pesawat kepresidenan. Setiap zona ditata seperti set film nyata: Pecinan, Sunda Kelapa, Zona Eropa, Gangster Town & Broadway, serta Pasar Apung Nusantara.",
    ticketPriceMin: 100000,
    ticketPriceMax: 120000,
    parkingFee: 15000,
    rating: "4.9",
    reviewCount: 7320,
    openHours: "12.00 – 20.00 WIB",
    bestTimeNote: "14.00 – 19.00 WIB untuk melihat pertunjukan parade mobil klasik & suasana lampion malam",
    travelTimeFromCenter: "± 40 menit (20 km) dari Pusat Kota Malang menuju Ngaglik, Kota Batu",
    facilities: [
      "Area Indoor Ber-AC & Outdoor Tematik",
      "Pasar Apung Nusantara (Kuliner & Oleh-Oleh)",
      "Spot Foto & Sewa Kostum Klasik",
      "Mushola & Ruang Menyusui",
      "Area Parkir Luas",
    ],
    highlights: [
      {
        title: "300+ Koleksi Kendaraan Klasik",
        description:
          "Dari mobil antik Eropa, koleksi Formula 1, hingga kendaraan bersejarah Indonesia dalam kondisi terawat.",
      },
      {
        title: "Zona Eropa & Gangster Town",
        description:
          "Set jalanan cobblestone bergaya Paris, London, dan Broadway Amerika yang sangat fotogenik.",
      },
      {
        title: "Parade & Pertunjukan Sore",
        description:
          "Pertunjukan kostum dan parade kendaraan klasik di area outdoor setiap sore hari.",
      },
      {
        title: "Kuliner di Pasar Apung Nusantara",
        description:
          "Menutup kunjungan dengan jajanan tradisional di atas perahu dan bangunan kayu khas Nusantara.",
      },
    ],
    galleryUrls: [
      "/images/museum-angkut.jpg",
      "/images/jatim-park-1.jpg",
      "/images/batu-couple.jpg",
    ],
    isFeatured: false,
  },
  {
    slug: "batu-night-spectacular",
    name: "Batu Night Spectacular (BNS)",
    category: "Waterpark & Keluarga",
    region: "kota_batu",
    regionLabel: "Jl. Hayam Wuruk No. 1, Oro-Oro Ombo, Kota Batu",
    shortDesc:
      "Taman hiburan malam ikonik dengan Lampion Garden, bianglala, & pasar malam keluarga.",
    fullDesc:
      "Batu Night Spectacular (BNS) adalah pilihan terbaik untuk mengisi malam hari di Kota Batu ketika mayoritas tempat wisata lain sudah tutup. Dibuka sejak sore hingga malam hari, BNS menawarkan Lampion Garden yang bercahaya indah, puluhan wahana karnaval keluarga seperti Sepeda Udara dan Gravitron, serta Night Market kuliner hangat.",
    ticketPriceMin: 40000,
    ticketPriceMax: 120000,
    parkingFee: 10000,
    rating: "4.6",
    reviewCount: 5180,
    openHours: "15.00 – 23.00 WIB",
    bestTimeNote: "18.00 – 21.30 WIB saat seluruh lampion taman & lampu wahana menyala penuh",
    travelTimeFromCenter: "± 40 menit (19 km) dari Kota Malang, satu koridor dengan Jatim Park 2",
    facilities: [
      "Lampion Garden & Spot Foto Malam",
      "Food Court & Night Market Oleh-Oleh",
      "30+ Wahana Permainan Keluarga",
      "Mushola & Toilet Bersih",
      "Area Parkir Luas",
    ],
    highlights: [
      {
        title: "Lampion Garden Bercahaya",
        description:
          "Taman ribuan lampion warna-warni berbentuk kastil, terowongan cahaya, dan bunga raksasa.",
      },
      {
        title: "Wisata Malam Sampai 23.00 WIB",
        description:
          "Ideal melengkapi jadwal setelah mengunjungi Jatim Park 2 atau Coban Rondo di siang hari.",
      },
      {
        title: "Tiket Reguler atau Terusan",
        description:
          "Bisa masuk dengan tiket reguler hemat (Rp 40.000) atau paket terusan wahana sepuasnya.",
      },
      {
        title: "Night Market & Kuliner Hangat",
        description:
          "Menikmati jagung bakar, ronde hangat, dan belanja oleh-oleh khas Batu di udara malam yang sejuk.",
      },
    ],
    galleryUrls: [
      "/images/batu-night-spectacular.jpg",
      "/images/jatim-park.jpg",
      "/images/museum-angkut.jpg",
    ],
    isFeatured: false,
  },
  {
    slug: "gunung-bromo-tumpang",
    name: "Gunung Bromo (via Tumpang)",
    category: "Alam & Gunung",
    region: "kab_malang",
    regionLabel: "Jalur Tumpang – Gubugklakah, Kab. Malang",
    shortDesc:
      "Petualangan jeep 4x4 mengejar matahari terbit melewati lautan pasir & savana.",
    fullDesc:
      "Mengakses Taman Nasional Bromo Tengger Semeru melalui Kecamatan Tumpang, Kabupaten Malang adalah jalur favorit bagi wisatawan yang menginap di Malang Raya. Dari basecamp Tumpang atau Gubugklakah, perjalanan dengan jeep 4x4 melewati Coban Pelangi, Bukit Teletubbies yang hijau, Lautan Pasir, hingga spot sunrise Penanjakan.",
    ticketPriceMin: 255000,
    ticketPriceMax: 650000,
    parkingFee: 20000,
    rating: "4.9",
    reviewCount: 4120,
    openHours: "Operasional Jeep 00.30 – 13.00 WIB",
    bestTimeNote: "Berangkat pukul 01.00 WIB dari Malang / Tumpang untuk sunrise pukul 05.15 WIB",
    travelTimeFromCenter: "± 45 menit ke Basecamp Tumpang + 1,5 jam perjalanan Jeep ke Kaldera",
    facilities: [
      "Pos Sewa Jeep 4x4 Resmi (Tumpang / Gubugklakah)",
      "Penyewaan Jaket Tebal & Sarung Tangan",
      "Warung Kopi & Mi Hangat di Viewpoint",
      "Toilet Umum Area Kaldera",
      "Jasa Sewa Kuda di Lautan Pasir",
    ],
    highlights: [
      {
        title: "Sunrise Kaldera & Lautan Kabut",
        description:
          "Menyaksikan siluet Gunung Bromo, Batok, dan Semeru bermandikan cahaya keemasan fajar.",
      },
      {
        title: "Jalur Hijau Savana & Bukit Teletubbies",
        description:
          "Keunggulan jalur Tumpang adalah langsung melintasi padang savana luas sebelum memasuki lautan pasir.",
      },
      {
        title: "Eksplorasi Kawah Bromo & Pura Luhur",
        description:
          "Berjalan kaki atau menunggang kuda melintasi lautan pasir vulkanik menuju bibir kawah aktif Bromo.",
      },
      {
        title: "Paket Jeep Share atau Private",
        description:
          "Tersedia opsi open trip per orang (Rp 255.000) maupun sewa private jeep untuk keluarga.",
      },
    ],
    galleryUrls: [
      "/images/gunung-bromo.jpg",
      "/images/highland-trail.jpg",
      "/images/batu-couple.jpg",
    ],
    isFeatured: false,
  },
  {
    slug: "air-terjun-coban-rondo",
    name: "Air Terjun Coban Rondo",
    category: "Alam & Gunung",
    region: "kota_batu",
    regionLabel: "Pandesari, Kec. Pujon, Malang Raya (Dekat Batu)",
    shortDesc:
      "Air terjun setinggi 84 meter di tengah hutan pinus sejuk lengkap dengan taman labirin.",
    fullDesc:
      "Air Terjun Coban Rondo terletak di kawasan hutan pinus Pujon pada ketinggian sekitar 1.135 mdpl, hanya 20 menit dari pusat Kota Batu. Selain menikmati derasnya air terjun setinggi 84 meter dengan jalur jalan kaki yang datar dan ramah keluarga, kawasan ini juga memiliki Taman Labirin hijau yang seru dan deretan kedai susu segar Pujon.",
    ticketPriceMin: 35000,
    ticketPriceMax: 50000,
    parkingFee: 10000,
    rating: "4.6",
    reviewCount: 2980,
    openHours: "08.00 – 16.00 WIB",
    bestTimeNote: "08.00 – 10.30 WIB saat sinar matahari menembus kabut hutan pinus",
    travelTimeFromCenter: "± 50 menit (24 km) dari Kota Malang atau 20 menit dari Alun-Alun Batu",
    facilities: [
      "Jalur Paving Datar Ramah Lansia & Anak",
      "Taman Labirin & Spot Foto Hutan Pinus",
      "Area Parkir Kendaraan Pribadi & Bus",
      "Kafe Hutan & Kedai Susu Segar Pujon",
      "Mushola & Toilet Bersih",
    ],
    highlights: [
      {
        title: "Air Terjun 84 Meter Mudah Diakses",
        description:
          "Tidak perlu trekking berat—jalur dari area parkir menuju bibir air terjun datar, teduh, dan beraspal rapi.",
      },
      {
        title: "Taman Labirin Coban Rondo",
        description:
          "Aktivitas keluarga yang menyenangkan mencari jalan keluar di antara dinding tanaman hijau setinggi 2 meter.",
      },
      {
        title: "Kuliner Susu Segar & Jagung Bakar",
        description:
          "Menikmati hangatnya jagung bakar dan susu sapi murni khas Pujon di tengah kabut pegunungan yang sejuk.",
      },
      {
        title: "Kombinasi Ideal dengan Wisata Batu",
        description:
          "Sangat pas dikunjungi pagi hari sebelum melanjutkan rute siang ke Jatim Park 1, 2, atau Museum Angkut.",
      },
    ],
    galleryUrls: [
      "/images/coban-rondo.jpg",
      "/images/highland-trail.jpg",
      "/images/jatim-park.jpg",
    ],
    isFeatured: false,
  },
  {
    slug: "coban-sewu-ampelgading",
    name: "Coban Sewu (Tumpak Sewu via Ampelgading)",
    category: "Alam & Gunung",
    region: "kab_malang",
    regionLabel: "Desa Sidorenggo, Kec. Ampelgading, Kab. Malang",
    shortDesc:
      "Panorama amfiteater air terjun tirai megah setinggi 120 meter di perbatasan Malang.",
    fullDesc:
      "Coban Sewu (sisi Kabupaten Malang dari Tumpak Sewu) adalah salah satu air terjun terindah di Indonesia dengan formasi tebing setengah lingkaran setinggi 120 meter dan puluhan aliran air terjun menyerupai tirai perak. Dari pos pandang Ampelgading, pengunjung bisa berfoto dari panorama atas atau menuruni tangga tebing dengan pemandu lokal menuju dasar lembah.",
    ticketPriceMin: 20000,
    ticketPriceMax: 50000,
    parkingFee: 10000,
    rating: "4.9",
    reviewCount: 3420,
    openHours: "07.00 – 16.00 WIB",
    bestTimeNote: "07.00 – 09.30 WIB untuk cahaya matahari pagi yang memunculkan pelangi di lembah",
    travelTimeFromCenter: "± 2 jam 15 menit (75 km) dari Kota Malang via Dampit – Ampelgading",
    facilities: [
      "Gardu Pandang Panorama Atas",
      "Jasa Pemandu Lokal Trekking Lembah",
      "Warung Makan & Toilet Bilas",
      "Penyewaan Sepatu Air / Drybag",
      "Area Parkir Luas",
    ],
    highlights: [
      {
        title: "Panorama Tebing Tirai 120 Meter",
        description:
          "Pemandangan dramatis puluhan aliran air terjun yang jatuh serentak membentuk tirai raksasa.",
      },
      {
        title: "Trekking Dasar Lembah & Goa Tetes",
        description:
          "Bagi pecinta petualangan, jalur turun lembah menghadirkan pengalaman menyusuri sungai berbatu alami.",
      },
      {
        title: "Akses Panorama Ramah Non-Pendaki",
        description:
          "Jika tidak ingin turun ke lembah, gardu pandang atas cukup berjalan 10 menit dari area parkir.",
      },
      {
        title: "Destinasi Favorit Fotografer Dunia",
        description:
          "Sering disebut sebagai Niagara mini-nya Jawa Timur dengan kabut air dan tebing lumut hijau.",
      },
    ],
    galleryUrls: [
      "/images/coban-sewu.jpg",
      "/images/coban-rondo.jpg",
      "/images/highland-trail.jpg",
    ],
    isFeatured: false,
  },
  {
    slug: "bukit-paralayang-omah-kayu",
    name: "Bukit Paralayang & Omah Kayu Batu",
    category: "Alam & Gunung",
    region: "kota_batu",
    regionLabel: "Gunung Banyak, Songgokerto, Kota Batu",
    shortDesc:
      "Spot ketinggian melihat lanskap Kota Batu dari rumah pohon pinus & landasan paralayang.",
    fullDesc:
      "Berada di puncak Gunung Banyak pada ketinggian 1.315 mdpl, kawasan Wisata Gunung Banyak menggabungkan landasan terbang paralayang, rumah pohon ikonik Omah Kayu, serta Taman Langit yang penuh spot foto. Pengunjung dapat bersantai menikmati kopi hangat sembari melihat hamparan Kota Batu dari atas awan hingga gemerlap lampu kota di senja hari.",
    ticketPriceMin: 25000,
    ticketPriceMax: 50000,
    parkingFee: 10000,
    rating: "4.7",
    reviewCount: 2760,
    openHours: "07.00 – 21.00 WIB",
    bestTimeNote: "15.30 – 18.30 WIB untuk melihat transisi sunset ke city light Kota Batu",
    travelTimeFromCenter: "± 50 menit (25 km) dari Pusat Kota Malang melalui Payung, Batu",
    facilities: [
      "Area Landasan Paralayang & Paket Tandem",
      "Rumah Pohon Omah Kayu & Gardu Pandang",
      "Warung Kopi & Kafe Ketinggian",
      "Mushola & Toilet",
      "Area Parkir",
    ],
    highlights: [
      {
        title: "Panorama 360° Kota Batu",
        description:
          "Menatap lanskap Gunung Arjuno, Panderman, dan seluruh lembah Kota Batu dari ketinggian 1.315 mdpl.",
      },
      {
        title: "Omah Kayu di Pohon Pinus",
        description:
          "Spot foto rumah kayu gantung berlatar hutan pinus dan lembah kabut yang sangat populer.",
      },
      {
        title: "Opsi Terbang Tandem Paralayang",
        description:
          "Bagi yang berani, tersedia penerbangan tandem bersama pilot bersertifikat (biaya terpisah di lokasi).",
      },
      {
        title: "City Light Romantis Malam Hari",
        description:
          "Suasana sejuk dengan pemandangan kerlap-kerlip lampu kota saat sore berganti malam.",
      },
    ],
    galleryUrls: [
      "/images/batu-couple.jpg",
      "/images/highland-trail.jpg",
      "/images/coban-rondo.jpg",
    ],
    isFeatured: false,
  },
  {
    slug: "pemandian-air-panas-cangar",
    name: "Pemandian Air Panas Cangar (Tahura Soerjo)",
    category: "Alam & Gunung",
    region: "kota_batu",
    regionLabel: "Sumber Brantas, Kec. Bumiaji, Kota Batu",
    shortDesc:
      "Berendam air panas belerang alami di tengah hutan pegunungan sejuk Tahura R. Soerjo.",
    fullDesc:
      "Terletak di kawasan Taman Hutan Raya Raden Soerjo di bagian utara Kota Batu, Pemandian Air Panas Cangar menawarkan kolam rendam air panas alami bersumber dari lereng Gunung Welirang. Dikelilingi pepohonan hutan tropis berkabut dan udara dingin di bawah 18 °C, tempat ini ideal untuk relaksasi otot setelah seharian berkeliling Malang Raya.",
    ticketPriceMin: 20000,
    ticketPriceMax: 35000,
    parkingFee: 10000,
    rating: "4.7",
    reviewCount: 1940,
    openHours: "08.00 – 17.00 WIB",
    bestTimeNote: "08.30 – 11.00 WIB atau sore hari saat kabut turun menyelimuti kolam",
    travelTimeFromCenter: "± 1 jam 10 menit (36 km) dari Kota Malang via Selecta – Bumiaji",
    facilities: [
      "Kolam Rendam Umum & Kolam Tertutup Privat",
      "Kamar Ganti & Bilas Bersih",
      "Warung Tahu Sumedang & Minuman Jahe Hangat",
      "Area Taman Bermain & Jalur Hutan",
      "Mushola & Parkir Luas",
    ],
    highlights: [
      {
        title: "Air Panas Belerang Alami",
        description:
          "Sumber panas bumi alami dari Gunung Welirang yang menenangkan dan menyegarkan badan.",
      },
      {
        title: "Kolam Privat Keluarga",
        description:
          "Tersedia opsi bilik kolam tertutup dengan biaya tambahan terjangkau bagi keluarga yang ingin privasi.",
      },
      {
        title: "Hutan Pegunungan Tahura Soerjo",
        description:
          "Udara pegunungan yang sangat bersih dengan kicauan burung liar dan pepohonan rindang.",
      },
      {
        title: "Jalur Lintas Batu – Mojokerto",
        description:
          "Bisa sekaligus menikmati pemandangan jalan berkelok indah via Jalur Cangar – Pacet.",
      },
    ],
    galleryUrls: [
      "/images/highland-trail.jpg",
      "/images/coban-rondo.jpg",
      "/images/batu-couple.jpg",
    ],
    isFeatured: false,
  },
  {
    slug: "pantai-tiga-warna",
    name: "Pantai Tiga Warna (CMC Tiga Warna)",
    category: "Pantai Selatan",
    region: "kab_malang",
    regionLabel: "Desa Tambakrejo, Sumbermanjing Wetan, Kab. Malang",
    shortDesc:
      "Pantai konservasi bergradasi tiga warna air laut dengan terumbu karang terjaga.",
    fullDesc:
      "Pantai Tiga Warna berada di kawasan konservasi Clungup Mangrove Conservation (CMC) Malang Selatan yang terkenal dengan gradasi warna laut biru tua, hijau toska, dan bening kemerahan di tepian. Pengelolaan kuota pengunjung yang ketat membuat pantai ini sangat bersih, tenang, dan ideal untuk berenang maupun snorkeling melihat terumbu karang.",
    ticketPriceMin: 10000,
    ticketPriceMax: 100000,
    parkingFee: 10000,
    rating: "4.8",
    reviewCount: 2240,
    openHours: "07.00 – 16.00 WIB (Tutup Kamis untuk Konservasi)",
    bestTimeNote: "07.30 – 11.00 WIB saat matahari tinggi membuat 3 warna air laut tampak paling kontras",
    travelTimeFromCenter: "± 2 jam 15 menit (70 km) dari Pusat Kota Malang via Turen – Sendangbiru",
    facilities: [
      "Pos Registrasi & Pemeriksaan Barang Konservasi",
      "Pemandu Lokal Wajib (Per Rombongan)",
      "Penyewaan Alat Snorkeling & Pelampung",
      "Area Trekking Hutan Mangrove Clungup",
      "Toilet & Mushola di Pos Awal",
    ],
    highlights: [
      {
        title: "Gradasi Tiga Warna Air Laut",
        description:
          "Perpaduan kedalaman laut dan pantulan pasir menciptakan gradasi toska, biru muda, dan biru gelap.",
      },
      {
        title: "Snorkeling Terumbu Karang Alami",
        description:
          "Ombak yang terlindung Pulau Sempu menjadikan airnya tenang untuk berenang & snorkeling keluarga.",
      },
      {
        title: "Ekoturisme Bebas Sampah",
        description:
          "Sistem pengecekan barang bawaan membuat pantai tetap bersih, asri, dan tidak penuh sesak.",
      },
      {
        title: "Bonus Pantai Clungup & Gatra",
        description:
          "Jalur jalan kaki menuju Pantai Tiga Warna melewati keindahan Pantai Clungup dan Pantai Gatra.",
      },
    ],
    galleryUrls: [
      "/images/pantai-tiga-warna.jpg",
      "/images/pantai-balekambang.jpg",
      "/images/coastal-lifestyle.jpg",
    ],
    isFeatured: false,
  },
  {
    slug: "pantai-goa-cina",
    name: "Pantai Goa Cina",
    category: "Pantai Selatan",
    region: "kab_malang",
    regionLabel: "Desa Sitiarjo, Sumbermanjing Wetan, Kab. Malang",
    shortDesc:
      "Pantai karang eksotis berpasir putih dengan tiga pulau batu & goa bersejarah di tebing.",
    fullDesc:
      "Pantai Goa Cina (nama asli Pantai Rowo Indah) terletak di Jalur Lintas Selatan tidak jauh dari Pantai Balekambang. Keunikannya terletak pada gugusan pulau karang di tengah laut yang memecah ombak besar Samudra Hindia, hamparan pasir putih yang lembut, serta sebuah goa alami di bukit karang sisi pantai yang menyimpan kisah sejarah lokal.",
    ticketPriceMin: 15000,
    ticketPriceMax: 50000,
    parkingFee: 15000,
    rating: "4.7",
    reviewCount: 2050,
    openHours: "Buka 24 Jam",
    bestTimeNote: "06.00 – 09.00 WIB atau 15.30 – 17.45 WIB untuk foto tebing karang & sunset",
    travelTimeFromCenter: "± 2 jam (68 km) dari Kota Malang via Turen – Sitiarjo",
    facilities: [
      "Area Parkir Tepi Pantai",
      "Warung Makanan & Kelapa Muda Segar",
      "Area Camping Ground",
      "Mushola & Kamar Bilas",
      "Gazebo Santai",
    ],
    highlights: [
      {
        title: "Gugusan Karang & Deburan Ombak",
        description:
          "Pertemuan ombak dari tiga arah di sela-sela pulau karang menciptakan panorama dramatis.",
      },
      {
        title: "Goa Karang Bersejarah",
        description:
          "Menyusuri anak tangga singkat menuju mulut goa batu karang yang menghadap langsung ke pantai.",
      },
      {
        title: "Spot Sunrise & Sunset Sekaligus",
        description:
          "Garis pantai yang melengkung terbuka membuat pemandangan fajar maupun senja sama indahnya.",
      },
      {
        title: "Satu Jalur dengan Balekambang",
        description:
          "Hanya berjarak sekitar 25 menit menyusuri Jalur Lintas Selatan dari Pantai Balekambang.",
      },
    ],
    galleryUrls: [
      "/images/coastal-lifestyle.jpg",
      "/images/pantai-balekambang.jpg",
      "/images/coastal-sunset.jpg",
    ],
    isFeatured: false,
  },
  {
    slug: "kampung-warna-warni-jodipan",
    name: "Kampung Warna-Warni Jodipan",
    category: "Kota & Budaya",
    region: "kota_malang",
    regionLabel: "Kel. Jodipan, Kec. Blimbing, Kota Malang",
    shortDesc:
      "Kampung tematik tepi Sungai Brantas dengan jembatan kaca ikonik & mural seni.",
    fullDesc:
      "Kampung Warna-Warni Jodipan adalah ikon wisata urban Kota Malang yang menyulap permukiman lereng Sungai Brantas menjadi galeri seni penuh warna. Berada hanya beberapa menit dari Stasiun Malang Kota Baru, tempat ini menawarkan jembatan kaca gantung yang menghubungkan Jodipan dengan Kampung Tridi (3D) dan lorong payung warna-warni.",
    ticketPriceMin: 5000,
    ticketPriceMax: 15000,
    parkingFee: 5000,
    rating: "4.5",
    reviewCount: 3150,
    openHours: "07.00 – 17.30 WIB",
    bestTimeNote: "07.30 – 09.30 WIB atau 15.30 – 17.00 WIB untuk cahaya foto terbaik & sejuk",
    travelTimeFromCenter: "± 5 menit (1,5 km) dari Stasiun Malang Kota Baru / Alun-Alun Tugu",
    facilities: [
      "Jembatan Kaca Penghubung Jodipan – Tridi",
      "Warung Minuman & Jajanan Warga Lokal",
      "Spot Foto Mural & Lorong Payung",
      "Area Parkir Motor & Mobil di Pintu Masuk",
      "Toilet Umum",
    ],
    highlights: [
      {
        title: "Jembatan Kaca Sungai Brantas",
        description:
          "Sensasi berjalan di atas jembatan gantung berlantai kaca dengan latar rumah warna-warni bertingkat.",
      },
      {
        title: "Terhubung ke Kampung Tridi",
        description:
          "Satu rute jalan kaki memungkinkan pengunjung menikmati mural 3 dimensi di seberang sungai sekaligus.",
      },
      {
        title: "Super Dekat Stasiun Malang",
        description:
          "Destinasi pembuka yang ideal sesaat setelah turun kereta di Stasiun Malang Kota Baru.",
      },
      {
        title: "Wisata Berbasis Komunitas Warga",
        description:
          "Tiket masuk yang sangat terjangkau langsung membantu perekonomian kampung kreatif warga.",
      },
    ],
    galleryUrls: [
      "/images/kampung-jodipan.jpg",
      "/images/hawai-waterpark.jpg",
      "/images/museum-angkut.jpg",
    ],
    isFeatured: false,
  },
  {
    slug: "kayutangan-heritage",
    name: "Kampung Heritage Kajoetangan (Kayutangan)",
    category: "Kota & Budaya",
    region: "kota_malang",
    regionLabel: "Jl. Jend. Basuki Rahmat, Klojen, Kota Malang",
    shortDesc:
      "Kawasan heritage kolonial dengan kafe klasik, gang tempo doeloe, & musik jalanan malam.",
    fullDesc:
      "Kampung Heritage Kajoetangan (Kayutangan) di jantung Kota Malang memadukan koridor pedestrian bergaya klasik ala Braga dengan kampung bersejarah yang masih menjaga rumah-rumah arsitektur tahun 1920-an. Cocok untuk jalan santai sore hingga malam sambil mencicipi kopi susu legendaris, kuliner lokal, dan foto di bawah lampu jalan antik.",
    ticketPriceMin: 5000,
    ticketPriceMax: 25000,
    parkingFee: 5000,
    rating: "4.7",
    reviewCount: 4480,
    openHours: "07.00 – 22.00 WIB (Koridor Pedestrian 24 Jam)",
    bestTimeNote: "16.30 – 21.00 WIB saat lampu jalan heritage menyala & suasana ngopi terasa hidup",
    travelTimeFromCenter: "± 3 menit (800 m) dari Alun-Alun Merdeka & Stasiun Malang",
    facilities: [
      "Jalur Pedestrian Luas & Bangku Taman Antik",
      "Puluhan Kafe Heritage & Kedai Kopi Lokal",
      "Spot Foto Rumah Tua 1920-an & Makam Mbah Honggo",
      "Live Acoustic & Pasar Kuliner Sore",
      "Toilet Umum & Kantong Parkir Resmi",
    ],
    highlights: [
      {
        title: "Arsitektur Rumah Klasik 1920-an",
        description:
          "Menjelajahi gang-gang bersih penuh rumah peninggalan kolonial yang masih terawat dan ramah wisatawan.",
      },
      {
        title: "Surga Kafe & Kuliner Malam Malang",
        description:
          "Tempat terbaik nongkrong santai di malam hari sebelum kembali ke hotel tanpa harus ke luar kota.",
      },
      {
        title: "Lampu Taman & Musik Akustik",
        description:
          "Suasana romantis dan hangat di sepanjang koridor Jalan Basuki Rahmat setiap sore hingga malam.",
      },
      {
        title: "Dekat dengan Kampung Jodipan",
        description:
          "Hanya berjarak 10 menit jalan kaki atau 5 menit berkendara dari Kampung Warna-Warni Jodipan.",
      },
    ],
    galleryUrls: [
      "/images/museum-angkut.jpg",
      "/images/kampung-jodipan.jpg",
      "/images/coastal-lifestyle.jpg",
    ],
    isFeatured: false,
  },
];

const JOURNAL_SEED = [
  {
    slug: "itinerary-3-hari-2-malam-malang-raya",
    title:
      "Itinerary 3 Hari 2 Malam Malang Raya: Dari Pantai Balekambang ke Jatim Park",
    category: "Itinerary",
    excerpt:
      "Panduan lengkap menyusun perjalanan efisien dari pesisir selatan Malang hingga dataran tinggi sejuk Kota Batu bersama keluarga tanpa bolak-balik di jalan.",
    contentMd: `Banyak wisatawan yang pertama kali ke Malang merasa kelelahan karena menggabungkan destinasi berjauhan dalam satu hari. Kuncinya adalah membagi perjalanan berdasarkan **tiga zona geografis Malang Raya**.

### Hari 1 — Eksplorasi Kota Malang & Waterpark
Mulailah dari **Kampung Warna-Warni Jodipan** di pagi hari yang hanya berjarak 5 menit dari Stasiun Malang, lanjutkan sore ke **Hawai Waterpark** (Karanglo), lalu tutup malam dengan nongkrong santai di **Kayutangan Heritage**.

### Hari 2 — Pesona Pesisir Selatan di Pantai Balekambang
Berangkat pukul 07.00 WIB menuju Malang Selatan via Gondanglegi – Bantur. Tiba di **Pantai Balekambang**, seberangi jembatan ikonik menuju Pura Amerta Jati di Pulau Ismoyo dan nikmati ikan bakar segar sambil menunggu matahari terbenam.

### Hari 3 — Udara Sejuk Kota Batu
Tutup liburan dengan menuju dataran tinggi Batu. Kunjungi **Air Terjun Coban Rondo** pukul 08.30 WIB saat kabut pagi masih segar, lalu lanjutkan ke **Jatim Park 2 (Batu Secret Zoo)** atau **Museum Angkut** sebelum kembali pulang.`,
    coverImageUrl: "/images/coastal-lifestyle.jpg",
    authorName: "Dimas Pratama",
    readMinutes: 6,
    isEditorPick: true,
  },
  {
    slug: "panduan-main-air-hawai-waterpark-malang",
    title: "Panduan Lengkap Main Air di Hawai Waterpark Malang",
    category: "Wisata Keluarga",
    excerpt:
      "Tips jam terbaik menikmati Tsunami Pool, sewa gazebo keluarga, dan rute akses paling cepat dari Exit Tol Singosari.",
    contentMd: `Hawai Waterpark menjadi pilihan utama keluarga ketika cuaca Kota Malang sedang hangat. Agar kunjungan lebih nyaman, datanglah pukul 09.00 WIB saat loker dan gazebo pilihan masih tersedia lengkap.

Cek jadwal operasional **Waikiki Beach (Tsunami Pool)** yang biasanya dinyalakan berkala setiap beberapa jam. Untuk keluarga dengan anak kecil, zona Mavi Island berada cukup dekat dengan area bilas sehingga sangat praktis.`,
    coverImageUrl: "/images/hawai-waterpark.jpg",
    authorName: "Nadia Putri",
    readMinutes: 4,
    isEditorPick: false,
  },
  {
    slug: "memilih-jatim-park-1-2-atau-3",
    title: "Memilih Antara Jatim Park 1, 2, atau 3 untuk Akhir Pekan",
    category: "Taman Edukasi",
    excerpt:
      "Perbandingan wahana sains, Batu Secret Zoo, dan Dino Park sesuai usia anak serta perbedaan lokasi & tiket masuknya.",
    contentMd: `Bingung memilih salah satu dari tiga kawasan Jatim Park karena lokasinya berbeda? Berikut panduan singkatnya:
- **Jatim Park 1 (Jl. Kartika, Sisir):** Cocok untuk anak usia SD–remaja yang menyukai wahana coaster dan galeri sains interaktif (tiket mulai Rp 100.000).
- **Jatim Park 2 (Jl. Oro-Oro Ombo, Temas):** Terbaik untuk keluarga lintas usia karena memadukan kebun binatang modern Batu Secret Zoo dan Museum Satwa (tiket mulai Rp 125.000).
- **Jatim Park 3 (Jl. Ir. Soekarno, Beji):** Ideal untuk pencinta dinosaurus (Dino Park) dan wisata sore–malam di Millennial Glow Garden (tiket mulai Rp 110.000).`,
    coverImageUrl: "/images/jatim-park-1.jpg",
    authorName: "Nadia Putri",
    readMinutes: 5,
    isEditorPick: false,
  },
  {
    slug: "sunrise-bromo-via-tumpang-malang",
    title: "Sunrise Bromo via Tumpang Malang: Panduan Jeep & Baju Hangat",
    category: "Alam & Gunung",
    excerpt:
      "Checklist perlengkapan suhu dingin, estimasi sewa jeep 4x4, serta titik keberangkatan Tumpang pukul 01.00 WIB.",
    contentMd: `Berangkat ke Gunung Bromo melalui jalur **Tumpang, Kabupaten Malang** menawarkan pemandangan padang savana hijau yang menawan sebelum memasuki lautan pasir.

Pastikan membawa jaket tahan angin, sarung tangan, kupluk, serta sepatu tertutup karena suhu dini hari di Penanjakan dapat turun hingga 5–8 °C. Gunakan jasa jeep 4x4 resmi dari paguyuban Tumpang agar perjalanan lebih aman.`,
    coverImageUrl: "/images/gunung-bromo.jpg",
    authorName: "Raka Mahendra",
    readMinutes: 7,
    isEditorPick: false,
  },
  {
    slug: "menyusuri-pesisir-selatan-balekambang-tiga-warna",
    title: "Menyusuri Pesisir Selatan: Pantai Balekambang hingga Tiga Warna",
    category: "Pantai Selatan",
    excerpt:
      "Rute pantai ke pantai di Jalur Lintas Selatan beserta tips waktu air surut dan spot matahari terbenam terbaiknya.",
    contentMd: `Jalur Lintas Selatan (JLS) Kabupaten Malang membuat perjalanan antar-pantai semakin mulus. **Pantai Balekambang** sangat ideal untuk wisatawan yang mengutamakan fasilitas lengkap dan akses langsung tanpa trekking jauh.

Jika berangkat pagi hari, Anda bisa memadukan Balekambang dengan mampir ke **Pantai Goa Cina** atau kawasan konservasi **Pantai Tiga Warna**.`,
    coverImageUrl: "/images/pantai-balekambang.jpg",
    authorName: "Raka Mahendra",
    readMinutes: 6,
    isEditorPick: false,
  },
  {
    slug: "pagi-tenang-air-terjun-coban-rondo-pujon",
    title: "Pagi Tenang di Air Terjun Coban Rondo & Taman Labirin Pujon",
    category: "Alam & Gunung",
    excerpt:
      "Menghirup udara pinus sejuk sebelum keramaian siang dan mampir menikmati susu segar khas peternakan Pujon.",
    contentMd: `Jika Anda mencari wisata alam yang tidak melelahkan untuk orang tua maupun anak-anak, **Coban Rondo** jawabannya. Jalur menuju air terjun beraspal datar dan teduh dinaungi pepohonan pinus tinggi.

Setelah berfoto di air terjun dan mencoba Taman Labirin, mampirlah ke sentra kuliner sekitar Pujon untuk mencicipi susu segar hangat dan bakso khas Malang.`,
    coverImageUrl: "/images/coban-rondo.jpg",
    authorName: "Dimas Pratama",
    readMinutes: 4,
    isEditorPick: false,
  },
  {
    slug: "rute-foto-kopi-heritage-kampung-jodipan",
    title: "Rute Foto & Kopi Heritage di Sekitar Kampung Jodipan & Kayutangan",
    category: "Kota & Budaya",
    excerpt:
      "Jalan kaki santai dari Jembatan Kaca Sungai Brantas menuju kawasan kopi heritage Kayutangan dalam setengah hari.",
    contentMd: `Bagi traveler yang tiba di Malang dengan kereta pagi, tidak perlu langsung ke Batu. Mulailah dengan berjalan santai di **Kampung Warna-Warni Jodipan** dan melintasi Jembatan Kaca menuju Kampung Tridi.

Setelah puas berfoto di bawah sinar matahari pagi yang cerah, lanjutkan perjalanan 10 menit menuju koridor **Kayutangan Heritage** untuk menikmati es kopi dan arsitektur kolonial klasik Kota Malang.`,
    coverImageUrl: "/images/kampung-jodipan.jpg",
    authorName: "Nadia Putri",
    readMinutes: 5,
    isEditorPick: false,
  },
];

async function seed() {
  console.log("Menjalankan seed data MALORA...");

  for (const dest of DESTINATION_SEED) {
    await db
      .insert(destinations)
      .values(dest)
      .onConflictDoUpdate({
        target: destinations.slug,
        set: {
          name: dest.name,
          category: dest.category,
          region: dest.region,
          regionLabel: dest.regionLabel,
          shortDesc: dest.shortDesc,
          fullDesc: dest.fullDesc,
          ticketPriceMin: dest.ticketPriceMin,
          ticketPriceMax: dest.ticketPriceMax,
          parkingFee: dest.parkingFee,
          rating: dest.rating,
          reviewCount: dest.reviewCount,
          openHours: dest.openHours,
          bestTimeNote: dest.bestTimeNote,
          travelTimeFromCenter: dest.travelTimeFromCenter,
          facilities: dest.facilities,
          highlights: dest.highlights,
          galleryUrls: dest.galleryUrls,
          isFeatured: dest.isFeatured,
        },
      });
  }
  console.log(`Seeded ${DESTINATION_SEED.length} destinasi Malang Raya.`);

  // Migrasi aman data lama `jatim-park-1-2-3` -> `jatim-park-2` agar FK trip/bookmark tetap utuh
  const [legacyJtp] = await db
    .select()
    .from(destinations)
    .where(eq(destinations.slug, "jatim-park-1-2-3"));
  const [jtp2] = await db
    .select()
    .from(destinations)
    .where(eq(destinations.slug, "jatim-park-2"));

  if (legacyJtp && jtp2) {
    await db
      .update(tripPlanItems)
      .set({ destinationId: jtp2.id })
      .where(eq(tripPlanItems.destinationId, legacyJtp.id));

    const oldBookmarks = await db
      .select()
      .from(savedDestinations)
      .where(eq(savedDestinations.destinationId, legacyJtp.id));

    for (const bm of oldBookmarks) {
      await db
        .insert(savedDestinations)
        .values({ userId: bm.userId, destinationId: jtp2.id })
        .onConflictDoNothing();
    }

    await db
      .delete(savedDestinations)
      .where(eq(savedDestinations.destinationId, legacyJtp.id));
    await db.delete(destinations).where(eq(destinations.id, legacyJtp.id));
    console.log("Migrated legacy slug `jatim-park-1-2-3` -> `jatim-park-2`.");
  }

  for (const article of JOURNAL_SEED) {
    await db
      .insert(journalArticles)
      .values(article)
      .onConflictDoUpdate({
        target: journalArticles.slug,
        set: {
          title: article.title,
          category: article.category,
          excerpt: article.excerpt,
          contentMd: article.contentMd,
          coverImageUrl: article.coverImageUrl,
          authorName: article.authorName,
          readMinutes: article.readMinutes,
          isEditorPick: article.isEditorPick,
        },
      });
  }
  console.log(`Seeded ${JOURNAL_SEED.length} artikel Malora Journal.`);

  const demoEmail = "demo@malora.id";
  const passwordHash = await bcrypt.hash("Malora1234", 10);

  let [demoUser] = await db
    .select()
    .from(users)
    .where(eq(users.email, demoEmail));

  if (!demoUser) {
    [demoUser] = await db
      .insert(users)
      .values({
        fullName: "Raka Mahendra",
        email: demoEmail,
        passwordHash,
        originCity: "Surabaya, Jawa Timur",
        role: "traveler",
      })
      .returning();
  }

  const allDestinations = await db.select().from(destinations);
  const bySlug = new Map(allDestinations.map((d) => [d.slug, d]));

  const existingTrips = await db
    .select()
    .from(tripPlans)
    .where(eq(tripPlans.userId, demoUser.id));

  if (existingTrips.length === 0) {
    const balekambang = bySlug.get("pantai-balekambang");
    const hawai = bySlug.get("hawai-waterpark");
    const jatimpark2 = bySlug.get("jatim-park-2");

    if (balekambang && hawai && jatimpark2) {
      const totalEst =
        (balekambang.ticketPriceMin + hawai.ticketPriceMin + jatimpark2.ticketPriceMin) *
          3 +
        balekambang.parkingFee +
        hawai.parkingFee +
        jatimpark2.parkingFee;

      const [trip] = await db
        .insert(tripPlans)
        .values({
          userId: demoUser.id,
          title: "Liburan Keluarga Malang Raya 3H2M",
          startDate: "2026-12-12",
          durationDays: 3,
          adultCount: 2,
          childCount: 1,
          budgetTier: "Rp 750.000 – Rp 1.500.000",
          estimatedTotalIdr: totalEst,
        })
        .returning();

      await db.insert(tripPlanItems).values([
        {
          tripPlanId: trip.id,
          destinationId: hawai.id,
          dayNumber: 1,
          sortOrder: 1,
          notes: "Zona Kota Malang — main air pagi/siang di Tsunami Pool",
        },
        {
          tripPlanId: trip.id,
          destinationId: balekambang.id,
          dayNumber: 2,
          sortOrder: 1,
          notes: "Zona Malang Selatan — jelajahi Pura Amerta Jati & sunset",
        },
        {
          tripPlanId: trip.id,
          destinationId: jatimpark2.id,
          dayNumber: 3,
          sortOrder: 1,
          notes: "Zona Kota Batu — seharian di Batu Secret Zoo & Museum Satwa",
        },
      ]);

      await db
        .insert(savedDestinations)
        .values([
          { userId: demoUser.id, destinationId: balekambang.id },
          { userId: demoUser.id, destinationId: jatimpark2.id },
        ])
        .onConflictDoNothing();
    }
  }

  console.log("Seed demo user (demo@malora.id / Malora1234) & sample trip selesai.");
}

seed()
  .catch((err) => {
    console.error("Seed gagal:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
