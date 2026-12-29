// Curriculum & level definitions for Kelas 3 SD: Metamorfosis Hewan
window.GAME_DATA = {
  levels: [
    {
      id: "butterfly",
      title: "Kupu-kupu",
      typeLabel: "Metamorfosis Sempurna",
      isPerfect: true,
      theme: "meadow",
      icon: "🦋",
      shortDesc: "Dari telur mungil hingga terbang bebas di taman bunga!",
      stages: [
        {
          id: "egg",
          name: "Telur",
          icon: "🥚",
          mode: "meadow-egg",
          target: 5,
          collectName: "embun pagi",
          mission: "Kumpulkan 5 tetes embun pagi & hindari semut merah!",
          hint: "← → Berguling • Spasi / ↑ Lompat kecil",
          evolveTitle: "Menetas jadi Ulat!",
          evolveDesc: "Dari telur mungil, lahirlah ulat (larva) yang sangat suka makan daun!",
          fact: "Kupu-kupu meletakkan telurnya di balik daun agar aman dari pemangsa dan panas matahari."
        },
        {
          id: "larva",
          name: "Ulat",
          icon: "🐛",
          mode: "platform",
          target: 7,
          collectName: "daun segar",
          mission: "Makan 7 daun hijau segar! Hati-hati dengan burung lapar!",
          hint: "← → Jalan • Spasi / ↑ Lompat",
          evolveTitle: "Membentuk Kepompong!",
          evolveDesc: "Perut ulat sudah kenyang! Saatnya membungkus diri menjadi kepompong (pupa).",
          fact: "Tahap ulat (larva) bertugas makan sebanyak mungkin untuk menyimpan energi."
        },
        {
          id: "pupa",
          name: "Kepompong",
          icon: "🫘",
          mode: "shield",
          target: 6,
          collectName: "cahaya hangat",
          mission: "Tangkap 6 cahaya hangat & tekan Spasi untuk perisai angin!",
          hint: "← → Geser pelindung • Spasi Perisai!",
          evolveTitle: "Menjadi Kupu-kupu!",
          evolveDesc: "Hore! Di dalam kepompong, tubuhmu berubah menjadi kupu-kupu bersayap indah!",
          fact: "Kepompong (pupa) adalah tahap istirahat untuk berubah bentuk menjadi kupu-kupu."
        },
        {
          id: "adult",
          name: "Kupu-kupu",
          icon: "🦋",
          mode: "fly",
          target: 8,
          collectName: "nektar bunga",
          mission: "Terbang kumpulkan 8 nektar bunga! Hindari burung!",
          hint: "← → / ↑ ↓ / Spasi Kepakkan sayap!",
          evolveTitle: "Siklus Kupu-kupu Selesai!",
          evolveDesc: "Kupu-kupu dewasa siap membantu penyerbukan dan bertelur lagi.",
          fact: "Kupu-kupu dewasa (imago) menghisap nektar bunga memakai belalai halus."
        }
      ],
      quiz: [
        {
          emoji: "🐛",
          question: "Apa urutan metamorfosis kupu-kupu yang benar?",
          options: [
            "Telur → Ulat → Kepompong → Kupu-kupu",
            "Telur → Nimfa → Kupu-kupu",
            "Telur → Berudu → Kupu-kupu"
          ],
          correct: 0,
          explain: "Betul! Kupu-kupu mengalami metamorfosis sempurna dengan 4 tahap: Telur, Ulat, Kepompong, dan Kupu-kupu."
        },
        {
          emoji: "🫘",
          question: "Mengapa kupu-kupu disebut mengalami metamorfosis sempurna?",
          options: [
            "Karena tidak pernah menjadi telur",
            "Karena bentuk tubuhnya berubah total & melewati tahap kepompong",
            "Karena langsung bisa terbang saat lahir"
          ],
          correct: 1,
          explain: "Hebat! Metamorfosis sempurna punya tahap kepompong (pupa) dan bentuknya berbeda jauh dari dewasa."
        }
      ]
    },
    {
      id: "frog",
      title: "Katak",
      typeLabel: "Metamorfosis Sempurna",
      isPerfect: true,
      theme: "pond",
      icon: "🐸",
      shortDesc: "Dari telur di air kolam menjadi katak pelompat ulung!",
      stages: [
        {
          id: "egg",
          name: "Telur",
          icon: "🫧",
          mode: "swim",
          target: 5,
          collectName: "gelembung udara",
          mission: "Kumpulkan 5 gelembung oksigen di air & hindari ikan nakal!",
          hint: "← → ↑ ↓ Mengapung • Spasi Dorong naik",
          evolveTitle: "Menetas jadi Berudu!",
          evolveDesc: "Telur katak menetas di air menjadi berudu (kecebong) yang lincah berenang!",
          fact: "Telur katak terbungkus lendir bening agar mengapung berkelompok di air."
        },
        {
          id: "tadpole",
          name: "Berudu",
          icon: "🐟",
          mode: "swim",
          target: 7,
          collectName: "lumut hijau",
          mission: "Berenang makan 7 lumut hijau! Hindari ikan predator!",
          hint: "← → ↑ ↓ Berenang • Spasi Ngebut",
          evolveTitle: "Tumbuh Kaki jadi Katak Muda!",
          evolveDesc: "Wah, kaki mulai tumbuh! Kamu menjadi katak muda yang masih berekor.",
          fact: "Berudu bernapas dengan insang di dalam air dan berenang memakai ekornya."
        },
        {
          id: "froglet",
          name: "Katak Muda",
          icon: "🦎",
          mode: "platform",
          target: 6,
          collectName: "nyamuk kecil",
          mission: "Lompat di daun teratai & tangkap 6 nyamuk kecil!",
          hint: "← → Jalan • Spasi / ↑ Lompat",
          evolveTitle: "Menjadi Katak Dewasa!",
          evolveDesc: "Ekor telah memendek dan menghilang. Sekarang kamu siap hidup di darat dan air!",
          fact: "Katak muda mulai bernapas dengan paru-paru dan kakinya semakin kuat."
        },
        {
          id: "adult",
          name: "Katak",
          icon: "🐸",
          mode: "platform",
          target: 8,
          collectName: "serangga",
          mission: "Lompat tinggi menangkap 8 serangga! Awas bangau / kepiting!",
          hint: "← → Jalan • Spasi / ↑ Lompat Tinggi!",
          evolveTitle: "Siklus Katak Selesai!",
          evolveDesc: "Katak dewasa bisa hidup di air maupun di darat (hewan amfibi)!",
          fact: "Katak dewasa bernapas dengan paru-paru serta kulitnya yang lembap."
        }
      ],
      quiz: [
        {
          emoji: "🐟",
          question: "Saat masih menjadi berudu, katak hidup di... dan bernapas memakai...",
          options: [
            "Darat, memakai paru-paru",
            "Air, memakai insang",
            "Udara, memakai sayap"
          ],
          correct: 1,
          explain: "Tepat sekali! Berudu hidup di air dan bernapas menggunakan insang seperti ikan."
        },
        {
          emoji: "🐸",
          question: "Setelah katak muda, ekornya akan...",
          options: [
            "Bertambah panjang terus",
            "Berubah menjadi sayap",
            "Memendek lalu menghilang saat jadi katak dewasa"
          ],
          correct: 2,
          explain: "Pintar! Ekor katak muda diserap tubuh sehingga katak dewasa tidak berekor lagi."
        }
      ]
    },
    {
      id: "grasshopper",
      title: "Belalang",
      typeLabel: "Metamorfosis Tidak Sempurna",
      isPerfect: false,
      theme: "grassland",
      icon: "🦗",
      shortDesc: "Tanpa kepompong! Dari telur langsung ke nimfa mirip dewasa!",
      stages: [
        {
          id: "egg",
          name: "Telur",
          icon: "🥚",
          mode: "meadow-egg",
          target: 5,
          collectName: "cahaya hangat",
          mission: "Kumpulkan 5 cahaya hangat di padang rumput! Hindari kumbang!",
          hint: "← → Berguling • Spasi / ↑ Lompat kecil",
          evolveTitle: "Menetas jadi Nimfa!",
          evolveDesc: "Ingat ya: belalang TIDAK membentuk kepompong! Telur langsung menjadi nimfa.",
          fact: "Telur belalang diletakkan di tanah atau batang rumput agar tetap terlindung."
        },
        {
          id: "nymph",
          name: "Nimfa",
          icon: "🦗",
          mode: "platform",
          target: 7,
          collectName: "rumput muda",
          mission: "Makan 7 pucuk rumput! Awas burung dan laba-laba!",
          hint: "← → Jalan • Spasi / ↑ Lompat",
          evolveTitle: "Tumbuh Sayap jadi Dewasa!",
          evolveDesc: "Nimfa sudah berganti kulit berkali-kali. Kini sayapnya sudah tumbuh lengkap!",
          fact: "Nimfa bentuknya sudah mirip belalang dewasa, hanya tubuhnya lebih kecil dan belum bersayap."
        },
        {
          id: "adult",
          name: "Dewasa",
          icon: "🦗",
          mode: "glide",
          target: 8,
          collectName: "daun manis",
          mission: "Lompat & melayang dengan sayap! Kumpulkan 8 daun manis!",
          hint: "← → Jalan • Tahan Spasi untuk melayang!",
          evolveTitle: "Siklus Belalang Selesai!",
          evolveDesc: "Sekarang kamu tahu beda metamorfosis sempurna dan tidak sempurna!",
          fact: "Belalang dewasa (imago) punya sayap penuh dan kaki belakang kuat untuk melompat jauh."
        }
      ],
      quiz: [
        {
          emoji: "🦗",
          question: "Tahap apa yang TIDAK ADA pada metamorfosis belalang?",
          options: [
            "Telur",
            "Kepompong (Pupa)",
            "Nimfa"
          ],
          correct: 1,
          explain: "Benar! Belalang mengalami metamorfosis tidak sempurna, jadi tidak melewati tahap kepompong."
        },
        {
          emoji: "🌿",
          question: "Apa ciri utama nimfa pada belalang?",
          options: [
            "Bentuknya sudah mirip dewasa, tetapi belum bersayap",
            "Hidup di air dan bernapas dengan insang",
            "Membungkus diri dengan benang sutra"
          ],
          correct: 0,
          explain: "Mantap! Nimfa tampak seperti belalang mini tanpa sayap."
        }
      ]
    }
  ]
};
